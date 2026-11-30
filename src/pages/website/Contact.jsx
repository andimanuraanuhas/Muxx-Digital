import { motion } from 'framer-motion';
import { Sparkles, Mail, Phone, MapPin, Clock, MessageSquare, ExternalLink, Send, ArrowRight } from 'lucide-react';
import './Contact.css';


const WA_NUMBER = '94772964020';
const WA_DISPLAY = '+94 77 296 4020';
const WA_LINK   = `https://wa.me/${WA_NUMBER}`;
const EMAIL     = 'info.muxxdigital@gmail.com';
const MAPS_LINK = 'https://maps.app.goo.gl/3ae2454471d0cd5d';

/* WhatsApp SVG icon (inline so no external dep needed) */
function WAIcon({ size = 20, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
      <path d="M11.975 0C5.368 0 0 5.368 0 11.975c0 2.11.553 4.09 1.517 5.806L0 24l6.385-1.674A11.933 11.933 0 0011.975 24C18.582 24 24 18.632 24 12.025 24 5.418 18.582 0 11.975 0zm0 21.818a9.835 9.835 0 01-5.025-1.376l-.361-.214-3.731.978.995-3.632-.235-.373a9.833 9.833 0 01-1.506-5.226c0-5.44 4.428-9.867 9.863-9.867 5.436 0 9.863 4.428 9.863 9.867 0 5.44-4.427 9.843-9.863 9.843z"/>
    </svg>
  );
}

const services = [
  'Graphic Design', 'Video Editing', 'Web Development',
  'UI/UX Design', 'Videography', 'Other',
];

const buildWAMessage = (service) => {
  const msg = service
    ? `Hi Muxx Digital! I'm interested in your *${service}* service. Can we discuss?`
    : `Hi Muxx Digital! I'd like to discuss a project with you.`;
  return `${WA_LINK}?text=${encodeURIComponent(msg)}`;
};

export default function Contact() {
  const contactInfo = [
    {
      id: 'phone',
      icon: <Phone size={20} />,
      label: 'Phone / Call',
      value: WA_DISPLAY,
      href: `tel:+${WA_NUMBER}`,
      accent: null,
    },
    {
      id: 'location',
      icon: <MapPin size={20} />,
      label: 'Studio Address',
      value: 'Muxx Digital Studio, Piliyandala, Sri Lanka',
      href: MAPS_LINK,
      accent: null,
    },
    {
      id: 'hours',
      icon: <Clock size={20} />,
      label: 'Working Hours',
      value: 'Mon – Sat, 9AM – 6PM',
      href: null,
      accent: null,
    },
  ];

  return (
    <div className="contact-page">

      {/* ── Hero ── */}
      <section className="page-hero" id="contact-hero">
        <div className="page-hero-bg">
          <div className="glow-orb glow-orb-purple"
            style={{ width: 500, height: 500, top: -150, right: '15%', opacity: 0.12 }} />
          <div className="glow-orb"
            style={{ width: 300, height: 300, top: 50, left: '5%', opacity: 0.08,
              background: 'radial-gradient(circle, rgba(37,211,102,0.6) 0%, transparent 70%)' }} />
        </div>
        <div className="container">
          <motion.div
            className="page-hero-content"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="section-badge">
              <MessageSquare size={14} />
              Contact Us
            </div>
            <h1 className="page-hero-title">
              Let's Start Your <span className="highlight">Project</span>
            </h1>
            <p className="page-hero-description">
              Have a project in mind? Reach us via WhatsApp for quick replies,
              or drop us an email — we'd love to hear about it.
            </p>

          </motion.div>
        </div>
      </section>

      {/* ── Main Section ── */}
      <section className="section" id="contact-form-section">
        <div className="container">
          <div className="contact-grid">

            {/* ── Left Panel — Contact channels ── */}
            <motion.div
              className="contact-left-panel"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              {/* WhatsApp Primary CTA */}
              <div className="contact-channel-card glass-card contact-channel-card--wa">
                <div className="channel-card-header">
                  <div className="channel-icon-wrap channel-icon-wrap--wa">
                    <WAIcon size={28} color="#25d366" />
                  </div>
                  <div>
                    <div className="channel-label">WhatsApp — Fastest Response</div>
                    <div className="channel-value">{WA_DISPLAY}</div>
                  </div>
                  <div className="channel-badge channel-badge--live">● Live</div>
                </div>
                <p className="channel-desc">
                  Chat directly with our team. We typically reply within minutes during working hours.
                </p>
                <a
                  href={WA_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-wa btn-lg"
                  id="wa-main-cta"
                >
                  <WAIcon size={18} color="white" />
                  Open WhatsApp Chat
                  <ArrowRight size={16} />
                </a>

                {/* Service shortcuts */}
                <div className="channel-services">
                  <span className="channel-services-label">
                    <Send size={12} /> Quick inquiry for:
                  </span>
                  <div className="wa-services-grid">
                    {services.map((s) => (
                      <a
                        key={s}
                        href={buildWAMessage(s)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="wa-service-chip"
                        id={`wa-chip-${s.toLowerCase().replace(/[^a-z]/g, '-')}`}
                      >
                        {s}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Email Secondary CTA */}
              <div className="contact-channel-card glass-card contact-channel-card--email">
                <div className="channel-card-header">
                  <div className="channel-icon-wrap channel-icon-wrap--email">
                    <Mail size={24} />
                  </div>
                  <div>
                    <div className="channel-label">Email Us</div>
                    <div className="channel-value">{EMAIL}</div>
                  </div>
                </div>
                <p className="channel-desc">
                  Prefer email? Send us your project details and we'll get back to you within 24 hours.
                </p>
                <a
                  href={`mailto:${EMAIL}`}
                  className="btn btn-email btn-lg"
                  id="email-main-cta"
                >
                  <Mail size={18} />
                  Send an Email
                </a>
              </div>
            </motion.div>

            {/* ── Right Panel — Info + Map ── */}
            <motion.div
              className="contact-info-container"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="contact-info-cards">
                {contactInfo.map((info) => (
                  <div
                    key={info.id}
                    className={`contact-info-card glass-card${info.accent === 'green' ? ' contact-info-card--wa' : info.accent === 'purple' ? ' contact-info-card--email' : ''}`}
                  >
                    <div className={`contact-info-icon${info.accent === 'green' ? ' contact-info-icon--wa' : info.accent === 'purple' ? ' contact-info-icon--email' : ''}`}>
                      {info.icon}
                    </div>
                    <div>
                      <div className="contact-info-label">{info.label}</div>
                      {info.href ? (
                        <a href={info.href} target="_blank" rel="noopener noreferrer" className="contact-info-value">
                          {info.value}
                        </a>
                      ) : (
                        <div className="contact-info-value">{info.value}</div>
                      )}
                    </div>
                  </div>
                ))}

                {/* Map */}
                <div className="contact-map-mini-card glass-card">
                  <div className="map-mini-header">
                    <div className="map-mini-title">
                      <MapPin size={16} className="map-pin-pulse" />
                      <span>Studio Location &amp; Navigation</span>
                    </div>
                    <a
                      href={MAPS_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="map-open-link"
                    >
                      Get Directions <ExternalLink size={13} />
                    </a>
                  </div>
                  <div className="map-mini-container">
                    <iframe
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d588.9658783609602!2d79.91042296370556!3d6.760786634145573!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae2454471d0cd5d%3A0xcdb1a36abd27e203!2sMuxx%20Digital!5e0!3m2!1sen!2ssg!4v1792414495578!5m2!1sen!2ssg"
                      width="100%"
                      height="210"
                      style={{ border: 0 }}
                      allowFullScreen=""
                      loading="lazy"
                      referrerPolicy="strict-origin-when-cross-origin"
                      title="Muxx Digital Studio Location"
                      className="map-mini-iframe"
                    />
                  </div>
                </div>
              </div>
            </motion.div>

          </div>

          {/* ── Full-Width Response Guarantee Strip ── */}
          <motion.div
            className="response-guarantee-strip glass-card"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="rg-badge">
              <Sparkles size={16} className="promise-icon" />
              <span>Quick Response Guaranteed</span>
            </div>
            <div className="rg-items">
              <div className="rg-item">
                <span className="rg-dot rg-dot--green" />
                <div>
                  <strong>WhatsApp Replies</strong>
                  <span>Within minutes (Mon–Sat, 9AM–6PM)</span>
                </div>
              </div>
              <div className="rg-item">
                <span className="rg-dot rg-dot--purple" />
                <div>
                  <strong>Email Proposals</strong>
                  <span>Detailed reply within 24 hours</span>
                </div>
              </div>
              <div className="rg-item">
                <span className="rg-dot rg-dot--cyan" />
                <div>
                  <strong>Free Consultation</strong>
                  <span>Custom quote &amp; clear project timeline</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
