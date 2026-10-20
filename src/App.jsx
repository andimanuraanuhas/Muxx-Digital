import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ModalProvider } from './context/ModalContext';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Home from './pages/website/Home';
import Services from './pages/website/Services';
import Portfolio from './pages/website/Portfolio';
import About from './pages/website/About';
import Contact from './pages/website/Contact';
import Login from './pages/dashboard/Login';
import Dashboard from './pages/dashboard/Dashboard';
import Projects from './pages/dashboard/Projects';
import Clients from './pages/dashboard/Clients';
import Tasks from './pages/dashboard/Tasks';
import Messages from './pages/dashboard/Messages';
import DashboardLayout from './components/dashboard/DashboardLayout';
import ChatWidget from './components/ai/ChatWidget';
import './index.css';

// Protected Route component
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" style={{ width: 40, height: 40 }}></div>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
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
      <Route path="/portfolio" element={<WebsiteLayout><Portfolio /></WebsiteLayout>} />
      <Route path="/about" element={<WebsiteLayout><About /></WebsiteLayout>} />
      <Route path="/contact" element={<WebsiteLayout><Contact /></WebsiteLayout>} />
      
      {/* Auth */}
      <Route path="/login" element={<Login />} />
      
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
          <AppRoutes />
        </Router>
      </ModalProvider>
    </AuthProvider>
  );
}

export default App;
