import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, Palette, Video, Code, PenTool, Camera, Sparkles,
  CheckCircle, Users, Award, Briefcase, Star, ChevronRight
} from 'lucide-react';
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
    icon: <Camera size={28} />,
    title: 'Photography & Video',
    description: 'Capturing moments and creating stunning visual content for your brand.',
    color: 'orange',
    comingSoon: true,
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

export default function Home() {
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
            {Array.from({ length: 20 }).map((_, i) => (
              <div key={i} className="particle" style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${3 + Math.random() * 4}s`,
              }}></div>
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
              Creative Digital Agency
            </div>

            <h1 className="hero-title">
              We Craft <br />
              <span className="hero-title-highlight">Digital Experiences</span>
              <br /> That <span className="hero-title-accent">Inspire</span>
            </h1>

            <p className="hero-description">
              From stunning visuals to powerful web solutions — Muxx Digital transforms 
              your ideas into impactful digital realities. Let's build something extraordinary together.
            </p>

            <div className="hero-buttons">
              <Link to="/portfolio" className="btn btn-primary btn-lg" id="hero-cta-portfolio">
                See Our Work
                <ArrowRight size={18} />
              </Link>
              <Link to="/contact" className="btn btn-secondary btn-lg" id="hero-cta-contact">
                Get a Quote
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="hero-trust">
              <div className="trust-avatars">
                {['MA', 'KJ', 'DP', 'SR'].map((initials, i) => (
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
                </div>
                <span>Trusted by 30+ clients</span>
              </div>
            </div>
          </motion.div>

          {/* Hero Visual */}
          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, scale: 0.9, x: 40 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          >
            <div className="hero-card-stack">
              <div className="hero-card hero-card-1 glass-card">
                <div className="hero-card-icon" style={{ background: 'rgba(147, 51, 234, 0.15)' }}>
                  <Palette size={24} color="#a855f7" />
                </div>
                <div>
                  <h4>Brand Identity</h4>
                  <p>Logo, Colors, Typography</p>
                </div>
                <CheckCircle size={18} color="#34d399" />
              </div>

              <div className="hero-card hero-card-2 glass-card">
                <div className="hero-card-icon" style={{ background: 'rgba(34, 211, 238, 0.15)' }}>
                  <Code size={24} color="#22d3ee" />
                </div>
                <div>
                  <h4>Web Application</h4>
                  <p>React, Modern Stack</p>
                </div>
                <span className="badge badge-cyan">Active</span>
              </div>

              <div className="hero-card hero-card-3 glass-card">
                <div className="hero-card-icon" style={{ background: 'rgba(244, 114, 182, 0.15)' }}>
                  <Video size={24} color="#f472b6" />
                </div>
                <div>
                  <h4>Promo Video</h4>
                  <p>60s Brand Video</p>
                </div>
                <span className="badge badge-green">Done</span>
              </div>

              {/* Decorative floating card */}
              <div className="hero-float-badge animate-float">
                <Sparkles size={16} color="#fbbf24" />
                <span>Premium Quality</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <div className="scroll-indicator">
          <div className="scroll-line"></div>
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
                    Coming Soon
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
            className="cta-card glass-card"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="cta-glow"></div>
            <div className="cta-content">
              <h2 className="cta-title">
                Ready to Transform Your <span className="highlight">Digital Presence</span>?
              </h2>
              <p className="cta-description">
                Let's collaborate and bring your vision to life. Get in touch today 
                for a free consultation.
              </p>
              <div className="cta-buttons">
                <Link to="/contact" className="btn btn-primary btn-lg" id="cta-contact">
                  Start a Project <ArrowRight size={18} />
                </Link>
                <Link to="/portfolio" className="btn btn-secondary btn-lg" id="cta-portfolio">
                  View Portfolio
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
