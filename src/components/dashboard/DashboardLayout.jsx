import { useEffect, useRef, useState } from 'react';
import { Outlet, NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getAllInquiries } from '../../services/inquiriesService';
import { getAllPackageOrders } from '../../services/packagesService';
import { subscribeToRecords } from '../../services/supabaseRecords';
import { formatWhatsAppNumber } from '../../utils/whatsapp';
import {
  LayoutDashboard, FolderKanban, Users, CheckSquare,
  MessageSquare, MessageCircle, Globe, Menu, X, Bell, Star, Award, Package, CreditCard, Phone,
  MoreHorizontal, UserRound, ChevronRight, CalendarDays, Camera, RefreshCw, Smartphone, Briefcase
} from 'lucide-react';
import AppLockGate from './AppLockGate';
import './DashboardLayout.css';
import './DashboardMobile.css';

export default function DashboardLayout() {
  const { userProfile } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobileMoreOpen, setIsMobileMoreOpen] = useState(false);
  const [newInquiriesCount, setNewInquiriesCount] = useState(0);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [waMessages, setWaMessages] = useState([]);
  const [waUnreadCount, setWaUnreadCount] = useState(0);
  const [waUnreadItems, setWaUnreadItems] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [pullDist, setPullDist] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const contentAreaRef = useRef(null);
  const pullStartYRef = useRef(null);
  const notifRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const currentSection = location.pathname.split('/').filter(Boolean).pop();
  const currentTitle = currentSection === 'dashboard'
    ? 'Overview'
    : currentSection.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
  const moreIsActive = isMobileMoreOpen
    || !['/dashboard', '/dashboard/projects', '/dashboard/clients', '/dashboard/whatsapp', '/dashboard/profile'].includes(location.pathname);

  useEffect(() => {
    document.title = `${currentTitle} | Muxx Digital Admin`;
  }, [currentTitle]);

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

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: <LayoutDashboard size={18} />, end: true },
    { to: '/dashboard/orders', label: 'Orders & Payments', icon: <CreditCard size={18} /> },
    { to: '/dashboard/packages', label: 'Packages & Rates', icon: <Package size={18} /> },
    { to: '/dashboard/projects', label: 'Projects', icon: <FolderKanban size={18} /> },
    { to: '/dashboard/calendar', label: 'Project Calendar', icon: <CalendarDays size={18} /> },
    { to: '/dashboard/clients', label: 'Clients', icon: <Users size={18} /> },
    { to: '/dashboard/tasks', label: 'Tasks & Board', icon: <CheckSquare size={18} /> },
    { to: '/dashboard/messages', label: 'Client Inquiries', icon: <MessageSquare size={18} /> },
    { to: '/dashboard/client-chats', label: 'Client Chats', icon: <MessageCircle size={18} /> },
    { to: '/dashboard/whatsapp', label: 'WhatsApp Hub', icon: <Phone size={18} />, badge: waUnreadCount },
    { to: '/dashboard/reviews', label: 'Client Reviews', icon: <Star size={18} /> },
    { to: '/dashboard/brands', label: 'Brand Logos', icon: <Award size={18} /> },
    { to: '/dashboard/portfolio', label: 'Portfolio Works', icon: <Briefcase size={18} /> },
    { to: '/dashboard/albums', label: 'Photo Albums', icon: <Camera size={18} /> },
  ];

  const mobileMoreSections = [
    {
      title: 'Manage work',
      items: navItems.filter((item) => ['/dashboard/orders', '/dashboard/packages', '/dashboard/tasks', '/dashboard/calendar'].includes(item.to)),
    },
    {
      title: 'Client conversations',
      items: navItems.filter((item) => ['/dashboard/messages', '/dashboard/client-chats', '/dashboard/reviews'].includes(item.to)),
    },
    {
      title: 'Studio',
      items: navItems.filter((item) => ['/dashboard/brands', '/dashboard/portfolio', '/dashboard/albums'].includes(item.to)),
    },
  ];

  const handleContentTouchStart = (e) => {
    if (refreshing) return;
    if (contentAreaRef.current && contentAreaRef.current.scrollTop <= 0) {
      pullStartYRef.current = e.touches[0].clientY;
    } else {
      pullStartYRef.current = null;
    }
  };

  const handleContentTouchMove = (e) => {
    if (pullStartYRef.current === null || refreshing) return;
    const dy = e.touches[0].clientY - pullStartYRef.current;
    if (dy > 0 && contentAreaRef.current?.scrollTop <= 0) {
      setPullDist(Math.min(dy * 0.48, 86));
    } else {
      setPullDist(0);
    }
  };

  const handleContentTouchEnd = () => {
    if (pullStartYRef.current === null) return;
    pullStartYRef.current = null;
    if (pullDist >= 60 && !refreshing) {
      setRefreshing(true);
      setPullDist(54);
      setRefreshKey((k) => k + 1);
      setTimeout(() => {
        setRefreshing(false);
        setPullDist(0);
      }, 650);
    } else {
      setPullDist(0);
    }
  };

  return (
    <AppLockGate userLabel={userProfile?.email || userProfile?.name || 'Muxx Admin'}>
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
          {!window.Capacitor?.isNativePlatform?.() && (
            <a
              href="/downloads/muxx-digital-admin.apk"
              download="Muxx-Digital-Admin.apk"
              className="sidebar-link desktop-only-apk-link"
            >
              <span className="sidebar-link-icon"><Smartphone size={18} /></span>
              <span className="sidebar-link-label">Download Android App</span>
            </a>
          )}
          <a href="/" className="sidebar-link external-site-link" target="_blank" rel="noopener noreferrer">
            <span className="sidebar-link-icon"><Globe size={18} /></span>
            <span className="sidebar-link-label">View Live Website</span>
          </a>
        </nav>

        {/* User Card */}
        <Link
          to="/dashboard/profile"
          className="sidebar-user-card"
          onClick={() => setIsSidebarOpen(false)}
          aria-label="Open profile"
        >
          <div className="avatar user-avatar">{userProfile?.name?.charAt(0) || 'M'}</div>
          <div className="user-info">
            <div className="user-name">{userProfile?.name || 'Admin'}</div>
            <div className="user-role">{userProfile?.role || 'Administrator'}</div>
          </div>
          <ChevronRight size={17} className="sidebar-profile-arrow" />
        </Link>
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
            <h2 className="topbar-title">
              <span className="topbar-title-desktop">Muxx Digital Operating System</span>
              <span className="topbar-title-mobile">{currentTitle}</span>
            </h2>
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
            <Link
              to="/dashboard/profile"
              className="topbar-profile-link"
              aria-label="Open profile"
              title="My profile"
              onClick={() => setIsMobileMoreOpen(false)}
            >
              <span className="topbar-profile-avatar">{userProfile?.name?.charAt(0)?.toUpperCase() || 'M'}</span>
              <span className="topbar-profile-name">{userProfile?.name || 'Admin'}</span>
              <UserRound size={15} className="topbar-profile-icon" />
            </Link>
          </div>
        </header>

        {/* Dynamic Nested Page Content */}
        <main
          ref={contentAreaRef}
          className="dashboard-content-area"
          onTouchStart={handleContentTouchStart}
          onTouchMove={handleContentTouchMove}
          onTouchEnd={handleContentTouchEnd}
        >
          {(pullDist > 6 || refreshing) && (
            <div className="pull-refresh-indicator" style={{ height: `${pullDist}px` }}>
              <RefreshCw
                size={16}
                className={refreshing ? 'pull-refresh-spin' : ''}
                style={!refreshing ? { transform: `rotate(${pullDist * 4}deg)` } : undefined}
              />
              <span>
                {refreshing ? 'Refreshing…' : pullDist >= 60 ? 'Release to refresh' : 'Pull down to refresh'}
              </span>
            </div>
          )}
          <Outlet key={refreshKey} />
        </main>
      </div>

      <nav className="mobile-dashboard-nav" aria-label="Quick navigation">
        <NavLink to="/dashboard" end onClick={() => setIsMobileMoreOpen(false)} className={({ isActive }) => `mobile-dashboard-link ${isActive ? 'active' : ''}`}>
          <span className="mobile-dashboard-icon"><LayoutDashboard size={19} /></span>
          <span>Home</span>
        </NavLink>
        <NavLink to="/dashboard/projects" onClick={() => setIsMobileMoreOpen(false)} className={({ isActive }) => `mobile-dashboard-link ${isActive ? 'active' : ''}`}>
          <span className="mobile-dashboard-icon"><FolderKanban size={19} /></span>
          <span>Projects</span>
        </NavLink>
        <NavLink to="/dashboard/clients" onClick={() => setIsMobileMoreOpen(false)} className={({ isActive }) => `mobile-dashboard-link ${isActive ? 'active' : ''}`}>
          <span className="mobile-dashboard-icon"><Users size={19} /></span>
          <span>Clients</span>
        </NavLink>
        <NavLink to="/dashboard/whatsapp" onClick={() => setIsMobileMoreOpen(false)} className={({ isActive }) => `mobile-dashboard-link ${isActive ? 'active' : ''}`}>
          <span className="mobile-dashboard-icon">
            <Phone size={19} />
            {waUnreadCount > 0 && (
              <span className="mobile-nav-badge">{waUnreadCount > 99 ? '99+' : waUnreadCount}</span>
            )}
          </span>
          <span>WhatsApp</span>
        </NavLink>
        <button
          type="button"
          className={`mobile-dashboard-link ${moreIsActive ? 'active' : ''}`}
          onClick={() => setIsMobileMoreOpen((open) => !open)}
          aria-label="Open all dashboard sections"
          aria-expanded={isMobileMoreOpen}
        >
          <span className="mobile-dashboard-icon"><MoreHorizontal size={20} /></span>
          <span>More</span>
        </button>
      </nav>

      {isMobileMoreOpen && (
        <div
          className="mobile-more-overlay"
          onClick={() => setIsMobileMoreOpen(false)}
        >
          <section
            className="mobile-more-sheet"
            role="dialog"
            aria-modal="false"
            aria-labelledby="mobile-more-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mobile-more-handle" aria-hidden="true" />
            <div className="mobile-more-heading">
              <div>
                <span className="mobile-more-eyebrow">MUXX WORKSPACE</span>
                <h2 id="mobile-more-title">More tools</h2>
              </div>
              <button
                type="button"
                className="mobile-more-close"
                onClick={() => setIsMobileMoreOpen(false)}
                aria-label="Close more tools"
              >
                <X size={19} />
              </button>
            </div>
            <p className="mobile-more-description">Everything you need to keep projects moving.</p>

            {mobileMoreSections.map((section) => (
              <section className="mobile-more-section" key={section.title}>
                <h3>{section.title}</h3>
                <div className="mobile-more-grid">
                  {section.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className="mobile-more-item"
                      onClick={() => setIsMobileMoreOpen(false)}
                    >
                      <span className="mobile-more-item-icon">{item.icon}</span>
                      <span>{item.label}</span>
                    </NavLink>
                  ))}
                </div>
              </section>
            ))}

          </section>
        </div>
      )}
    </div>
    </AppLockGate>
  );
}
