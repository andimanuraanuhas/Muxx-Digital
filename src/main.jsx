import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Capacitor } from '@capacitor/core'
import './index.css'
import App from './App.jsx'

if (Capacitor.isNativePlatform() && window.location.pathname === '/') {
  window.history.replaceState(null, '', '/dashboard/login')
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if ('serviceWorker' in navigator && !Capacitor.isNativePlatform()) {
  if (import.meta.env.DEV) {
    navigator.serviceWorker.getRegistrations()
      .then((registrations) => Promise.all(registrations.map((reg) => reg.unregister())))
      .catch(() => {});
    if ('caches' in window) {
      caches.keys()
        .then((names) => Promise.all(names.map((name) => caches.delete(name))))
        .catch(() => {});
    }
  } else if (import.meta.env.PROD) {
    const path = window.location.pathname;
    const swScope = path.startsWith('/dashboard')
      ? '/dashboard'
      : path.startsWith('/client-dashboard')
      ? '/client-dashboard'
      : null;

    if (swScope) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js', { scope: swScope })
          .catch((error) => console.error('App service worker registration failed:', error));
      });
    }
  }
}
