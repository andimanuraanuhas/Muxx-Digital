import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  MessageSquare, Search, Send, Copy, Check, Phone, Building2,
  ExternalLink, Settings, Plus, Clock, Package, Sparkles, X, UserCheck
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';
import { createRecord, listRecords, updateRecord } from '../../services/supabaseRecords';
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

function formatLkr(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return 'LKR 0';
  return `LKR ${num.toLocaleString('en-LK')}`;
}

export default function WhatsAppHub() {
  const { toast } = useModal();
  const [searchParams] = useSearchParams();
  const initialPhone = searchParams.get('phone') || '';
  const initialName = searchParams.get('name') || '';

  const [contacts, setContacts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'orders' | 'pending' | 'leads'
  const [selectedKey, setSelectedKey] = useState('');

  // Quick custom number mode
  const [quickMode, setQuickMode] = useState(Boolean(initialPhone));
  const [customPhone, setCustomPhone] = useState(initialPhone);
  const [customName, setCustomName] = useState(initialName);

  // Message composer
  const [activeTemplateId, setActiveTemplateId] = useState('welcome');
  const [messageText, setMessageText] = useState('');
  const [copied, setCopied] = useState(false);

  // Interaction note
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // Business WhatsApp Settings
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [businessSettings, setBusinessSettings] = useState(() => {
    try {
      const cached = localStorage.getItem(SETTINGS_STORAGE_KEY);
      return cached ? JSON.parse(cached) : DEFAULT_BUSINESS_WHATSAPP;
    } catch {
      return DEFAULT_BUSINESS_WHATSAPP;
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
        const merged = { ...DEFAULT_BUSINESS_WHATSAPP, ...latest };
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

      // Build unified contact directory keyed by normalized phone or email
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

    return () => {
      active = false;
    };
  }, [initialPhone]);

  const enrichedContacts = useMemo(() => {
    return contacts.map((c) => {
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
      return {
        ...c,
        orders: clientOrders,
        latestOrder: clientOrders[0] || null,
        pendingPayment,
      };
    });
  }, [contacts, orders]);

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

  // Populate composer when contact or template changes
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

  const clientLogs = useMemo(() => {
    const targetPhone = formatWhatsAppNumber(activePhone);
    const targetEmail = selectedContact?.email?.toLowerCase() || '';
    return logs.filter((log) => {
      const logPhone = formatWhatsAppNumber(log.phone);
      if (targetPhone && logPhone && targetPhone === logPhone) return true;
      if (targetEmail && log.email && targetEmail === log.email.toLowerCase()) return true;
      return false;
    });
  }, [logs, activePhone, selectedContact]);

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

  const handleSendWhatsApp = async () => {
    const url = buildWhatsAppUrl(activePhone, messageText);
    if (!url) {
      toast('Please enter a valid WhatsApp phone number first.', 'error');
      return;
    }

    window.open(url, '_blank', 'noopener,noreferrer');

    try {
      const entry = await createRecord('whatsappLogs', {
        clientName: activeName,
        phone: formatWhatsAppNumber(activePhone),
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
        phone: formatWhatsAppNumber(activePhone),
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

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const cleanPhone = formatWhatsAppNumber(settingsForm.displayPhone || settingsForm.phone);
    const updated = {
      businessName: settingsForm.businessName.trim() || 'Muxx Digital',
      displayPhone: settingsForm.displayPhone.trim() || '+94 77 296 4020',
      phone: cleanPhone || '94772964020',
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
      setSettingsModalOpen(false);
      toast('WhatsApp Business settings saved!', 'success');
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
            Manage clients, send order &amp; payment updates, and log WhatsApp Business follow-ups from one place.
          </p>
        </div>

        <div className="wa-header-actions">
          <div className="wa-connected-pill">
            <span className="wa-online-dot" />
            <span>{businessSettings.businessName}: {businessSettings.displayPhone}</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary wa-action-btn"
            onClick={() => {
              setQuickMode((v) => !v);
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
            <span>Business Setup</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="wa-workspace glass-card">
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
                return (
                  <button
                    key={c.key}
                    type="button"
                    className={`wa-contact-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      setQuickMode(false);
                      setSelectedKey(c.key);
                    }}
                  >
                    <div className="wa-contact-avatar">
                      {(c.name || 'C').charAt(0).toUpperCase()}
                    </div>
                    <div className="wa-contact-meta">
                      <div className="wa-contact-top">
                        <span className="wa-contact-name">{c.name}</span>
                        {c.pendingPayment && (
                          <span className="wa-mini-tag warn">Due</span>
                        )}
                        {!c.pendingPayment && c.orders.length > 0 && (
                          <span className="wa-mini-tag ok">{c.orders.length} Ord</span>
                        )}
                      </div>
                      <div className="wa-contact-sub">
                        {c.phone ? c.phone : (c.email || 'No phone number')}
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
                        placeholder="e.g. 077 123 4567"
                        value={customPhone}
                        onChange={(e) => setCustomPhone(e.target.value)}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="wa-client-identity">
                    <div className="wa-client-avatar-lg">
                      {(selectedContact.name || 'C').charAt(0).toUpperCase()}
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

                {!quickMode && selectedContact && (
                  <div className="wa-client-quick-links">
                    <Link to="/dashboard/client-chats" className="btn btn-secondary wa-sm-btn">
                      <MessageSquare size={14} />
                      <span>Web Chat</span>
                    </Link>
                    <Link to="/dashboard/orders" className="btn btn-secondary wa-sm-btn">
                      <Package size={14} />
                      <span>Orders ({selectedContact.orders.length})</span>
                    </Link>
                  </div>
                )}
              </div>

              {/* Latest Order Snapshot */}
              {!quickMode && activeLatestOrder && (
                <div className="wa-order-banner">
                  <div className="wa-order-info">
                    <Sparkles size={15} className="wa-order-icon" />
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
                    {formatWhatsAppNumber(activePhone)
                      ? `Sending to: +${formatWhatsAppNumber(activePhone)}`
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
                      disabled={!formatWhatsAppNumber(activePhone) || !messageText.trim()}
                    >
                      <Send size={15} />
                      <span>Send via WhatsApp Business</span>
                      <ExternalLink size={13} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Interaction History & Follow-up Notes */}
              <div className="wa-history-section">
                <div className="wa-section-label">
                  <Clock size={14} />
                  <span>Client Follow-up &amp; WhatsApp Log ({clientLogs.length})</span>
                </div>

                <form onSubmit={handleAddNote} className="wa-note-form">
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Add a call/WhatsApp follow-up note (e.g. Client confirmed design, paying Friday)..."
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary" disabled={savingNote || !noteText.trim()}>
                    <UserCheck size={15} />
                    <span>Log Note</span>
                  </button>
                </form>

                <div className="wa-logs-list">
                  {clientLogs.length === 0 ? (
                    <div className="wa-no-logs">No WhatsApp messages or notes logged for this client yet.</div>
                  ) : (
                    clientLogs.map((log) => (
                      <div key={log.id} className="wa-log-item">
                        <div className="wa-log-meta">
                          <span className={`wa-log-type ${log.type === 'whatsapp_sent' ? 'sent' : 'note'}`}>
                            {log.type === 'whatsapp_sent' ? 'WhatsApp Sent' : 'Admin Note'}
                          </span>
                          <span className="wa-log-time">
                            {log.sentAt ? new Date(log.sentAt).toLocaleString() : ''}
                          </span>
                        </div>
                        <p className="wa-log-msg">{log.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Business Settings Modal */}
      {settingsModalOpen && (
        <div className="wa-modal-overlay" onClick={() => setSettingsModalOpen(false)}>
          <div className="wa-settings-modal glass-card animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="wa-modal-header">
              <h3>WhatsApp Business Connection</h3>
              <button type="button" className="wa-modal-close" onClick={() => setSettingsModalOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveSettings} className="wa-settings-form">
              <div className="input-group">
                <label className="input-label">Business Display Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={settingsForm.businessName}
                  onChange={(e) => setSettingsForm({ ...settingsForm, businessName: e.target.value })}
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Connected WhatsApp Business Number</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="+94 77 296 4020"
                  value={settingsForm.displayPhone}
                  onChange={(e) => setSettingsForm({ ...settingsForm, displayPhone: e.target.value })}
                  required
                />
                <small className="wa-help-text">
                  Ensure you are signed into this WhatsApp Business account on WhatsApp Desktop or web.whatsapp.com for instant 1-click messaging.
                </small>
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
    </div>
  );
}
