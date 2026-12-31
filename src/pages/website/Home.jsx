import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, Palette, Video, Code, PenTool, ChevronRight, Film, Clock3,
  Globe, Layers, Camera
} from 'lucide-react';
import heroStatue from '../../assets/hero-statue.png';
import { getActiveBrands } from '../../services/brandsService';
import './Home.css';

const services = [
  {
    icon: <Palette size={28} />,
    title: 'Graphic Design',
    description: 'Brand identities, corporate guidelines, export packaging, social campaigns, and concert or event graphics.',
    color: 'purple',
  },
  {
    icon: <Video size={28} />,
    title: 'Video Editing',
    description: 'Promotional reels, commercial edits, color grading, motion graphics, LED visuals, and podcast post-production.',
    color: 'cyan',
  },
  {
    icon: <Code size={28} />,
    title: 'Web Development',
    description: 'Responsive business websites, full-stack platforms, dashboards, REST APIs, and cloud deployment.',
    color: 'green',
  },
  {
    icon: <PenTool size={28} />,
    title: 'UI/UX Design',
    description: 'User-centered web and mobile interfaces, wireframes, prototypes, design systems, and dark/light experiences.',
    color: 'pink',
  },
  {
    icon: <Film size={28} />,
    title: 'Videography',
    description: 'On-location filming, multi-camera podcasts, live event coverage, commercial shoots, and visual storytelling.',
    color: 'orange',
  },
  {
    icon: <Camera size={28} />,
    title: 'Photography',
    description: 'Event & concert coverage, portraits, product photography, commercial shoots, and private client photo galleries.',
    color: 'blue',
  },
];

const valuePillars = [
  {
    icon: <Layers size={22} />,
    accent: '#a855f7',
    title: 'Design + Code Fusion',
    description: 'High-impact visual artistry backed by software engineering precision.',
  },
  {
    icon: <ArrowRight size={22} />,
    accent: '#22d3ee',
    title: 'End-to-End Execution',
    description: 'Complete creative and technical delivery, from brand concepts and video production to live web deployment.',
  },
  {
    icon: <Film size={22} />,
    accent: '#34d399',
    title: 'Multi-Disciplinary Experience',
    description: 'Creative work spanning music concerts, corporate branding, export packaging, podcasts, and web platforms.',
  },
  {
    icon: <Code size={22} />,
    accent: '#f472b6',
    title: 'Modern Creative & Tech Stack',
    description: 'Adobe Creative Cloud, Figma, DaVinci Resolve, React, Python, and professional production workflows.',
  },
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
  const [brands, setBrands] = useState([]);
  const [heroStage, setHeroStage] = useState('visual');
  const heroRef = useRef(null);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return undefined;

    const mq = window.matchMedia('(max-width: 768px)');
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      if (!mq.matches) {
        heroEl.style.removeProperty('--hero-scroll');
        setHeroStage('visual');
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      const maxScroll = Math.max(1, heroEl.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / maxScroll));
      heroEl.style.setProperty('--hero-scroll', progress.toFixed(4));
      setHeroStage(progress >= 0.32 ? 'text' : 'visual');
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    let active = true;
    getActiveBrands()
      .then((list) => {
        if (active && Array.isArray(list)) setBrands(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const baseBrands = [];
  if (brands.length > 0) {
    const repeats = Math.max(2, Math.ceil(12 / brands.length));
    for (let i = 0; i < repeats; i += 1) {
      baseBrands.push(...brands);
    }
  }
  const marqueeBrands = baseBrands.length > 0 ? [...baseBrands, ...baseBrands] : [];

  return (
    <div className="home-page">
      {/* ======== HERO SECTION ======== */}
      <section className="hero" id="hero-section" ref={heroRef} data-hero-stage={heroStage}>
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
            <div className="hero-text-stage">
              <h1 className="hero-title">
                Modern Unique <span className="hero-title-highlight">eXperience</span>
                <br /> &amp; <span className="hero-title-accent">eXcellence.</span>
              </h1>

              <p className="hero-description">
                Engineering logic and creative design to launch your next big idea. Specializing in Graphic Design,
                Video Editing, Web Development, UI/UX Design, Videography, and Photography to build digital experiences that stand out.
              </p>

              <div className="hero-buttons">
                <Link to="/contact" className="btn btn-primary btn-lg hero-btn-glow" id="hero-cta-contact">
                  <span>Start a Project</span>
                  <ArrowRight size={18} className="hero-btn-arrow" />
                </Link>
                <Link to="/portfolio" className="btn btn-secondary btn-lg hero-btn-glass" id="hero-cta-portfolio">
                  <span>Explore Our Work</span>
                  <ChevronRight size={16} className="hero-work-arrow" />
                </Link>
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
              <div className="hero-statue-stage">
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
              </div>

              {/* Floating creative service badges placed along the natural perimeter */}
              <div className="hero-chips-group">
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

                <motion.div
                  className="hero-chip chip-photography"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 4.7, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
                >
                  <Camera size={14} />
                  <span>Photography</span>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <div className="hero-mobile-scroll-cue" aria-hidden="true">
          <span>Scroll to explore</span>
          <span className="hero-mobile-scroll-dot"></span>
        </div>
        <div className="scroll-indicator">
          <div className="scroll-line"></div>
        </div>
      </section>

      {/* ======== BRANDS WE WORKED WITH ======== */}
      {marqueeBrands.length > 0 && (
        <section className="brands-showcase-section" id="brands-section">
          <div className="brands-marquee-viewport">
            <div className="brands-marquee-track">
              {marqueeBrands.map((brand, idx) => (
                <div
                  key={`${brand.id || brand.name}-${idx}`}
                  className="brand-marquee-pill"
                  title={brand.name}
                >
                  {brand.logoUrl ? (
                    <img
                      src={brand.logoUrl}
                      alt={brand.name}
                      className="brand-marquee-logo"
                      loading="lazy"
                    />
                  ) : (
                    <div className="brand-marquee-fallback">
                      {brand.symbol && (
                        <span className="brand-marquee-symbol" style={{ color: brand.color || '#a855f7' }}>
                          {brand.symbol}
                        </span>
                      )}
                      <span className="brand-marquee-name">{brand.logoText || brand.name}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ======== CORE VALUE PILLARS ======== */}
      <section className="stats-section" id="value-pillars">
        <div className="container">
          <motion.div
            className="value-pillars-grid"
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, amount: 0.3 }}
          >
            {valuePillars.map((pillar) => (
              <motion.div
                key={pillar.title}
                className="value-pillar-card glass-card"
                style={{ '--pillar-accent': pillar.accent }}
                variants={fadeInUp}
              >
                <div className="value-pillar-icon">{pillar.icon}</div>
                <h2>{pillar.title}</h2>
                <p>{pillar.description}</p>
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
              <Layers size={14} />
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
              <motion.div key={index} className={`service-card glass-card service-card-${service.color}`} variants={fadeInUp}>
                {service.comingSoon && (
                  <div className="coming-soon-badge">
                    <Clock3 size={10} />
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
                Partner with MUXX Digital for Graphic Design, Video Editing, Web Development, UI/UX Design, and Videography tailored to your idea.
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
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
