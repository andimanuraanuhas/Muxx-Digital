import './LoadingScreen.css';

export default function LoadingScreen() {
  return (
    <main
      className="app-loading-screen"
      role="status"
      aria-live="polite"
      aria-label="Loading MUXX Digital website"
    >
      <div className="loading-brand">
        <img src="/muxx-icon.png" alt="" />
      </div>
      <p className="loading-brand-name">MUXX DIGITAL</p>
      <p className="loading-brand-caption">Getting your workspace ready</p>
      <div className="loading-progress" aria-hidden="true">
        <span />
      </div>
      <span className="visually-hidden">Loading</span>
    </main>
  );
}
