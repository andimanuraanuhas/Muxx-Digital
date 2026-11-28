import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Plus, Search, Mail, Phone, ExternalLink,
  Trash2, X, MessageSquare, Building2, Briefcase
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';
import { createRecord, deleteRecord, listRecords } from '../../services/supabaseRecords';
import { listCustomerProfiles } from '../../services/profileService';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import './Clients.css';

export default function Clients() {
  const { confirm, toast } = useModal();
  const [clients, setClients] = useState([]);
  const [registeredAccounts, setRegisteredAccounts] = useState([]);
  const [activeView, setActiveView] = useState('accounts'); // 'accounts' | 'crm'

  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newClient, setNewClient] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    service: 'Graphic Design',
    totalSpent: '$500',
    status: 'Active'
  });

  useEffect(() => {
    let active = true;
    Promise.allSettled([listRecords('clients'), listCustomerProfiles()])
      .then(([crmRes, accountsRes]) => {
        if (!active) return;
        if (crmRes.status === 'fulfilled') setClients(crmRes.value || []);
        if (accountsRes.status === 'fulfilled') setRegisteredAccounts(accountsRes.value || []);
        if (crmRes.status === 'rejected' && accountsRes.status === 'rejected') {
          toast('Could not load clients from the backend.', 'error');
        }
      });
    return () => {
      active = false;
    };
  }, [toast]);

  const handleAddClient = async (e) => {
    e.preventDefault();
    if (!newClient.name.trim()) return;

    try {
      const savedClient = await createRecord('clients', newClient);
      setClients((current) => [savedClient, ...current]);
      setIsModalOpen(false);
      toast('Client added successfully!', 'success');
      setNewClient({
        name: '',
        company: '',
        email: '',
        phone: '',
        service: 'Graphic Design',
        totalSpent: '$500',
        status: 'Active'
      });
    } catch (error) {
      toast(`Could not save client: ${error.message}`, 'error');
    }
  };

  const handleDeleteClient = async (id, clientName = 'this client') => {
    const ok = await confirm({
      title: 'Delete Client Record?',
      message: `Are you sure you want to remove "${clientName}" from your database? This action cannot be undone.`,
      confirmText: 'Delete Client',
      cancelText: 'Keep Client',
      variant: 'danger',
    });

    if (ok) {
      try {
        await deleteRecord('clients', id);
        setClients((prev) => prev.filter((c) => c.id !== id));
        toast('Client record deleted', 'success');
      } catch (error) {
        toast(`Could not delete client: ${error.message}`, 'error');
      }
    }
  };

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.company.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  const filteredAccounts = registeredAccounts.filter(
    (c) =>
      (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.businessName || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.email || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-clients-page">
      {/* Header */}
      <div className="clients-header">
        <div>
          <h1 className="clients-page-title">Client Directory</h1>
          <p className="clients-page-subtitle">
            View registered website clients, message them directly, or manage CRM contacts.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${activeView === 'accounts' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveView('accounts')}
          >
            <Users size={15} />
            <span>Website Accounts ({registeredAccounts.length})</span>
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeView === 'crm' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveView('crm')}
          >
            <Briefcase size={15} />
            <span>CRM Contacts ({clients.length})</span>
          </button>
          {activeView === 'crm' && (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setIsModalOpen(true)}
              id="open-add-client-modal"
            >
              <Plus size={16} />
              <span>Add Client</span>
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="clients-search-bar glass-card">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="input-field search-input"
            placeholder="Search by client name, company, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {activeView === 'accounts' && (
        <div className="clients-grid">
          {filteredAccounts.length === 0 ? (
            <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', gridColumn: '1 / -1', color: '#94a3b8' }}>
              No registered website client accounts yet.
            </div>
          ) : (
            filteredAccounts.map((acc) => (
              <div key={acc.id} className="client-card glass-card">
                <div className="client-card-top">
                  <div className="client-avatar">
                    {(acc.name || acc.email || 'C').charAt(0).toUpperCase()}
                  </div>
                  <div className="client-title-group">
                    <h3>{acc.name}</h3>
                    {acc.businessName && (
                      <span className="client-company">
                        <Building2 size={12} /> {acc.businessName}
                      </span>
                    )}
                  </div>
                </div>
                <div className="client-contact-rows">
                  <div className="contact-row">
                    <Mail size={13} />
                    <span>{acc.email}</span>
                  </div>
                  {acc.phone && (
                    <div className="contact-row">
                      <Phone size={13} />
                      <span>{acc.phone}</span>
                    </div>
                  )}
                </div>
                <div className="client-card-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', gap: '8px' }}>
                  <span className="badge badge-green">Registered</span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {acc.phone && (
                      <Link
                        to={`/dashboard/whatsapp?phone=${encodeURIComponent(acc.phone)}&name=${encodeURIComponent(acc.name || '')}`}
                        className="btn btn-secondary btn-sm"
                        title="Handle on WhatsApp Hub"
                      >
                        <Phone size={14} />
                        <span>WhatsApp</span>
                      </Link>
                    )}
                    <Link
                      to={`/dashboard/client-chats?clientId=${acc.id}`}
                      className="btn btn-primary btn-sm"
                    >
                      <MessageSquare size={14} />
                      <span>Chat</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeView === 'crm' && (
        <>
          {/* Clients Cards Grid */}
          <div className="clients-grid">
        {filteredClients.map((c) => (
          <div key={c.id} className="client-card glass-card">
            <div className="client-card-top">
              <div className="client-avatar">
                {c.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .substring(0, 2)
                  .toUpperCase()}
              </div>
              <span
                className={`badge ${
                  c.status === 'Active'
                    ? 'badge-green'
                    : c.status === 'New'
                    ? 'badge-purple'
                    : 'badge-cyan'
                }`}
              >
                {c.status}
              </span>
            </div>

            <h3 className="client-name">{c.name}</h3>

            <div className="client-detail-row">
              <Building2 size={13} className="client-icon" />
              <span>{c.company}</span>
            </div>

            <div className="client-detail-row">
              <Briefcase size={13} className="client-icon" />
              <span>{c.service}</span>
            </div>

            <div className="client-contact-box">
              <a href={`mailto:${c.email}`} className="contact-pill" title="Send Email">
                <Mail size={13} />
                <span>{c.email}</span>
              </a>
              <a
                href={buildWhatsAppUrl(c.phone)}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-pill contact-wa"
                title="WhatsApp Message"
              >
                <Phone size={13} />
                <span>{c.phone}</span>
              </a>
            </div>

            <div className="client-footer">
              <div className="client-spend">
                <span className="spend-label">Total Volume</span>
                <span className="spend-amount">{c.totalSpent}</span>
              </div>
              <button
                className="delete-client-btn"
                onClick={() => handleDeleteClient(c.id, c.name)}
                title="Remove client"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

          {filteredClients.length === 0 && (
            <div className="empty-state-card glass-card">
              <Users size={48} className="empty-icon" />
              <h3>No clients found</h3>
              <p>Try searching another keyword or add a new client record.</p>
            </div>
          )}
        </>
      )}

      {/* Add Client Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content glass-card animate-scale-in">
            <div className="modal-header">
              <h2>Add New Client</h2>
              <button
                className="modal-close-btn"
                onClick={() => setIsModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddClient} className="modal-form">
              <div className="form-row">
                <div className="input-group">
                  <label className="input-label">Client Name</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. Kasun Lakshan"
                    value={newClient.name}
                    onChange={(e) =>
                      setNewClient({ ...newClient, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Company / Brand</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. Apex Tech"
                    value={newClient.company}
                    onChange={(e) =>
                      setNewClient({ ...newClient, company: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label className="input-label">Email</label>
                  <input
                    type="email"
                    className="input-field"
                    placeholder="client@domain.com"
                    value={newClient.email}
                    onChange={(e) =>
                      setNewClient({ ...newClient, email: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Phone / WhatsApp</label>
                  <input
                    type="tel"
                    className="input-field"
                    placeholder="+94 77 123 4567"
                    value={newClient.phone}
                    onChange={(e) =>
                      setNewClient({ ...newClient, phone: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label className="input-label">Primary Service</label>
                  <select
                    className="input-field"
                    value={newClient.service}
                    onChange={(e) =>
                      setNewClient({ ...newClient, service: e.target.value })
                    }
                  >
                    <option value="Graphic Design">Graphic Design</option>
                    <option value="Video Editing">Video Editing</option>
                    <option value="Web Development">Web Development</option>
                    <option value="UI/UX Design">UI/UX Design</option>
                    <option value="Videography">Videography</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">Estimated Budget</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="$1,000"
                    value={newClient.totalSpent}
                    onChange={(e) =>
                      setNewClient({ ...newClient, totalSpent: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
