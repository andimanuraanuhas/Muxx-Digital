import { motion } from 'framer-motion';
import {
  Palette, Video, Code, PenTool, Sparkles, CheckCircle,
  ArrowRight, Layout, Layers, Smartphone, Globe, Film, Image as ImageIcon
} from 'lucide-react';
import { Link } from 'react-router-dom';
import './Services.css';

const services = [
  {
    icon: <Palette size={32} />,
    title: 'Graphic Design',
    description: 'We create visually stunning designs that communicate your brand\'s message with precision and creativity. From logos to complete brand identities.',
    features: ['Logo Design & Branding', 'Social Media Graphics', 'Print Design & Packaging', 'Illustrations & Icons', 'Marketing Materials', 'Brand Guidelines'],
    color: 'purple',
    badge: 'Popular',
  },
  {
    icon: <Video size={32} />,
    title: 'Video Editing',
    description: 'Professional video editing that transforms raw footage into compelling visual narratives. We bring your story to life through expert post-production.',
    features: ['Commercial & Promo Videos', 'Social Media Content', 'Motion Graphics', 'Color Grading', 'Sound Design', 'YouTube Content'],
    color: 'cyan',
    badge: 'Expert',
  },
  {
    icon: <Code size={32} />,
    title: 'Web Development',
    description: 'Modern, responsive websites and web applications built with cutting-edge technology. Fast, secure, and optimized for the best user experience.',
    features: ['Custom Websites', 'E-Commerce Solutions', 'Web Applications', 'CMS Development', 'API Integration', 'Performance Optimization'],
    color: 'green',
    badge: 'Full-Stack',
  },
  {
    icon: <PenTool size={32} />,
    title: 'UI/UX Design',
    description: 'Intuitive user interfaces and seamless experiences that delight and engage users. We design with purpose, beauty, and user satisfaction in mind.',
    features: ['User Research', 'Wireframing & Prototyping', 'Interface Design', 'Design Systems', 'Usability Testing', 'Mobile App Design'],
    color: 'pink',
    badge: 'Creative',
  },
  {
    icon: <Film size={32} />,
    title: 'Videography',
    description: 'Cinematic video production that tells your story dynamically. From creative direction and on-set shooting to cinematic drone capture.',
    features: ['Commercial Shoots', 'Brand Stories & Promos', 'Event Aftermovies', 'Social Reels & Shorts', 'Aerial & Drone Footage', 'On-Location Directing'],
    color: 'cyan',
    badge: 'Production',
  },
  {
    icon: <Layers size={32} />,
    title: 'Brand Identity',
    description: 'Cohesive visual identities that make your business unforgettable. From primary logos and typography to complete brand guidelines.',
    features: ['Logo Systems', 'Color & Typography', 'Brand Guidelines', 'Stationery & Mockups', 'Social Media Kits', 'Rebranding'],
    color: 'purple',
    badge: 'Identity',
  },
];

const process = [
  { step: '01', title: 'Discovery', description: 'We learn about your brand, goals, and vision through detailed consultation.', icon: <Sparkles size={24} /> },
  { step: '02', title: 'Strategy', description: 'We develop a tailored plan and creative direction for your project.', icon: <Layers size={24} /> },
  { step: '03', title: 'Design & Build', description: 'Our team brings the strategy to life with precision and creativity.', icon: <Layout size={24} /> },
  { step: '04', title: 'Launch & Support', description: 'We deliver the final product and provide ongoing support.', icon: <Globe size={24} /> },
];

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

export default function Services() {
  return (
    <div className="services-page">
      {/* Hero */}
      <section className="page-hero" id="services-hero">
        <div className="page-hero-bg">
          <div className="glow-orb glow-orb-purple" style={{ width: 400, height: 400, top: -100, right: '10%', opacity: 0.15 }}></div>
          <div className="glow-orb glow-orb-cyan" style={{ width: 250, height: 250, bottom: 0, left: '5%', opacity: 0.1 }}></div>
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
              Our Services
            </div>
            <h1 className="page-hero-title">
              Creative Solutions for <span className="highlight">Every Need</span>
            </h1>
            <p className="page-hero-description">
              From concept to completion, we deliver exceptional digital services 
              that help your brand stand out in a crowded market.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Services List */}
      <section className="section" id="services-list">
        <div className="container">
          <div className="services-full-grid">
            {services.map((service, index) => (
              <motion.div
                key={index}
                className={`service-full-card glass-card ${service.comingSoon ? 'coming-soon-card' : ''}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="service-full-header">
                  <div className={`service-full-icon service-icon-${service.color}`}>
                    {service.icon}
                  </div>
                  <span className={`badge badge-${service.color}`}>{service.badge}</span>
                </div>
                <h3 className="service-full-title">{service.title}</h3>
                <p className="service-full-description">{service.description}</p>
                <ul className="service-features">
                  {service.features.map((feature, i) => (
                    <li key={i} className="service-feature">
                      <CheckCircle size={14} className={`feature-check check-${service.color}`} />
                      {feature}
                    </li>
                  ))}
                </ul>
                {!service.comingSoon && (
                  <div className="service-card-action-btns">
                    <Link to="/pricing" className="btn btn-outline btn-sm service-cta-btn">
                      View Pricing & Rates <ArrowRight size={15} />
                    </Link>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Standalone Packages & Cart Banner */}
      <section className="services-packages-banner-section">
        <div className="container">
          <motion.div
            className="services-packages-banner glass-card"
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="packages-banner-glow"></div>
            <div className="packages-banner-content">
              <div className="section-badge">
                <Sparkles size={14} />
                Dedicated Packages & Individual Services
              </div>
              <h2 className="banner-title">
                Explore Our Monthly <span className="highlight">Teacher Packages</span> & Individual Rates
              </h2>
              <p className="banner-desc">
                Choose one package or service to start a request. If you want to discuss your brief or get a custom quote first, our team is ready to talk.
              </p>
              <div className="banner-buttons">
                <Link to="/pricing" className="btn btn-primary btn-lg" id="services-explore-pricing">
                  <span>View Pricing & Packages</span>
                  <ArrowRight size={17} />
                </Link>
                <Link to="/contact" className="btn btn-secondary btn-lg">
                  <span>Custom Quote</span>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Process Section */}
      <section className="section process-section" id="process-section">
        <div className="container">
          <div className="section-header">
            <div className="section-badge">
              <Layers size={14} />
              How We Work
            </div>
            <h2 className="section-title">
              Our <span className="highlight">Process</span>
            </h2>
            <p className="section-description">
              A streamlined approach to delivering exceptional results, every time.
            </p>
          </div>

          <div className="process-grid">
            {process.map((item, index) => (
              <motion.div
                key={index}
                className="process-card glass-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
              >
                <div className="process-step">{item.step}</div>
                <div className="process-icon">{item.icon}</div>
                <h3 className="process-title">{item.title}</h3>
                <p className="process-description">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
