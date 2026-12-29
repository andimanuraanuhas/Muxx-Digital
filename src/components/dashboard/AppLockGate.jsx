import { useEffect, useState } from 'react';
import { Delete, Fingerprint, Lock, ShieldCheck } from 'lucide-react';
import {
  dismissLockSetup,
  hasBiometricLock,
  hasPinLock,
  isAppLockEnabled,
  isBiometricSupported,
  isSetupDismissed,
  registerBiometricLock,
  savePinLock,
  verifyBiometricLock,
  verifyPinLock,
} from '../../utils/appLock';
import './AppLockGate.css';

export default function AppLockGate({ children, userLabel = 'Muxx Admin' }) {
  const [locked, setLocked] = useState(() => isAppLockEnabled());
  const [showSetup, setShowSetup] = useState(() => !isAppLockEnabled() && !isSetupDismissed());

  // Unlock state
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState('');
  const [bioAvailable, setBioAvailable] = useState(false);
  const [bioRegistered, setBioRegistered] = useState(() => hasBiometricLock());
  const [pinRegistered, setPinRegistered] = useState(() => hasPinLock());
  const [bioBusy, setBioBusy] = useState(false);
  const [bioFailCount, setBioFailCount] = useState(0);
  const [unlockMode, setUnlockMode] = useState(() => (hasBiometricLock() ? 'fingerprint' : 'pin'));

  // Setup state
  const [setupPin, setSetupPin] = useState('');
  const [setupConfirm, setSetupConfirm] = useState('');
  const [setupError, setSetupError] = useState('');
  const [setupBusy, setSetupBusy] = useState(false);

  useEffect(() => {
    isBiometricSupported().then(setBioAvailable);
  }, []);

  const triggerBiometricUnlock = async () => {
    if (!hasBiometricLock() || bioBusy) return;
    setBioBusy(true);
    setPinError('');
    try {
      const ok = await verifyBiometricLock();
      if (ok) {
        setLocked(false);
        setPinEntry('');
        setBioFailCount(0);
      }
    } catch (err) {
      const code = String(err?.code || '');
      const msg = String(err?.message || '').toLowerCase();
      const isUserUsePin =
        code === 'userCancel' ||
        code === 'userFallback' ||
        msg.includes('cancel') ||
        msg.includes('use pin');

      if (isUserUsePin && hasPinLock()) {
        setUnlockMode('pin');
        setPinError('');
      } else if (code === 'biometryLockout' && hasPinLock()) {
        setBioFailCount(4);
        setUnlockMode('pin');
        setPinError('Too many fingerprint attempts. Please enter your 4-digit PIN.');
      } else {
        setBioFailCount((prev) => {
          const next = prev + 1;
          if (next >= 4 && hasPinLock()) {
            setUnlockMode('pin');
            setPinError('Fingerprint failed 4 times. Please enter your 4-digit PIN.');
          } else {
            setPinError(`Fingerprint not recognized (${next}/4). Try again or use PIN.`);
          }
          return next;
        });
      }
    } finally {
      setBioBusy(false);
    }
  };

  useEffect(() => {
    if (locked && bioRegistered && unlockMode === 'fingerprint') {
      triggerBiometricUnlock();
    }
  }, [locked, bioRegistered, unlockMode]);

  // Re-lock if app stays in background for more than 60 seconds
  useEffect(() => {
    let hiddenAt = 0;
    const onVis = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now();
      } else if (document.visibilityState === 'visible' && hiddenAt > 0) {
        if (Date.now() - hiddenAt > 60_000 && isAppLockEnabled()) {
          setBioFailCount(0);
          setUnlockMode(hasBiometricLock() ? 'fingerprint' : 'pin');
          setLocked(true);
        }
        hiddenAt = 0;
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const handleDigit = async (digit) => {
    if (pinEntry.length >= 4) return;
    const next = `${pinEntry}${digit}`;
    setPinEntry(next);
    setPinError('');

    if (next.length === 4) {
      const ok = await verifyPinLock(next);
      if (ok) {
        setLocked(false);
        setPinEntry('');
        setBioFailCount(0);
        setUnlockMode(hasBiometricLock() ? 'fingerprint' : 'pin');
      } else {
        setPinError('Incorrect PIN. Try again.');
        setTimeout(() => setPinEntry(''), 260);
      }
    }
  };

  const handleBackspace = () => {
    setPinEntry((prev) => prev.slice(0, -1));
    setPinError('');
  };

  const handleSetupSave = async (e) => {
    e.preventDefault();
    setSetupError('');
    if (!/^\d{4}$/.test(setupPin)) {
      setSetupError('Enter a 4-digit numeric PIN.');
      return;
    }
    if (setupPin !== setupConfirm) {
      setSetupError('PINs do not match.');
      return;
    }

    setSetupBusy(true);
    try {
      await savePinLock(setupPin);
      setPinRegistered(true);
      if (bioAvailable) {
        try {
          await registerBiometricLock(userLabel);
          setBioRegistered(true);
        } catch {
          // PIN is still saved even if user cancels biometric prompt
        }
      }
      setShowSetup(false);
      setLocked(false);
    } catch (err) {
      setSetupError(err.message || 'Could not save PIN.');
    } finally {
      setSetupBusy(false);
    }
  };

  if (showSetup) {
    return (
      <div className="applock-screen">
        <div className="applock-card glass-card">
          <div className="applock-badge-icon">
            <ShieldCheck size={28} />
          </div>
          <h2>Secure Muxx Admin</h2>
          <p className="applock-sub">
            Register a 4-digit PIN {bioAvailable ? 'and Fingerprint' : ''} to protect your admin dashboard.
          </p>

          <form onSubmit={handleSetupSave} className="applock-setup-form">
            <label>
              <span>Create 4-Digit PIN</span>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="••••"
                value={setupPin}
                onChange={(e) => setSetupPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                required
              />
            </label>
            <label>
              <span>Confirm PIN</span>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="••••"
                value={setupConfirm}
                onChange={(e) => setSetupConfirm(e.target.value.replace(/\D/g, '').slice(0, 4))}
                required
              />
            </label>

            {setupError && <div className="applock-error">{setupError}</div>}

            <button type="submit" className="btn btn-primary btn-block" disabled={setupBusy}>
              {setupBusy
                ? 'Setting up…'
                : bioAvailable
                  ? 'Save PIN & Register Fingerprint'
                  : 'Save 4-Digit PIN'}
            </button>
            <button
              type="button"
              className="applock-skip-btn"
              onClick={() => {
                dismissLockSetup();
                setShowSetup(false);
              }}
            >
              Skip for now
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (locked) {
    const showBioFirst = bioRegistered && unlockMode === 'fingerprint';
    return (
      <div className="applock-screen">
        <div className="applock-card glass-card">
          <div className="applock-badge-icon">
            {showBioFirst ? <Fingerprint size={28} /> : <Lock size={26} />}
          </div>
          <h2>Muxx Digital Admin</h2>
          <p className="applock-sub">
            {showBioFirst
              ? 'Verify your fingerprint to unlock'
              : 'Enter your 4-digit PIN to unlock'}
          </p>

          {showBioFirst ? (
            <div className="applock-bio-stage">
              <button
                type="button"
                className={`applock-bio-pulse ${bioBusy ? 'is-scanning' : ''}`}
                onClick={triggerBiometricUnlock}
                disabled={bioBusy}
                aria-label="Scan Fingerprint"
              >
                <Fingerprint size={44} />
              </button>

              {pinError && <div className="applock-error">{pinError}</div>}

              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={triggerBiometricUnlock}
                disabled={bioBusy}
              >
                <Fingerprint size={17} />
                <span>{bioBusy ? 'Scanning Fingerprint…' : 'Tap to Scan Fingerprint'}</span>
              </button>

              {pinRegistered && (
                <button
                  type="button"
                  className="btn btn-outline btn-block"
                  onClick={() => {
                    setPinError('');
                    setUnlockMode('pin');
                  }}
                >
                  Use 4-Digit PIN Instead
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="applock-dots" aria-label="PIN progress">
                {[0, 1, 2, 3].map((idx) => (
                  <span
                    key={idx}
                    className={`applock-dot ${pinEntry.length > idx ? 'is-filled' : ''}`}
                  />
                ))}
              </div>

              {pinError && <div className="applock-error">{pinError}</div>}

              <div className="applock-keypad">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    className="applock-key"
                    onClick={() => handleDigit(d)}
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  className="applock-key applock-key-alt"
                  onClick={() => {
                    setPinError('');
                    setUnlockMode('fingerprint');
                  }}
                  disabled={!bioRegistered || bioFailCount >= 4}
                  title="Unlock with Fingerprint"
                >
                  {bioRegistered && bioFailCount < 4 && <Fingerprint size={22} />}
                </button>
                <button type="button" className="applock-key" onClick={() => handleDigit('0')}>
                  0
                </button>
                <button
                  type="button"
                  className="applock-key applock-key-alt"
                  onClick={handleBackspace}
                  aria-label="Backspace"
                >
                  <Delete size={20} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return children;
}
