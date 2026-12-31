import './LoadingScreen.css';

export default function LoadingScreen() {
  return (
    <main
      className="app-loading-screen"
      role="status"
      aria-live="polite"
      aria-label="Loading MUXX Digital website"
    >
      <div className="loading-ambient-orb loading-ambient-orb--purple" aria-hidden="true" />
      <div className="loading-ambient-orb loading-ambient-orb--cyan" aria-hidden="true" />

      <div className="loading-emblem-stage">
        <div className="loading-ring loading-ring--outer" aria-hidden="true" />
        <div className="loading-ring loading-ring--inner" aria-hidden="true" />
        <div className="loading-brand">
          <img src="/muxx-icon.png" alt="" />
        </div>
      </div>

      <p className="loading-brand-name">MUXX DIGITAL</p>
      <p className="loading-brand-caption">Crafting digital experiences...</p>
      <div className="loading-progress" aria-hidden="true">
        <span />
      </div>
      <span className="visually-hidden">Loading</span>
    </main>
  );
}
