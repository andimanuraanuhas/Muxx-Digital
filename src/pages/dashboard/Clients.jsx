import { useState, useEffect } from 'react';
import {
  Users, Plus, Search, Mail, Phone, ExternalLink,
  Trash2, X, MessageSquare, Building2, Briefcase
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';
import './Clients.css';

const INITIAL_CLIENTS = [
  {
    id: 1,
    name: 'Kasun Lakshan',
    company: 'Apex Tech Inc.',
    email: 'kasun@apextech.lk',
    phone: '+94 77 982 1234',
    service: 'Graphic Design & Branding',
    totalSpent: '$1,850',
    status: 'Active'
  },
  {
    id: 2,
    name: 'Dinuka Perera',
    company: 'Velvet Streetwear Co.',
    email: 'dinuka@velvetstreetwear.com',
    phone: '+94 71 456 7890',
    service: 'Video Editing',
    totalSpent: '$3,200',
    status: 'Active'
  },
  {
    id: 3,
    name: 'Sahan Wickramasinghe',
    company: 'CloudFlow Lanka',
    email: 'sahan@cloudflow.lk',
    phone: '+94 76 112 3344',
    service: 'Web Development',
    totalSpent: '$4,500',
    status: 'Active'
  },
  {
    id: 4,
    name: 'Anuki Fernando',
    company: 'Pulse Gym & Fitness',
    email: 'anuki@pulsefitness.lk',
    phone: '+94 77 334 5566',
    service: 'UI/UX Design',
    totalSpent: '$950',
    status: 'New'
  },
  {
    id: 5,
    name: 'Ruvini Jayasuriya',
    company: 'Oasis Luxury Beverages',
    email: 'ruvini@oasisbeverages.com',
    phone: '+94 72 889 0011',
    service: 'Photography & Branding',
    totalSpent: '$2,100',
    status: 'Completed'
  }
];

export default function Clients() {
  const { confirm, toast } = useModal();
  const [clients, setClients] = useState(() => {
    const saved = localStorage.getItem('muxx_clients');
    return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
  });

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
    localStorage.setItem('muxx_clients', JSON.stringify(clients));
  }, [clients]);

  const handleAddClient = (e) => {
    e.preventDefault();
    if (!newClient.name.trim()) return;

    setClients([{ ...newClient, id: Date.now() }, ...clients]);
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
      setClients((prev) => prev.filter((c) => c.id !== id));
      toast('Client record deleted', 'success');
    }
  };

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.company.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-clients-page">
      {/* Header */}
      <div className="clients-header">
        <div>
          <h1 className="clients-page-title">Client Directory</h1>
          <p className="clients-page-subtitle">
            Manage your client contacts, project history, and communications.
          </p>
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => setIsModalOpen(true)}
          id="open-add-client-modal"
        >
          <Plus size={16} />
          <span>Add Client</span>
        </button>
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
                href={`https://wa.me/${c.phone.replace(/[^0-9]/g, '')}`}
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
                    <option value="Photography">Photography</option>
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
