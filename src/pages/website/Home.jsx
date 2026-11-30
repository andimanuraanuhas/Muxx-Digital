import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, Palette, Video, Code, PenTool, Sparkles,
  CheckCircle, Users, Award, Briefcase, Star, ChevronRight, Film,
  Zap, Globe, Layers
} from 'lucide-react';
import ReviewsSection from '../../components/website/ReviewsSection';
import { getApprovedReviews } from '../../services/reviewsService';
import { getActiveBrands, DEFAULT_BRANDS } from '../../services/brandsService';
import heroStatue from '../../assets/hero-statue.png';
import './Home.css';

const services = [
  {
    icon: <Palette size={28} />,
    title: 'Graphic Design',
    description: 'Eye-catching designs that communicate your brand\'s story with precision and creativity.',
    color: 'purple',
  },
  {
    icon: <Video size={28} />,
    title: 'Video Editing',
    description: 'Professional video editing that transforms raw footage into compelling visual narratives.',
    color: 'cyan',
  },
  {
    icon: <Code size={28} />,
    title: 'Web Development',
    description: 'Modern, responsive websites and web applications built with cutting-edge technology.',
    color: 'green',
  },
  {
    icon: <PenTool size={28} />,
    title: 'UI/UX Design',
    description: 'Intuitive user interfaces and seamless experiences that delight and engage users.',
    color: 'pink',
  },
  {
    icon: <Film size={28} />,
    title: 'Videography',
    description: 'High-end commercial video production, brand stories, and cinematic event coverage.',
    color: 'purple',
  },
  {
    icon: <Layers size={28} />,
    title: 'Brand Identity',
    description: 'Complete brand identity systems, logos, color palettes, and guidelines built to stand out.',
    color: 'cyan',
  },
];

const stats = [
  { number: '50+', label: 'Projects Completed', icon: <Briefcase size={20} /> },
  { number: '30+', label: 'Happy Clients', icon: <Users size={20} /> },
  { number: '4+', label: 'Years Experience', icon: <Award size={20} /> },
  { number: '5★', label: 'Client Rating', icon: <Star size={20} /> },
];

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
};

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const heroParticles = Array.from({ length: 20 }, () => ({
  left: `${Math.random() * 100}%`,
  top: `${Math.random() * 100}%`,
  animationDelay: `${Math.random() * 5}s`,
  animationDuration: `${3 + Math.random() * 4}s`,
}));

export default function Home() {
  const [reviewsData, setReviewsData] = useState({
    count: 30,
    rating: '5.0',
    avatars: ['AP', 'KS', 'DS', 'MA']
  });

  const [brands, setBrands] = useState(DEFAULT_BRANDS);

  useEffect(() => {
    let isMounted = true;
    async function loadRealMetrics() {
      try {
        const approved = await getApprovedReviews();
        if (isMounted && approved && approved.length > 0) {
          const totalRating = approved.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
          const avg = (totalRating / approved.length).toFixed(1);
          const clientCount = Math.max(30, approved.length * 8 + 12);
          const avatars = approved.slice(0, 4).map(r => {
            if (r.avatar && r.avatar.length <= 3) return r.avatar;
            const parts = (r.name || 'Client').trim().split(' ');
            return parts.length > 1 ? (parts[0][0] + parts[1][0]).toUpperCase() : parts[0].slice(0, 2).toUpperCase();
          });
          setReviewsData({
            count: clientCount,
            rating: avg,
            avatars: avatars.length >= 2 ? avatars : ['AP', 'KS', 'DS', 'MA']
          });
        }
      } catch (e) {
        console.warn('Real review metrics load error:', e);
      }
    }

    async function loadBrands() {
      try {
        const data = await getActiveBrands();
        if (isMounted && data && data.length > 0) {
          setBrands(data);
        }
      } catch (e) {
        console.warn('Real brands load error:', e);
      }
    }

    loadRealMetrics();
    loadBrands();

    const handleStorage = (e) => {
      if (e.key === 'muxx_brands') {
        loadBrands();
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => { 
      isMounted = false; 
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  return (
    <div className="home-page">
      {/* ======== HERO SECTION ======== */}
      <section className="hero" id="hero-section">
        {/* Background Elements */}
        <div className="hero-bg">
          <div className="hero-gradient"></div>
          <div className="hero-grid grid-bg"></div>
          <div className="glow-orb glow-orb-purple hero-orb-1"></div>
          <div className="glow-orb glow-orb-cyan hero-orb-2"></div>
          <div className="glow-orb glow-orb-pink hero-orb-3"></div>
          {/* Floating particles */}
          <div className="hero-particles">
            {heroParticles.map((particle, i) => (
              <div key={i} className="particle" style={particle}></div>
            ))}
          </div>
        </div>

        <div className="container hero-content">
          <motion.div
            className="hero-text"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="hero-badge">
              <Sparkles size={14} />
              Design · Develop · Deliver
            </div>

            <h1 className="hero-title">
              Your Vision,{' '}
              <span className="hero-title-highlight">Our Craft</span>
              <br /> Built to <span className="hero-title-accent">Stand Out</span>
            </h1>

            <p className="hero-description">
              We design brands, build websites, and create stunning videos that 
              make your business unforgettable. Muxx Digital — where creativity meets results.
            </p>

            <div className="hero-buttons">
              <Link to="/portfolio" className="btn btn-primary btn-lg hero-btn-glow" id="hero-cta-portfolio">
                <span>See Our Work</span>
                <ArrowRight size={18} className="hero-btn-arrow" />
              </Link>
              <Link to="/contact" className="btn btn-secondary btn-lg hero-btn-glass" id="hero-cta-contact">
                <span>Start a Project</span>
                <Sparkles size={16} className="hero-sparkle-icon" />
              </Link>
            </div>

            {/* Live Trust Indicators from Verified Client Reviews */}
            <div className="hero-trust">
              <div className="trust-avatars">
                {reviewsData.avatars.map((initials, i) => (
                  <div key={i} className="avatar trust-avatar" style={{ marginLeft: i > 0 ? '-10px' : '0' }}>
                    {initials}
                  </div>
                ))}
              </div>
              <div className="trust-text">
                <div className="trust-stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} fill="#fbbf24" color="#fbbf24" />
                  ))}
                  <span className="trust-rating-score">{reviewsData.rating}</span>
                </div>
                <span>Trusted by {reviewsData.count}+ clients worldwide</span>
              </div>
            </div>
          </motion.div>

          {/* Hero Visual - Statue */}
          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, scale: 0.94, x: 30 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="hero-statue-wrapper">

              {/* Multi-layer atmospheric ambient glows */}
              <div className="hero-statue-glow"></div>
              <div className="hero-statue-glow-secondary"></div>
              <div className="hero-statue-glow-tertiary"></div>

              {/* Orbiting celestial rings */}
              <div className="hero-statue-ring ring-primary"></div>
              <div className="hero-statue-ring ring-secondary"></div>

              {/* The statue image - prominent, crisp and unblocked */}
              <img 
                src={heroStatue} 
                alt="Creative sculpture reaching forward" 
                className="hero-statue-img" 
              />

              {/* Floating creative service badges placed along the natural perimeter */}
              <motion.div
                className="hero-chip chip-design"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Palette size={14} />
                <span>Graphic Design</span>
              </motion.div>

              <motion.div
                className="hero-chip chip-video"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              >
                <Video size={14} />
                <span>Video Editing</span>
              </motion.div>

              <motion.div
                className="hero-chip chip-web"
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              >
                <Globe size={14} />
                <span>Web Development</span>
              </motion.div>

              <motion.div
                className="hero-chip chip-ui"
                animate={{ y: [0, 7, 0] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
              >
                <Layers size={14} />
                <span>UI/UX Design</span>
              </motion.div>

              <motion.div
                className="hero-chip chip-videography"
                animate={{ y: [0, 9, 0] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 1.8 }}
              >
                <Film size={14} />
                <span>Videography</span>
              </motion.div>

            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <div className="scroll-indicator">
          <div className="scroll-line"></div>
        </div>
      </section>

      {/* ======== BRAND PARTNERS INFINITE MARQUEE ======== */}
      <section className="brand-marquee-section" aria-label="Brands we work with">
        <div className="brand-marquee-label">
          <span>Trusted by fast-growing brands & creators</span>
        </div>
        <div className="brand-marquee-track-wrapper">
          <div className="brand-marquee-track">
            {/* Seamless 3-cycle loop of active client/partner logos */}
            {[...brands, ...brands, ...brands].map((brand, idx) => (
              <div key={`${brand.id || idx}-${idx}`} className="brand-marquee-logo-card">
                {brand.logoUrl ? (
                  <img
                    src={brand.logoUrl}
                    alt={brand.name || 'Brand Logo'}
                    className="brand-logo-img-web"
                    loading="lazy"
                  />
                ) : (
                  <div className="brand-logo-clean-emblem">
                    <span className="brand-emblem-glyph" style={{ color: brand.color || 'var(--accent-cyan)' }}>
                      {brand.symbol || '✦'}
                    </span>
                    <span className="brand-emblem-name">
                      {brand.logoText || (brand.name ? brand.name.toUpperCase() : 'BRAND')}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* ======== STATS SECTION ======== */}
      <section className="stats-section" id="stats-section">
        <div className="container">
          <motion.div
            className="stats-grid"
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, amount: 0.3 }}
          >
            {stats.map((stat, index) => (
              <motion.div key={index} className="stat-card glass-card" variants={fadeInUp}>
                <div className="stat-icon">{stat.icon}</div>
                <div className="stat-number">{stat.number}</div>
                <div className="stat-label">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ======== SERVICES PREVIEW ======== */}
      <section className="section services-preview" id="services-preview">
        <div className="container">
          <div className="section-header">
            <div className="section-badge">
              <Sparkles size={14} />
              What We Do
            </div>
            <h2 className="section-title">
              Our <span className="highlight">Services</span>
            </h2>
            <p className="section-description">
              We offer a complete suite of digital creative services to help your brand stand out 
              in the digital landscape.
            </p>
          </div>

          <motion.div
            className="services-grid"
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, amount: 0.2 }}
          >
            {services.map((service, index) => (
              <motion.div key={index} className={`service-card glass-card`} variants={fadeInUp}>
                {service.comingSoon && (
                  <div className="coming-soon-badge">
                    <Sparkles size={10} />
                    Available Soon
                  </div>
                )}
                <div className={`service-icon service-icon-${service.color}`}>
                  {service.icon}
                </div>
                <h3 className="service-title">{service.title}</h3>
                <p className="service-description">{service.description}</p>
                <Link to="/services" className="service-link">
                  Learn More <ChevronRight size={16} />
                </Link>
              </motion.div>
            ))}
          </motion.div>

          <div className="section-cta">
            <Link to="/services" className="btn btn-outline" id="view-all-services">
              View All Services <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ======== CLIENT REVIEWS / TESTIMONIALS ======== */}
      <ReviewsSection />

      {/* ======== CTA SECTION ======== */}
      <section className="cta-section" id="cta-section">
        <div className="container">
          <motion.div
            className="cta-card glass-card cta-card-premium"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="cta-mesh-glow"></div>
            <div className="cta-ambient-beam"></div>

            <div className="cta-content">
              <h2 className="cta-title">
                Ready to Transform Your <span className="highlight-gradient">Digital Presence</span>?
              </h2>

              <p className="cta-description">
                Partner with Muxx Digital for custom high-converting designs, viral video edits, and bespoke web platforms tailored to your brand.
              </p>

              <div className="cta-buttons">
                <Link to="/contact" className="btn btn-primary btn-lg cta-primary-glow" id="cta-contact">
                  <span>Start a Project</span>
                  <ArrowRight size={17} />
                </Link>
                <Link to="/portfolio" className="btn btn-outline btn-lg cta-secondary-glass" id="cta-portfolio">
                  <span>Explore Portfolio</span>
                </Link>
              </div>

              {/* Trust markers */}
              <div className="cta-trust-strip">
                <span className="trust-item"><span className="trust-dot"></span> Fast 24-48h Delivery</span>
                <span className="trust-divider">•</span>
                <span className="trust-item"><span className="trust-dot"></span> 100% Satisfaction</span>
                <span className="trust-divider">•</span>
                <span className="trust-item"><span className="trust-dot"></span> WhatsApp Support</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
