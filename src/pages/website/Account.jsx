import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Lock, LogOut, Mail, ShoppingBag, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import accountImage from '../../assets/account-image.png';
import './Account.css';

const signupSteps = ['Details', 'Password', 'Email'];

function getSafeNextPath(path) {
  return path && path.startsWith('/') && !path.startsWith('//') ? path : null;
}

function formatAuthError(error, code = '') {
  const message = String(error || '');
  if (message.toLowerCase().includes('already registered') || message.includes('User already registered')) {
    return 'An account already uses this email. Please sign in instead.';
  }
  if (message.toLowerCase().includes('invalid login credentials')) {
    return 'Email or password is incorrect.';
  }
  if (code === 'auth/email-not-verified') return 'Verify your email before signing in.';
  if (message.toLowerCase().includes('password should be at least')) return 'Choose a password with at least 8 characters.';
  if (message.toLowerCase().includes('email not confirmed')) return 'Verify your email before signing in.';
  return message || 'We could not complete that request. Please try again.';
}

export default function Account() {
  const {
    user,
    userProfile,
    isAdmin,
    isAuthenticated,
    createAccount,
    resendSignupConfirmation,
    login,
    logout,
  } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const nextPath = getSafeNextPath(searchParams.get('next'));
  const isRegistering = searchParams.get('mode') === 'register';
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [signupStep, setSignupStep] = useState(1);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && nextPath) navigate(nextPath, { replace: true });
  }, [isAuthenticated, navigate, nextPath]);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setTimeout(() => {
      setResendCooldown((remaining) => Math.max(remaining - 1, 0));
    }, 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const switchMode = () => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.set('mode', isRegistering ? 'login' : 'register');
      return next;
    });
    setSignupStep(1);
    setError('');
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    const result = await login(email, password);
    setIsSubmitting(false);
    if (!result.success) {
      setError(formatAuthError(result.error, result.code));
      return;
    }

    navigate(nextPath || (isAdmin ? '/dashboard' : '/client-dashboard'), { replace: true });
  };

  const handleDetailsSubmit = (event) => {
    event.preventDefault();
    setError('');

    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();
    if (!trimmedFirstName || trimmedFirstName.length > 50 || !trimmedLastName || trimmedLastName.length > 50) {
      setError('Enter your first and last name (up to 50 characters each).');
      return;
    }
    setFirstName(trimmedFirstName);
    setLastName(trimmedLastName);
    setEmail(email.trim());
    setSignupStep(2);
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (password !== passwordConfirmation) {
      setError('Your passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    const result = await createAccount({
      firstName,
      lastName,
      email,
      password,
    });
    setIsSubmitting(false);
    if (!result.success) {
      setError(formatAuthError(result.error, result.code));
      return;
    }

    if (!result.requiresEmailConfirmation) {
      navigate(nextPath || '/client-dashboard', { replace: true });
      return;
    }
    setSignupStep(3);
  };

  const handleResendCode = async () => {
    setError('');
    setIsSubmitting(true);
    const result = await resendSignupConfirmation(email);
    setIsSubmitting(false);
    if (!result.success) {
      setError(formatAuthError(result.error, result.code));
      return;
    }

    setResendCooldown(60);
  };

  const handleLogout = async () => {
    const result = await logout();
    if (!result.success) setError(formatAuthError(result.error, result.code));
  };

  const stepContent = [
    {
      title: 'Let’s start with you',
      description: 'Create your account with your name and email address.',
    },
    {
      title: 'Secure your account',
      description: 'Choose a password you have not used elsewhere.',
    },
    {
      title: 'Check your email',
      description: `We sent a confirmation link to ${email}.`,
    },
  ];

  return (
    <main className="account-page">
      <div className="account-layout">
        <aside className="account-visual">
          <img
            src={accountImage}
            alt="A person levitating against a dramatic purple sky"
            className="account-visual-image"
          />
          <div className="account-visual-copy">
            <span>MUXX DIGITAL</span>
            <h2>Create boldly. Rise above.</h2>
            <p>We build bold brands, standout websites, and digital experiences.</p>
          </div>
        </aside>

        <section className="account-panel">
          <Link to="/" className="account-logo" aria-label="Muxx Digital Home">
            <img src="/muxx-logo.png" alt="Muxx Digital Logo" />
          </Link>

          <section className="account-card">
            {isAuthenticated ? (
              <div className="account-signed-in">
                <div className="account-icon"><UserRound size={25} /></div>
                <p className="account-eyebrow">Your Muxx Digital account</p>
                <h1>Welcome{userProfile?.name ? `, ${userProfile.name}` : ' back'}!</h1>
                <p className="account-description">You are signed in as {user?.email}.</p>
                <div className="account-actions">
                  {isAdmin ? (
                    <Link to="/dashboard" className="btn btn-primary">
                      Open Admin Dashboard <ArrowRight size={17} />
                    </Link>
                  ) : (
                    <>
                      <Link to="/client-dashboard" className="btn btn-primary">
                        <ShoppingBag size={17} /> Open Client Dashboard
                      </Link>
                      <Link to="/pricing" className="btn btn-secondary">Browse Services</Link>
                    </>
                  )}
                  <button type="button" className="account-logout" onClick={handleLogout}>
                    <LogOut size={15} /> Sign out
                  </button>
                </div>
              </div>
            ) : isRegistering ? (
              <>
                <div className="account-heading">
                  <p className="account-eyebrow">Step {signupStep} of 3 · {signupSteps[signupStep - 1]}</p>
                  <h1>{stepContent[signupStep - 1].title}</h1>
                  <p className="account-description">{stepContent[signupStep - 1].description}</p>
                </div>

                <div className="signup-progress" aria-label={`Registration step ${signupStep} of 3`}>
                  <div className="signup-progress-track">
                    <motion.span
                      animate={{ width: `${((signupStep - 1) / 2) * 100}%` }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                    />
                  </div>
                  {signupSteps.map((label, index) => (
                    <div
                      className={`signup-progress-step ${signupStep >= index + 1 ? 'is-active' : ''}`}
                      key={label}
                    >
                      <span>{signupStep > index + 1 ? '✓' : index + 1}</span>
                      <small>{label}</small>
                    </div>
                  ))}
                </div>

                {error && <div className="account-error" role="alert">{error}</div>}

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    className="account-step"
                    key={signupStep}
                    initial={{ opacity: 0, x: 22 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -22 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                  >
                    {signupStep === 1 && (
                      <form className="account-form" onSubmit={handleDetailsSubmit}>
                        <div className="account-name-fields">
                          <label className="input-group">
                            <span className="input-label">First name</span>
                            <span className="account-input-wrap">
                              <UserRound size={16} />
                              <input
                                className="input-field"
                                type="text"
                                autoComplete="given-name"
                                value={firstName}
                                onChange={(event) => setFirstName(event.target.value)}
                                placeholder="First name"
                                minLength={1}
                                maxLength={50}
                                required
                              />
                            </span>
                          </label>
                          <label className="input-group">
                            <span className="input-label">Last name</span>
                            <span className="account-input-wrap">
                              <UserRound size={16} />
                              <input
                                className="input-field"
                                type="text"
                                autoComplete="family-name"
                                value={lastName}
                                onChange={(event) => setLastName(event.target.value)}
                                placeholder="Last name"
                                minLength={1}
                                maxLength={50}
                                required
                              />
                            </span>
                          </label>
                        </div>
                        <label className="input-group">
                          <span className="input-label">Email address</span>
                          <span className="account-input-wrap">
                            <Mail size={16} />
                            <input
                              className="input-field"
                              type="email"
                              autoComplete="email"
                              value={email}
                              onChange={(event) => setEmail(event.target.value)}
                              placeholder="you@example.com"
                              required
                            />
                          </span>
                        </label>
                        <button type="submit" className="btn btn-primary account-submit">
                          Continue <ArrowRight size={17} />
                        </button>
                      </form>
                    )}

                    {signupStep === 2 && (
                      <form className="account-form" onSubmit={handlePasswordSubmit}>
                        <label className="input-group">
                          <span className="input-label">Password</span>
                          <span className="account-input-wrap">
                            <Lock size={16} />
                            <input
                              className="input-field"
                              type="password"
                              autoComplete="new-password"
                              value={password}
                              onChange={(event) => setPassword(event.target.value)}
                              placeholder="At least 8 characters"
                              minLength={8}
                              maxLength={128}
                              required
                            />
                          </span>
                        </label>
                        <label className="input-group">
                          <span className="input-label">Confirm password</span>
                          <span className="account-input-wrap">
                            <Lock size={16} />
                            <input
                              className="input-field"
                              type="password"
                              autoComplete="new-password"
                              value={passwordConfirmation}
                              onChange={(event) => setPasswordConfirmation(event.target.value)}
                              placeholder="Enter your password again"
                              minLength={8}
                              maxLength={128}
                              required
                            />
                          </span>
                        </label>
                        <div className="account-step-actions">
                          <button
                            type="button"
                            className="account-step-back"
                            onClick={() => {
                              setError('');
                              setSignupStep(1);
                            }}
                          >
                            <ArrowLeft size={16} /> Back
                          </button>
                          <button type="submit" className="btn btn-primary account-submit" disabled={isSubmitting}>
                            {isSubmitting ? <span className="spinner" /> : <>Create account <ArrowRight size={17} /></>}
                          </button>
                        </div>
                      </form>
                    )}

                    {signupStep === 3 && (
                      <>
                        <div className="account-form">
                          <p className="account-description">
                            Open the confirmation link in your email to activate your account. Then return here and sign in.
                          </p>
                          <button
                            type="button"
                            className="btn btn-primary account-submit"
                            onClick={() => {
                              setSearchParams((current) => {
                                const next = new URLSearchParams(current);
                                next.set('mode', 'login');
                                return next;
                              });
                              setSignupStep(1);
                              setError('');
                            }}
                          >
                            Go to sign in <ArrowRight size={17} />
                          </button>
                        </div>
                        <div className="otp-actions">
                          <button
                            type="button"
                            className="account-step-back"
                            onClick={() => {
                              setError('');
                              setSignupStep(2);
                            }}
                          >
                            Back
                          </button>
                          <button
                            type="button"
                            className="otp-resend"
                            disabled={isSubmitting || resendCooldown > 0}
                            onClick={handleResendCode}
                          >
                            {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
                          </button>
                        </div>
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>

                <p className="account-switch">
                  Already have an account?
                  <button type="button" onClick={switchMode}>Sign in</button>
                </p>
              </>
            ) : (
              <>
                <div className="account-heading">
                  <p className="account-eyebrow">Customer account</p>
                  <h1>Welcome back</h1>
                  <p className="account-description">Sign in to continue with your service order.</p>
                </div>

                {error && <div className="account-error" role="alert">{error}</div>}

                <form className="account-form" onSubmit={handleLogin}>
                  <label className="input-group">
                    <span className="input-label">Email address</span>
                    <span className="account-input-wrap">
                      <Mail size={16} />
                      <input
                        className="input-field"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="you@example.com"
                        required
                      />
                    </span>
                  </label>
                  <label className="input-group">
                    <span className="input-label">Password</span>
                    <span className="account-input-wrap">
                      <Lock size={16} />
                      <input
                        className="input-field"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Your password"
                        required
                      />
                    </span>
                  </label>
                  <button type="submit" className="btn btn-primary account-submit" disabled={isSubmitting}>
                    {isSubmitting ? <span className="spinner" /> : <>Sign in <ArrowRight size={17} /></>}
                  </button>
                </form>

                <p className="account-switch">
                  New to Muxx Digital?
                  <button type="button" onClick={switchMode}>Create an account</button>
                </p>
              </>
            )}

            <Link to="/" className="account-back-link">Back to Muxx Digital</Link>
          </section>
        </section>
      </div>
    </main>
  );
}
