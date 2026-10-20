import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ExternalLink, Eye, Palette, Video, Code, PenTool, Camera } from 'lucide-react';
import './Portfolio.css';

const categories = [
  { id: 'all', label: 'All Work', icon: <Sparkles size={14} /> },
  { id: 'graphic', label: 'Graphic Design', icon: <Palette size={14} /> },
  { id: 'video', label: 'Video Editing', icon: <Video size={14} /> },
  { id: 'web', label: 'Web Development', icon: <Code size={14} /> },
  { id: 'uiux', label: 'UI/UX Design', icon: <PenTool size={14} /> },
];

const portfolioItems = [
  {
    id: 1,
    title: 'TechVision Brand Identity',
    category: 'graphic',
    description: 'Complete brand identity including logo, color palette, and brand guidelines.',
    color: '#a855f7',
    tags: ['Branding', 'Logo Design'],
  },
  {
    id: 2,
    title: 'Flavour Restaurant Website',
    category: 'web',
    description: 'Modern responsive website for a premium restaurant with online ordering.',
    color: '#34d399',
    tags: ['React', 'E-Commerce'],
  },
  {
    id: 3,
    title: 'Urban Fashion Promo',
    category: 'video',
    description: '60-second promotional video for a streetwear fashion brand launch.',
    color: '#22d3ee',
    tags: ['Motion Graphics', 'Commercial'],
  },
  {
    id: 4,
    title: 'FinTrack Mobile App',
    category: 'uiux',
    description: 'Finance tracking app UI/UX design with intuitive dashboard and analytics.',
    color: '#f472b6',
    tags: ['Mobile App', 'Dashboard'],
  },
  {
    id: 5,
    title: 'Eco Packaging Design',
    category: 'graphic',
    description: 'Sustainable packaging design for an organic skincare product line.',
    color: '#fb923c',
    tags: ['Packaging', 'Print'],
  },
  {
    id: 6,
    title: 'CloudSync SaaS Platform',
    category: 'web',
    description: 'Full-stack SaaS platform with real-time collaboration features.',
    color: '#60a5fa',
    tags: ['Full-Stack', 'SaaS'],
  },
  {
    id: 7,
    title: 'Travel Vlog Series',
    category: 'video',
    description: 'Cinematic travel vlog series with color grading and sound design.',
    color: '#a855f7',
    tags: ['Cinematography', 'YouTube'],
  },
  {
    id: 8,
    title: 'HealthHub Dashboard',
    category: 'uiux',
    description: 'Healthcare management dashboard with patient analytics and scheduling.',
    color: '#34d399',
    tags: ['Dashboard', 'Healthcare'],
  },
  {
    id: 9,
    title: 'Music Festival Poster',
    category: 'graphic',
    description: 'Vibrant event poster and social media campaign for a music festival.',
    color: '#f472b6',
    tags: ['Print', 'Social Media'],
  },
];

export default function Portfolio() {
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredItems = activeCategory === 'all'
    ? portfolioItems
    : portfolioItems.filter(item => item.category === activeCategory);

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
              <Sparkles size={14} />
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
                    <div className="portfolio-thumbnail-icon" style={{ color: item.color }}>
                      {item.category === 'graphic' && <Palette size={48} />}
                      {item.category === 'video' && <Video size={48} />}
                      {item.category === 'web' && <Code size={48} />}
                      {item.category === 'uiux' && <PenTool size={48} />}
                    </div>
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
                      {item.tags.map((tag, i) => (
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
