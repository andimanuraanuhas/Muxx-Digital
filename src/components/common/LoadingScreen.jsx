import './LoadingScreen.css';

export default function LoadingScreen({ variant = 'app' }) {
  const isWebsite = variant === 'website';

  return (
    <main
      className={`app-loading-screen${isWebsite ? ' app-loading-screen--website' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading MUXX Digital website"
    >
      <div className="loading-ambient-orb loading-ambient-orb--purple" aria-hidden="true" />
      <div className="loading-ambient-orb loading-ambient-orb--cyan" aria-hidden="true" />

      {!isWebsite && (
        <>
          <div className="loading-emblem-stage">
            <div className="loading-ring loading-ring--outer" aria-hidden="true" />
            <div className="loading-ring loading-ring--inner" aria-hidden="true" />
            <div className="loading-brand">
              <img src="/muxx-site-icon.png" alt="" />
            </div>
          </div>
          <p className="loading-brand-name">MUXX DIGITAL</p>
        </>
      )}

      <p className="loading-brand-caption">
        {isWebsite ? 'Opening the studio...' : 'Crafting digital experiences...'}
      </p>
      <div className="loading-progress" aria-hidden="true">
        <span />
      </div>
      <span className="visually-hidden">Loading</span>
    </main>
  );
}
