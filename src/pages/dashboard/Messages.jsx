import { useState } from 'react';
import {
  MessageSquare, Mail, Phone, Calendar, Sparkles,
  Send, Check, Copy, Trash2, User, Clock
} from 'lucide-react';
import { askGemini } from '../../ai';
import { useModal } from '../../context/ModalContext';
import './Messages.css';

const INITIAL_MESSAGES = [
  {
    id: 1,
    name: 'Kasun Lakshan',
    email: 'kasun@apextech.lk',
    phone: '+94 77 982 1234',
    service: 'Web Development',
    budget: '$1,000 - $5,000',
    date: '2026-10-18',
    message: 'Hello Muxx Digital! We need a modern, high-converting e-commerce web application with payment gateway integration for our clothing brand in Colombo. Please share your availability and quote.',
    status: 'New'
  },
  {
    id: 2,
    name: 'Tharindu Dilshan',
    email: 'tharindu@creativestudios.com',
    phone: '+94 71 456 7890',
    service: 'Video Editing',
    budget: '$500 - $1,000',
    date: '2026-10-17',
    message: 'We are seeking an ongoing video editor for 8-10 YouTube reels and long-form tech reviews per month. We love your visual style!',
    status: 'Replied'
  },
  {
    id: 3,
    name: 'Sara Miller',
    email: 'sara@fintechglobal.co',
    phone: '+1 415 555 2671',
    service: 'UI/UX Design',
    budget: '$5,000+',
    date: '2026-10-16',
    message: 'We require a complete mobile app Figma design system and wireframe prototype for our upcoming fintech wallet app.',
    status: 'New'
  }
];

export default function Messages() {
  const { confirm, toast } = useModal();
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('muxx_messages');
    return saved ? JSON.parse(saved) : INITIAL_MESSAGES;
  });

  const [selectedMessage, setSelectedMessage] = useState(messages[0] || null);
  const [aiDraft, setAiDraft] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSelectMessage = (msg) => {
    setSelectedMessage(msg);
    setAiDraft('');
    setCopied(false);
  };

  const handleDeleteMessage = async (id, senderName = 'this inquiry') => {
    const ok = await confirm({
      title: 'Delete Inquiry?',
      message: `Are you sure you want to delete the inquiry from "${senderName}"? This record will be permanently removed.`,
      confirmText: 'Delete Inquiry',
      cancelText: 'Keep Inquiry',
      variant: 'danger',
    });

    if (ok) {
      const remaining = messages.filter((m) => m.id !== id);
      setMessages(remaining);
      localStorage.setItem('muxx_messages', JSON.stringify(remaining));
      if (selectedMessage?.id === id) {
        setSelectedMessage(remaining[0] || null);
      }
      toast('Inquiry deleted successfully', 'success');
    }
  };

  const handleGenerateReply = async () => {
    if (!selectedMessage || isGeneratingAi) return;

    setIsGeneratingAi(true);
    setAiDraft('');
    try {
      const prompt = `Draft a warm, highly professional client reply for Muxx Digital to the following inquiry:
Client: ${selectedMessage.name}
Service: ${selectedMessage.service}
Budget: ${selectedMessage.budget}
Client Message: "${selectedMessage.message}"
Include: Thanking them, confirming our expertise in ${selectedMessage.service}, and inviting them to a 15-minute discovery call or WhatsApp chat.`;

      const reply = await askGemini(prompt, 'admin');
      setAiDraft(reply);
    } catch {
      setAiDraft('Unable to generate AI reply right now. Please verify your connection.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleCopyDraft = () => {
    if (!aiDraft) return;
    navigator.clipboard.writeText(aiDraft);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="admin-messages-page">
      {/* Header */}
      <div className="messages-header">
        <div>
          <h1 className="messages-page-title">Client Inquiries & Leads</h1>
          <p className="messages-page-subtitle">
            Website contact inquiries, lead qualifying, and AI-assisted responses.
          </p>
        </div>
      </div>

      <div className="messages-layout-grid">
        {/* Messages List Column */}
        <div className="messages-list-panel glass-card">
          <div className="messages-list-header">
            <h3>Inbox ({messages.length})</h3>
          </div>

          <div className="messages-scroll-area">
            {messages.map((m) => (
              <div
                key={m.id}
                onClick={() => handleSelectMessage(m)}
                className={`message-item-card ${
                  selectedMessage?.id === m.id ? 'message-item-active' : ''
                }`}
              >
                <div className="msg-item-top">
                  <span className="msg-item-name">{m.name}</span>
                  <span
                    className={`badge ${
                      m.status === 'New' ? 'badge-pink' : 'badge-green'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
                <div className="msg-item-service">{m.service}</div>
                <p className="msg-item-preview">{m.message}</p>
                <div className="msg-item-footer">
                  <span className="msg-item-date">{m.date}</span>
                  <span className="msg-item-budget">{m.budget}</span>
                </div>
              </div>
            ))}

            {messages.length === 0 && (
              <div className="empty-inbox">
                <MessageSquare size={36} />
                <p>No inquiries yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Selected Message Detail Column */}
        {selectedMessage ? (
          <div className="message-detail-panel glass-card">
            {/* Header info */}
            <div className="detail-top-row">
              <div className="detail-sender-info">
                <div className="avatar sender-avatar">
                  {selectedMessage.name.charAt(0)}
                </div>
                <div>
                  <h2 className="detail-sender-name">{selectedMessage.name}</h2>
                  <div className="detail-meta-row">
                    <a href={`mailto:${selectedMessage.email}`} className="detail-link">
                      <Mail size={13} /> {selectedMessage.email}
                    </a>
                    {selectedMessage.phone && (
                      <a href={`tel:${selectedMessage.phone}`} className="detail-link">
                        <Phone size={13} /> {selectedMessage.phone}
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="detail-actions">
                <button
                  className="delete-msg-btn"
                  onClick={() => handleDeleteMessage(selectedMessage.id, selectedMessage.name)}
                  title="Delete inquiry"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            {/* Badges */}
            <div className="detail-badge-strip">
              <span className="category-pill">{selectedMessage.service}</span>
              <span className="category-pill">Budget: {selectedMessage.budget}</span>
              <span className="category-pill">Received: {selectedMessage.date}</span>
            </div>

            {/* Message Body */}
            <div className="detail-message-body">
              <h4 className="detail-body-label">Client Inquiry Details:</h4>
              <p className="detail-body-text">{selectedMessage.message}</p>
            </div>

            {/* AI Response Generator Box */}
            <div className="ai-reply-box glass-card">
              <div className="ai-reply-header">
                <div className="ai-header-left">
                  <Sparkles size={16} color="#c084fc" />
                  <strong>AI Smart Reply Assistant</strong>
                </div>
                <button
                  onClick={handleGenerateReply}
                  className="btn btn-primary btn-sm"
                  disabled={isGeneratingAi}
                >
                  {isGeneratingAi ? (
                    <div className="spinner"></div>
                  ) : (
                    <>
                      <Sparkles size={14} />
                      Generate AI Reply
                    </>
                  )}
                </button>
              </div>

              {aiDraft && (
                <div className="ai-draft-content animate-fade-in">
                  <div className="ai-draft-text">{aiDraft}</div>
                  <div className="draft-actions">
                    <button
                      onClick={handleCopyDraft}
                      className="btn btn-secondary btn-sm"
                    >
                      {copied ? (
                        <>
                          <Check size={14} color="#34d399" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy size={14} /> Copy to Clipboard
                        </>
                      )}
                    </button>
                    <a
                      href={`mailto:${selectedMessage.email}?subject=Regarding your inquiry at Muxx Digital&body=${encodeURIComponent(
                        aiDraft
                      )}`}
                      className="btn btn-primary btn-sm"
                    >
                      <Send size={14} /> Send via Email
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="no-message-selected glass-card">
            <MessageSquare size={48} className="empty-icon" />
            <h3>Select an inquiry to view details</h3>
          </div>
        )}
      </div>
    </div>
  );
}
