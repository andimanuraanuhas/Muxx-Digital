import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ArrowUp, Globe } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer" id="footer">
      {/* Glow Effect */}
      <div className="footer-glow"></div>

      <div className="container">
        {/* Top Section */}
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="footer-logo" aria-label="Muxx Digital Home">
              <img src="/muxx-logo.png" alt="Muxx Digital Logo" className="brand-logo-img footer-logo-img" />
            </Link>
            <p className="footer-tagline">
              Crafting digital experiences that inspire, engage, and deliver results. 
              Your vision, our expertise.
            </p>
            <div className="footer-socials">
              <a href="#" className="social-link" aria-label="Instagram" id="footer-instagram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
              </a>
              <a href="#" className="social-link" aria-label="Facebook" id="footer-facebook">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
              </a>
              <a href="#" className="social-link" aria-label="LinkedIn" id="footer-linkedin">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
              </a>
              <a href="#" className="social-link" aria-label="Global" id="footer-github">
                <Globe size={18} />
              </a>
            </div>
          </div>

          <div className="footer-links-group">
            <h4 className="footer-heading">Services</h4>
            <Link to="/services" className="footer-link">Graphic Design</Link>
            <Link to="/services" className="footer-link">Video Editing</Link>
            <Link to="/services" className="footer-link">Web Development</Link>
            <Link to="/services" className="footer-link">UI/UX Design</Link>
            <Link to="/services" className="footer-link">Photography & Video</Link>
          </div>

          <div className="footer-links-group">
            <h4 className="footer-heading">Company</h4>
            <Link to="/about" className="footer-link">About Us</Link>
            <Link to="/portfolio" className="footer-link">Portfolio</Link>
            <Link to="/contact" className="footer-link">Contact</Link>
            <Link to="/login" className="footer-link">Admin Portal</Link>
          </div>

          <div className="footer-links-group">
            <h4 className="footer-heading">Get in Touch</h4>
            <a href="mailto:hello@muxxdigital.com" className="footer-link footer-contact-link">
              <Mail size={14} />
              hello@muxxdigital.com
            </a>
            <a href="tel:+94771234567" className="footer-link footer-contact-link">
              <Phone size={14} />
              +94 77 123 4567
            </a>
            <span className="footer-link footer-contact-link">
              <MapPin size={14} />
              Sri Lanka
            </span>
          </div>
        </div>

        {/* Divider */}
        <div className="footer-divider"></div>

        {/* Bottom Section */}
        <div className="footer-bottom">
          <p className="footer-copyright">
            © {new Date().getFullYear()} Muxx Digital. All rights reserved.
          </p>
          <button className="btn-icon scroll-top-btn" onClick={scrollToTop} aria-label="Scroll to top" id="scroll-to-top">
            <ArrowUp size={18} />
          </button>
        </div>
      </div>
    </footer>
  );
}
