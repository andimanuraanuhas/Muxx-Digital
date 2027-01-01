import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, ArrowRight, ShieldCheck, Eye, EyeOff, Download } from 'lucide-react';
import loginImage from '../../assets/login-image.webp';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS] = useState(() => /iPad|iPhone|iPod/.test(window.navigator.userAgent)
    || (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1));
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const { loginAsAdmin, authError, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Admin Sign In | Muxx Digital';
    return () => {
      document.title = 'Muxx Digital | Creative Agency & Production House';
    };
  }, []);

  useEffect(() => {
    if (!loading && isAdmin) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAdmin, loading, navigate]);

  useEffect(() => {
    if (authError) setError(authError);
  }, [authError]);

  // PWA install prompt
  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches
      || window.navigator.standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
      setIsInstalled(true);
    }
  };

  const formatAuthError = (err) => {
    if (!err) return 'Authentication failed. Please check your credentials.';
    const e = err.toLowerCase();
    if (e.includes('invalid login credentials') || e.includes('invalid_credentials')) {
      return 'Invalid email or password. Please try again.';
    }
    if (e.includes('email not confirmed')) {
      return 'Please verify your email before signing in.';
    }
    if (e.includes('too many requests')) {
      return 'Too many attempts. Please wait a moment and try again.';
    }
    return `Sign-in failed: ${err}`;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    const res = await loginAsAdmin(email, password);
    setIsSubmitting(false);

    if (res.success) {
      navigate('/dashboard');
    } else {
      setError(res.code === 'auth/admin-access-denied'
        ? res.error
        : formatAuthError(res.error));
    }
  };

  return (
    <div className="login-page">
      <div className="login-layout animate-fade-in-up">
        {/* Left visual panel */}
        <aside className="login-visual">
          <img
            src={loginImage}
            alt="Muxx Digital creative workspace"
            className="login-visual-image"
          />
          <div className="login-visual-overlay">
            <span className="login-visual-eyebrow">MUXX DIGITAL</span>
            <p>Digital experiences, built to stand out.</p>
          </div>
        </aside>

        {/* Right login panel */}
        <section className="login-panel">
          <div className="login-content">

            {/* Brand */}
            <div className="login-brand">
              <Link to="/" className="login-logo-link" aria-label="Muxx Digital Home">
                <img src="/muxx-logo.png" alt="Muxx Digital" className="login-logo-img" />
              </Link>
              <span className="login-subtitle">Admin Portal</span>
            </div>

            {/* Heading */}
            <div className="login-heading">
              <h1>Welcome back</h1>
              <p>Sign in to access the Muxx Digital management system.</p>
            </div>

            {/* Error */}
            {error && (
              <div className="login-error-box" role="alert">
                <p>{error}</p>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleLogin} className="login-form" noValidate>
              <div className="input-group">
                <label className="input-label" htmlFor="admin-email">Email Address</label>
                <div className="input-with-icon">
                  <Mail size={16} className="input-icon" />
                  <input
                    id="admin-email"
                    type="email"
                    className="input-field"
                    placeholder="admin@muxxdigital.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="admin-password">Password</label>
                <div className="input-with-icon input-with-toggle">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    className="input-field"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="input-toggle-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary login-btn"
                disabled={isSubmitting}
                id="admin-login-submit"
              >
                {isSubmitting ? (
                  <div className="spinner" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            {/* Install App CTA */}
            {!isInstalled && (installPrompt || isIOS) && (
              <div className="admin-app-install">
                <button
                  type="button"
                  onClick={() => {
                    if (installPrompt) {
                      void handleInstall();
                    } else {
                      setShowInstallGuide((visible) => !visible);
                    }
                  }}
                  className="admin-app-install-btn"
                  aria-expanded={isIOS && !installPrompt ? showInstallGuide : undefined}
                >
                  <Download size={15} />
                  <span>{installPrompt ? 'Install Admin App' : 'Add to Home Screen'}</span>
                </button>
                {isIOS && !installPrompt && showInstallGuide && (
                  <p>
                    Open this page in Safari, tap Share, then choose &ldquo;Add to Home Screen&rdquo;.
                  </p>
                )}
              </div>
            )}

            {/* Footer links */}
            <div className="login-footer">
              <div className="login-footer-links">
                <Link to="/account?mode=login" className="back-to-site">
                  Client sign-in
                </Link>
                <span className="login-footer-dot">·</span>
                <Link to="/" className="back-to-site">
                  Public website
                </Link>
              </div>
              <div className="security-badge">
                <ShieldCheck size={13} />
                <span>Secured connection · Muxx Digital</span>
              </div>
            </div>

          </div>
        </section>
      </div>
    </div>
  );
}
