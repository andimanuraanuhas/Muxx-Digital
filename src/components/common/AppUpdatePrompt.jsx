import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Download, RefreshCw, Sparkles, X } from 'lucide-react';
import './AppUpdatePrompt.css';

// Increment this together with public/app-version.json when releasing a new build
export const CURRENT_APP_BUILD = 9;
export const CURRENT_APP_VERSION = '1.4.0';
const VERSION_ENDPOINT = 'https://muxx-digital.vercel.app/app-version.json';

export default function AppUpdatePrompt() {
  const [updateInfo, setUpdateInfo] = useState(null);
  const [dismissedBuild, setDismissedBuild] = useState(() => {
    try {
      return Number(sessionStorage.getItem('muxx_dismissed_build') || 0);
    } catch {
      return 0;
    }
  });
  const [updating, setUpdating] = useState(false);

  const isNativeApp = Capacitor.isNativePlatform();

  useEffect(() => {
    if (!isNativeApp) return undefined;
    let cancelled = false;

    const checkForUpdate = async () => {
      try {
        const res = await fetch(`${VERSION_ENDPOINT}?t=${Date.now()}`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled || !data) return;

        const remoteBuild = Number(data.build || 0);
        if (remoteBuild > CURRENT_APP_BUILD && remoteBuild !== dismissedBuild) {
          setUpdateInfo(data);
        }
      } catch {
        // Ignore offline / network errors silently
      }
    };

    checkForUpdate();

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkForUpdate();
      }
    };

    const interval = setInterval(checkForUpdate, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelled = true;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [dismissedBuild, isNativeApp]);

  if (!isNativeApp || !updateInfo) return null;

  const handleDismiss = () => {
    const buildNum = Number(updateInfo.build || 0);
    setDismissedBuild(buildNum);
    try {
      sessionStorage.setItem('muxx_dismissed_build', String(buildNum));
    } catch {
      // ignore
    }
    setUpdateInfo(null);
  };

  const handleUpdateNow = async () => {
    setUpdating(true);
    try {
      if (updateInfo.apkUrl) {
        window.open(updateInfo.apkUrl, '_blank', 'noopener,noreferrer');
        setUpdating(false);
        return;
      }

      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }

      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update()));
      }

      const url = new URL(window.location.href);
      url.searchParams.set('_v', String(updateInfo.build || Date.now()));
      window.location.replace(url.toString());
    } catch {
      window.location.reload();
    }
  };

  return (
    <div className="app-update-toast" role="dialog" aria-live="polite" aria-label="App update available">
      <div className="app-update-card">
        <div className="app-update-icon">
          <Sparkles size={20} />
        </div>
        <div className="app-update-body">
          <div className="app-update-title-row">
            <strong>{updateInfo.title || 'New Update Available'}</strong>
            {updateInfo.version && <span className="app-update-ver">v{updateInfo.version}</span>}
          </div>
          <p>{updateInfo.message || 'A newer version of Muxx Digital is ready to install.'}</p>
          <div className="app-update-actions">
            <button
              type="button"
              className="app-update-btn-primary"
              onClick={handleUpdateNow}
              disabled={updating}
            >
              {updating ? <RefreshCw size={14} className="app-update-spin" /> : <Download size={14} />}
              <span>{updating ? 'Updating…' : 'Update Now'}</span>
            </button>
            <button type="button" className="app-update-btn-later" onClick={handleDismiss}>
              Later
            </button>
          </div>
        </div>
        <button type="button" className="app-update-close" onClick={handleDismiss} aria-label="Dismiss update">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
