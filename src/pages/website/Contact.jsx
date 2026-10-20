import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Send, Mail, Phone, MapPin, Clock, MessageSquare, CheckCircle } from 'lucide-react';
import './Contact.css';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', service: '', budget: '', message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate submission (replace with Firebase later)
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setFormData({ name: '', email: '', phone: '', service: '', budget: '', message: '' });
      
      setTimeout(() => setIsSubmitted(false), 5000);
    }, 1500);
  };

  const contactInfo = [
    { icon: <Mail size={20} />, label: 'Email', value: 'hello@muxxdigital.com', href: 'mailto:hello@muxxdigital.com' },
    { icon: <Phone size={20} />, label: 'Phone', value: '+94 77 123 4567', href: 'tel:+94771234567' },
    { icon: <MapPin size={20} />, label: 'Studio Location', value: 'Muxx Digital, Sri Lanka', href: 'https://maps.app.goo.gl/3ae2454471d0cd5d' },
    { icon: <Clock size={20} />, label: 'Working Hours', value: 'Mon - Sat, 9AM - 6PM', href: null },
  ];

  return (
    <div className="contact-page">
      {/* Hero */}
      <section className="page-hero" id="contact-hero">
        <div className="page-hero-bg">
          <div className="glow-orb glow-orb-purple" style={{ width: 400, height: 400, top: -100, right: '20%', opacity: 0.15 }}></div>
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
              Have a project in mind? We'd love to hear about it. Reach out and 
              let's discuss how we can bring your vision to life.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="section" id="contact-form-section">
        <div className="container">
          <div className="contact-grid">
            {/* Form */}
            <motion.div
              className="contact-form-container glass-card"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              {isSubmitted ? (
                <div className="form-success">
                  <CheckCircle size={48} className="success-icon" />
                  <h3>Message Sent!</h3>
                  <p>Thank you for reaching out. We'll get back to you within 24 hours.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="contact-form" id="contact-form">
                  <h2 className="form-title">Send Us a Message</h2>
                  
                  <div className="form-row">
                    <div className="input-group">
                      <label className="input-label" htmlFor="contact-name">Full Name</label>
                      <input
                        className="input-field"
                        type="text"
                        id="contact-name"
                        name="name"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="input-group">
                      <label className="input-label" htmlFor="contact-email">Email Address</label>
                      <input
                        className="input-field"
                        type="email"
                        id="contact-email"
                        name="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="input-group">
                      <label className="input-label" htmlFor="contact-phone">Phone Number</label>
                      <input
                        className="input-field"
                        type="tel"
                        id="contact-phone"
                        name="phone"
                        placeholder="+94 77 123 4567"
                        value={formData.phone}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="input-group">
                      <label className="input-label" htmlFor="contact-service">Service Needed</label>
                      <select
                        className="input-field"
                        id="contact-service"
                        name="service"
                        value={formData.service}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select a service</option>
                        <option value="graphic-design">Graphic Design</option>
                        <option value="video-editing">Video Editing</option>
                        <option value="web-development">Web Development</option>
                        <option value="ui-ux-design">UI/UX Design</option>
                        <option value="photography">Photography & Video</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="input-group">
                    <label className="input-label" htmlFor="contact-budget">Budget Range</label>
                    <select
                      className="input-field"
                      id="contact-budget"
                      name="budget"
                      value={formData.budget}
                      onChange={handleChange}
                    >
                      <option value="">Select budget range</option>
                      <option value="under-500">Under $500</option>
                      <option value="500-1000">$500 - $1,000</option>
                      <option value="1000-5000">$1,000 - $5,000</option>
                      <option value="5000-plus">$5,000+</option>
                      <option value="discuss">Let's Discuss</option>
                    </select>
                  </div>

                  <div className="input-group">
                    <label className="input-label" htmlFor="contact-message">Project Details</label>
                    <textarea
                      className="input-field textarea-field"
                      id="contact-message"
                      name="message"
                      placeholder="Tell us about your project, goals, and timeline..."
                      value={formData.message}
                      onChange={handleChange}
                      required
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary btn-lg contact-submit-btn"
                    disabled={isSubmitting}
                    id="contact-submit"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="spinner"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send size={18} />
                        Send Message
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>

            {/* Contact Info */}
            <motion.div
              className="contact-info-container"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="contact-info-title">Get in Touch</h2>
              <p className="contact-info-description">
                We're always excited to discuss new projects and ideas. 
                Reach out through any of the channels below.
              </p>

              <div className="contact-info-cards">
                {contactInfo.map((info, index) => (
                  <div key={index} className="contact-info-card glass-card">
                    <div className="contact-info-icon">{info.icon}</div>
                    <div>
                      <div className="contact-info-label">{info.label}</div>
                      {info.href ? (
                        <a href={info.href} className="contact-info-value">{info.value}</a>
                      ) : (
                        <div className="contact-info-value">{info.value}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Response Promise */}
              <div className="response-promise glass-card">
                <Sparkles size={20} className="promise-icon" />
                <div>
                  <strong>Quick Response</strong>
                  <p>We typically respond within 24 hours</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Interactive Google Map Section */}
      <section className="section contact-map-section" id="contact-map-section">
        <div className="container">
          <div className="section-header map-header">
            <div className="section-badge">
              <MapPin size={14} />
              Our Studio
            </div>
            <h2 className="section-title">
              Visit <span className="highlight">Muxx Digital</span>
            </h2>
            <p className="section-subtitle">
              Drop by our creative agency space or navigate directly using Google Maps.
            </p>
          </div>

          <motion.div
            className="map-frame-wrapper glass-card"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="map-frame-ambient"></div>
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d588.9658783609602!2d79.91042296370556!3d6.760786634145573!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae2454471d0cd5d%3A0xcdb1a36abd27e203!2sMuxx%20Digital!5e0!3m2!1sen!2ssg!4v1792414495578!5m2!1sen!2ssg"
              width="100%"
              height="450"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              title="Muxx Digital Studio Location"
              className="map-iframe"
            ></iframe>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
