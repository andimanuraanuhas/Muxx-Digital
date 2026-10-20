import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import './Navbar.css';

const navLinks = [
  { path: '/', label: 'Home' },
  { path: '/services', label: 'Services' },
  { path: '/portfolio', label: 'Portfolio' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location]);

  return (
    <nav className={`navbar ${isScrolled ? 'navbar-scrolled' : ''}`} id="main-navbar">
      <div className="navbar-container container">
        {/* Logo */}
        <Link to="/" className="navbar-logo" id="navbar-logo" aria-label="Muxx Digital Home">
          <img src="/muxx-logo.png" alt="Muxx Digital Logo" className="brand-logo-img" />
        </Link>

        {/* Desktop Nav */}
        <div className="navbar-links" id="navbar-links">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`nav-link ${location.pathname === link.path ? 'nav-link-active' : ''}`}
              id={`nav-link-${link.label.toLowerCase()}`}
            >
              {link.label}
              {location.pathname === link.path && <span className="nav-link-indicator"></span>}
            </Link>
          ))}
        </div>

        {/* CTA + Mobile Toggle */}
        <div className="navbar-actions">
          <Link to="/contact" className="btn btn-primary btn-sm navbar-cta" id="navbar-cta">
            Get a Quote
          </Link>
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
            >
              {link.label}
            </Link>
          ))}
          <Link to="/contact" className="btn btn-primary mobile-cta" id="mobile-cta">
            Get a Quote
          </Link>
        </div>
      </div>
    </nav>
  );
}
