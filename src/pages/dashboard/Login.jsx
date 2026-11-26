import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, ArrowRight, ShieldCheck, Sparkles, Download } from 'lucide-react';
import loginImage from '../../assets/login-image.png';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const { loginAsAdmin, loginWithGoogleAsAdmin, authError, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Admin Sign In | Muxx Digital Admin';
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

  useEffect(() => {
    const handleInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
  }, []);

  const formatAuthError = (err) => {
    if (!err) return 'Authentication failed. Please check your credentials.';
    if (err.toLowerCase().includes('invalid login credentials')) {
      return 'Invalid email or password.';
    }
    if (err.toLowerCase().includes('email not confirmed')) {
      return 'Verify your email before signing in.';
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

  const handleGoogleLogin = async () => {
    setError('');
    setIsGoogleSubmitting(true);

    const res = await loginWithGoogleAsAdmin();
    setIsGoogleSubmitting(false);

    if (res.success) {
      navigate('/dashboard');
    } else {
      setError(res.code === 'auth/admin-access-denied'
        ? res.error
        : formatAuthError(res.error));
    }
  };

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  // Demo login bypass for immediate testing
  const handleDemoLogin = () => {
    if (!import.meta.env.DEV) return;
    localStorage.setItem('muxx_demo_admin', 'true');
    window.location.href = '/dashboard';
  };

  return (
    <div className="login-page">
      <div className="login-layout animate-fade-in-up">
        <aside className="login-visual">
          <img
            src={loginImage}
            alt="A person facing a neon-lit refrigerator in a convenience store"
            className="login-visual-image"
          />
          <div className="login-visual-overlay">
            <span className="login-visual-eyebrow">MUXX DIGITAL</span>
            <p>Digital experiences, built to stand out.</p>
          </div>
        </aside>

        <section className="login-panel">
          <div className="login-content">
        {/* Brand */}
        <div className="login-brand">
          <Link to="/" className="login-logo-link" aria-label="Muxx Digital Home">
            <img src="/muxx-logo.png" alt="Muxx Digital Logo" className="login-logo-img" />
          </Link>
          <p className="login-subtitle">Muxx Digital Admin</p>
        </div>

        <div className="login-heading">
          <h1>Welcome back</h1>
          <p>Authorized administrators only. Client accounts should use the client sign-in.</p>
        </div>

        {error && (
          <div className="login-error-box">
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="login-form">
          <div className="input-group">
            <label className="input-label" htmlFor="admin-email">Admin Email</label>
            <div className="input-with-icon">
              <Mail size={16} className="input-icon" />
              <input
                id="admin-email"
                type="email"
                className="input-field"
                placeholder="admin@muxxdigital.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="admin-password">Password</label>
            <div className="input-with-icon">
              <Lock size={16} className="input-icon" />
              <input
                id="admin-password"
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary login-btn"
            disabled={isSubmitting}
            id="admin-login-submit"
          >
            {isSubmitting ? (
              <div className="spinner"></div>
            ) : (
              <>
                <span>Sign In to System</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="admin-app-install">
          {installPrompt ? (
            <button type="button" className="admin-app-install-btn" onClick={handleInstallApp}>
              <Download size={16} />
              Install Admin Desktop App
            </button>
          ) : (
            <p>Install this admin app from your browser menu for quick desktop access.</p>
          )}
        </div>

        <div className="login-divider">
          <span>OR SIGN IN WITH</span>
        </div>

        {/* Google One-Click Sign In */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isGoogleSubmitting}
          className="btn btn-secondary google-login-btn"
          id="google-login-btn"
        >
          {isGoogleSubmitting ? (
            <div className="spinner"></div>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
                <path fill="#EA4335" d="M12 5c1.56 0 2.96.54 4.07 1.42l3.05-3.05C17.27 1.7 14.81 1 12 1 7.42 1 3.51 3.6 1.73 7.37l3.71 2.88C6.33 7.35 8.92 5 12 5z" />
                <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.71 2.88c2.16-1.99 3.71-4.93 3.71-8.7z" />
                <path fill="#FBBC05" d="M5.44 14.75c-.23-.68-.36-1.41-.36-2.17s.13-1.49.36-2.17L1.73 7.53C.63 9.72 0 12.18 0 14.82s.63 5.1 1.73 7.29l3.71-2.88c-.23-.68-.36-1.41-.36-2.17z" />
                <path fill="#34A853" d="M12 23c3.24 0 5.95-1.08 7.93-2.91l-3.71-2.88c-1.07.72-2.45 1.16-4.22 1.16-3.08 0-5.67-2.35-6.56-5.25L1.73 16.2C3.51 19.97 7.42 22.57 12 23z" />
              </svg>
              <span>Continue with Google</span>
            </>
          )}
        </button>

        {import.meta.env.DEV && (
          <>
            <div className="login-divider">
              <span>OR TEST INSTANTLY</span>
            </div>

            <button
              type="button"
              onClick={handleDemoLogin}
              className="btn btn-secondary demo-login-btn"
              id="demo-admin-login-btn"
            >
              <Sparkles size={16} color="#c084fc" />
              <span>Launch Demo Admin Mode</span>
            </button>
          </>
        )}

        <div className="login-footer">
          <Link to="/account?mode=login" className="back-to-site">
            Client sign-in
          </Link>
          <Link to="/" className="back-to-site">
            ← Back to Public Website
          </Link>
          <div className="security-badge">
            <ShieldCheck size={14} />
            <span>256-bit Encrypted Management</span>
          </div>
        </div>
          </div>
        </section>
      </div>
    </div>
  );
}
