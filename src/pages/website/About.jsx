import { motion } from 'framer-motion';
import { Sparkles, Target, Heart, Zap, Users, Award, ArrowRight, Code2, Palette, Rocket, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import './About.css';

const values = [
  { icon: <Target size={24} />, title: 'Precision', description: 'Every pixel matters. We deliver meticulous work that meets the highest standards.' },
  { icon: <Heart size={24} />, title: 'Passion', description: 'We love what we do, and that passion shines through in every project we take on.' },
  { icon: <Zap size={24} />, title: 'Innovation', description: 'We stay ahead of trends and use cutting-edge technology to deliver modern solutions.' },
  { icon: <Users size={24} />, title: 'Collaboration', description: 'We work closely with our clients, treating their goals as our own mission.' },
];

const timeline = [
  { year: '2020', title: 'Founded', description: 'Muxx Digital was born from a passion for creative design and digital innovation.' },
  { year: '2021', title: 'First Major Client', description: 'Landed our first major project and expanded our service offerings.' },
  { year: '2022', title: 'Web Development', description: 'Added full-stack web development to our growing portfolio of services.' },
  { year: '2023', title: 'Growing Team', description: 'Expanded our team and started taking on larger, more complex projects.' },
  { year: '2024', title: 'New Horizons', description: 'Launched UI/UX design services and began planning photography & videography.' },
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
              <div className="section-badge" style={{ margin: 0 }}>
                <Sparkles size={14} />
                Our Story
              </div>
              <h2 className="about-story-title">
                Crafting Digital <span className="highlight">Excellence</span> Since 2020
              </h2>
              <p className="about-story-text">
                Muxx Digital started with a simple vision: to help businesses stand out 
                in the digital world through exceptional design and development. What began 
                as a small creative studio has grown into a full-service digital agency.
              </p>
              <p className="about-story-text">
                We specialize in Graphic Design, Video Editing, Web Development, and UI/UX 
                Design, with exciting plans to expand into Photography and Videography. 
                Every project is an opportunity to push creative boundaries and deliver work 
                that exceeds expectations.
              </p>
              <Link to="/contact" className="btn btn-primary" id="about-cta">
                Work With Us <ArrowRight size={16} />
              </Link>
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
                </div>
              </div>
              <div className="about-visual-card glass-card">
                <div className="visual-stat">
                  <Users size={32} className="visual-stat-icon" />
                  <div className="visual-stat-number">30+</div>
                  <div className="visual-stat-label">Happy Clients</div>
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
                </div>
                
                {/* Floating Verified Card */}
                <div className="founder-floating-badge glass-card">
                  <div className="floating-badge-icon">
                    <UserCheck size={18} />
                  </div>
                  <div className="floating-badge-text">
                    <span className="badge-name">Manura Anuhas</span>
                    <span className="badge-role">Founder & CEO</span>
                  </div>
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
                Leadership & Vision
              </div>

              <h2 className="founder-main-title">
                Driven by <span className="highlight">Creativity</span>,<br />
                Powered by <span className="highlight">Technology</span>
              </h2>

              <div className="founder-meta-strip">
                <span className="founder-tag-name">Manura Anuhas</span>
                <span className="founder-tag-separator">•</span>
                <span className="founder-tag-title">Founder & CEO, Muxx Digital</span>
              </div>

              <div className="founder-bio-text">
                <p>
                  I’m <strong>Manura Anuhas</strong>, a creative designer and software engineering undergraduate passionate about building meaningful digital experiences. With a background in graphic design, UI/UX, and web development, I focus on combining creativity with technology to turn ideas into impactful digital solutions.
                </p>
                <p>
                  As the Founder & CEO of <strong>Muxx Digital</strong>, my vision is to help brands grow, stand out, and build a strong digital presence through innovative design and modern technology.
                </p>
              </div>

              {/* Core Disciplines */}
              <div className="founder-skills-strip">
                <div className="founder-skill-tag">
                  <Palette size={14} />
                  <span>Graphic & UI/UX Design</span>
                </div>
                <div className="founder-skill-tag">
                  <Code2 size={14} />
                  <span>Software Engineering</span>
                </div>
                <div className="founder-skill-tag">
                  <Sparkles size={14} />
                  <span>Digital Brand Strategy</span>
                </div>
              </div>

              <div className="founder-actions">
                <Link to="/contact" className="btn btn-primary" id="connect-founder-btn">
                  Let’s Build Together <ArrowRight size={16} />
                </Link>
                <a
                  href="mailto:admin@muxxdigital.com"
                  className="btn btn-secondary founder-email-btn"
                >
                  Get in Touch Directly
                </a>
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
              Our Values
            </div>
            <h2 className="section-title">
              What <span className="highlight">Drives</span> Us
            </h2>
          </div>

          <div className="values-grid">
            {values.map((value, index) => (
              <motion.div
                key={index}
                className="value-card glass-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="value-icon">{value.icon}</div>
                <h3 className="value-title">{value.title}</h3>
                <p className="value-description">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="section timeline-section" id="timeline-section">
        <div className="container">
          <div className="section-header">
            <div className="section-badge">
              <Zap size={14} />
              Our Journey
            </div>
            <h2 className="section-title">
              The <span className="highlight">Timeline</span>
            </h2>
          </div>

          <div className="timeline">
            {timeline.map((item, index) => (
              <motion.div
                key={index}
                className="timeline-item"
                initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <div className="timeline-dot"></div>
                <div className="timeline-card glass-card">
                  <span className="timeline-year">{item.year}</span>
                  <h3 className="timeline-title">{item.title}</h3>
                  <p className="timeline-description">{item.description}</p>
                </div>
              </motion.div>
            ))}
            <div className="timeline-line"></div>
          </div>
        </div>
      </section>
    </div>
  );
}
