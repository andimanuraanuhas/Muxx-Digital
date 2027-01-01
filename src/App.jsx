import { Component, lazy, Suspense, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ModalProvider } from './context/ModalContext';
import { CartProvider } from './context/CartContext';
import LoadingScreen from './components/common/LoadingScreen';
import ChatWidget from './components/ai/ChatWidget';
import MobileBottomBar from './components/common/MobileBottomBar';
import ScrollToTop from './components/common/ScrollToTop';
import AppUpdatePrompt from './components/common/AppUpdatePrompt';
import './index.css';
import './website-refresh.css';

const Navbar = lazy(() => import('./components/common/Navbar'));
const Footer = lazy(() => import('./components/common/Footer'));
const Home = lazy(() => import('./pages/website/Home'));
const Services = lazy(() => import('./pages/website/Services'));
const Pricing = lazy(() => import('./pages/website/Pricing'));
const Checkout = lazy(() => import('./pages/website/Checkout'));
const ClientDashboard = lazy(() => import('./pages/website/ClientDashboard'));
const Portfolio = lazy(() => import('./pages/website/Portfolio'));
const About = lazy(() => import('./pages/website/About'));
const Contact = lazy(() => import('./pages/website/Contact'));
const Account = lazy(() => import('./pages/website/Account'));
const Privacy = lazy(() => import('./pages/website/Privacy'));
const Login = lazy(() => import('./pages/dashboard/Login'));
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const Projects = lazy(() => import('./pages/dashboard/Projects'));
const ProjectCalendar = lazy(() => import('./pages/dashboard/ProjectCalendar'));
const Clients = lazy(() => import('./pages/dashboard/Clients'));
const Tasks = lazy(() => import('./pages/dashboard/Tasks'));
const Messages = lazy(() => import('./pages/dashboard/Messages'));
const ClientChats = lazy(() => import('./pages/dashboard/ClientChats'));
const WhatsAppHub = lazy(() => import('./pages/dashboard/WhatsAppHub'));
const Reviews = lazy(() => import('./pages/dashboard/Reviews'));
const Brands = lazy(() => import('./pages/dashboard/Brands'));
const AdminAlbums = lazy(() => import('./pages/dashboard/Albums'));
const PortfolioManager = lazy(() => import('./pages/dashboard/PortfolioManager'));
const AlbumGallery = lazy(() => import('./pages/website/AlbumGallery'));
const AdminPackages = lazy(() => import('./pages/dashboard/Packages'));
const AdminProfile = lazy(() => import('./pages/dashboard/Profile'));
const DashboardLayout = lazy(() => import('./components/dashboard/DashboardLayout'));

// Protected Route component
function ProtectedRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) return <Navigate to="/dashboard/login" replace />;
  return isAdmin ? children : <Navigate to="/account" replace />;
}

function CustomerRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <LoadingScreen variant={window.Capacitor?.isNativePlatform?.() === true ? 'app' : 'website'} />;
  }

  if (!isAuthenticated) return <Navigate to="/account?next=%2Fclient-dashboard" replace />;
  return isAdmin ? <Navigate to="/dashboard" replace /> : children;
}

// Website layout (public pages)
function WebsiteLayout({ children }) {
  const { pathname } = useLocation();
  const mainRef = useRef(null);

  useEffect(() => {
    const main = mainRef.current;
    if (!main || !('IntersectionObserver' in window)) return;

    const isNativeApp = window.Capacitor?.isNativePlatform?.() === true;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const targets = Array.from(
      main.querySelectorAll('section:not(.hero):not(.page-hero):not(.journey-scroll-section)')
    );
    const footer = main.parentElement?.querySelector('footer');
    if (footer) targets.push(footer);

    const baseCardSelector = '.service-card, .service-full-card, .value-pillar-card, .portfolio-card, .pricing-card, .process-step-card';
    const cardSelector = isNativeApp
      ? baseCardSelector
      : `${baseCardSelector}, .client-metric-card, .client-service-card`;
    const cards = Array.from(main.querySelectorAll(cardSelector));
    cards.forEach((card, idx) => {
      card.classList.add('reveal-3d-card');
      card.style.setProperty('--reveal-delay', `${(idx % 6) * 65}ms`);
    });

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('scroll-reveal-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: isNativeApp ? 0.1 : 0.02,
      rootMargin: '0px 0px -5% 0px',
    });

    targets.forEach((target) => {
      target.classList.add('scroll-reveal');
      observer.observe(target);
    });
    cards.forEach((card) => observer.observe(card));

    // Subtle 3D mouse-tilt on desktop cards
    const canHover = window.matchMedia('(hover: hover)').matches;
    let rafId = 0;
    const onPointerMove = (e) => {
      if (!canHover) return;
      const card = e.target.closest(cardSelector);
      if (!card) return;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty('--tilt-ry', `${(x * 7).toFixed(2)}deg`);
        card.style.setProperty('--tilt-rx', `${(-y * 7).toFixed(2)}deg`);
        card.classList.add('is-tilting');
      });
    };

    const onPointerOut = (e) => {
      const card = e.target.closest(cardSelector);
      if (!card) return;
      if (card.contains(e.relatedTarget)) return;
      card.style.setProperty('--tilt-rx', '0deg');
      card.style.setProperty('--tilt-ry', '0deg');
      card.classList.remove('is-tilting');
    };

    if (canHover) {
      main.addEventListener('pointermove', onPointerMove, { passive: true });
      main.addEventListener('pointerout', onPointerOut, { passive: true });
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      if (canHover) {
        main.removeEventListener('pointermove', onPointerMove);
        main.removeEventListener('pointerout', onPointerOut);
      }
    };
  }, [pathname]);

  const isNativeApp = window.Capacitor?.isNativePlatform?.() === true;
  const content = (
    <>
      <Navbar />
      <main ref={mainRef}>{children}</main>
      <Footer />
      <MobileBottomBar />
      <ChatWidget />
    </>
  );

  return isNativeApp ? content : <div className="website-shell">{content}</div>;
}

function AppManifestManager() {
  const location = useLocation();
  const { isAuthenticated, isAdmin } = useAuth();

  useEffect(() => {
    const cap = window.Capacitor;
    if (cap?.isNativePlatform?.() && cap?.getPlatform?.() === 'android') {
      document.documentElement.setAttribute('data-capacitor-android', 'true');
    }
  }, []);

  useEffect(() => {
    let manifestHref = '';
    if (location.pathname === '/dashboard/login' || (isAdmin && location.pathname.startsWith('/dashboard'))) {
      manifestHref = '/admin.webmanifest';
    } else if (isAuthenticated && !isAdmin && location.pathname.startsWith('/client-dashboard')) {
      manifestHref = '/client.webmanifest';
    }

    const existing = document.querySelector('link[rel="manifest"]');
    if (manifestHref) {
      if (existing) {
        if (existing.getAttribute('href') !== manifestHref) {
          existing.setAttribute('href', manifestHref);
        }
      } else {
        const link = document.createElement('link');
        link.rel = 'manifest';
        link.href = manifestHref;
        document.head.appendChild(link);
      }
    } else if (existing) {
      existing.remove();
    }
  }, [location.pathname, isAuthenticated, isAdmin]);

  return null;
}

function AppRoutes() {
  const { pathname } = useLocation();
  const isWebsiteRoute = window.Capacitor?.isNativePlatform?.() !== true
    && !pathname.startsWith('/dashboard')
    && !pathname.startsWith('/admin')
    && pathname !== '/login';

  return (
    <>
      <AppManifestManager />
      <AppUpdatePrompt />
      <Suspense fallback={<LoadingScreen variant={isWebsiteRoute ? 'website' : 'app'} />}>
      <Routes>
      {/* Public Website Routes */}
      <Route path="/" element={<WebsiteLayout><Home /></WebsiteLayout>} />
      <Route path="/services" element={<WebsiteLayout><Services /></WebsiteLayout>} />
      <Route path="/pricing" element={<WebsiteLayout><Pricing /></WebsiteLayout>} />
      <Route path="/checkout" element={<WebsiteLayout><Checkout /></WebsiteLayout>} />
      <Route path="/client-dashboard" element={
        <CustomerRoute>
          <WebsiteLayout><ClientDashboard /></WebsiteLayout>
        </CustomerRoute>
      } />
      <Route path="/packages" element={<Navigate to="/pricing" replace />} />
      <Route path="/portfolio" element={<WebsiteLayout><Portfolio /></WebsiteLayout>} />
      <Route path="/album/:slug" element={<WebsiteLayout><AlbumGallery /></WebsiteLayout>} />
      <Route path="/about" element={<WebsiteLayout><About /></WebsiteLayout>} />
      <Route path="/contact" element={<WebsiteLayout><Contact /></WebsiteLayout>} />
      <Route path="/privacy" element={<WebsiteLayout><Privacy /></WebsiteLayout>} />
      <Route path="/account" element={<Account />} />
      
      {/* Auth */}
      <Route path="/dashboard/login" element={<Login />} />
      <Route path="/admin/login" element={<Navigate to="/dashboard/login" replace />} />
      <Route path="/login" element={<Navigate to="/dashboard/login" replace />} />
      
      {/* Admin Dashboard Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="projects" element={<Projects />} />
        <Route path="calendar" element={<ProjectCalendar />} />
        <Route path="clients" element={<Clients />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="messages" element={<Messages />} />
        <Route path="client-chats" element={<ClientChats />} />
        <Route path="whatsapp" element={<WhatsAppHub />} />
        <Route path="reviews" element={<Reviews />} />
        <Route path="brands" element={<Brands />} />
        <Route path="portfolio" element={<PortfolioManager />} />
        <Route path="albums" element={<AdminAlbums />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="packages" element={<AdminPackages />} />
        <Route path="orders" element={<AdminPackages defaultTab="orders" />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </>
  );
}

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="app-loading-screen" role="alert">
          <div className="loading-brand">
            <img src="/muxx-icon.png" alt="" />
          </div>
          <p className="loading-brand-name">MUXX DIGITAL</p>
          <p className="loading-brand-caption" style={{ marginBottom: 18 }}>
            Something went wrong while loading this view.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => window.location.reload()}
          >
            Reload Page
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <AppErrorBoundary>
      <AuthProvider>
        <ModalProvider>
          <Router>
            <CartProvider>
              <ScrollToTop />
              <AppRoutes />
            </CartProvider>
          </Router>
        </ModalProvider>
      </AuthProvider>
    </AppErrorBoundary>
  );
}

export default App;
