import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const formatAuthError = (err) => {
    if (!err) return 'Authentication failed. Please check your credentials.';
    if (err.includes('auth/invalid-credential')) {
      return 'Invalid email or password. If you haven\'t created this user yet, add them in Firebase Console -> Authentication -> Users.';
    }
    if (err.includes('auth/user-not-found')) {
      return 'No user found with this email in Firebase. Add this user in Firebase Console -> Authentication -> Users.';
    }
    if (err.includes('auth/wrong-password')) {
      return 'Incorrect password. Please try again.';
    }
    if (err.includes('auth/operation-not-allowed')) {
      return 'Sign-in method is not enabled. Please enable Email/Password (or Google) in Firebase Console -> Authentication -> Sign-in method.';
    }
    if (err.includes('auth/api-key-not-valid')) {
      return 'Firebase API key is invalid or not loaded. Please restart the dev server (Ctrl+C and npm run dev) and refresh the page.';
    }
    if (err.includes('auth/popup-closed-by-user')) {
      return 'Google sign-in popup was closed before completing.';
    }
    return `Firebase Error: ${err}`;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    const res = await login(email, password);
    setIsSubmitting(false);

    if (res.success) {
      navigate('/dashboard');
    } else {
      setError(formatAuthError(res.error));
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setIsGoogleSubmitting(true);

    const res = await loginWithGoogle();
    setIsGoogleSubmitting(false);

    if (res.success) {
      navigate('/dashboard');
    } else {
      setError(formatAuthError(res.error));
    }
  };

  // Demo login bypass for immediate testing
  const handleDemoLogin = () => {
    localStorage.setItem('muxx_demo_admin', 'true');
    window.location.href = '/dashboard';
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="glow-orb glow-orb-purple login-orb-1"></div>
        <div className="glow-orb glow-orb-cyan login-orb-2"></div>
      </div>

      <div className="login-card glass-card animate-fade-in-up">
        {/* Brand */}
        <div className="login-brand">
          <Link to="/" className="login-logo-link" aria-label="Muxx Digital Home">
            <img src="/muxx-logo.png" alt="Muxx Digital Logo" className="login-logo-img" />
          </Link>
          <p className="login-subtitle">Admin Management Portal</p>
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

        <div className="login-divider">
          <span>OR TEST INSTANTLY</span>
        </div>

        {/* Demo Fast Login for Instant Testing */}
        <button
          type="button"
          onClick={handleDemoLogin}
          className="btn btn-secondary demo-login-btn"
          id="demo-admin-login-btn"
        >
          <Sparkles size={16} color="#c084fc" />
          <span>Launch Demo Admin Mode</span>
        </button>

        <div className="login-footer">
          <Link to="/" className="back-to-site">
            ← Back to Public Website
          </Link>
          <div className="security-badge">
            <ShieldCheck size={14} />
            <span>256-bit Encrypted Management</span>
          </div>
        </div>
      </div>
    </div>
  );
}
