import { Link, useLocation } from 'react-router-dom';
import { Home, Layers, Tag, Mail } from 'lucide-react';
import './MobileBottomBar.css';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/services', label: 'Services', icon: Layers },
  { to: '/pricing', label: 'Pricing', icon: Tag },
  { to: '/contact', label: 'Contact', icon: Mail },
];

export default function MobileBottomBar() {
  const { pathname } = useLocation();

  return (
    <nav className="mobile-bottom-bar" aria-label="Mobile quick navigation">
      <div className="mobile-bottom-bar-links">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const isActive = to === '/' ? pathname === '/' : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`mobile-bottom-link ${isActive ? 'is-active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
      <div className="mobile-bottom-bot-slot" aria-hidden="true" />
    </nav>
  );
}
