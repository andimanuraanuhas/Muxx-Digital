import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const navLinks = [
  { path: '/', label: 'Home' },
  { path: '/services', label: 'Services' },
  { path: '/pricing', label: 'Pricing & Packages' },
  { path: '/portfolio', label: 'Portfolio' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 20);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const location = useLocation();
  const logoSrc = window.Capacitor?.isNativePlatform?.() === true ? '/muxx-logo.png' : '/muxx-site-logo.png';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location]);

  const handleNavClick = () => {
    setIsMobileOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  return (
    <nav className={`navbar ${isScrolled ? 'navbar-scrolled' : ''}`} id="main-navbar">
      <div className="navbar-container container">
        {/* Logo */}
        <Link to="/" className="navbar-logo" id="navbar-logo" aria-label="MUXX Digital Home" onClick={handleNavClick}>
          <img src={logoSrc} alt="MUXX Digital Logo" className="brand-logo-img" />
        </Link>

        {/* Desktop Nav */}
        <div className="navbar-links" id="navbar-links">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`nav-link ${location.pathname === link.path ? 'nav-link-active' : ''}`}
              id={`nav-link-${link.label.toLowerCase()}`}
              onClick={handleNavClick}
            >
              {link.label}
              {location.pathname === link.path && <span className="nav-link-indicator"></span>}
            </Link>
          ))}
        </div>

        {/* Account Actions & Mobile Toggle */}
        <div className="navbar-actions">
          {isAuthenticated ? (
            <Link
              to="/account"
              className="btn btn-secondary btn-sm navbar-account"
              onClick={handleNavClick}
              aria-label="Your account"
            >
              <UserRound size={17} />
              <span>Account</span>
            </Link>
          ) : (
            <div className="navbar-auth-actions">
              <Link to="/account?mode=login" className="btn btn-ghost btn-sm navbar-login" onClick={handleNavClick}>
                Login
              </Link>
              <Link to="/account?mode=register" className="btn btn-primary btn-sm navbar-register" onClick={handleNavClick}>
                Register
              </Link>
            </div>
          )}

          <button
            className="navbar-toggle"
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            aria-label="Toggle menu"
            id="navbar-toggle"
          >
            {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${isMobileOpen ? 'mobile-menu-open' : ''}`} id="mobile-menu">
        <div className="mobile-menu-content">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`mobile-link ${location.pathname === link.path ? 'mobile-link-active' : ''}`}
              id={`mobile-link-${link.label.toLowerCase()}`}
              onClick={handleNavClick}
            >
              {link.label}
            </Link>
          ))}
          {isAuthenticated ? (
            <Link
              to="/client-dashboard"
              className="mobile-link"
              onClick={handleNavClick}
            >
              Client Dashboard
            </Link>
          ) : (
            <>
              <Link to="/account?mode=login" className="mobile-link" onClick={handleNavClick}>
                Login
              </Link>
              <Link to="/account?mode=register" className="mobile-link" onClick={handleNavClick}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
