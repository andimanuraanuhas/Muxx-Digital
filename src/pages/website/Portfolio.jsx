import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye, Palette, Video, Code, PenTool, Film, LayoutGrid, Camera, Award, ExternalLink, X, ChevronLeft, ChevronRight, Images
} from 'lucide-react';
import { getPortfolioProjects, subscribeToProjects, DEFAULT_PROJECTS } from '../../services/projectsService';
import { getProjectGallery, parseVideoSource } from '../../utils/portfolioMedia';
import './Portfolio.css';

const categories = [
  { id: 'all', label: 'All Work', icon: <LayoutGrid size={14} /> },
  { id: 'graphic', label: 'Graphic Design', icon: <Palette size={14} /> },
  { id: 'logos', label: 'Logos', icon: <Award size={14} /> },
  { id: 'video', label: 'Video Editing', icon: <Video size={14} /> },
  { id: 'web', label: 'Web Development', icon: <Code size={14} /> },
  { id: 'uiux', label: 'UI/UX Design', icon: <PenTool size={14} /> },
  { id: 'videography', label: 'Videography', icon: <Film size={14} /> },
  { id: 'photography', label: 'Photography', icon: <Camera size={14} /> },
];

const unverifiedSeedProjectIds = new Set(['proj-1', 'proj-2', 'proj-3', 'proj-4', 'proj-6']);

const isVerifiedPortfolioItem = (item) =>
  !unverifiedSeedProjectIds.has(item.id);

function PortfolioPreview({ item, activeSlide = 0 }) {
  const mediaUrl = item.mediaUrl || item.videoUrl || '';
  const video = parseVideoSource(mediaUrl);
  const ratioMode = item.videoAspect || (video.isVertical ? '9:16' : '16:9');
  const isVertical = ratioMode === '9:16';
  const gallery = getProjectGallery(item);

  if (video.embedUrl && !video.isDirect) {
    return (
      <div className={`portfolio-video-frame ${isVertical ? 'is-vertical' : 'is-landscape'}`}>
        <iframe
          className="portfolio-thumbnail-iframe"
          src={video.embedUrl}
          title={`${item.title} video preview`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }

  if (video.isDirect) {
    return (
      <div className={`portfolio-video-frame ${isVertical ? 'is-vertical' : 'is-landscape'}`}>
        <video
          className="portfolio-thumbnail-video"
          src={video.embedUrl}
          controls
          playsInline
          preload="metadata"
        />
      </div>
    );
  }

  if (gallery.length > 0) {
    const src = gallery[Math.min(activeSlide, gallery.length - 1)];
    return (
      <img
        src={src}
        alt={item.title}
        className={`portfolio-thumbnail-image ${item.category === 'logos' ? 'is-logo' : ''}`}
      />
    );
  }

  return (
    <div className="portfolio-thumbnail-icon" style={{ color: item.color }}>
      {item.category === 'graphic' && <Palette size={48} />}
      {item.category === 'logos' && <Award size={48} />}
      {item.category === 'video' && <Video size={48} />}
      {item.category === 'web' && <Code size={48} />}
      {item.category === 'uiux' && <PenTool size={48} />}
      {item.category === 'videography' && <Film size={48} />}
      {item.category === 'photography' && <Camera size={48} />}
    </div>
  );
}

export default function Portfolio() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [items, setItems] = useState(DEFAULT_PROJECTS.filter(isVerifiedPortfolioItem));
  const [selectedItem, setSelectedItem] = useState(null);
  const [detailSlide, setDetailSlide] = useState(0);

  useEffect(() => {
    let isMounted = true;
    async function loadPortfolio() {
      try {
        const data = await getPortfolioProjects();
        const verified = Array.isArray(data) ? data.filter(isVerifiedPortfolioItem) : [];
        if (isMounted && verified.length > 0) {
          setItems(verified);
        }
      } catch (err) {
        console.warn('Portfolio fetch error:', err);
      }
    }
    loadPortfolio();

    const unsubscribe = subscribeToProjects((updatedProjects) => {
      if (!isMounted || !Array.isArray(updatedProjects)) return;
      const published = updatedProjects.filter(p => p.publishedToPortfolio !== false && isVerifiedPortfolioItem(p));
      if (published.length > 0) {
        setItems(published);
      }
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
              {filteredItems.map((item) => {
                const gallery = getProjectGallery(item);
                return (
                <motion.div
                  key={item.id}
                  className="portfolio-card glass-card"
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  onClick={() => {
                    setDetailSlide(0);
                    setSelectedItem(item);
                  }}
                >
                  {/* Placeholder Visual */}
                  <div className="portfolio-thumbnail" style={{ background: `linear-gradient(135deg, ${item.color || '#a855f7'}18, ${item.color || '#a855f7'}32)` }}>
                    <PortfolioPreview item={item} />
                    {gallery.length > 1 && (
                      <span className="portfolio-multi-badge">
                        <Images size={12} /> {gallery.length}
                      </span>
                    )}
                    {/* Hover Overlay */}
                    <div className="portfolio-overlay">
                      <button type="button" className="btn btn-sm btn-primary">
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
                );
              })}
            </AnimatePresence>
          </motion.div>

          {filteredItems.length === 0 && (
            <div className="portfolio-empty-state glass-card">
              <p>No works published in this category yet.</p>
            </div>
          )}
        </div>
      </section>

      {selectedItem && (() => {
        const gallery = getProjectGallery(selectedItem);
        const hasVideo = Boolean(parseVideoSource(selectedItem.mediaUrl || selectedItem.videoUrl).embedUrl);
        return (
        <div className="portfolio-detail-backdrop" onClick={() => setSelectedItem(null)}>
          <div className="portfolio-detail-modal glass-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="portfolio-detail-close"
              onClick={() => setSelectedItem(null)}
              aria-label="Close preview"
            >
              <X size={20} />
            </button>
            <div className="portfolio-detail-media">
              <PortfolioPreview item={selectedItem} activeSlide={detailSlide} />
              {!hasVideo && gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    className="portfolio-slide-nav prev"
                    onClick={() => setDetailSlide((prev) => (prev - 1 + gallery.length) % gallery.length)}
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    className="portfolio-slide-nav next"
                    onClick={() => setDetailSlide((prev) => (prev + 1) % gallery.length)}
                    aria-label="Next image"
                  >
                    <ChevronRight size={20} />
                  </button>
                  <div className="portfolio-slide-counter">
                    {detailSlide + 1} / {gallery.length}
                  </div>
                </>
              )}
            </div>
            {!hasVideo && gallery.length > 1 && (
              <div className="portfolio-detail-thumbs">
                {gallery.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`portfolio-detail-thumb-btn ${idx === detailSlide ? 'is-active' : ''}`}
                    onClick={() => setDetailSlide(idx)}
                  >
                    <img src={src} alt={`Slide ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
            <div className="portfolio-detail-body">
              <div className="portfolio-detail-meta">
                <span className="portfolio-tag">{selectedItem.service || 'Creative Work'}</span>
                {selectedItem.client && <span className="portfolio-detail-client">Client: {selectedItem.client}</span>}
              </div>
              <h2>{selectedItem.title}</h2>
              <p>{selectedItem.description}</p>
              {Array.isArray(selectedItem.tags) && selectedItem.tags.length > 0 && (
                <div className="portfolio-tags">
                  {selectedItem.tags.map((tag, i) => (
                    <span key={i} className="portfolio-tag">{tag}</span>
                  ))}
                </div>
              )}
              {(selectedItem.liveUrl || selectedItem.projectUrl) && (
                <a
                  href={selectedItem.liveUrl || selectedItem.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm portfolio-detail-link"
                >
                  <ExternalLink size={15} /> Open Live Project
                </a>
              )}
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
