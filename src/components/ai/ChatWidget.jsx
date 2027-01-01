import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Send, Bot, Palette, User, ArrowUpRight } from 'lucide-react';
import { askGemini, getCustomerFallback } from '../../ai';
import './ChatWidget.css';

const publicRoutes = new Set([
  '/',
  '/services',
  '/pricing',
  '/portfolio',
  '/about',
  '/contact',
  '/privacy',
  '/account',
  '/client-dashboard',
  '/checkout',
]);

function getSafeChatLink(rawHref) {
  const href = rawHref.trim();
  if (href.startsWith('/') && !href.startsWith('//')) {
    const path = href.split(/[?#]/, 1)[0];
    if (publicRoutes.has(path) || /^\/album\/[^/]+$/.test(path)) {
      return { href, internal: true };
    }
    return null;
  }

  if (/^https:\/\//i.test(href) || /^(mailto:|tel:)/i.test(href)) {
    return { href, internal: false };
  }

  return null;
}

function renderInlineText(text, keyPrefix) {
  return text.split(/(\*\*[^*]+\*\*|__[^_]+__)/g).map((part, index) => {
    const isBold = (part.startsWith('**') && part.endsWith('**'))
      || (part.startsWith('__') && part.endsWith('__'));
    if (isBold) {
      return <strong key={`${keyPrefix}-bold-${index}`}>{part.slice(2, -2)}</strong>;
    }
    return part.replace(/\*\*/g, '');
  });
}

function ChatMessageText({ text, onInternalNavigate }) {
  const nodes = [];
  const linkPattern = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let cursor = 0;
  let match;

  while ((match = linkPattern.exec(text)) !== null) {
    nodes.push(...renderInlineText(text.slice(cursor, match.index), `text-${cursor}`));
    const link = getSafeChatLink(match[2]);

    if (!link) {
      nodes.push(...renderInlineText(match[0], `invalid-link-${match.index}`));
    } else if (link.internal) {
      nodes.push(
        <Link
          key={`link-${match.index}`}
          to={link.href}
          className="chat-link-button"
          onClick={onInternalNavigate}
        >
          {renderInlineText(match[1], `label-${match.index}`)}
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      );
    } else {
      const isWebUrl = /^https:\/\//i.test(link.href);
      nodes.push(
        <a
          key={`link-${match.index}`}
          href={link.href}
          className="chat-link-button"
          target={isWebUrl ? '_blank' : undefined}
          rel={isWebUrl ? 'noopener noreferrer' : undefined}
        >
          {renderInlineText(match[1], `label-${match.index}`)}
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      );
    }
    cursor = match.index + match[0].length;
  }

  nodes.push(...renderInlineText(text.slice(cursor), `text-${cursor}`));
  return <p className="chat-message-text">{nodes}</p>;
}

export default function ChatWidget() {
  const botImage = window.Capacitor?.isNativePlatform?.() === true ? '/muxx-ai-bot.webp' : '/muxx-bot-wave.webp';
  const botIcon = window.Capacitor?.isNativePlatform?.() === true ? '/muxx-icon.png' : botImage;
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Hi there! 👋 I am the MUXX Digital assistant. Ask in English, Sinhala, Singlish, or Tamil, and I will reply in the same language. How can I help?'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: input.trim()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const reply = await askGemini(userMsg.text, 'customer');
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: reply
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: getCustomerFallback(userMsg.text)
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chat-widget-wrapper" id="chat-widget">
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          className="chat-toggle-btn"
          onClick={() => setIsOpen(true)}
          aria-label="Open MUXX chat"
          id="open-chat-widget-btn"
        >
          <img src={botImage} alt="" aria-hidden="true" className="chat-toggle-bot-img" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="chat-window glass-card animate-scale-in">
          {/* Header */}
          <div className="chat-header">
            <div className="chat-header-info">
              <div className="chat-avatar-bot">
                <img src={botIcon} alt="MUXX Digital" className="chat-avatar-bot-img" />
              </div>
              <div>
                <h4 className="chat-header-title">MUXX Digital Assistant</h4>
                <div className="chat-header-status">
                  <span className="status-dot status-active"></span>
                  <span>Here to help</span>
                </div>
              </div>
            </div>
            <button
              className="chat-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              id="close-chat-widget-btn"
            >
              <X size={18} />
            </button>
          </div>

          {/* Quick Prompts */}
          <div className="chat-quick-actions">
            <button
              onClick={() => {
                setInput('What services do you offer?');
              }}
              className="quick-chip"
            >
              <Palette size={12} /> Services
            </button>
            <button
              onClick={() => {
                setInput('How much does a website cost?');
              }}
              className="quick-chip"
            >
              💰 Pricing
            </button>
            <button
              onClick={() => {
                setInput('How can I contact MUXX Digital?');
              }}
              className="quick-chip"
            >
              📞 Contact
            </button>
          </div>

          {/* Messages Body */}
          <div className="chat-messages">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`chat-bubble-row ${m.sender === 'user' ? 'bubble-user-row' : 'bubble-bot-row'}`}
              >
                {m.sender === 'bot' && (
                  <div className="bubble-icon bot-icon">
                    <img src={botIcon} alt="Muxx" className="bubble-icon-img" />
                  </div>
                )}
                <div className={`chat-bubble ${m.sender === 'user' ? 'bubble-user' : 'bubble-bot'}`}>
                  {m.sender === 'bot' ? (
                    <ChatMessageText text={m.text} onInternalNavigate={() => setIsOpen(false)} />
                  ) : (
                    <p className="chat-message-text">{m.text}</p>
                  )}
                </div>
                {m.sender === 'user' && (
                  <div className="bubble-icon user-icon">
                    <User size={14} />
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="chat-bubble-row bubble-bot-row">
                <div className="bubble-icon bot-icon">
                  <Bot size={14} />
                </div>
                <div className="chat-bubble bubble-bot typing-bubble">
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input form */}
          <form onSubmit={handleSend} className="chat-input-form">
            <input
              type="text"
              placeholder="Ask anything about our work..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="chat-input-field"
              id="chat-user-input"
            />
            <button
              type="submit"
              className="chat-send-btn"
              disabled={isLoading || !input.trim()}
              id="send-chat-msg-btn"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
