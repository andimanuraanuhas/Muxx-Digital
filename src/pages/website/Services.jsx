import { motion } from 'framer-motion';
import {
  Palette, Video, Code, PenTool, CheckCircle,
  ArrowRight, Layout, Layers, Globe, Film, Search, Briefcase, Package, Camera
} from 'lucide-react';
import { Link } from 'react-router-dom';
import './Services.css';

const services = [
  {
    icon: <Palette size={32} />,
    title: 'Graphic Design',
    description: 'Visual design for brands, businesses, export products, social campaigns, music concerts, and events.',
    features: ['Logo Creation & Brand Identity', 'Corporate Guidelines', 'Export Product Packaging', 'Social Media Campaigns', 'Concert & Event Posters'],
    color: 'purple',
    badge: 'Popular',
  },
  {
    icon: <Video size={32} />,
    title: 'Video Editing',
    description: 'Promotional and commercial edits, from high-energy vertical reels to podcast post-production.',
    features: ['Promotional Reels (9:16)', 'Commercial Video Cuts', 'Color Grading', 'Motion Graphics', 'LED Screen Visuals (4:3)', 'Podcast Post-Production'],
    color: 'cyan',
    badge: 'Expert',
  },
  {
    icon: <Code size={32} />,
    title: 'Web Development',
    description: 'Responsive business websites, multi-page platforms, and full-stack applications with modern cloud deployment.',
    features: ['Responsive Business Websites', 'Multi-Page Platforms', 'Full-Stack Web Applications', 'Custom Dashboards', 'REST APIs', 'Cloud Deployment'],
    color: 'green',
    badge: 'Full-Stack',
  },
  {
    icon: <PenTool size={32} />,
    title: 'UI/UX Design',
    description: 'User-centric web and mobile interfaces, designed in Figma from interactive prototypes to scalable design systems.',
    features: ['Web & Mobile App Interfaces', 'Interactive Wireframes', 'Prototypes', 'Scalable Design Systems', 'Dark & Light UI Experiences'],
    color: 'pink',
    badge: 'Creative',
  },
  {
    icon: <Film size={32} />,
    title: 'Videography',
    description: 'On-location filming and visual storytelling for podcasts, live events, concerts, and commercial shoots.',
    features: ['On-Location Filming', 'Multi-Camera Podcast Shooting', 'Live Event & Concert Coverage', 'Commercial Shoots', 'Visual Storytelling'],
    color: 'orange',
    badge: 'Production',
  },
  {
    icon: <Camera size={32} />,
    title: 'Photography',
    description: 'High-resolution event, portrait, and commercial photography with private online client photo delivery galleries.',
    features: ['Event & Concert Photography', 'Portraits & Lifestyle Shoots', 'Product & Commercial Photography', 'Color Retouching & Editing', 'Private Client Photo Galleries'],
    color: 'blue',
    badge: 'Studio',
  },
];

const process = [
  { step: '01', title: 'Discovery', description: 'We learn about your brand, goals, and vision through detailed consultation.', icon: <Search size={22} />, color: '#a855f7' },
  { step: '02', title: 'Strategy', description: 'We develop a tailored plan and creative direction for your project.', icon: <Layers size={22} />, color: '#22d3ee' },
  { step: '03', title: 'Design & Build', description: 'Our team brings the strategy to life with precision and creativity.', icon: <Layout size={22} />, color: '#34d399' },
  { step: '04', title: 'Launch & Support', description: 'We deliver the final product and provide ongoing support.', icon: <Globe size={22} />, color: '#f472b6' },
];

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
              <Briefcase size={14} />
              Our Services
            </div>
            <h1 className="page-hero-title">
              Creative &amp; Tech Services for <span className="highlight">Ambitious Ideas</span>
            </h1>
            <p className="page-hero-description">
              Graphic Design, Video Editing, Web Development, UI/UX Design, Videography, and Photography—delivered together under one quality-driven agency brand.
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
                className={`service-full-card glass-card service-full-card-${service.color} ${service.comingSoon ? 'coming-soon-card' : ''}`}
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
                <Package size={14} />
                Dedicated Packages & Individual Services
              </div>
              <h2 className="banner-title">
                Explore Our <span className="highlight">Creative Packages</span> & Individual Rates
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
                style={{ '--step-color': item.color }}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.12 }}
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
