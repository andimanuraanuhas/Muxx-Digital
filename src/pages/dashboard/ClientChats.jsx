import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageCircle, Plus, Search, Send, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  sendClientChatMessage,
  subscribeToClientChats,
  subscribeToClientChatMessages,
} from '../../services/clientChatsService';
import { listCustomerProfiles } from '../../services/profileService';
import './ClientChats.css';

function getTimestampDate(value) {
  if (!value) return null;
  const date = value?.toDate ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatChatTime(value, includeDate = false) {
  const date = getTimestampDate(value);
  if (!date) return '';
  const today = new Date();
  const isToday = date.toDateString() === today.toDateString();
  if (includeDate) {
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }
  return isToday
    ? date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function ClientChats() {
  const { user, userProfile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedClientId = searchParams.get('clientId') || '';

  const [chats, setChats] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(requestedClientId);
  const [draftThread, setDraftThread] = useState(null);
  const [threadSearch, setThreadSearch] = useState('');
  const [showNewChatPicker, setShowNewChatPicker] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');

  const [messageState, setMessageState] = useState({ conversationId: '', messages: [] });
  const [draft, setDraft] = useState('');
  const [chatError, setChatError] = useState('');
  const [messageStatus, setMessageStatus] = useState({ conversationId: '', error: '' });
  const [isLoadingChats, setIsLoadingChats] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);

  const selectedChat = useMemo(() => {
    const existing = chats.find((chat) => chat.id === selectedChatId);
    if (existing) return existing;
    if (draftThread && draftThread.id === selectedChatId) return draftThread;
    return null;
  }, [chats, draftThread, selectedChatId]);

  const messages = useMemo(
    () => (messageState.conversationId === selectedChatId ? messageState.messages : []),
    [messageState, selectedChatId],
  );
  const isLoadingMessages = Boolean(selectedChatId)
    && !selectedChat?.isNew
    && messageState.conversationId !== selectedChatId;
  const messageError = messageStatus.conversationId === selectedChatId ? messageStatus.error : '';
  const senderName = userProfile?.name || user?.displayName || user?.email || 'Muxx Team';

  useEffect(() => {
    listCustomerProfiles()
      .then((list) => setCustomers(list))
      .catch((error) => console.warn('Could not load customer list for chat:', error));
  }, []);

  useEffect(() => {
    if (!requestedClientId) return;
    setSelectedChatId(requestedClientId);
    const matchingCustomer = customers.find((c) => c.id === requestedClientId);
    if (matchingCustomer && !chats.some((c) => c.id === requestedClientId)) {
      setDraftThread({
        id: matchingCustomer.id,
        clientName: matchingCustomer.name,
        clientEmail: matchingCustomer.email,
        isNew: true,
      });
    }
  }, [requestedClientId, customers, chats]);

  useEffect(() => subscribeToClientChats(
    (updatedChats) => {
      setChats(updatedChats);
      setSelectedChatId((currentId) => {
        if (currentId) return currentId;
        return updatedChats[0]?.id || '';
      });
      setIsLoadingChats(false);
      setChatError('');
    },
    (error) => {
      console.error('Failed to load client chats:', error);
      setChatError('The client chat inbox could not be loaded. Please refresh and try again.');
      setIsLoadingChats(false);
    },
  ), []);

  useEffect(() => {
    if (!selectedChatId) return undefined;
    return subscribeToClientChatMessages(
      selectedChatId,
      (updatedMessages) => {
        setMessageState({ conversationId: selectedChatId, messages: updatedMessages });
        setMessageStatus({ conversationId: selectedChatId, error: '' });
      },
      (error) => {
        console.error('Failed to load client chat messages:', error);
        setMessageState({ conversationId: selectedChatId, messages: [] });
        setMessageStatus({
          conversationId: selectedChatId,
          error: 'Messages could not be loaded. Please try again.',
        });
      },
    );
  }, [selectedChatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const handleSelectThread = (chatId) => {
    setSelectedChatId(chatId);
    setDraftThread(null);
    setSearchParams(chatId ? { clientId: chatId } : {}, { replace: true });
  };

  const handleStartNewChat = (customer) => {
    setShowNewChatPicker(false);
    setCustomerSearch('');
    const existing = chats.find((c) => c.id === customer.id);
    if (existing) {
      handleSelectThread(existing.id);
      return;
    }
    setDraftThread({
      id: customer.id,
      clientName: customer.name,
      clientEmail: customer.email,
      isNew: true,
    });
    setSelectedChatId(customer.id);
    setSearchParams({ clientId: customer.id }, { replace: true });
  };

  const handleSendMessage = async (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !selectedChat || isSending) return;

    setIsSending(true);
    setMessageStatus({ conversationId: selectedChat.id, error: '' });
    try {
      await sendClientChatMessage({
        clientId: selectedChat.id,
        senderId: user.uid,
        senderName,
        senderRole: 'admin',
        text,
      });
      setDraft('');
      setDraftThread(null);
    } catch (error) {
      console.error('Failed to send admin chat message:', error);
      setMessageStatus({
        conversationId: selectedChat.id,
        error: error.message || 'Your reply could not be sent. Please try again.',
      });
    } finally {
      setIsSending(false);
    }
  };

  const filteredChats = useMemo(() => {
    const query = threadSearch.trim().toLowerCase();
    if (!query) return chats;
    return chats.filter(
      (chat) =>
        (chat.clientName || '').toLowerCase().includes(query)
        || (chat.clientEmail || '').toLowerCase().includes(query)
        || (chat.lastMessage || '').toLowerCase().includes(query),
    );
  }, [chats, threadSearch]);

  const filteredCustomers = useMemo(() => {
    const query = customerSearch.trim().toLowerCase();
    if (!query) return customers;
    return customers.filter(
      (c) =>
        (c.name || '').toLowerCase().includes(query)
        || (c.email || '').toLowerCase().includes(query)
        || (c.businessName || '').toLowerCase().includes(query),
    );
  }, [customers, customerSearch]);

  return (
    <div className="client-chats-page">
      <header className="client-chats-page-header">
        <div>
          <span className="client-chats-eyebrow">Shared support inbox</span>
          <h1>Client Chats</h1>
          <p>Reply to conversations from the Muxx client dashboard or start a new chat with any registered client.</p>
        </div>
        <div className="client-chats-header-actions">
          <button
            type="button"
            className="client-chats-new-btn"
            onClick={() => setShowNewChatPicker((open) => !open)}
          >
            <Plus size={15} />
            <span>New Chat</span>
          </button>
          <span className="client-chats-live-label"><span /> Live inbox</span>
        </div>
      </header>

      {chatError && <div className="client-chats-error" role="alert">{chatError}</div>}

      {showNewChatPicker && (
        <div className="new-chat-picker glass-card">
          <div className="new-chat-picker-head">
            <strong>Select a registered client to message</strong>
            <button
              type="button"
              className="new-chat-close"
              onClick={() => setShowNewChatPicker(false)}
              aria-label="Close client picker"
            >
              <X size={16} />
            </button>
          </div>
          <div className="new-chat-search">
            <Search size={14} />
            <input
              type="text"
              placeholder="Search registered clients by name or email..."
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
            />
          </div>
          <div className="new-chat-customer-list">
            {filteredCustomers.length === 0 ? (
              <p className="new-chat-empty">No registered client accounts found.</p>
            ) : (
              filteredCustomers.map((customer) => (
                <button
                  key={customer.id}
                  type="button"
                  className="new-chat-customer-row"
                  onClick={() => handleStartNewChat(customer)}
                >
                  <span className="client-chat-thread-avatar">
                    {(customer.name || customer.email || 'C').charAt(0).toUpperCase()}
                  </span>
                  <span className="new-chat-customer-info">
                    <strong>{customer.name}</strong>
                    <span>{customer.email}</span>
                  </span>
                  <span className="new-chat-start-pill">Open Chat</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      <section className="client-chats-workspace" aria-label="Client chat inbox">
        <aside className="client-chats-list">
          <div className="client-chats-list-header">
            <div>
              <span className="client-chats-eyebrow">Conversations</span>
              <h2>Inbox</h2>
            </div>
            <span className="client-chats-count">{chats.length}</span>
          </div>

          <div className="client-chats-search-box">
            <Search size={14} />
            <input
              type="text"
              placeholder="Search chats..."
              value={threadSearch}
              onChange={(e) => setThreadSearch(e.target.value)}
            />
          </div>

          <div className="client-chats-list-body">
            {isLoadingChats ? (
              <div className="client-chats-list-state"><span className="spinner" /> Loading chats...</div>
            ) : filteredChats.length ? (
              filteredChats.map((chat) => (
                <button
                  type="button"
                  className={`client-chat-thread ${selectedChatId === chat.id ? 'is-selected' : ''}`}
                  key={chat.id}
                  onClick={() => handleSelectThread(chat.id)}
                  aria-pressed={selectedChatId === chat.id}
                >
                  <span className="client-chat-thread-avatar">
                    {(chat.clientName || chat.clientEmail || 'C').trim().charAt(0).toUpperCase()}
                  </span>
                  <span className="client-chat-thread-copy">
                    <span className="client-chat-thread-topline">
                      <strong>{chat.clientName || 'Client'}</strong>
                      <time>{formatChatTime(chat.lastMessageAt)}</time>
                    </span>
                    <span className="client-chat-thread-email">{chat.clientEmail || 'Client account'}</span>
                    <span className="client-chat-thread-preview">
                      {chat.lastSenderRole === 'admin' ? 'You: ' : ''}
                      {chat.lastMessage || 'No messages yet'}
                    </span>
                  </span>
                </button>
              ))
            ) : (
              <div className="client-chats-list-state client-chats-no-threads">
                <MessageCircle size={23} />
                <strong>{threadSearch ? 'No matching chats' : 'No client conversations yet'}</strong>
                <p>
                  {threadSearch
                    ? 'Try a different name or email.'
                    : 'Click "New Chat" above to message a registered client, or wait for incoming messages.'}
                </p>
              </div>
            )}
          </div>
        </aside>

        <section className="client-chat-admin-conversation" aria-label="Selected conversation">
          {selectedChat ? (
            <>
              <header className="client-chat-admin-header">
                <span className="client-chat-thread-avatar large">
                  {(selectedChat.clientName || selectedChat.clientEmail || 'C').trim().charAt(0).toUpperCase()}
                </span>
                <div>
                  <h2>{selectedChat.clientName || 'Client'}</h2>
                  <p>{selectedChat.clientEmail || 'Client account'}</p>
                </div>
                <span className="client-chat-admin-private"><ShieldCheck size={14} /> Shared with admins</span>
              </header>

              <div className="client-chat-admin-messages" role="log" aria-live="polite">
                {isLoadingMessages ? (
                  <div className="client-chats-list-state"><span className="spinner" /> Loading messages...</div>
                ) : messages.length ? (
                  messages.map((message) => {
                    const isOwnMessage = message.senderRole === 'admin' || message.senderId === user?.uid;
                    return (
                      <article
                        className={`client-chat-admin-message ${isOwnMessage ? 'is-own-message' : ''}`}
                        key={message.id}
                      >
                        <div className="client-chat-admin-message-meta">
                          <strong>{isOwnMessage ? 'You' : message.senderName || 'Client'}</strong>
                          <time>{formatChatTime(message.createdAt, true)}</time>
                        </div>
                        <p>{message.text}</p>
                      </article>
                    );
                  })
                ) : (
                  <div className="client-chats-list-state">
                    Start the conversation by sending a message below.
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {messageError && <div className="client-chats-error compact" role="alert">{messageError}</div>}

              <form className="client-chat-admin-composer" onSubmit={handleSendMessage}>
                <label className="sr-only" htmlFor="admin-chat-message">Reply to client</label>
                <textarea
                  id="admin-chat-message"
                  rows={2}
                  maxLength={2000}
                  placeholder={`Message ${selectedChat.clientName || 'client'}...`}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      event.currentTarget.form?.requestSubmit();
                    }
                  }}
                />
                <button type="submit" disabled={!draft.trim() || isSending}>
                  {isSending ? <span className="spinner" /> : <Send size={16} />}
                  <span>Send</span>
                </button>
              </form>
              <span className="client-chat-admin-hint">Enter to send · Shift + Enter for a new line</span>
            </>
          ) : (
            <div className="client-chat-admin-empty">
              <span><MessageCircle size={25} /></span>
              <h2>Select a conversation</h2>
              <p>Choose a client from the inbox or click "New Chat" to start messaging.</p>
            </div>
          )}
        </section>
      </section>
    </div>
  );
}
