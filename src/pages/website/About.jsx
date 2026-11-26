import { motion } from 'framer-motion';
import { 
  Sparkles, Target, Heart, Zap, Users, Award, ArrowRight, Code2, 
  Palette, Rocket, UserCheck, Compass, Flag, Milestone, Globe2, 
  Layers, MapPin, ChevronRight, CheckCircle2, Navigation, Crosshair,
  Mail, ExternalLink, ShieldCheck, Flame, BookOpen, Briefcase
} from 'lucide-react';
import { Link } from 'react-router-dom';
import './About.css';

const values = [
  { 
    icon: <Target size={24} />, 
    title: 'Precision', 
    tag: 'Execution',
    highlight: 'Pixel-Perfect',
    accent: '#38bdf8',
    description: 'Every pixel, keyframe, and line of code matters. We deliver meticulous, refined work calibrated to global industry standards.' 
  },
  { 
    icon: <Heart size={24} />, 
    title: 'Passion', 
    tag: 'Dedication',
    highlight: 'Craftsmanship',
    accent: '#ec4899',
    description: 'We live and breathe digital design and engineering. That intense dedication radiates in every creative solution we build.' 
  },
  { 
    icon: <Zap size={24} />, 
    title: 'Innovation', 
    tag: 'Technology',
    highlight: 'Forward-Thinking',
    accent: '#a855f7',
    description: 'We anticipate tomorrow’s creative trends and harness modern development stacks to deliver competitive digital advantage.' 
  },
  { 
    icon: <Users size={24} />, 
    title: 'Collaboration', 
    tag: 'Partnership',
    highlight: 'Client-Centric',
    accent: '#34d399',
    description: 'We don’t just take orders — we integrate seamlessly as strategic creative partners, driving collective business success.' 
  },
];

const roadmapNodes = [
  {
    step: '01',
    wp: 'WP-01',
    year: '2020',
    location: 'Colombo Origin',
    coords: "06°55'N • 79°51'E",
    title: 'The Inception',
    subtitle: 'Agency Founded',
    icon: <Rocket size={18} />,
    color: '#a855f7',
    tag: 'Foundation',
    pos: 'bottom',
    description: 'Muxx Digital was founded with a clear vision: delivering world-class brand identity and graphic design for growing businesses.'
  },
  {
    step: '02',
    wp: 'WP-02',
    year: '2021',
    location: 'Islandwide Reach',
    coords: "07°18'N • 80°38'E",
    title: 'First Milestone',
    subtitle: 'Major Expansion',
    icon: <Award size={18} />,
    color: '#38bdf8',
    tag: 'Growth',
    pos: 'top',
    description: 'Secured foundational commercial contracts, built long-term brand partnerships, and expanded creative service offerings.'
  },
  {
    step: '03',
    wp: 'WP-03',
    year: '2022',
    location: 'Tech Core Lab',
    coords: "06°48'N • 80°09'E",
    title: 'Tech Evolution',
    subtitle: 'Full-Stack Dev',
    icon: <Code2 size={18} />,
    color: '#34d399',
    tag: 'Engineering',
    pos: 'bottom',
    description: 'Integrated modern web development (React, responsive web apps, e-commerce) to provide end-to-end digital solutions.'
  },
  {
    step: '04',
    wp: 'WP-04',
    year: '2023',
    location: 'Studio Alpha',
    coords: "06°53'N • 79°53'E",
    title: 'Creative Studio',
    subtitle: 'Scaling Operations',
    icon: <Palette size={18} />,
    color: '#ec4899',
    tag: 'Scale',
    pos: 'top',
    description: 'Scaled our in-house creative workflow, delivering high-impact multimedia, packaging, and commercial video assets.'
  },
  {
    step: '05',
    wp: 'WP-05',
    year: '2024+',
    location: 'Global Horizon',
    coords: "00°00'N • 00°00'E",
    title: 'Next Frontier',
    subtitle: 'Global Operations',
    icon: <Compass size={18} />,
    color: '#fbbf24',
    tag: 'Future',
    pos: 'bottom',
    description: 'Pioneering custom UI/UX design systems, video production suites, and AI-accelerated workflows for international clients.'
  }
];

const pinCoords = [
  { x: 115, y: 345 },
  { x: 345, y: 175 },
  { x: 575, y: 345 },
  { x: 805, y: 175 },
  { x: 1035, y: 345 }
];

const cardCoords = [
  { x: 10, y: 25 },
  { x: 240, y: 255 },
  { x: 470, y: 25 },
  { x: 700, y: 255 },
  { x: 930, y: 25 }
];

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

export default function About() {
  return (
    <div className="about-page">
      {/* Hero */}
      <section className="page-hero" id="about-hero">
        <div className="page-hero-bg">
          <div className="glow-orb glow-orb-purple" style={{ width: 400, height: 400, top: -80, left: '50%', opacity: 0.15 }}></div>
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
              About Us
            </div>
            <h1 className="page-hero-title">
              The Team Behind <span className="highlight">Muxx Digital</span>
            </h1>
            <p className="page-hero-description">
              We're a passionate team of creatives and developers dedicated to transforming 
              ideas into extraordinary digital experiences.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story Section */}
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
                <Sparkles size={14} />
                Our Story &amp; Purpose
              </div>
              <h2 className="about-story-title">
                Where Visionary Design Meets <span className="highlight">Modern Engineering</span>
              </h2>
              <p className="about-story-text">
                Muxx Digital started with a simple vision: to empower brands and modern businesses to break through the digital noise. What began as an agile creative studio in 2020 has rapidly evolved into a full-spectrum digital innovation agency trusted by ambitious entrepreneurs and established enterprises alike.
              </p>
              <p className="about-story-text">
                We bridge the gap between creative visual artistry and robust engineering. From high-conversion brand identities, cinematic video post-production, to scalable web apps and custom UI/UX design systems — every project is crafted with obsessive attention to detail, purpose-driven strategy, and flawless execution.
              </p>

              {/* Story Highlights Chips */}
              <div className="about-story-highlights">
                <div className="story-highlight-pill">
                  <ShieldCheck size={14} className="highlight-icon" />
                  <span>Quality-First Delivery</span>
                </div>
                <div className="story-highlight-pill">
                  <Flame size={14} className="highlight-icon" />
                  <span>High-Impact Creative Direction</span>
                </div>
                <div className="story-highlight-pill">
                  <Globe2 size={14} className="highlight-icon" />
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
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="about-visual-card glass-card">
                <div className="visual-stat">
                  <Award size={32} className="visual-stat-icon" />
                  <div className="visual-stat-number">50+</div>
                  <div className="visual-stat-label">Projects Delivered</div>
                  <span className="visual-stat-sub">Across 6 Core Creative Fields</span>
                </div>
              </div>
              <div className="about-visual-card glass-card">
                <div className="visual-stat">
                  <Users size={32} className="visual-stat-icon" />
                  <div className="visual-stat-number">30+</div>
                  <div className="visual-stat-label">Happy Clients</div>
                  <span className="visual-stat-sub">Local &amp; International Brands</span>
                </div>
              </div>
              <div className="about-visual-card glass-card">
                <div className="visual-stat">
                  <Zap size={32} className="visual-stat-icon" />
                  <div className="visual-stat-number">100%</div>
                  <div className="visual-stat-label">Client Satisfaction</div>
                  <span className="visual-stat-sub">Tailored End-to-End Solutions</span>
                </div>
              </div>
              <div className="about-visual-card glass-card">
                <div className="visual-stat">
                  <Rocket size={32} className="visual-stat-icon" />
                  <div className="visual-stat-number">4+</div>
                  <div className="visual-stat-label">Years of Innovation</div>
                  <span className="visual-stat-sub">Evolving Since 2020</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Founder & CEO Spotlight */}
      <section className="section founder-section" id="founder-section">
        {/* Ambient background glows */}
        <div className="founder-glow-ambient founder-glow-left"></div>
        <div className="founder-glow-ambient founder-glow-right"></div>

        <div className="container">
          <div className="founder-grid">
            {/* Visual Column */}
            <motion.div
              className="founder-visual-column"
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              <div className="founder-portrait-stage">
                <div className="founder-portrait-aura"></div>
                <div className="founder-portrait-frame">
                  <img
                    src="/manura-anuhas.jpg"
                    alt="Manura Anuhas — Founder & CEO of Muxx Digital"
                    className="founder-portrait-img"
                  />
                  <div className="portrait-inner-overlay"></div>
                </div>
                
                {/* Floating Verified Badge */}
                <div className="founder-floating-badge glass-card">
                  <div className="floating-badge-icon">
                    <UserCheck size={18} />
                  </div>
                  <div className="floating-badge-text">
                    <span className="badge-name">Manura Anuhas</span>
                    <span className="badge-role">Founder &amp; CEO</span>
                  </div>
                  <span className="badge-pulse-indicator" title="Active Creative Director"></span>
                </div>
              </div>
            </motion.div>

            {/* Content Column */}
            <motion.div
              className="founder-content-column"
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              <div className="section-badge">
                <Rocket size={14} />
                Leadership &amp; Creative Vision
              </div>

              <div className="founder-name-group">
                <h2 className="founder-person-name">Manura Anuhas</h2>
                
                <div className="founder-role-banner">
                  <Briefcase size={15} className="role-banner-icon" />
                  <span className="founder-primary-role">Founder &amp; CEO</span>
                  <span className="founder-role-sep">|</span>
                  <span className="founder-company-role">Muxx Digital</span>
                </div>

                {/* Relocated Experience & Leadership Badge */}
                <div className="founder-credential-pill">
                  <span className="credential-title">Software Engineering Undergraduate</span>
                  <span className="credential-sep">•</span>
                  <span className="credential-highlight">IEEE Leadership &amp; Creative Director</span>
                </div>
              </div>

              {/* Exact bio provided by the user with clean text justification */}
              <div className="founder-bio-text justified-bio">
                <p>
                  I’m <strong>Manura Anuhas</strong>, a creative professional and Software Engineering undergraduate passionate about design, technology, and digital innovation. With experience in graphic design, branding, UI/UX, and web development, I combine creativity with technical knowledge to turn ideas into meaningful digital experiences.
                </p>
                <p>
                  As the Founder of <strong>Muxx Digital</strong>, I lead creative direction and digital projects, helping businesses build strong brand identities and grow their online presence. My experience in <strong>IEEE leadership</strong>, creative teams, and digital projects has shaped my approach to collaboration, problem-solving, and delivering quality work.
                </p>
                <p className="founder-vision-quote">
                  "My vision is to build Muxx Digital into a creative technology brand that helps businesses stand out through innovative design, modern technology, and impactful digital solutions."
                </p>
              </div>

              {/* Social Media & Direct Email Connect Strip */}
              <div className="founder-social-section">
                <span className="founder-social-label">Connect with Manura:</span>
                <div className="founder-social-links">
                  <a
                    href="mailto:amanuraanuhas@gmail.com"
                    className="founder-social-btn email-btn"
                    aria-label="Email Manura Anuhas"
                    title="Send Email"
                  >
                    <Mail size={16} />
                    <span>amanuraanuhas@gmail.com</span>
                  </a>

                  <a
                    href="https://www.linkedin.com/in/manuraanuhas/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="founder-social-btn linkedin-btn"
                    aria-label="Manura Anuhas on LinkedIn"
                    title="LinkedIn Profile"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.67 1.67 0 1 0 0-3.34 1.67 1.67 0 0 0 0 3.34M7.86 18.5V10.13H5.07V18.5h2.79Z"/>
                    </svg>
                    <span>LinkedIn</span>
                  </a>

                  <a
                    href="https://github.com/manuraanuhas"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="founder-social-btn github-btn"
                    aria-label="Manura Anuhas on GitHub"
                    title="GitHub Profile"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                    </svg>
                    <span>GitHub</span>
                  </a>

                  <a
                    href="https://www.instagram.com/muxxdigital.lk/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="founder-social-btn instagram-btn"
                    aria-label="Muxx Digital Instagram"
                    title="Instagram Profile"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
                    </svg>
                    <span>Instagram</span>
                  </a>

                  <a
                    href="https://www.facebook.com/muxxdigital.lk/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="founder-social-btn facebook-btn"
                    aria-label="Muxx Digital Facebook"
                    title="Facebook Page"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                    </svg>
                    <span>Facebook</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Vision & Mission Section */}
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
            {/* Vision Card */}
            <motion.div
              className="vision-mission-card glass-card vision-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="vm-card-header">
                <div className="vm-icon-box vision-icon">
                  <Globe2 size={24} />
                </div>
                <div className="vm-badge vision-badge">Our Vision</div>
              </div>
              <h3 className="vm-card-title">Pioneering Global Creative Technology</h3>
              <p className="vm-card-text">
                To build Muxx Digital into an internationally recognized creative technology powerhouse that redefines how modern brands engage, communicate, and grow in the digital era through relentless design innovation and transformative engineering.
              </p>
              <div className="vm-pill-list">
                <span className="vm-pill">Global Horizons</span>
                <span className="vm-pill">Bold Aesthetics</span>
                <span className="vm-pill">Future-Ready Tech</span>
              </div>
            </motion.div>

            {/* Mission Card */}
            <motion.div
              className="vision-mission-card glass-card mission-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              <div className="vm-card-header">
                <div className="vm-icon-box mission-icon">
                  <Target size={24} />
                </div>
                <div className="vm-badge mission-badge">Our Mission</div>
              </div>
              <h3 className="vm-card-title">Empowering Brands to Stand Out &amp; Scale</h3>
              <p className="vm-card-text">
                To deliver bespoke, high-converting digital solutions — from immaculate branding and high-definition multimedia to high-performance web platforms — with absolute precision, uncompromised quality, and transparent collaboration.
              </p>
              <div className="vm-pill-list">
                <span className="vm-pill">Quality-First</span>
                <span className="vm-pill">Data-Driven Design</span>
                <span className="vm-pill">End-to-End Delivery</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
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
              The foundational values and creative ethos that empower our team to craft meaningful digital experiences.
            </p>
          </div>

          <div className="values-grid">
            {values.map((value, index) => (
              <motion.div
                key={index}
                className="value-card glass-card"
                style={{ '--value-accent': value.accent }}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="value-card-top">
                  <span className="value-category-badge">{value.tag}</span>
                  <span className="value-num-indicator">0{index + 1}</span>
                </div>

                <div className="value-icon-wrapper">
                  <div className="value-icon-aura"></div>
                  <div className="value-icon">{value.icon}</div>
                </div>

                <h3 className="value-title">{value.title}</h3>
                <p className="value-description">{value.description}</p>

                <div className="value-card-footer">
                  <span className="value-highlight-pill">
                    <CheckCircle2 size={12} className="value-check-icon" />
                    <span>{value.highlight}</span>
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── High-Tech Winding Snake Journey Map ── */}
      <section className="section journey-map-section" id="timeline-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              Our Journey <span className="highlight">&amp; Milestones</span>
            </h2>
            <p className="section-description">
              Follow our expedition route from inception in 2020 through each technological waypoint, navigating towards future digital horizons.
            </p>
          </div>

          <div className="journey-map-wrapper">
            {/* Ambient Map Lights & Grid */}
            <div className="journey-map-grid-pattern"></div>
            <div className="journey-map-ambient-orb orb-1"></div>
            <div className="journey-map-ambient-orb orb-2"></div>

            {/* Map Telemetry HUD Header */}
            <div className="map-hud-header">
              <div className="map-hud-status">
                <span className="hud-blinking-dot"></span>
                <span className="hud-title">EXPEDITION ROUTE // WAYPOINT NAVIGATION</span>
              </div>
              <div className="map-hud-telemetry">
                <span className="hud-coord-text">
                  <Crosshair size={13} className="hud-icon" />
                  <span>GRID: MX-GLOBAL • LAT 06°55'N • LON 79°51'E</span>
                </span>
              </div>
            </div>

            {/* Mobile Swipe Hint */}
            <div className="map-mobile-scroll-hint">
              <Compass size={14} className="spin-slow" />
              <span>Swipe left/right to navigate the journey route</span>
              <ArrowRight size={14} />
            </div>

            {/* Scrollable Map Viewport */}
            <div className="journey-map-canvas-viewport">
              <div className="journey-map-canvas">
                
                {/* Compass Rose Watermark */}
                <div className="map-compass-rose" aria-hidden="true">
                  <div className="compass-dial">
                    <span className="compass-dir compass-n">N</span>
                    <span className="compass-dir compass-e">E</span>
                    <span className="compass-dir compass-s">S</span>
                    <span className="compass-dir compass-w">W</span>
                    <div className="compass-needle">
                      <Navigation size={18} className="compass-needle-icon" />
                    </div>
                  </div>
                </div>

                {/* SVG Serpent / Winding Dashed Route */}
                <svg className="snake-map-svg" viewBox="0 0 1150 580" fill="none" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="snakeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#a855f7" />
                      <stop offset="25%" stopColor="#38bdf8" />
                      <stop offset="50%" stopColor="#34d399" />
                      <stop offset="75%" stopColor="#ec4899" />
                      <stop offset="100%" stopColor="#fbbf24" />
                    </linearGradient>
                    
                    <filter id="mapGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Topographic Contour lines */}
                  <path d="M 0 110 Q 300 70, 600 120 T 1150 90" stroke="rgba(168, 85, 247, 0.08)" strokeWidth="1.5" strokeDasharray="5 7" fill="none" />
                  <path d="M 0 270 Q 250 210, 580 290 T 1150 250" stroke="rgba(56, 189, 248, 0.06)" strokeWidth="1.5" strokeDasharray="6 8" fill="none" />
                  <path d="M 0 450 Q 350 490, 700 430 T 1150 460" stroke="rgba(52, 211, 153, 0.07)" strokeWidth="1.5" strokeDasharray="5 7" fill="none" />

                  {/* Vertical Dashed Pin-to-Card Connectors */}
                  {/* WP 01: Pin (115, 345) to Card bottom (115, 255) */}
                  <line x1="115" y1="255" x2="115" y2="330" stroke="#a855f7" strokeWidth="1.8" strokeDasharray="4 4" opacity="0.6" />
                  {/* WP 02: Pin (345, 175) to Card top (345, 255) */}
                  <line x1="345" y1="195" x2="345" y2="255" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="4 4" opacity="0.6" />
                  {/* WP 03: Pin (575, 345) to Card bottom (575, 255) */}
                  <line x1="575" y1="255" x2="575" y2="330" stroke="#34d399" strokeWidth="1.8" strokeDasharray="4 4" opacity="0.6" />
                  {/* WP 04: Pin (805, 175) to Card top (805, 255) */}
                  <line x1="805" y1="195" x2="805" y2="255" stroke="#ec4899" strokeWidth="1.8" strokeDasharray="4 4" opacity="0.6" />
                  {/* WP 05: Pin (1035, 345) to Card bottom (1035, 255) */}
                  <line x1="1035" y1="255" x2="1035" y2="330" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="4 4" opacity="0.6" />

                  {/* Road Bed: Glowing Outer Road Ribbon */}
                  <path 
                    d="M 20 345 C 60 345, 90 345, 115 345 C 230 345, 230 175, 345 175 C 460 175, 460 345, 575 345 C 690 345, 690 175, 805 175 C 920 175, 920 345, 1035 345 C 1080 345, 1110 345, 1130 345" 
                    stroke="rgba(168, 85, 247, 0.12)" 
                    strokeWidth="32" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                  />

                  {/* Asphalt / Route Backbone Track */}
                  <path 
                    d="M 20 345 C 60 345, 90 345, 115 345 C 230 345, 230 175, 345 175 C 460 175, 460 345, 575 345 C 690 345, 690 175, 805 175 C 920 175, 920 345, 1035 345 C 1080 345, 1110 345, 1130 345" 
                    stroke="rgba(255, 255, 255, 0.14)" 
                    strokeWidth="10" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                  />

                  {/* Center Animated Dashed Snake Road ("kata iri walin naya gihin wage") */}
                  <path 
                    className="animated-snake-dashed-path"
                    d="M 20 345 C 60 345, 90 345, 115 345 C 230 345, 230 175, 345 175 C 460 175, 460 345, 575 345 C 690 345, 690 175, 805 175 C 920 175, 920 345, 1035 345 C 1080 345, 1110 345, 1130 345" 
                    stroke="url(#snakeGradient)" 
                    strokeWidth="3.5" 
                    strokeDasharray="12 10" 
                    strokeLinecap="round" 
                    filter="url(#mapGlow)" 
                  />

                  {/* Continuous Traveling Navigation Beacon */}
                  <circle r="4.5" fill="#ffffff" filter="url(#mapGlow)">
                    <animateMotion 
                      path="M 20 345 C 60 345, 90 345, 115 345 C 230 345, 230 175, 345 175 C 460 175, 460 345, 575 345 C 690 345, 690 175, 805 175 C 920 175, 920 345, 1035 345 C 1080 345, 1110 345, 1130 345" 
                      dur="8s" 
                      repeatCount="indefinite" 
                    />
                  </circle>
                </svg>

                {/* Waypoint Location Markers & Staggered Milestone Cards */}
                {roadmapNodes.map((node, index) => {
                  const pin = pinCoords[index];
                  const card = cardCoords[index];

                  return (
                    <div key={node.step} className="waypoint-station-group">
                      {/* Map Location Pin ("thanin thani location wage") */}
                      <div 
                        className={`map-waypoint-pin pos-${node.pos}`}
                        style={{ 
                          left: `${pin.x}px`, 
                          top: `${pin.y}px`,
                          '--node-color': node.color 
                        }}
                      >
                        {/* Radar Pulse Rings */}
                        <div className="pin-radar-ring" style={{ borderColor: node.color }}></div>
                        <div className="pin-radar-ring ring-delay" style={{ borderColor: node.color }}></div>

                        {/* Location Pin Head */}
                        <div className="map-pin-badge" style={{ background: node.color, boxShadow: `0 0 18px ${node.color}` }}>
                          <MapPin size={12} className="pin-icon" />
                          <span className="pin-num">{node.step}</span>
                        </div>

                        {/* Waypoint Location Name Tag */}
                        <div className="pin-location-bubble">
                          <span className="location-dot" style={{ background: node.color }}></span>
                          <span className="location-text">{node.location}</span>
                        </div>
                      </div>

                      {/* Staggered Milestone Frosted Glass Card */}
                      <motion.div
                        className={`map-milestone-card glass-card pos-${node.pos}`}
                        style={{ 
                          left: `${card.x}px`, 
                          top: `${card.y}px`,
                          '--node-color': node.color 
                        }}
                        initial={{ opacity: 0, y: node.pos === 'bottom' ? -20 : 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                      >
                        <div className="card-top-strip">
                          <span 
                            className="card-year-pill" 
                            style={{ 
                              color: node.color, 
                              borderColor: `${node.color}50`, 
                              background: `${node.color}15` 
                            }}
                          >
                            {node.year}
                          </span>
                          <span className="card-wp-tag">{node.wp}</span>
                          <span className="card-category-badge">{node.tag}</span>
                        </div>

                        <div className="card-main-header">
                          <div 
                            className="card-icon-box" 
                            style={{ 
                              color: node.color, 
                              background: `${node.color}18`, 
                              borderColor: `${node.color}40` 
                            }}
                          >
                            {node.icon}
                          </div>
                          <div className="card-title-group">
                            <h3 className="card-title">{node.title}</h3>
                            <span className="card-subtitle">{node.subtitle}</span>
                          </div>
                        </div>

                        <p className="card-desc">{node.description}</p>

                        <div className="card-geo-footer">
                          <span className="geo-coords">{node.coords}</span>
                          <span className="geo-verified">
                            <CheckCircle2 size={11} style={{ color: node.color }} />
                            <span>{index === 4 ? 'Target' : 'Logged'}</span>
                          </span>
                        </div>
                      </motion.div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Map Status Strip & Legend */}
            <div className="journey-map-footer">
              <div className="map-legend">
                <div className="legend-item">
                  <span className="legend-dashed-indicator"></span>
                  <span className="legend-text">Active Snake Trail</span>
                </div>
                <div className="legend-item">
                  <span className="legend-status-dot"></span>
                  <span className="legend-text">Documented Waypoints</span>
                </div>
              </div>

              <Link to="/pricing" className="map-view-work-btn" id="journey-explore-services-btn">
                <span>Explore Services</span>
                <ChevronRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
