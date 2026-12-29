import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  MessageSquare, Search, Send, Copy, Check, Phone, Building2, ArrowLeft,
  ExternalLink, Settings, Plus, Clock, Package, X, UserCheck, Bot,
  Zap, FileText, ChevronDown, ChevronUp
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';
import { getSupabase } from '../../supabase';
import { createRecord, listRecords, subscribeToRecords, updateRecord } from '../../services/supabaseRecords';
import { listCustomerProfiles } from '../../services/profileService';
import { getAllPackageOrders } from '../../services/packagesService';
import { getAllInquiries } from '../../services/inquiriesService';
import {
  DEFAULT_BUSINESS_WHATSAPP,
  WHATSAPP_TEMPLATES,
  buildWhatsAppUrl,
  fillWhatsAppTemplate,
  formatWhatsAppNumber,
} from '../../utils/whatsapp';
import './WhatsAppHub.css';

const SETTINGS_STORAGE_KEY = 'muxx_whatsapp_business_settings';
const WEBHOOK_URL = `${import.meta.env.VITE_SUPABASE_URL || 'https://ucgngddxzomwhowrtfmf.supabase.co'}/functions/v1/whatsapp-webhook`;

const DEFAULT_AI_PROMPT = `You are Muxx AI, the official WhatsApp assistant for Muxx Digital (a creative agency & digital production house in Sri Lanka).
Services: Graphic Design, Video Editing, Web Development, UI/UX Design, Brand Identity, and Videography.
Website: https://muxx-digital.vercel.app
Support & WhatsApp: +94 77 296 4020
Rules:
- Reply warmly, concisely, and professionally (max 3-4 short sentences).
- Match the customer's language (English, Sinhala, or Singlish).
- For exact quotes or custom orders, invite them to share their project details or check packages at https://muxx-digital.vercel.app/pricing.
- Never invent fake order statuses or prices.`;

function formatLkr(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return 'LKR 0';
  return `LKR ${num.toLocaleString('en-LK')}`;
}

// Avatar color from name
function avatarColor(name = '') {
  const colors = [
    '#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981',
    '#3b82f6','#ef4444','#06b6d4','#84cc16','#f97316',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

function formatMsgTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  if (isToday) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { day: '2-digit', month: 'short' });
}

export default function WhatsAppHub() {
  const { toast } = useModal();
  const [searchParams] = useSearchParams();
  const initialPhone = searchParams.get('phone') || '';
  const initialName = searchParams.get('name') || '';

  const [contacts, setContacts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [logs, setLogs] = useState([]);
  const [liveMessages, setLiveMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'orders' | 'pending' | 'leads'
  const [selectedKey, setSelectedKey] = useState('');
  const [workspaceMode, setWorkspaceMode] = useState('live'); // 'live' | 'templates'

  // Quick custom number mode
  const [quickMode, setQuickMode] = useState(Boolean(initialPhone));
  const [mobileConversationOpen, setMobileConversationOpen] = useState(Boolean(initialPhone));
  const [customPhone, setCustomPhone] = useState(initialPhone);
  const [customName, setCustomName] = useState(initialName);

  // Live Cloud API reply
  const [liveReply, setLiveReply] = useState('');
  const [sendingLive, setSendingLive] = useState(false);

  // Template composer
  const [activeTemplateId, setActiveTemplateId] = useState('welcome');
  const [messageText, setMessageText] = useState('');
  const [copied, setCopied] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  // Interaction note
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // Quick Replies panel
  const [quickRepliesOpen, setQuickRepliesOpen] = useState(false);

  // Thread auto-scroll ref & scroll-to-bottom indicator
  const threadBoxRef = useRef(null);
  const isAtBottomRef = useRef(true);
  const prevActiveLenRef = useRef(0);
  const hasAutoSelectedRef = useRef(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [newBelowCount, setNewBelowCount] = useState(0);

  // Seen tracking: Set of contact keys that admin has opened (seen)
  const [seenKeys, setSeenKeys] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('muxx_wa_seen') || '[]')); } catch { return new Set(); }
  });
  // Track last seen message count per key to detect new messages
  const prevThreadCountRef = useRef({});

  // Quotation modal
  const [quotationOpen, setQuotationOpen] = useState(false);
  const [quotationForm, setQuotationForm] = useState({
    service: '',
    description: '',
    price: '',
    validity: '7',
    notes: '',
  });

  // Business WhatsApp & AI Bot Settings
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [businessSettings, setBusinessSettings] = useState(() => {
    const defaults = {
      ...DEFAULT_BUSINESS_WHATSAPP,
      phoneNumberId: '',
      accessToken: '',
      geminiKey: import.meta.env.VITE_GEMINI_API_KEY || '',
      verifyToken: 'muxx_webhook_verify_2024',
      aiEnabled: true,
      aiPrompt: DEFAULT_AI_PROMPT,
    };
    try {
      const cached = localStorage.getItem(SETTINGS_STORAGE_KEY);
      return cached ? { ...defaults, ...JSON.parse(cached) } : defaults;
    } catch {
      return defaults;
    }
  });
  const [settingsRecordId, setSettingsRecordId] = useState(null);
  const [settingsForm, setSettingsForm] = useState(businessSettings);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      listCustomerProfiles(),
      listRecords('clients'),
      getAllPackageOrders(),
      getAllInquiries(),
      listRecords('whatsappLogs'),
      listRecords('whatsappSettings'),
    ]).then(([profilesRes, crmRes, ordersRes, inquiriesRes, logsRes, settingsRes]) => {
      if (!active) return;

      const profiles = profilesRes.status === 'fulfilled' ? (profilesRes.value || []) : [];
      const crmClients = crmRes.status === 'fulfilled' ? (crmRes.value || []) : [];
      const allOrders = ordersRes.status === 'fulfilled' ? (ordersRes.value || []) : [];
      const allInquiries = inquiriesRes.status === 'fulfilled' ? (inquiriesRes.value || []) : [];
      const allLogs = logsRes.status === 'fulfilled' ? (logsRes.value || []) : [];
      const savedSettings = settingsRes.status === 'fulfilled' ? (settingsRes.value || []) : [];

      if (savedSettings.length > 0) {
        const latest = savedSettings[0];
        setSettingsRecordId(latest.id);
        const merged = {
          ...DEFAULT_BUSINESS_WHATSAPP,
          verifyToken: 'muxx_webhook_verify_2024',
          aiEnabled: true,
          aiPrompt: DEFAULT_AI_PROMPT,
          ...latest,
        };
        setBusinessSettings(merged);
        setSettingsForm(merged);
        try {
          localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore storage errors
        }
      }

      setOrders(allOrders);
      setLogs(allLogs);

      const map = new Map();
      const upsertContact = (item) => {
        const formattedPhone = formatWhatsAppNumber(item.phone);
        const key = formattedPhone || (item.email ? item.email.toLowerCase() : `id-${item.id}`);
        if (!key) return;

        const existing = map.get(key) || {
          key,
          name: '',
          businessName: '',
          email: '',
          phone: '',
          formattedPhone: '',
          avatarUrl: '',
          sources: [],
          hasInquiry: false,
        };

        map.set(key, {
          ...existing,
          name: existing.name || item.name || 'Client',
          businessName: existing.businessName || item.businessName || item.company || '',
          email: existing.email || item.email || '',
          phone: existing.phone || item.phone || '',
          formattedPhone: existing.formattedPhone || formattedPhone,
          avatarUrl: existing.avatarUrl || item.avatarUrl || item.photoURL || item.avatar || '',
          sources: Array.from(new Set([...existing.sources, item.source])),
          hasInquiry: existing.hasInquiry || item.source === 'Inquiry',
        });
      };

      profiles.forEach((p) => upsertContact({ ...p, source: 'Account' }));
      crmClients.forEach((c) => upsertContact({ ...c, source: 'CRM' }));
      allOrders.forEach((o) => upsertContact({
        id: o.id,
        name: o.customerName,
        businessName: o.businessName,
        email: o.customerEmail,
        phone: o.customerPhone,
        source: 'Order',
      }));
      allInquiries.forEach((inq) => upsertContact({
        id: inq.id,
        name: inq.name,
        businessName: inq.company,
        email: inq.email,
        phone: inq.phone,
        source: 'Inquiry',
      }));

      const unified = Array.from(map.values()).sort((a, b) => {
        if (a.formattedPhone && !b.formattedPhone) return -1;
        if (!a.formattedPhone && b.formattedPhone) return 1;
        return (a.name || '').localeCompare(b.name || '');
      });

      setContacts(unified);
      if (!initialPhone && unified.length > 0) {
        setSelectedKey(unified[0].key);
      }
      setLoading(false);
    });

    const unsubMessages = subscribeToRecords(
      'whatsappMessages',
      (msgs) => {
        if (active) setLiveMessages(msgs || []);
      },
      () => {},
      { orderBy: 'created_at', ascending: true },
    );

    return () => {
      active = false;
      unsubMessages();
    };
  }, [initialPhone]);

  // Merge any incoming WhatsApp senders not yet in contacts
  const allContacts = useMemo(() => {
    const map = new Map(contacts.map((c) => [c.key, c]));
    liveMessages.forEach((m) => {
      const phone = formatWhatsAppNumber(m.phone);
      if (!phone || map.has(phone)) return;
      map.set(phone, {
        key: phone,
        name: m.clientName || `+${phone}`,
        businessName: '',
        email: '',
        phone: `+${phone}`,
        formattedPhone: phone,
        sources: ['WhatsApp'],
        hasInquiry: false,
      });
    });
    return Array.from(map.values());
  }, [contacts, liveMessages]);

  const enrichedContacts = useMemo(() => {
    return allContacts.map((c) => {
      const clientOrders = orders.filter((o) => {
        const orderPhone = formatWhatsAppNumber(o.customerPhone);
        const matchPhone = c.formattedPhone && orderPhone && c.formattedPhone === orderPhone;
        const matchEmail = c.email && o.customerEmail
          && c.email.toLowerCase() === o.customerEmail.toLowerCase();
        return matchPhone || matchEmail;
      });
      const pendingPayment = clientOrders.some(
        (o) =>
          o.advancePaymentStatus === 'Pending Verification'
          || o.balancePaymentStatus === 'Pending Verification'
          || (o.balanceAmount > 0 && o.balancePaymentStatus !== 'Approved'),
      );
      const thread = c.formattedPhone
        ? liveMessages.filter((m) => formatWhatsAppNumber(m.phone) === c.formattedPhone)
        : [];
      const threadCount = thread.length;
      const lastMsg = thread[thread.length - 1] || null;
      const unreadCount = c.formattedPhone && !seenKeys.has(c.formattedPhone)
        ? thread.filter((m) => m.sender === 'client').length
        : 0;
      return {
        ...c,
        orders: clientOrders,
        latestOrder: clientOrders[0] || null,
        pendingPayment,
        threadCount,
        lastMsg,
        unreadCount,
      };
    }).sort((a, b) => {
      // Sort by last message time descending
      const ta = a.lastMsg?.sentAt || a.lastMsg?.created_at || '';
      const tb = b.lastMsg?.sentAt || b.lastMsg?.created_at || '';
      if (ta && tb) return tb.localeCompare(ta);
      if (ta) return -1;
      if (tb) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });
  }, [allContacts, orders, liveMessages, seenKeys]);

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedContacts.filter((c) => {
      if (filterTab === 'orders' && c.orders.length === 0) return false;
      if (filterTab === 'pending' && !c.pendingPayment) return false;
      if (filterTab === 'leads' && !c.hasInquiry) return false;

      if (!q) return true;
      return (
        (c.name || '').toLowerCase().includes(q)
        || (c.businessName || '').toLowerCase().includes(q)
        || (c.phone || '').toLowerCase().includes(q)
        || (c.email || '').toLowerCase().includes(q)
      );
    });
  }, [enrichedContacts, search, filterTab]);

  const selectedContact = useMemo(() => {
    if (quickMode) return null;
    return enrichedContacts.find((c) => c.key === selectedKey) || null;
  }, [enrichedContacts, selectedKey, quickMode]);

  const activePhone = quickMode ? customPhone : selectedContact?.phone || '';
  const activeName = quickMode ? (customName || 'there') : (selectedContact?.name || 'there');
  const activeLatestOrder = selectedContact?.latestOrder || null;
  const normalizedActivePhone = formatWhatsAppNumber(activePhone);

  useEffect(() => {
    const tpl = WHATSAPP_TEMPLATES.find((t) => t.id === activeTemplateId) || WHATSAPP_TEMPLATES[0];
    const filled = fillWhatsAppTemplate(tpl.body, {
      name: activeName,
      packageName: activeLatestOrder?.packageName || 'your project',
      orderId: activeLatestOrder?.id?.slice(0, 8)?.toUpperCase() || 'MUXX',
      balance: activeLatestOrder?.balanceAmount ? formatLkr(activeLatestOrder.balanceAmount) : 'remaining balance',
    });
    setMessageText(filled);
  }, [activeTemplateId, activeName, activeLatestOrder]);

  const activeLiveThread = useMemo(() => {
    if (!normalizedActivePhone) return [];
    return liveMessages.filter((m) => formatWhatsAppNumber(m.phone) === normalizedActivePhone);
  }, [liveMessages, normalizedActivePhone]);

  const clientLogs = useMemo(() => {
    const targetEmail = selectedContact?.email?.toLowerCase() || '';
    return logs.filter((log) => {
      const logPhone = formatWhatsAppNumber(log.phone);
      if (normalizedActivePhone && logPhone && normalizedActivePhone === logPhone) return true;
      if (targetEmail && log.email && targetEmail === log.email.toLowerCase()) return true;
      return false;
    });
  }, [logs, normalizedActivePhone, selectedContact]);

  const isCloudApiConnected = Boolean(businessSettings.phoneNumberId && businessSettings.accessToken);

  // Auto-select the contact with the latest message on initial load/reload
  useEffect(() => {
    if (initialPhone || hasAutoSelectedRef.current || enrichedContacts.length === 0) return;
    if (liveMessages.length > 0 && enrichedContacts[0]?.lastMsg) {
      setSelectedKey(enrichedContacts[0].key);
      hasAutoSelectedRef.current = true;
    }
  }, [initialPhone, enrichedContacts, liveMessages.length]);

  const scrollToBottom = (smooth = true) => {
    const el = threadBoxRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
    isAtBottomRef.current = true;
    setShowScrollBtn(false);
    setNewBelowCount(0);
  };

  const handleThreadScroll = () => {
    const el = threadBoxRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const atBottom = distFromBottom < 48;
    isAtBottomRef.current = atBottom;
    setShowScrollBtn(!atBottom);
    if (atBottom) setNewBelowCount(0);
  };

  // Reset scroll to bottom when switching contacts
  useEffect(() => {
    isAtBottomRef.current = true;
    prevActiveLenRef.current = activeLiveThread.length;
    setShowScrollBtn(false);
    setNewBelowCount(0);
    requestAnimationFrame(() => scrollToBottom(false));
  }, [normalizedActivePhone]);

  // Auto-scroll on new messages if already at bottom; otherwise show floating indicator
  useEffect(() => {
    const prevLen = prevActiveLenRef.current;
    const currLen = activeLiveThread.length;
    prevActiveLenRef.current = currLen;
    if (currLen === 0) return;

    if (isAtBottomRef.current || currLen <= prevLen) {
      requestAnimationFrame(() => scrollToBottom(currLen > prevLen));
    } else {
      setNewBelowCount((c) => c + (currLen - prevLen));
      setShowScrollBtn(true);
    }
  }, [activeLiveThread.length]);

  // Mark current contact as seen when opened; persist to localStorage
  useEffect(() => {
    if (!normalizedActivePhone) return;
    setSeenKeys((prev) => {
      const next = new Set(prev);
      next.add(normalizedActivePhone);
      try {
        localStorage.setItem('muxx_wa_seen', JSON.stringify([...next]));
        window.dispatchEvent(new Event('muxx_wa_seen_updated'));
      } catch {}
      return next;
    });
  }, [normalizedActivePhone]);

  // Detect new incoming client messages on NON-active threads → mark as unseen
  useEffect(() => {
    liveMessages.forEach((m) => {
      if (m.sender !== 'client') return;
      const phone = formatWhatsAppNumber(m.phone);
      if (!phone || phone === normalizedActivePhone) return;
      const prev = prevThreadCountRef.current[phone] || 0;
      const curr = liveMessages.filter(
        (x) => formatWhatsAppNumber(x.phone) === phone && x.sender === 'client',
      ).length;
      if (curr > prev) {
        setSeenKeys((s) => {
          const next = new Set(s);
          next.delete(phone);
          try {
            localStorage.setItem('muxx_wa_seen', JSON.stringify([...next]));
            window.dispatchEvent(new Event('muxx_wa_seen_updated'));
          } catch {}
          return next;
        });
      }
      prevThreadCountRef.current[phone] = curr;
    });
  }, [liveMessages, normalizedActivePhone]);

  const handleCopyMessage = async () => {
    if (!messageText.trim()) return;
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      toast('Message copied to clipboard', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast('Could not copy message', 'error');
    }
  };

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(WEBHOOK_URL);
      setCopiedWebhook(true);
      toast('Webhook URL copied', 'success');
      setTimeout(() => setCopiedWebhook(false), 2000);
    } catch {
      toast('Could not copy URL', 'error');
    }
  };

  const handleSendCloudApi = async (e) => {
    e.preventDefault();
    if (!normalizedActivePhone || !liveReply.trim()) return;
    const msgText = liveReply.trim();
    setSendingLive(true);
    try {
      const sb = getSupabase();
      const { data, error } = await sb.functions.invoke('whatsapp-webhook', {
        body: {
          action: 'send',
          to: normalizedActivePhone,
          clientName: activeName,
          text: msgText,
        },
      });
      if (error) throw new Error(error.message || 'Failed to send via WhatsApp Cloud API');
      if (data?.error) throw new Error(data.error);

      setLiveMessages((prev) => [
        ...prev,
        {
          id: `local-${Date.now()}`,
          phone: normalizedActivePhone,
          clientName: activeName,
          sender: 'admin',
          text: msgText,
          sentAt: new Date().toISOString(),
        },
      ]);
      setLiveReply('');
      toast('Sent via WhatsApp Cloud API!', 'success');
    } catch (error) {
      toast(error.message || 'Could not send WhatsApp message.', 'error');
    } finally {
      setSendingLive(false);
    }
  };

  const handleSendWhatsApp = async () => {
    const url = buildWhatsAppUrl(activePhone, messageText);
    if (!url) {
      toast('Please enter a valid WhatsApp phone number first.', 'error');
      return;
    }

    const win = window.open(url, '_blank', 'noopener,noreferrer');
    if (!win) {
      window.location.href = url;
    }

    try {
      const entry = await createRecord('whatsappLogs', {
        clientName: activeName,
        phone: normalizedActivePhone,
        email: selectedContact?.email || '',
        type: 'whatsapp_sent',
        message: messageText,
        sentAt: new Date().toISOString(),
      });
      setLogs((prev) => [entry, ...prev]);
    } catch {
      // non-blocking log
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setSavingNote(true);
    try {
      const entry = await createRecord('whatsappLogs', {
        clientName: activeName,
        phone: normalizedActivePhone,
        email: selectedContact?.email || '',
        type: 'note',
        message: noteText.trim(),
        sentAt: new Date().toISOString(),
      });
      setLogs((prev) => [entry, ...prev]);
      setNoteText('');
      toast('Interaction logged', 'success');
    } catch (error) {
      toast(`Could not save note: ${error.message}`, 'error');
    } finally {
      setSavingNote(false);
    }
  };

  // Quick reply: send a preset message directly via Cloud API
  const handleQuickReply = async (text) => {
    if (!normalizedActivePhone || !isCloudApiConnected) return;
    setSendingLive(true);
    try {
      const { data: { session } } = await getSupabase().auth.getSession();
      const res = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token || ''}`,
        },
        body: JSON.stringify({
          action: 'send',
          to: normalizedActivePhone,
          clientName: activeName,
          text,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to send');
      toast('Quick reply sent!', 'success');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setSendingLive(false);
    }
  };

  // Quotation: build message and send via Cloud API or copy
  const handleSendQuotation = async (e) => {
    e.preventDefault();
    const { service, description, price, validity, notes } = quotationForm;
    if (!service || !price) { toast('Service and price required', 'error'); return; }
    const lines = [
      `📋 *MUXX DIGITAL — QUOTATION*`,
      `━━━━━━━━━━━━━━━━`,
      `👤 *Client:* ${activeName}`,
      `🛠 *Service:* ${service}`,
      description ? `📝 *Details:* ${description}` : null,
      `💰 *Price:* LKR ${Number(price).toLocaleString('en-LK')}`,
      `⏳ *Valid for:* ${validity} days`,
      notes ? `📌 *Notes:* ${notes}` : null,
      `━━━━━━━━━━━━━━━━`,
      `To confirm, reply *YES* or contact us at https://muxx-digital.vercel.app`,
    ].filter(Boolean).join('\n');

    if (isCloudApiConnected && normalizedActivePhone) {
      setSendingLive(true);
      try {
        const sb = getSupabase();
        const { data, error } = await sb.functions.invoke('whatsapp-webhook', {
          body: { action: 'send', to: normalizedActivePhone, clientName: activeName, text: lines },
        });
        if (error) throw new Error(error.message || 'Failed to send');
        if (data?.error) throw new Error(data.error);
        toast('Quotation sent via WhatsApp!', 'success');
        setQuotationOpen(false);
        setQuotationForm({ service: '', description: '', price: '', validity: '7', notes: '' });
      } catch (error) {
        toast(error.message || 'Failed to send quotation', 'error');
      } finally {
        setSendingLive(false);
      }
    } else {
      // Fallback: copy to clipboard + open WhatsApp web
      await navigator.clipboard.writeText(lines).catch(() => {});
      const url = buildWhatsAppUrl(activePhone, lines);
      if (url) {
        const win = window.open(url, '_blank', 'noopener,noreferrer');
        if (!win) window.location.href = url;
      }
      toast('Quotation copied & WhatsApp opened!', 'success');
      setQuotationOpen(false);
    }
  };

  const persistSettings = async (nextSettings, closeTarget) => {
    const cleanPhone = formatWhatsAppNumber(nextSettings.displayPhone || nextSettings.phone);
    const updated = {
      businessName: nextSettings.businessName?.trim() || 'Muxx Digital',
      displayPhone: nextSettings.displayPhone?.trim() || '+94 77 296 4020',
      phone: cleanPhone || '94772964020',
      phoneNumberId: (nextSettings.phoneNumberId || '').trim(),
      accessToken: (nextSettings.accessToken || '').trim(),
      verifyToken: (nextSettings.verifyToken || 'muxx_webhook_verify_2024').trim(),
      aiEnabled: nextSettings.aiEnabled !== false,
      aiPrompt: (nextSettings.aiPrompt || DEFAULT_AI_PROMPT).trim(),
      geminiKey: (nextSettings.geminiKey || import.meta.env.VITE_GEMINI_API_KEY || '').trim(),
    };

    try {
      if (settingsRecordId) {
        await updateRecord('whatsappSettings', settingsRecordId, updated);
      } else {
        const created = await createRecord('whatsappSettings', updated);
        setSettingsRecordId(created.id);
      }
      setBusinessSettings(updated);
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
      if (closeTarget === 'settings') setSettingsModalOpen(false);
      if (closeTarget === 'ai') setAiModalOpen(false);
      toast('WhatsApp & AI Bot settings saved!', 'success');
    } catch (error) {
      toast(`Could not save settings: ${error.message}`, 'error');
    }
  };

  return (
    <div className="wa-hub-page animate-fade-in">
      {/* Top Header */}
      <div className="wa-hub-header">
        <div>
          <h1 className="page-title">
            <span className="wa-title-badge"><Phone size={20} /></span>
            WhatsApp Business Hub
          </h1>
          <p className="page-subtitle">
            Handle clients directly from the dashboard with Meta Cloud API, Gemini AI Auto-Reply, and quick templates.
          </p>
        </div>

        <div className="wa-header-actions">
          <div className="wa-connected-pill">
            <span className="wa-online-dot" />
            <span>{businessSettings.businessName}: {businessSettings.displayPhone}</span>
          </div>
          <button
            type="button"
            className={`btn wa-action-btn ${businessSettings.aiEnabled ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setSettingsForm(businessSettings);
              setAiModalOpen(true);
            }}
          >
            <Bot size={15} />
            <span>AI Bot: {businessSettings.aiEnabled ? 'ON' : 'OFF'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary wa-action-btn"
            onClick={() => {
              const nextQuickMode = !quickMode;
              setQuickMode(nextQuickMode);
              setMobileConversationOpen(nextQuickMode);
            }}
          >
            <Plus size={15} />
            <span>{quickMode ? 'Back to Clients' : 'Quick Number'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary wa-action-btn"
            onClick={() => {
              setSettingsForm(businessSettings);
              setSettingsModalOpen(true);
            }}
          >
            <Settings size={15} />
            <span>API &amp; Setup</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className={`wa-workspace glass-card ${mobileConversationOpen ? 'wa-mobile-conversation-open' : ''}`}>
        {/* Left: Client Directory */}
        <aside className="wa-sidebar">
          <div className="wa-sidebar-search">
            <Search size={15} className="wa-search-icon" />
            <input
              type="text"
              placeholder="Search name, phone, business..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="wa-filter-pills">
            {[
              { id: 'all', label: 'All' },
              { id: 'orders', label: 'Orders' },
              { id: 'pending', label: 'Payment Due' },
              { id: 'leads', label: 'Leads' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`wa-pill ${filterTab === tab.id ? 'active' : ''}`}
                onClick={() => setFilterTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="wa-contact-list">
            {loading ? (
              <div className="wa-empty-list">Loading clients...</div>
            ) : filteredContacts.length === 0 ? (
              <div className="wa-empty-list">No matching clients found.</div>
            ) : (
              filteredContacts.map((c) => {
                const isSelected = !quickMode && selectedKey === c.key;
                const dpColor = avatarColor(c.name || c.phone || 'C');
                const hasUnread = c.unreadCount > 0 && !isSelected;
                return (
                  <button
                    key={c.key}
                    type="button"
                    className={`wa-contact-item ${isSelected ? 'selected' : ''} ${hasUnread ? 'has-unread' : ''}`}
                    onClick={() => {
                      setQuickMode(false);
                      setSelectedKey(c.key);
                      setMobileConversationOpen(true);
                    }}
                  >
                    <div className="wa-contact-avatar" style={{ background: dpColor }}>
                      {c.avatarUrl ? (
                        <img src={c.avatarUrl} alt={c.name} className="wa-avatar-img" />
                      ) : (
                        (c.name || 'C').charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="wa-contact-meta">
                      <div className="wa-contact-top">
                        <span className={`wa-contact-name ${hasUnread ? 'bold' : ''}`}>{c.name}</span>
                        <span className={`wa-contact-time ${hasUnread ? 'unread' : ''}`}>
                          {c.lastMsg ? formatMsgTime(c.lastMsg.sentAt || c.lastMsg.created_at) : ''}
                        </span>
                      </div>
                      <div className="wa-contact-bottom">
                        <span className="wa-contact-sub">
                          {c.lastMsg ? (
                            <>
                              {(c.lastMsg.sender === 'admin' || c.lastMsg.sender === 'ai') && (
                                <span className="wa-sidebar-tick">✓✓ </span>
                              )}
                              {(c.lastMsg.text || '').slice(0, 32) + ((c.lastMsg.text || '').length > 32 ? '…' : '')}
                            </>
                          ) : (
                            c.phone || c.email || 'No phone number'
                          )}
                        </span>
                        {hasUnread ? (
                          <span className="wa-unread-badge">{c.unreadCount}</span>
                        ) : c.pendingPayment ? (
                          <span className="wa-mini-tag warn">Due</span>
                        ) : null}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right: Active Client Workspace */}
        <section className="wa-main">
          <button
            type="button"
            className="wa-mobile-back"
            onClick={() => {
              setQuickMode(false);
              setMobileConversationOpen(false);
            }}
          >
            <ArrowLeft size={16} />
            <span>All clients</span>
          </button>
          {!quickMode && !selectedContact ? (
            <div className="wa-empty-main">
              <MessageSquare size={40} />
              <h3>Select a client to handle on WhatsApp</h3>
              <p>Pick any client from the left or click &ldquo;Quick Number&rdquo; to message a new contact.</p>
            </div>
          ) : (
            <>
              {/* Client Summary Header */}
              <div className="wa-client-header">
                {quickMode ? (
                  <div className="wa-quick-inputs">
                    <div className="wa-quick-field">
                      <label>Client Name</label>
                      <input
                        type="text"
                        className="input-field"
                        placeholder="e.g. Kasun Perera"
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                      />
                    </div>
                    <div className="wa-quick-field">
                      <label>WhatsApp Number (LK or Intl)</label>
                      <input
                        type="text"
                        className="input-field"
                        placeholder="e.g. +94 77 296 4020"
                        value={customPhone}
                        onChange={(e) => setCustomPhone(e.target.value)}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="wa-client-identity">
                    <div
                      className="wa-client-avatar-lg"
                      style={{ background: avatarColor(selectedContact.name || selectedContact.phone || 'C') }}
                    >
                      {selectedContact.avatarUrl ? (
                        <img src={selectedContact.avatarUrl} alt={selectedContact.name} className="wa-avatar-img" />
                      ) : (
                        (selectedContact.name || 'C').charAt(0).toUpperCase()
                      )}
                    </div>
                    <div>
                      <div className="wa-client-name-row">
                        <h2>{selectedContact.name}</h2>
                        {selectedContact.sources.map((src) => (
                          <span key={src} className="wa-source-tag">{src}</span>
                        ))}
                      </div>
                      <div className="wa-client-details">
                        {selectedContact.businessName && (
                          <span><Building2 size={13} /> {selectedContact.businessName}</span>
                        )}
                        {selectedContact.phone ? (
                          <span><Phone size={13} /> {selectedContact.phone}</span>
                        ) : (
                          <span className="wa-missing-phone">No WhatsApp number saved</span>
                        )}
                        {selectedContact.email && <span>{selectedContact.email}</span>}
                      </div>
                    </div>
                  </div>
                )}

                <div className="wa-client-quick-links">
                  <div className="wa-mode-switch">
                    <button
                      type="button"
                      className={`wa-mode-btn ${workspaceMode === 'live' ? 'active' : ''}`}
                      onClick={() => setWorkspaceMode('live')}
                    >
                      Live Inbox
                    </button>
                    <button
                      type="button"
                      className={`wa-mode-btn ${workspaceMode === 'templates' ? 'active' : ''}`}
                      onClick={() => setWorkspaceMode('templates')}
                    >
                      Templates
                    </button>
                  </div>
                  {!quickMode && selectedContact && (
                    <>
                      <Link to="/dashboard/client-chats" className="btn btn-secondary wa-sm-btn">
                        <MessageSquare size={14} />
                        <span>Web Chat</span>
                      </Link>
                      <Link to="/dashboard/orders" className="btn btn-secondary wa-sm-btn">
                        <Package size={14} />
                        <span>Orders ({selectedContact.orders.length})</span>
                      </Link>
                    </>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary wa-sm-btn wa-close-chat-btn"
                    onClick={() => {
                      setQuickMode(false);
                      setSelectedKey('');
                      setMobileConversationOpen(false);
                    }}
                    title="Close chat"
                  >
                    <X size={14} />
                    <span>Close</span>
                  </button>
                </div>
              </div>

              {/* Latest Order Snapshot */}
              {!quickMode && activeLatestOrder && (
                <div className="wa-order-banner">
                  <div className="wa-order-info">
                    <Package size={15} className="wa-order-icon" />
                    <span>
                      Latest Order: <strong>{activeLatestOrder.packageName}</strong>
                      {' · '}Status: <strong>{activeLatestOrder.status || 'Active'}</strong>
                      {' · '}Advance: <strong>{activeLatestOrder.advancePaymentStatus || 'Pending'}</strong>
                      {activeLatestOrder.balanceAmount > 0 && (
                        <> · Balance: <strong>{formatLkr(activeLatestOrder.balanceAmount)}</strong> ({activeLatestOrder.balancePaymentStatus || 'Unpaid'})</>
                      )}
                    </span>
                  </div>
                </div>
              )}

              {workspaceMode === 'live' ? (
                <div className="wa-live-inbox">
                  {!isCloudApiConnected && (
                    <div className="wa-api-notice">
                      <span>
                        Meta Cloud API not connected yet — add your <strong>Phone Number ID</strong> &amp; <strong>Access Token</strong> in{' '}
                        <button type="button" className="wa-inline-link" onClick={() => setSettingsModalOpen(true)}>
                          API &amp; Setup
                        </button>{' '}
                        to send/receive messages directly here, or switch to <strong>Templates</strong> for free 1-click WhatsApp Web sending.
                      </span>
                    </div>
                  )}

                  <div className="wa-thread-wrap">
                    <div className="wa-thread-box" ref={threadBoxRef} onScroll={handleThreadScroll}>
                      {activeLiveThread.length === 0 ? (
                        <div className="wa-empty-thread">
                          <Bot size={28} />
                          <p>No live Cloud API messages with {activeName} yet.</p>
                        </div>
                      ) : (
                        activeLiveThread.map((msg, idx) => {
                          const isClient = msg.sender === 'client';
                          const isLast = idx === activeLiveThread.length - 1;
                          const isOutgoing = !isClient;
                          const senderLabel = isClient ? activeName : msg.sender === 'ai' ? '🤖 Muxx AI' : 'Admin';
                          const clientDpColor = avatarColor(activeName);
                          return (
                            <div key={msg.id} className={`wa-bubble-row ${isClient ? 'incoming' : 'outgoing'}`}>
                              {isClient && (
                                <div className="wa-bubble-dp" style={{ background: clientDpColor }}>
                                  {selectedContact?.avatarUrl ? (
                                    <img src={selectedContact.avatarUrl} alt={activeName} className="wa-avatar-img" />
                                  ) : (
                                    (activeName || 'C').charAt(0).toUpperCase()
                                  )}
                                </div>
                              )}
                              <div className={`wa-bubble ${isClient ? 'incoming' : 'outgoing'}`}>
                                <div className="wa-bubble-meta">
                                  <span>{senderLabel}</span>
                                  <span>{msg.sentAt ? new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                                </div>
                                <p>{msg.text}</p>
                                {isOutgoing && (
                                  <div className="wa-seen-tick">
                                    <span className="wa-tick seen">{isLast ? '✓✓ Seen' : '✓✓'}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {showScrollBtn && (
                      <button
                        type="button"
                        className={`wa-scroll-bottom-btn ${newBelowCount > 0 ? 'has-new' : ''}`}
                        onClick={() => scrollToBottom(true)}
                        title="Scroll to latest message"
                      >
                        {newBelowCount > 0 && (
                          <span className="wa-scroll-new-badge">{newBelowCount} new</span>
                        )}
                        <ChevronDown size={16} />
                      </button>
                    )}
                  </div>

                  {/* Quick Replies Bar */}
                  <div className="wa-quick-replies-section">
                    <button
                      type="button"
                      className="wa-quick-replies-toggle"
                      onClick={() => setQuickRepliesOpen((v) => !v)}
                    >
                      <Zap size={13} />
                      <span>Quick Replies</span>
                      {quickRepliesOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>
                    <button
                      type="button"
                      className="wa-quotation-btn"
                      onClick={() => {
                        setQuotationForm({ service: '', description: '', price: '', validity: '7', notes: '' });
                        setQuotationOpen(true);
                      }}
                    >
                      <FileText size={13} />
                      <span>Send Quotation</span>
                    </button>
                  </div>

                  {quickRepliesOpen && (
                    <div className="wa-quick-replies-grid">
                      {[
                        { label: '👋 Greeting', text: `Hi ${activeName}! 👋 Welcome to Muxx Digital. How can I help you today?` },
                        { label: '🛠 Services', text: `Here are our services at Muxx Digital:\n\n🎨 Graphic Design\n🎬 Video Editing\n💻 Web Development\n🖥 UI/UX Design\n🏷 Brand Identity\n📸 Videography\n\nWhich service are you interested in? 😊` },
                        { label: '💰 Pricing', text: `Check our full pricing & packages at:\n👉 https://muxx-digital.vercel.app/pricing\n\nOr let me know what you need and I'll send you a custom quote! 📋` },
                        { label: '📋 Portfolio', text: `Check out our portfolio & recent work:\n👉 https://muxx-digital.vercel.app\n\nFeel free to browse and let us know what style you prefer! 🎨` },
                        { label: '⏱ Timeline', text: `Our typical turnaround times:\n• Logo/Brand: 3–5 days\n• Web Design: 7–14 days\n• Video Edit: 2–4 days\n• Full Branding: 7–10 days\n\nUrgent? Let us know! ⚡` },
                        { label: '✅ Confirm Order', text: `To confirm your order:\n1️⃣ Share your project brief\n2️⃣ Confirm the package\n3️⃣ Make the advance payment\n\nWe'll get started right away! 🚀` },
                        { label: '💳 Payment Info', text: `Payment options:\n🏦 Bank Transfer (details on request)\n📱 Dialog/Hutch eZ Cash\n💳 Card via our website\n\nAdvance payment required to start. 😊` },
                        { label: '🙏 Thank You', text: `Thank you ${activeName}! 🙏 We appreciate your trust in Muxx Digital. We'll keep you updated throughout the process! 😊` },
                      ].map((qr) => (
                        <button
                          key={qr.label}
                          type="button"
                          className="wa-qr-chip"
                          onClick={() => {
                            if (isCloudApiConnected && normalizedActivePhone) {
                              void handleQuickReply(qr.text);
                            } else {
                              setLiveReply(qr.text);
                              setQuickRepliesOpen(false);
                            }
                          }}
                        >
                          {qr.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleSendCloudApi} className="wa-live-composer">
                    <input
                      type="text"
                      className="input-field"
                      placeholder={isCloudApiConnected
                        ? `Reply to ${activeName} via WhatsApp Cloud API...`
                        : 'Connect Meta Cloud API in API & Setup to reply directly...'}
                      value={liveReply}
                      onChange={(e) => setLiveReply(e.target.value)}
                      disabled={!isCloudApiConnected || !normalizedActivePhone}
                    />
                    <button
                      type="submit"
                      className="btn wa-send-btn"
                      disabled={sendingLive || !isCloudApiConnected || !normalizedActivePhone || !liveReply.trim()}
                    >
                      <Send size={15} />
                      <span>{sendingLive ? 'Sending...' : 'Send Reply'}</span>
                    </button>
                  </form>
                </div>
              ) : (
                <>
                  {/* Smart Templates */}
                  <div className="wa-templates-section">
                    <div className="wa-section-label">Quick Message Templates</div>
                    <div className="wa-templates-grid">
                      {WHATSAPP_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          className={`wa-template-chip ${activeTemplateId === tpl.id ? 'active' : ''}`}
                          onClick={() => setActiveTemplateId(tpl.id)}
                        >
                          {tpl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Composer */}
                  <div className="wa-composer">
                    <textarea
                      rows={5}
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Write your WhatsApp message here..."
                    />
                    <div className="wa-composer-actions">
                      <span className="wa-number-preview">
                        {normalizedActivePhone
                          ? `Sending to: +${normalizedActivePhone}`
                          : 'Enter or select a valid phone number'}
                      </span>
                      <div className="wa-composer-btns">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={handleCopyMessage}
                        >
                          {copied ? <Check size={15} /> : <Copy size={15} />}
                          <span>{copied ? 'Copied' : 'Copy Text'}</span>
                        </button>
                        <button
                          type="button"
                          className="btn wa-send-btn"
                          onClick={handleSendWhatsApp}
                          disabled={!normalizedActivePhone || !messageText.trim()}
                        >
                          <Send size={15} />
                          <span>Send via WhatsApp Business</span>
                          <ExternalLink size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}

            </>
          )}
        </section>
      </div>

      {/* Business & Meta Cloud API Settings Modal */}
      {settingsModalOpen && (
        <div className="wa-modal-overlay" onClick={() => setSettingsModalOpen(false)}>
          <div className="wa-settings-modal glass-card animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="wa-modal-header">
              <h3>WhatsApp Business &amp; Cloud API</h3>
              <button type="button" className="wa-modal-close" onClick={() => setSettingsModalOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void persistSettings(settingsForm, 'settings');
              }}
              className="wa-settings-form"
            >
              <div className="input-group">
                <label className="input-label">Business Display Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={settingsForm.businessName || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, businessName: e.target.value })}
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">WhatsApp Business Number</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="+94 77 296 4020"
                  value={settingsForm.displayPhone || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, displayPhone: e.target.value })}
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Meta Phone Number ID</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. 1590412660811994"
                  value={settingsForm.phoneNumberId || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, phoneNumberId: e.target.value })}
                />
              </div>
              <div className="input-group">
                <label className="input-label">Meta Access Token</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="EAA..."
                  value={settingsForm.accessToken || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, accessToken: e.target.value })}
                />
              </div>
              <div className="input-group">
                <label className="input-label">Webhook Callback URL (Paste in Meta)</label>
                <div className="wa-copy-row">
                  <input type="text" className="input-field" value={WEBHOOK_URL} readOnly />
                  <button type="button" className="btn btn-secondary" onClick={handleCopyWebhook}>
                    {copiedWebhook ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Webhook Verify Token</label>
                <input
                  type="text"
                  className="input-field"
                  value={settingsForm.verifyToken || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, verifyToken: e.target.value })}
                />
              </div>
              <div className="input-group">
                <label className="input-label">Gemini API Key (for AI Auto-Reply)</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="AIza... or AQ.Ab8..."
                  value={settingsForm.geminiKey || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, geminiKey: e.target.value })}
                />
                <small className="wa-help-text">Required for Gemini AI auto-reply to work.</small>
              </div>
              <div className="wa-modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setSettingsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Connection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Bot Training Modal */}
      {aiModalOpen && (
        <div className="wa-modal-overlay" onClick={() => setAiModalOpen(false)}>
          <div className="wa-settings-modal wa-ai-modal glass-card animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="wa-modal-header">
              <h3>WhatsApp AI Bot Training</h3>
              <button type="button" className="wa-modal-close" onClick={() => setAiModalOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void persistSettings(settingsForm, 'ai');
              }}
              className="wa-settings-form"
            >
              <label className="wa-toggle-row">
                <input
                  type="checkbox"
                  checked={Boolean(settingsForm.aiEnabled)}
                  onChange={(e) => setSettingsForm({ ...settingsForm, aiEnabled: e.target.checked })}
                />
                <span>Enable Gemini AI Auto-Reply for incoming WhatsApp messages</span>
              </label>

              <div className="input-group">
                <label className="input-label">AI Bot Instructions &amp; Business Knowledge</label>
                <textarea
                  rows={8}
                  className="input-field wa-ai-textarea"
                  value={settingsForm.aiPrompt || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, aiPrompt: e.target.value })}
                  placeholder="Train your AI bot with your services, prices, tone, and rules..."
                />
                <small className="wa-help-text">
                  The AI Bot automatically replies in English, Sinhala, or Singlish based on what the client sends.
                </small>
              </div>

              <div className="wa-modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setAiModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save AI Training
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quotation Builder Modal */}
      {quotationOpen && (
        <div className="wa-modal-overlay" onClick={() => setQuotationOpen(false)}>
          <div className="wa-settings-modal wa-quotation-modal glass-card animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="wa-modal-header">
              <h3><FileText size={16} /> Send Quotation to {activeName}</h3>
              <button type="button" className="wa-modal-close" onClick={() => setQuotationOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSendQuotation} className="wa-settings-form">

              <div className="wa-quotation-preview">
                <span>📋 MUXX DIGITAL — QUOTATION</span>
                <span>Client: <strong>{activeName}</strong></span>
              </div>

              <div className="wa-quotation-grid">
                <div className="input-group">
                  <label className="input-label">Service / Product *</label>
                  <select
                    className="input-field"
                    value={quotationForm.service}
                    onChange={(e) => setQuotationForm({ ...quotationForm, service: e.target.value })}
                    required
                  >
                    <option value="">— Select service —</option>
                    <option>Logo Design</option>
                    <option>Brand Identity Package</option>
                    <option>Social Media Post Design</option>
                    <option>Flyer / Banner Design</option>
                    <option>Business Card Design</option>
                    <option>Website Design & Development</option>
                    <option>UI/UX Design</option>
                    <option>Video Editing</option>
                    <option>Promotional Video</option>
                    <option>Reels / Short Video</option>
                    <option>Videography</option>
                    <option>Custom Package</option>
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label">Price (LKR) *</label>
                  <input
                    type="number"
                    className="input-field"
                    placeholder="e.g. 15000"
                    min="0"
                    value={quotationForm.price}
                    onChange={(e) => setQuotationForm({ ...quotationForm, price: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Project Details / Scope</label>
                <textarea
                  rows={3}
                  className="input-field"
                  placeholder="e.g. 2 logo concepts, 3 revisions, source files included..."
                  value={quotationForm.description}
                  onChange={(e) => setQuotationForm({ ...quotationForm, description: e.target.value })}
                />
              </div>

              <div className="wa-quotation-grid">
                <div className="input-group">
                  <label className="input-label">Valid For (days)</label>
                  <select
                    className="input-field"
                    value={quotationForm.validity}
                    onChange={(e) => setQuotationForm({ ...quotationForm, validity: e.target.value })}
                  >
                    <option value="3">3 days</option>
                    <option value="7">7 days</option>
                    <option value="14">14 days</option>
                    <option value="30">30 days</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">Extra Notes</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. 50% advance required"
                    value={quotationForm.notes}
                    onChange={(e) => setQuotationForm({ ...quotationForm, notes: e.target.value })}
                  />
                </div>
              </div>

              {quotationForm.service && quotationForm.price && (
                <div className="wa-quotation-message-preview">
                  <div className="wa-qp-label">Message Preview</div>
                  <pre className="wa-qp-text">{[
                    `📋 *MUXX DIGITAL — QUOTATION*`,
                    `━━━━━━━━━━━━━━━━`,
                    `👤 *Client:* ${activeName}`,
                    `🛠 *Service:* ${quotationForm.service}`,
                    quotationForm.description ? `📝 *Details:* ${quotationForm.description}` : null,
                    `💰 *Price:* LKR ${Number(quotationForm.price || 0).toLocaleString('en-LK')}`,
                    `⏳ *Valid for:* ${quotationForm.validity} days`,
                    quotationForm.notes ? `📌 *Notes:* ${quotationForm.notes}` : null,
                    `━━━━━━━━━━━━━━━━`,
                    `To confirm, reply *YES* or visit https://muxx-digital.vercel.app`,
                  ].filter(Boolean).join('\n')}</pre>
                </div>
              )}

              <div className="wa-modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setQuotationOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={sendingLive}>
                  <Send size={14} />
                  {sendingLive ? 'Sending...' : isCloudApiConnected && normalizedActivePhone ? 'Send via WhatsApp' : 'Copy & Open WhatsApp'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
