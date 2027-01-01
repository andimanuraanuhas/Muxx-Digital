import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight, Palette, Video, Code, PenTool, ChevronLeft, ChevronRight, Film, Clock3,
  Layers, Camera, Compass, Sparkles
} from 'lucide-react';
import { getActiveBrands } from '../../services/brandsService';
import { getHomeProjects, getInitialCachedHomeProjects } from '../../services/projectsService';
import { getProjectGallery } from '../../utils/portfolioMedia';
import ReviewsSection from '../../components/website/ReviewsSection';
import HomePortfolioCollage from '../../components/website/HomePortfolioCollage';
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

const processSteps = [
  {
    number: '01',
    title: 'Discovery',
    description: 'We learn about your brand, goals, and vision through detailed consultation.',
  },
  {
    number: '02',
    title: 'Strategy',
    description: 'We develop a tailored plan and creative direction for your project.',
  },
  {
    number: '03',
    title: 'Design & Build',
    description: 'Our team brings the strategy to life with precision and creativity.',
  },
  {
    number: '04',
    title: 'Launch & Support',
    description: 'We deliver the final product and provide ongoing support.',
  },
];

export default function Home() {
  const isNativeApp = window.Capacitor?.isNativePlatform?.() === true;
  const reduceMotion = useReducedMotion();
  const [initialProjectLists] = useState(getInitialCachedHomeProjects);
  const [brands, setBrands] = useState([]);
  const [brandsLoading, setBrandsLoading] = useState(true);
  const [featuredProjects, setFeaturedProjects] = useState(initialProjectLists.portfolioProjects);
  const [heroProjects, setHeroProjects] = useState(initialProjectLists.heroProjects);
  const [heroStage, setHeroStage] = useState('visual');
  const heroRef = useRef(null);
  const workTrackRef = useRef(null);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return undefined;

    const mobileViewport = window.matchMedia('(max-width: 768px)');
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      if (isNativeApp && !mobileViewport.matches) {
        heroEl.style.removeProperty('--hero-scroll');
        setHeroStage('visual');
        return;
      }

      const rect = heroEl.getBoundingClientRect();
      const progress = isNativeApp
        ? Math.min(1, Math.max(0, -rect.top / Math.max(1, heroEl.offsetHeight - window.innerHeight)))
        : Math.min(1, Math.max(0, -rect.top / Math.max(1, heroEl.offsetHeight)));
      heroEl.style.setProperty('--hero-scroll', progress.toFixed(4));
      if (isNativeApp) {
        setHeroStage(progress >= 0.32 ? 'text' : 'visual');
      } else {
        heroEl.style.setProperty('--hero-parallax', `${Math.round(-rect.top * 0.08)}px`);
      }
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
      heroEl.style.removeProperty('--hero-scroll');
      heroEl.style.removeProperty('--hero-parallax');
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isNativeApp]);

  useEffect(() => {
    let active = true;
    getActiveBrands()
      .then((list) => {
        if (active && Array.isArray(list)) setBrands(list);
      })
      .catch((error) => {
        console.warn('Featured brands fetch error:', error);
      })
      .finally(() => {
        if (active) setBrandsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isNativeApp) return undefined;
    let active = true;
    getHomeProjects()
      .then(({ portfolioProjects, heroProjects: selectedHeroProjects }) => {
        if (!active) return;
        setFeaturedProjects(portfolioProjects);
        setHeroProjects(selectedHeroProjects);
      })
      .catch((error) => {
        console.warn('Featured portfolio fetch error:', error);
      });

    return () => {
      active = false;
    };
  }, [isNativeApp]);

  const moveFeaturedWork = (direction) => {
    const track = workTrackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.78, behavior: 'smooth' });
  };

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

          {!isNativeApp && <HomePortfolioCollage projects={heroProjects} />}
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
      <section className="brands-showcase-section" id="brands-section" aria-busy={brandsLoading}>
        <div className="brands-marquee-viewport">
          {marqueeBrands.length > 0 ? (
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
          ) : brandsLoading ? (
            <div className="brands-marquee-track brands-marquee-track--loading" aria-hidden="true">
              {Array.from({ length: 12 }, (_, index) => (
                <div key={index} className="brand-marquee-pill brand-marquee-pill--loading">
                  <span className="brand-marquee-skeleton" />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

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
              <motion.div
                key={index}
                className={`service-card glass-card service-card-${service.color}`}
                variants={fadeInUp}
              >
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

      {!isNativeApp && featuredProjects.length > 0 && (
        <section className="home-work-section" id="featured-work" aria-labelledby="featured-work-title">
          <div className="container">
            <div className="home-work-heading">
              <div>
                <span className="home-section-kicker"><Sparkles size={14} /> A look inside the studio</span>
                <h2 id="featured-work-title">Selected <span>work</span></h2>
                <p>Explore our collection of projects that showcase our creativity and technical expertise.</p>
              </div>
              <div className="home-work-controls">
                <button type="button" onClick={() => moveFeaturedWork(-1)} aria-label="Scroll to previous projects">
                  <ChevronLeft size={19} />
                </button>
                <button type="button" onClick={() => moveFeaturedWork(1)} aria-label="Scroll to next projects">
                  <ChevronRight size={19} />
                </button>
                <Link to="/portfolio">View all work <ArrowRight size={15} /></Link>
              </div>
            </div>

            <div className="home-work-track" ref={workTrackRef} tabIndex={0} aria-label="Selected portfolio projects">
              {featuredProjects.map((project, index) => {
                const cover = getProjectGallery(project)[0];
                const color = /^#[\da-f]{3,8}$/i.test(project.color || '') ? project.color : '#8651d6';
                return (
                  <motion.article
                    className="home-work-card"
                    key={project.id || project.slug || project.title}
                    whileHover={reduceMotion ? undefined : { y: -7, rotateY: -2 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                  >
                    <Link to="/portfolio" className="home-work-card-link" aria-label={`View ${project.title} in the portfolio`}>
                      <div className="home-work-art" style={{ '--project-accent': color }}>
                        {cover ? (
                          <img src={cover} alt="" loading="lazy" decoding="async" />
                        ) : (
                          <div className="home-work-art-fallback"><Layers size={42} /></div>
                        )}
                        <span className="home-work-number">{String(index + 1).padStart(2, '0')}</span>
                        <span className="home-work-open"><ArrowRight size={17} /></span>
                        <div className="home-work-card-copy">
                          <span>{project.service || project.category || 'MUXX Digital'}</span>
                          <h3>{project.title}</h3>
                          {project.description && <p>{project.description}</p>}
                        </div>
                      </div>
                    </Link>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {!isNativeApp && (
        <>
          <section className="home-process-section" id="home-process" aria-labelledby="home-process-title">
            <div className="container">
              <div className="home-process-heading">
                <span className="home-section-kicker"><Compass size={14} /> Our process</span>
                <h2 id="home-process-title">From first idea<br /><span>to final delivery.</span></h2>
                <p>A streamlined approach to delivering exceptional results, every time.</p>
              </div>
              <div className="home-process-track">
                <div className="home-process-line" aria-hidden="true"><span /></div>
                {processSteps.map((step, index) => (
                  <motion.article
                    className="home-process-step"
                    key={step.number}
                    initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={reduceMotion ? { duration: 0 } : { duration: 0.55, delay: index * 0.08 }}
                  >
                    <span className="home-process-number">{step.number}</span>
                    <span className="home-process-node" aria-hidden="true" />
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>
          <ReviewsSection />
        </>
      )}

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
