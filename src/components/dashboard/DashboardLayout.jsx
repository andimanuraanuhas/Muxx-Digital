import { useEffect, useRef, useState } from 'react';
import { Outlet, NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getAllInquiries } from '../../services/inquiriesService';
import { getAllPackageOrders } from '../../services/packagesService';
import { subscribeToRecords } from '../../services/supabaseRecords';
import { formatWhatsAppNumber } from '../../utils/whatsapp';
import {
  LayoutDashboard, FolderKanban, Users, CheckSquare,
  MessageSquare, MessageCircle, Globe, LogOut, Menu, X, Bot, Bell, Star, Award, Package, CreditCard, Phone
} from 'lucide-react';
import './DashboardLayout.css';

export default function DashboardLayout() {
  const { userProfile, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [newInquiriesCount, setNewInquiriesCount] = useState(0);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [waMessages, setWaMessages] = useState([]);
  const [waUnreadCount, setWaUnreadCount] = useState(0);
  const [waUnreadItems, setWaUnreadItems] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const section = location.pathname.split('/').filter(Boolean).pop();
    const title = section === 'dashboard'
      ? 'Overview'
      : section.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
    document.title = `${title} | Muxx Digital Admin`;
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([getAllInquiries(), getAllPackageOrders()])
      .then(([inqRes, ordRes]) => {
        if (!active) return;
        const newInquiries = inqRes.status === 'fulfilled'
          ? (inqRes.value || []).filter((i) => !i.status || i.status === 'New').length
          : 0;
        const pendingOrders = ordRes.status === 'fulfilled'
          ? (ordRes.value || []).filter(
            (o) =>
              o.advancePaymentStatus === 'Pending Verification'
              || o.balancePaymentStatus === 'Pending Verification'
              || o.revisionStatus === 'Requested',
          ).length
          : 0;
        setNewInquiriesCount(newInquiries);
        setPendingOrdersCount(pendingOrders);
      });
    return () => {
      active = false;
    };
  }, [location.pathname]);

  // Real-time WhatsApp notifications
  useEffect(() => {
    let active = true;
    const unsub = subscribeToRecords(
      'whatsappMessages',
      (msgs) => {
        if (active) setWaMessages(msgs || []);
      },
      () => {},
      { orderBy: 'created_at', ascending: true },
    );
    return () => {
      active = false;
      unsub();
    };
  }, []);

  // Recompute unread WhatsApp count whenever messages or seen state change
  useEffect(() => {
    const computeUnread = () => {
      let seen = new Set();
      try {
        seen = new Set(JSON.parse(localStorage.getItem('muxx_wa_seen') || '[]'));
      } catch {
        seen = new Set();
      }
      const byPhone = new Map();
      waMessages.forEach((m) => {
        if (m.sender !== 'client') return;
        const phone = formatWhatsAppNumber(m.phone);
        if (!phone || seen.has(phone)) return;
        const prev = byPhone.get(phone) || { phone, name: m.clientName || `+${phone}`, count: 0, lastText: '', sentAt: '' };
        byPhone.set(phone, {
          phone,
          name: m.clientName || prev.name,
          count: prev.count + 1,
          lastText: m.text || '',
          sentAt: m.sentAt || m.created_at || '',
        });
      });
      const items = Array.from(byPhone.values()).reverse();
      const totalMsgs = items.reduce((sum, item) => sum + item.count, 0);
      setWaUnreadItems(items);
      setWaUnreadCount(totalMsgs);
    };

    computeUnread();
    window.addEventListener('muxx_wa_seen_updated', computeUnread);
    window.addEventListener('storage', computeUnread);
    return () => {
      window.removeEventListener('muxx_wa_seen_updated', computeUnread);
      window.removeEventListener('storage', computeUnread);
    };
  }, [waMessages, location.pathname]);

  // Close notification dropdown on outside click
  useEffect(() => {
    const onDocClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const unreadCount = newInquiriesCount + pendingOrdersCount + waUnreadCount;

  const handleLogout = async () => {
    await logout();
    navigate('/dashboard/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: <LayoutDashboard size={18} />, end: true },
    { to: '/dashboard/orders', label: 'Orders & Payments', icon: <CreditCard size={18} /> },
    { to: '/dashboard/packages', label: 'Packages & Rates', icon: <Package size={18} /> },
    { to: '/dashboard/projects', label: 'Projects', icon: <FolderKanban size={18} /> },
    { to: '/dashboard/clients', label: 'Clients', icon: <Users size={18} /> },
    { to: '/dashboard/tasks', label: 'Tasks & Board', icon: <CheckSquare size={18} /> },
    { to: '/dashboard/messages', label: 'Client Inquiries', icon: <MessageSquare size={18} /> },
    { to: '/dashboard/client-chats', label: 'Client Chats', icon: <MessageCircle size={18} /> },
    { to: '/dashboard/whatsapp', label: 'WhatsApp Hub', icon: <Phone size={18} />, badge: waUnreadCount },
    { to: '/dashboard/reviews', label: 'Client Reviews', icon: <Star size={18} /> },
    { to: '/dashboard/brands', label: 'Brand Logos', icon: <Award size={18} /> },
  ];

  return (
    <div className="dashboard-container" id="admin-dashboard-container">
      {/* Sidebar Overlay on mobile */}
      {isSidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${isSidebarOpen ? 'sidebar-open' : ''}`}>
        {/* Brand */}
        <div className="sidebar-brand">
          <Link to="/" className="sidebar-logo" aria-label="Muxx Digital Home">
            <img src="/muxx-logo.png" alt="Muxx Digital Logo" className="brand-logo-img sidebar-logo-img" />
          </Link>
          <button
            className="sidebar-close-mobile"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="nav-section-title">MAIN MENU</div>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
              onClick={() => setIsSidebarOpen(false)}
            >
              <span className="sidebar-link-icon">{item.icon}</span>
              <span className="sidebar-link-label">{item.label}</span>
              {item.badge > 0 && <span className="sidebar-nav-badge">{item.badge}</span>}
            </NavLink>
          ))}

          <div className="nav-section-title" style={{ marginTop: 'auto' }}>SYSTEM & LIVE</div>
          <a href="/" className="sidebar-link external-site-link" target="_blank" rel="noopener noreferrer">
            <span className="sidebar-link-icon"><Globe size={18} /></span>
            <span className="sidebar-link-label">View Live Website</span>
          </a>
        </nav>

        {/* User Card */}
        <div className="sidebar-user-card">
          <div className="avatar user-avatar">
            {userProfile?.name?.charAt(0) || 'M'}
          </div>
          <div className="user-info">
            <div className="user-name">{userProfile?.name || 'Admin'}</div>
            <div className="user-role">{userProfile?.role || 'Administrator'}</div>
          </div>
          <button
            onClick={handleLogout}
            className="logout-btn"
            title="Sign Out"
            aria-label="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="dashboard-main-wrapper">
        {/* Top Navbar */}
        <header className="dashboard-topbar">
          <div className="topbar-left">
            <button
              className="topbar-menu-toggle"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Toggle sidebar"
            >
              <Menu size={22} />
            </button>
            <h2 className="topbar-title">Muxx Digital Operating System</h2>
          </div>

          <div className="topbar-right">
            <div className="topbar-notif-wrap" ref={notifRef}>
              <button
                type="button"
                className="topbar-icon-btn"
                title="Notifications"
                onClick={() => setNotifOpen((v) => !v)}
              >
                <Bell size={18} />
                {unreadCount > 0 && <span className="topbar-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}
              </button>

              {notifOpen && (
                <div className="topbar-notif-dropdown glass-card animate-scale-in">
                  <div className="notif-dropdown-header">
                    <span>Notifications</span>
                    {unreadCount > 0 && <span className="notif-count-pill">{unreadCount} new</span>}
                  </div>
                  <div className="notif-dropdown-list">
                    {waUnreadItems.map((item) => (
                      <button
                        key={item.phone}
                        type="button"
                        className="notif-item"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate(`/dashboard/whatsapp?phone=${encodeURIComponent(item.phone)}&name=${encodeURIComponent(item.name)}`);
                        }}
                      >
                        <span className="notif-item-icon wa"><Phone size={14} /></span>
                        <div className="notif-item-body">
                          <div className="notif-item-title">
                            <span>{item.name}</span>
                            <span className="notif-wa-badge">{item.count} msg</span>
                          </div>
                          <div className="notif-item-sub">{item.lastText}</div>
                        </div>
                      </button>
                    ))}
                    {newInquiriesCount > 0 && (
                      <button
                        type="button"
                        className="notif-item"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('/dashboard/messages');
                        }}
                      >
                        <span className="notif-item-icon inq"><MessageSquare size={14} /></span>
                        <div className="notif-item-body">
                          <div className="notif-item-title">{newInquiriesCount} New Client Inquiries</div>
                          <div className="notif-item-sub">Tap to view inquiries</div>
                        </div>
                      </button>
                    )}
                    {pendingOrdersCount > 0 && (
                      <button
                        type="button"
                        className="notif-item"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('/dashboard/orders');
                        }}
                      >
                        <span className="notif-item-icon ord"><CreditCard size={14} /></span>
                        <div className="notif-item-body">
                          <div className="notif-item-title">{pendingOrdersCount} Pending Orders / Payments</div>
                          <div className="notif-item-sub">Tap to review</div>
                        </div>
                      </button>
                    )}
                    {unreadCount === 0 && (
                      <div className="notif-empty">No new notifications 🎉</div>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="topbar-admin-pill">
              <span className="status-dot status-active"></span>
              <span>Admin Online</span>
            </div>
          </div>
        </header>

        {/* Dynamic Nested Page Content */}
        <main className="dashboard-content-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
