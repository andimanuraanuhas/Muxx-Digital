import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Palette, Video, Code, PenTool, Film, LayoutGrid } from 'lucide-react';
import { getPortfolioProjects, subscribeToProjects, DEFAULT_PROJECTS } from '../../services/projectsService';
import './Portfolio.css';

const categories = [
  { id: 'all', label: 'All Work', icon: <LayoutGrid size={14} /> },
  { id: 'graphic', label: 'Graphic Design', icon: <Palette size={14} /> },
  { id: 'video', label: 'Video Editing', icon: <Video size={14} /> },
  { id: 'web', label: 'Web Development', icon: <Code size={14} /> },
  { id: 'uiux', label: 'UI/UX Design', icon: <PenTool size={14} /> },
  { id: 'videography', label: 'Videography', icon: <Film size={14} /> },
];

const unverifiedSeedProjectIds = new Set(['proj-1', 'proj-2', 'proj-3', 'proj-4', 'proj-6']);

const isPhotographyProject = (item) =>
  item.category?.toLowerCase() === 'photography' ||
  item.service?.toLowerCase().includes('photograph');

const isVerifiedPortfolioItem = (item) =>
  !unverifiedSeedProjectIds.has(item.id) && !isPhotographyProject(item);

function getVideoPreview(url) {
  if (!url) return null;

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace('www.', '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }

    if (host.includes('youtube.com')) {
      const id = parsed.searchParams.get('v') ||
        parsed.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1];
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }

    if (host.includes('vimeo.com')) {
      const id = parsed.pathname.match(/(?:^|\/)(\d+)/)?.[1];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }

    if (host.includes('instagram.com')) {
      return `${parsed.origin}${parsed.pathname.replace(/\/$/, '')}/embed`;
    }

    if (host.includes('facebook.com')) {
      if (parsed.pathname.includes('/reel/') || parsed.pathname.includes('/watch')) {
        return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false`;
      }
      return `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(url)}&show_text=false&width=500`;
    }
  } catch {
    return null;
  }

  return null;
}

function PortfolioPreview({ item }) {
  const mediaUrl = item.mediaUrl || item.videoUrl || '';
  const embedUrl = getVideoPreview(mediaUrl);
  const isDirectVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(mediaUrl);

  if (embedUrl) {
    return (
      <iframe
        className="portfolio-thumbnail-iframe"
        src={embedUrl}
        title={`${item.title} video preview`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    );
  }

  if (isDirectVideo) {
    return (
      <video
        className="portfolio-thumbnail-video"
        src={mediaUrl}
        controls
        playsInline
        preload="metadata"
      />
    );
  }

  if (item.thumbnailUrl) {
    return (
      <img
        src={item.thumbnailUrl}
        alt={item.title}
        className="portfolio-thumbnail-image"
      />
    );
  }

  return (
    <div className="portfolio-thumbnail-icon" style={{ color: item.color }}>
      {item.category === 'graphic' && <Palette size={48} />}
      {item.category === 'video' && <Video size={48} />}
      {item.category === 'web' && <Code size={48} />}
      {item.category === 'uiux' && <PenTool size={48} />}
      {item.category === 'videography' && <Film size={48} />}
    </div>
  );
}

export default function Portfolio() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [items, setItems] = useState(DEFAULT_PROJECTS.filter(isVerifiedPortfolioItem));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadPortfolio() {
      try {
        const data = await getPortfolioProjects();
        if (isMounted && data && data.length > 0) {
          setItems(data.filter(isVerifiedPortfolioItem));
        }
      } catch (err) {
        console.warn('Portfolio fetch error:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadPortfolio();

    const unsubscribe = subscribeToProjects((updatedProjects) => {
      if (!isMounted || !Array.isArray(updatedProjects)) return;
      setItems(updatedProjects.filter(p => p.publishedToPortfolio !== false && isVerifiedPortfolioItem(p)));
      setLoading(false);
    });

    // Listen to storage events so when Admin changes or publishes a project in another tab/modal, it refreshes automatically
    const handleStorage = (e) => {
      if (e.key === 'muxx_projects') {
        loadPortfolio();
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      isMounted = false;
      if (typeof unsubscribe === 'function') unsubscribe();
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const filteredItems = activeCategory === 'all'
    ? items
    : items.filter(item => (item.category === activeCategory) || (item.service && item.service.toLowerCase().includes(activeCategory)));


  return (
    <div className="portfolio-page">
      {/* Hero */}
      <section className="page-hero" id="portfolio-hero">
        <div className="page-hero-bg">
          <div className="glow-orb glow-orb-purple" style={{ width: 400, height: 400, top: -100, left: '20%', opacity: 0.15 }}></div>
          <div className="glow-orb glow-orb-pink" style={{ width: 300, height: 300, bottom: -50, right: '10%', opacity: 0.1 }}></div>
        </div>
        <div className="container">
          <motion.div
            className="page-hero-content"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="section-badge">
              <Eye size={14} />
              Our Portfolio
            </div>
            <h1 className="page-hero-title">
              Work That <span className="highlight">Speaks</span> for Itself
            </h1>
            <p className="page-hero-description">
              Explore our collection of projects that showcase our creativity, technical 
              expertise, and commitment to excellence.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Portfolio Grid */}
      <section className="section" id="portfolio-grid">
        <div className="container">
          {/* Filter Tabs */}
          <div className="portfolio-filters">
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`filter-btn ${activeCategory === cat.id ? 'filter-btn-active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
                id={`filter-${cat.id}`}
              >
                {cat.icon}
                {cat.label}
              </button>
            ))}
          </div>

          {/* Grid */}
          <motion.div className="portfolio-grid" layout>
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => (
                <motion.div
                  key={item.id}
                  className="portfolio-card glass-card"
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Placeholder Visual */}
                  <div className="portfolio-thumbnail" style={{ background: `linear-gradient(135deg, ${item.color}22, ${item.color}44)` }}>
                    <PortfolioPreview item={item} />
                    {/* Hover Overlay */}
                    <div className="portfolio-overlay">
                      <button className="btn btn-sm btn-primary">
                        <Eye size={14} /> View Details
                      </button>
                    </div>
                  </div>
                  <div className="portfolio-info">
                    <h3 className="portfolio-title">{item.title}</h3>
                    <p className="portfolio-description">{item.description}</p>
                    <div className="portfolio-tags">
                      {(item.tags || [item.service || 'Creative Work']).map((tag, i) => (
                        <span key={i} className="portfolio-tag">{tag}</span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
