import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ModalProvider } from './context/ModalContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Home from './pages/website/Home';
import Services from './pages/website/Services';
import Pricing from './pages/website/Pricing';
import Checkout from './pages/website/Checkout';
import ClientDashboard from './pages/website/ClientDashboard';
import Portfolio from './pages/website/Portfolio';
import About from './pages/website/About';
import Contact from './pages/website/Contact';
import Account from './pages/website/Account';
import Login from './pages/dashboard/Login';
import Dashboard from './pages/dashboard/Dashboard';
import Projects from './pages/dashboard/Projects';
import Clients from './pages/dashboard/Clients';
import Tasks from './pages/dashboard/Tasks';
import Messages from './pages/dashboard/Messages';
import ClientChats from './pages/dashboard/ClientChats';
import Reviews from './pages/dashboard/Reviews';
import Brands from './pages/dashboard/Brands';
import AdminPackages from './pages/dashboard/Packages';
import DashboardLayout from './components/dashboard/DashboardLayout';
import ChatWidget from './components/ai/ChatWidget';
import ScrollToTop from './components/common/ScrollToTop';
import './index.css';

// Protected Route component
function ProtectedRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" style={{ width: 40, height: 40 }}></div>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  return isAdmin ? children : <Navigate to="/account" replace />;
}

function CustomerRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" style={{ width: 40, height: 40 }}></div>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/account?next=%2Fclient-dashboard" replace />;
  return isAdmin ? <Navigate to="/dashboard" replace /> : children;
}

// Website layout (public pages)
function WebsiteLayout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <ChatWidget />
    </>
  );
}

function AppRoutes() {
  return (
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
      <Route path="/about" element={<WebsiteLayout><About /></WebsiteLayout>} />
      <Route path="/contact" element={<WebsiteLayout><Contact /></WebsiteLayout>} />
      <Route path="/account" element={<Account />} />
      
      {/* Auth */}
      <Route path="/admin/login" element={<Login />} />
      <Route path="/login" element={<Navigate to="/admin/login" replace />} />
      
      {/* Admin Dashboard Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="projects" element={<Projects />} />
        <Route path="clients" element={<Clients />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="messages" element={<Messages />} />
        <Route path="client-chats" element={<ClientChats />} />
        <Route path="reviews" element={<Reviews />} />
        <Route path="brands" element={<Brands />} />
        <Route path="packages" element={<AdminPackages />} />
        <Route path="orders" element={<AdminPackages defaultTab="orders" />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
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
  );
}

export default App;
