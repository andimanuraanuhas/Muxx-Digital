import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight, Briefcase, CheckCircle2, Compass, Code2,
  Globe2, Heart, Layers, Palette, Rocket, ShieldCheck, Target, UserCheck, Video, Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import './About.css';

const values = [
  {
    icon: Layers,
    title: 'Design + Code Fusion',
    tag: 'Craft',
    highlight: 'Visual Artistry + Engineering',
    accent: '#38bdf8',
    description: 'High-impact visual artistry backed by software engineering precision.',
  },
  {
    icon: Rocket,
    title: 'End-to-End Execution',
    tag: 'Delivery',
    highlight: 'Creative + Technical',
    accent: '#ec4899',
    description: 'Complete creative and technical delivery, from initial brand concepts and video production to live web deployment.',
  },
  {
    icon: Globe2,
    title: 'Multi-Disciplinary Experience',
    tag: 'Experience',
    highlight: 'Creative + Digital',
    accent: '#a855f7',
    description: 'A creative track record spanning music concerts, corporate branding, export packaging, podcasts, and web platforms.',
  },
  {
    icon: Zap,
    title: 'Modern Creative & Tech Stack',
    tag: 'Technology',
    highlight: 'Modern Tools + Workflows',
    accent: '#34d399',
    description: 'Built with Adobe Creative Cloud, Figma, DaVinci Resolve, React, Python, and professional production workflows.',
  },
];

const roadmapNodes = [
  {
    step: '01',
    year: '2019',
    location: 'AM Design',
    title: 'The Beginning',
    subtitle: 'Graphic Design Foundations',
    icon: Rocket,
    color: '#a855f7',
    tag: 'Beginning',
    description: 'Launched AM Design, focusing on graphic design—social media visuals, custom posters, and digital artwork with clean visual storytelling.',
  },
  {
    step: '02',
    year: '2020–2021',
    location: 'AM Design',
    title: 'Creative Expansion',
    subtitle: 'Photo Framing & Personalized Print',
    icon: Layers,
    color: '#38bdf8',
    tag: 'Expansion',
    description: 'Expanded beyond digital screens into custom photo framing and print design, delivering personalized framed artwork alongside commercial graphic design.',
  },
  {
    step: '03',
    year: '2022–2023',
    location: 'Monkey Graphic',
    title: 'The Rebrand',
    subtitle: 'Video Editing Expansion',
    icon: Video,
    color: '#38bdf8',
    tag: 'Rebrand',
    description: 'Rebranded as Monkey Graphic and expanded into professional video editing, producing promotional videos, reels, and commercial edits alongside brand design.',
  },
  {
    step: '04',
    year: '2023–2024',
    location: 'Concerts & Brands',
    title: 'Scale & Digital Growth',
    subtitle: 'Visuals, Branding & Web Design',
    icon: Palette,
    color: '#34d399',
    tag: 'Growth',
    description: 'Created visual campaigns for music concerts such as Mandaram, corporate logos, and export packaging, while expanding into web design and UI/UX.',
  },
  {
    step: '05',
    year: '2024–2025',
    location: 'Podcast & Technology',
    title: 'Multi-Media & Tech Leadership',
    subtitle: 'Production, Systems & Community',
    icon: Code2,
    color: '#ec4899',
    tag: 'Leadership',
    description: 'Added multi-camera podcast shooting and studio videography, engineered full-stack web applications, and led visual visibility for CloudSpace v1.0.',
  },
  {
    step: '06',
    year: '2026–Present',
    location: 'MUXX Digital',
    title: 'The New Era',
    subtitle: 'Creative & Tech Startup',
    icon: Rocket,
    color: '#fbbf24',
    tag: 'Today',
    description: 'Unified years of design, media, and software engineering experience as MUXX Digital, delivering Graphic Design, Video Editing, Web Development, UI/UX Design, and Videography.',
  },
];

const founderSocials = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/amanuhas/',
    icon: <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.67 1.67 0 1 0 0-3.34 1.67 1.67 0 0 0 0 3.34M7.86 18.5V10.13H5.07V18.5h2.79Z" /></svg>,
  },
  {
    label: 'GitHub',
    href: 'https://github.com/ManurAnuhas',
    icon: <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" /></svg>,
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/muxx.digital.sl/',
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>,
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/muxx.digital/',
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>,
  },
];

export default function About() {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const journeyWrapperRef = useRef(null);
  const journeyStageRef = useRef(null);
  const timelineRef = useRef(null);

  useEffect(() => {
    const wrapper = journeyWrapperRef.current;
    const stage = journeyStageRef.current;
    const timeline = timelineRef.current;
    const viewport = stage?.querySelector('.journey-timeline-viewport');

    if (!wrapper || !stage || !timeline || !viewport) return undefined;

    let animationFrame = 0;
    const updateTimeline = () => {
      const horizontalDistance = Math.max(0, timeline.scrollWidth - viewport.clientWidth);
      const stageHeight = stage.offsetHeight;
      const stickyTop = Number.parseFloat(window.getComputedStyle(stage).top) || 0;

      wrapper.style.setProperty('--journey-scroll-distance', `${horizontalDistance}px`);
      wrapper.style.setProperty('--journey-stage-height', `${stageHeight}px`);

      const progress = horizontalDistance
        ? Math.min(1, Math.max(0, (stickyTop - wrapper.getBoundingClientRect().top) / horizontalDistance))
        : 0;

      timeline.style.transform = `translate3d(${-horizontalDistance * progress}px, 0, 0)`;
      stage.style.setProperty('--timeline-progress', progress.toFixed(4));
      const nextIndex = Math.min(roadmapNodes.length - 1, Math.round(progress * (roadmapNodes.length - 1)));
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
    };
    const scheduleUpdate = () => {
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(updateTimeline);
    };

    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(stage);
    resizeObserver.observe(viewport);
    resizeObserver.observe(timeline);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div className="about-page">
      <section className="page-hero" id="about-hero">
        <div className="page-hero-bg">
          <div
            className="glow-orb glow-orb-purple"
            style={{ width: 400, height: 400, top: -100, right: '10%', opacity: 0.15 }}
          />
          <div
            className="glow-orb glow-orb-cyan"
            style={{ width: 250, height: 250, bottom: 0, left: '5%', opacity: 0.1 }}
          />
        </div>
        <div className="container">
          <motion.div
            className="page-hero-content"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="page-hero-title">
              Creative vision.<br />
              <span className="highlight">Digital craft.</span>
            </h1>
            <p className="page-hero-description">
              MUXX Digital brings graphic design, video and software together to help brands turn ambitious ideas into distinctive digital experiences.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section" id="our-story">
        <div className="container">
          <div className="about-story-grid">
            <motion.div
              className="about-story-content"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="section-badge">
                <Compass size={14} />
                Our Story &amp; Purpose
              </div>
              <h2 className="about-story-title">
                Where Visionary Design Meets <span className="highlight">Modern Engineering</span>
              </h2>
              <p className="about-story-text">
                MUXX Digital is a Sri Lanka-based creative and technology startup founded by Manura Anuhas. What began in 2019 as a passion for graphic design grew through custom photo framing, video editing, event visuals, and web design.
              </p>
              <p className="about-story-text">
                In 2026, we unified and expanded these capabilities under one future-ready identity—MUXX Digital—bringing Graphic Design, Video Editing, Web Development, UI/UX Design, Videography, and Photography together under a quality-driven agency brand.
              </p>

              <div className="about-story-highlights">
                <div className="story-highlight-pill">
                  <ShieldCheck size={15} className="highlight-icon" />
                  <span>Quality-First Delivery</span>
                </div>
                <div className="story-highlight-pill">
                  <Zap size={15} className="highlight-icon" />
                  <span>High-Impact Creative Direction</span>
                </div>
                <div className="story-highlight-pill">
                  <Globe2 size={15} className="highlight-icon" />
                  <span>Modern Tech-Stack Built to Scale</span>
                </div>
              </div>

              <div className="about-story-actions">
                <Link to="/contact" className="btn btn-primary" id="about-cta">
                  Work With Us <ArrowRight size={16} />
                </Link>
                <Link to="/portfolio" className="btn btn-secondary" id="about-view-work">
                  View Our Work
                </Link>
              </div>
            </motion.div>

            <motion.div
              className="about-story-visual"
              aria-label="MUXX Digital — Creative & Technology Studio"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="story-orbit-stage">
                <div className="story-orbit-glow" aria-hidden="true" />
                <div className="story-orbit-ring story-orbit-ring--outer" aria-hidden="true">
                  <span className="story-orbit-node story-orbit-node--purple" />
                </div>
                <div className="story-orbit-ring story-orbit-ring--inner" aria-hidden="true">
                  <span className="story-orbit-node story-orbit-node--cyan" />
                </div>

                <div className="story-orbit-core">
                  <img src="/muxx-logo.png" alt="MUXX Digital" className="story-orbit-logo" />
                  <div className="story-orbit-role">Creative &amp; Tech Studio</div>
                  <p className="story-orbit-summary">
                    Design · Video · Web · UI/UX · Photography
                  </p>
                  <div className="story-orbit-meta">Est. 2019 · Sri Lanka</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="section founder-section" id="founder-section">
        <div className="founder-glow-ambient founder-glow-left" />
        <div className="founder-glow-ambient founder-glow-right" />
        <div className="container">
          <div className="founder-grid">
            <motion.div
              className="founder-visual-column"
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            >
              <div className="founder-portrait-stage">
                <div className="founder-portrait-aura" />
                <div className="founder-portrait-frame">
                  <img
                    src="/manura-anuhas.jpg"
                    alt="Manura Anuhas, founder of MUXX Digital"
                    className="founder-portrait-img"
                  />
                </div>
                <div className="founder-floating-badge">
                  <UserCheck size={17} />
                  <span className="badge-name">Manura Anuhas</span>
                  <span className="badge-role">Founder</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="founder-content-column"
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            >
              <div className="section-badge">
                <Rocket size={14} />
                Leadership &amp; Creative Vision
              </div>

              <div className="founder-name-group">
                <h2 className="founder-person-name">Manura Anuhas</h2>
                <div className="founder-role-banner">
                  <Briefcase size={15} className="role-banner-icon" />
                  <span className="founder-primary-role">Founder</span>
                  <span className="founder-role-sep">/</span>
                  <span className="founder-company-role">MUXX Digital</span>
                </div>
                <div className="founder-credential-pill">
                  <span>BSc (Hons) Software Engineering at SLTC</span>
                  <span className="credential-sep" aria-hidden="true">·</span>
                  <span className="credential-highlight">IEEE &amp; Leo Club Leadership</span>
                </div>
              </div>

              <div className="founder-bio-text">
                <p>
                  I’m <strong>Andi Manura Anuhas (Manura Anuhas)</strong>, founder of MUXX Digital, a Graphic &amp; UI/UX Designer, and Full-Stack Software Developer. My work brings creative design and software engineering together.
                </p>
                <p>
                  I am an undergraduate in the BSc (Hons) Software Engineering program at Sri Lanka Technological Campus (SLTC), Public Visibility Head at the IEEE Computer Society Student Branch Chapter of SLTC for 2025/2026, and Vice President of the Leo Club of Colombo Griffins.
                </p>
                <p className="founder-vision-quote">
                  “My vision is to help brands and businesses stand out, grow, and succeed with fresh designs and smart digital solutions.”
                </p>
              </div>

              <div className="founder-social-section">
                <span className="founder-social-label">Connect with Manura</span>
                <div className="founder-social-links">
                  {founderSocials.map(({ label, href, icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="founder-social-btn"
                      aria-label={`Manura Anuhas on ${label}`}
                    >
                      {icon}
                      <span>{label}</span>
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="section vision-mission-section" id="vision-mission">
        <div className="container">
          <div className="section-header">
            <div className="section-badge">
              <Compass size={14} />
              Strategic Direction
            </div>
            <h2 className="section-title">
              Our <span className="highlight">Vision</span> &amp; <span className="highlight">Mission</span>
            </h2>
            <p className="section-description">
              Guiding principles charting our continuous growth, creative excellence, and dedication to our clients.
            </p>
          </div>

          <div className="vision-mission-grid">
            <motion.div
              className="vision-mission-card vision-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="vm-card-header">
                <div className="vm-icon-box vision-icon"><Globe2 size={24} /></div>
                <span className="vm-badge vision-badge">Our Vision</span>
              </div>
              <h3 className="vm-card-title">A Go-To Creative &amp; Tech Partner</h3>
              <p className="vm-card-text">
                To be the go-to creative and tech partner that helps brands and businesses stand out, grow, and succeed with fresh designs and smart digital solutions.
              </p>
              <div className="vm-pill-list">
                <span className="vm-pill">Fresh Designs</span>
                <span className="vm-pill">Smart Digital Solutions</span>
                <span className="vm-pill">Business Growth</span>
              </div>
            </motion.div>

            <motion.div
              className="vision-mission-card mission-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              <div className="vm-card-header">
                <div className="vm-icon-box mission-icon"><Target size={24} /></div>
                <span className="vm-badge mission-badge">Our Mission</span>
              </div>
              <h3 className="vm-card-title">Bridging Visual Artistry &amp; Engineering</h3>
              <p className="vm-card-text">
                To bridge the gap between high-impact visual artistry and precision software engineering—delivering tailored Graphic Design, Video Editing, Web Development, UI/UX Design, and Videography solutions that transform ambitious ideas into lasting digital growth.
              </p>
              <div className="vm-pill-list">
                <span className="vm-pill">Graphic Design</span>
                <span className="vm-pill">Video &amp; Web</span>
                <span className="vm-pill">UI/UX &amp; Videography</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="section values-section" id="values-section">
        <div className="container">
          <div className="section-header">
            <div className="section-badge">
              <Heart size={14} />
              Our Core Principles
            </div>
            <h2 className="section-title">
              What <span className="highlight">Drives</span> Us
            </h2>
            <p className="section-description">
              The foundational values and creative ethos that empower us to craft meaningful digital experiences.
            </p>
          </div>

          <div className="values-grid">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <motion.div
                  key={value.tag}
                  className="value-card"
                  style={{ '--value-accent': value.accent }}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                >
                  <div className="value-card-top">
                    <span className="value-category-badge">{value.tag}</span>
                    <span className="value-num-indicator">0{index + 1}</span>
                  </div>
                  <div className="value-icon"><Icon size={25} /></div>
                  <h3 className="value-title">{value.title}</h3>
                  <p className="value-description">{value.description}</p>
                  <span className="value-highlight-pill">
                    <CheckCircle2 size={13} className="value-check-icon" />
                    {value.highlight}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section journey-map-section" id="timeline-section">
        <div className="container">
          <motion.div
            className="section-header journey-section-header"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="journey-section-kicker">
              <Compass size={14} />
              The story so far
            </div>
            <h2 className="section-title">
              Our Journey <span className="highlight">&amp; Milestones</span>
            </h2>
            <p className="section-description">
              From a solo creative desk in 2019 to a full-spectrum digital and technology startup, this is how our work evolved into MUXX Digital.
            </p>
          </motion.div>

          <div className="journey-map-wrapper" ref={journeyWrapperRef}>
            <div
              className="journey-timeline-stage"
              ref={journeyStageRef}
              style={{ '--active-node-color': roadmapNodes[activeIndex]?.color || '#a855f7' }}
            >
              <div className="journey-timeline-ambient" aria-hidden="true" />
              <div className="journey-timeline-viewport">
                <div className="journey-timeline-beam" aria-hidden="true" />
                <div className="journey-timeline-progress" aria-hidden="true">
                  <span className="journey-timeline-orb" />
                </div>
                <ol className="journey-timeline" ref={timelineRef} aria-label="MUXX Digital milestones">
                  {roadmapNodes.map((node, index) => {
                    const Icon = node.icon;
                    const isActive = index === activeIndex;
                    return (
                      <motion.li
                        key={node.step}
                        className={`journey-milestone ${isActive ? 'is-active' : ''}`}
                        style={{ '--node-color': node.color }}
                        initial={shouldReduceMotion ? false : { opacity: 0, x: 42, scale: 0.96 }}
                        whileInView={{ opacity: 1, x: 0, scale: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={shouldReduceMotion
                          ? { duration: 0 }
                          : { duration: 0.65, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <div className="journey-milestone-copy">
                          <div className="journey-milestone-date">
                            <span className="journey-milestone-step">{node.step}</span>
                            <span className="journey-milestone-year">{node.year}</span>
                          </div>
                          <div className="journey-milestone-content">
                            <div className="journey-milestone-eyebrow">
                              <span>{node.location}</span>
                              <span className="journey-eyebrow-separator" aria-hidden="true">/</span>
                              <span>{node.tag}</span>
                            </div>
                            <h3 className="journey-milestone-title">{node.title}</h3>
                            <p className="journey-milestone-subtitle">{node.subtitle}</p>
                            <p className="journey-milestone-description">{node.description}</p>
                          </div>
                        </div>
                        <div className="journey-milestone-marker" aria-hidden="true">
                          <Icon size={19} />
                        </div>
                      </motion.li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>
          <Link to="/services" className="map-view-work-btn" id="journey-explore-services-btn">
            Explore Services <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
