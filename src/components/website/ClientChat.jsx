import { useEffect, useRef, useState } from 'react';
import { ArrowRight, MessageCircle, Send, ShieldCheck, Zap } from 'lucide-react';
import { sendClientChatMessage, subscribeToClientChatMessages } from '../../services/clientChatsService';
import './ClientChat.css';

function formatMessageTime(value) {
  if (!value) return 'Sending...';
  const date = value?.toDate ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export default function ClientChat({ clientId, clientName, clientEmail, supportLink }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [chatError, setChatError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!clientId) {
      setIsLoading(false);
      return undefined;
    }
    return subscribeToClientChatMessages(
      clientId,
      (updatedMessages) => {
        setMessages(updatedMessages);
        setIsLoading(false);
      },
      (error) => {
        console.error('Failed to load client chat messages:', error);
        setChatError('We could not load your messages. Please refresh and try again.');
        setIsLoading(false);
      },
    );
  }, [clientId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const handleSendMessage = async (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || isSending) return;

    setIsSending(true);
    setChatError('');
    try {
      await sendClientChatMessage({
        clientId,
        senderId: clientId,
        senderName: clientName,
        senderRole: 'customer',
        text,
        clientName,
        clientEmail,
      });
      setDraft('');
    } catch (error) {
      console.error('Failed to send client chat message:', error);
      setChatError(error.message || 'Your message could not be sent. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="client-chat-layout">
      <section className="client-chat-panel" aria-label="Chat with the Muxx team">
        <header className="client-chat-header">
          <span className="client-chat-team-icon"><MessageCircle size={21} /></span>
          <div className="client-chat-header-copy">
            <span className="client-section-eyebrow">Private team chat</span>
            <h2>Chat with Muxx Team</h2>
            <p>Send a question or update and our team will reply here.</p>
          </div>
          <span className="client-chat-secure-label"><ShieldCheck size={14} /> Private</span>
        </header>

        <div className="client-chat-messages" role="log" aria-live="polite" aria-label="Conversation messages">
          {isLoading ? (
            <div className="client-chat-empty"><span className="spinner" /> Loading conversation...</div>
          ) : messages.length ? (
            messages.map((message) => {
              const isOwnMessage = message.senderId === clientId;
              return (
                <article className={`client-chat-message ${isOwnMessage ? 'is-own-message' : ''}`} key={message.id}>
                  <div className="client-chat-message-meta">
                    <strong>{isOwnMessage ? 'You' : 'Muxx Team'}</strong>
                    <time>{formatMessageTime(message.createdAt)}</time>
                  </div>
                  <p>{message.text}</p>
                </article>
              );
            })
          ) : (
            <div className="client-chat-empty">
              <span className="client-chat-empty-icon"><MessageCircle size={23} /></span>
              <strong>Start a conversation</strong>
              <p>Ask about your project, an order, or the right service for your business.</p>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {chatError && <div className="client-dashboard-error client-chat-error" role="alert">{chatError}</div>}

        <form className="client-chat-composer" onSubmit={handleSendMessage}>
          <label className="sr-only" htmlFor="client-chat-message">Your message</label>
          <textarea
            id="client-chat-message"
            rows={2}
            maxLength={2000}
            placeholder="Write a message to the team..."
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <button type="submit" className="client-chat-send" disabled={!draft.trim() || isSending}>
            {isSending ? <span className="spinner" /> : <Send size={17} />}
            <span>Send</span>
          </button>
        </form>
        <span className="client-chat-composer-hint">Enter to send · Shift + Enter for a new line</span>
      </section>

      <aside className="client-chat-urgent-card">
        <span className="client-chat-urgent-icon"><Zap size={18} /></span>
        <span className="client-section-eyebrow">Need a quick response?</span>
        <h3>For urgent matters, use WhatsApp</h3>
        <p>WhatsApp is the fastest way to reach the team about time-sensitive updates.</p>
        <a href={supportLink} className="client-chat-urgent-link" target="_blank" rel="noreferrer">
          <MessageCircle size={16} /> Urgent WhatsApp <ArrowRight size={15} />
        </a>
        <span className="client-chat-urgent-note">For non-urgent questions, message us here.</span>
      </aside>
    </div>
  );
}
