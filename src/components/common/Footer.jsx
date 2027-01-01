import { Link } from 'react-router-dom';
import { Mail, MapPin, ArrowUp } from 'lucide-react';
import './Footer.css';

const EMAIL = 'info.muxxdigital@gmail.com';

function WAIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
      <path d="M11.975 0C5.368 0 0 5.368 0 11.975c0 2.11.553 4.09 1.517 5.806L0 24l6.385-1.674A11.933 11.933 0 0011.975 24C18.582 24 24 18.632 24 12.025 24 5.418 18.582 0 11.975 0zm0 21.818a9.835 9.835 0 01-5.025-1.376l-.361-.214-3.731.978.995-3.632-.235-.373a9.833 9.833 0 01-1.506-5.226c0-5.44 4.428-9.867 9.863-9.867 5.436 0 9.863 4.428 9.863 9.867 0 5.44-4.427 9.843-9.863 9.843z"/>
    </svg>
  );
}

export default function Footer() {
  const logoSrc = window.Capacitor?.isNativePlatform?.() === true ? '/muxx-logo.png' : '/muxx-site-logo.png';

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

          {/* Brand column — logo + image + tagline + socials */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo" aria-label="MUXX Digital Home">
              <img src={logoSrc} alt="MUXX Digital Logo" className="brand-logo-img footer-logo-img" />
            </Link>

            <p className="footer-tagline">
              Modern Unique eXperience &amp; eXcellence.
            </p>
            <div className="footer-socials">
              <a href="https://www.instagram.com/muxx.digital.sl/" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Instagram" id="footer-instagram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
              </a>
              <a href="https://www.facebook.com/muxx.digital/" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Facebook" id="footer-facebook">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
              </a>
              <a href="https://www.tiktok.com/@muxx.digital/" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="TikTok" id="footer-tiktok">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.78a4.85 4.85 0 0 1-1-.09z"/></svg>
              </a>
              <a href="https://www.linkedin.com/company/muxx-digital/" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="LinkedIn" id="footer-linkedin">
                <span aria-hidden="true">in</span>
              </a>
            </div>
          </div>

          <div className="footer-links-group">
            <h4 className="footer-heading">Services</h4>
            <Link to="/services" className="footer-link">Graphic Design</Link>
            <Link to="/services" className="footer-link">Video Editing</Link>
            <Link to="/services" className="footer-link">Web Development</Link>
            <Link to="/services" className="footer-link">UI/UX Design</Link>
            <Link to="/services" className="footer-link">Videography</Link>
          </div>

          <div className="footer-links-group">
            <h4 className="footer-heading">Company</h4>
            <Link to="/about" className="footer-link">About Us</Link>
            <Link to="/portfolio" className="footer-link">Portfolio</Link>
            <Link to="/pricing" className="footer-link">Pricing &amp; Packages</Link>
            <Link to="/contact" className="footer-link">Contact</Link>
          </div>

          <div className="footer-links-group">
            <h4 className="footer-heading">Get in Touch</h4>

            {/* WhatsApp */}
            <a
              href="https://wa.me/94772964020"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link footer-contact-link footer-wa-link"
              id="footer-whatsapp"
            >
              <WAIcon />
              +94 77 296 4020
            </a>

            {/* Email */}
            <a
              href={`mailto:${EMAIL}`}
              className="footer-link footer-contact-link footer-email-link"
              id="footer-email"
            >
              <Mail size={14} />
              {EMAIL}
            </a>

            {/* Location */}
            <a
              href="https://www.google.com/maps/search/?api=1&query=6.760751277050909,79.9102816033813"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link footer-contact-link"
            >
              <MapPin size={14} />
              No. 26, Rividewgama, Panadura
            </a>
          </div>
        </div>

        {/* Divider */}
        <div className="footer-divider"></div>

        {/* Bottom Section */}
        <div className="footer-bottom">
          <p className="footer-copyright">
            © 2026 MUXX Digital. All Rights Reserved.
          </p>
          <button className="btn-icon scroll-top-btn" onClick={scrollToTop} aria-label="Scroll to top" id="scroll-to-top">
            <ArrowUp size={18} />
          </button>
        </div>
      </div>
    </footer>
  );
}
