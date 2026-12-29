import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, Check, ArrowRight, ShieldCheck, MessageCircle, Star } from 'lucide-react';
import {
  getActivePackages,
  BANK_DETAILS,
  DEFAULT_PACKAGES
} from '../../services/packagesService';
import { useCart } from '../../context/CartContext';
import './PackagesSection.css';

export default function PackagesSection() {
  const { startOrder } = useCart();
  const [packages, setPackages] = useState(DEFAULT_PACKAGES);
  const supportPhone = BANK_DETAILS.contactPhone.replace(/\D/g, '').replace(/^0/, '94');

  useEffect(() => {
    let isMounted = true;
    async function fetchPackages() {
      try {
        const data = await getActivePackages();
        if (isMounted && data && data.length > 0) {
          setPackages(data);
        }
      } catch (err) {
        console.warn('Error fetching packages:', err);
      }
    }
    fetchPackages();

    const handleStorage = (e) => {
      if (e.key === 'muxx_packages') {
        fetchPackages();
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      isMounted = false;
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  return (
    <section className="section packages-section" id="packages-section">
      <div className="container">
        {/* Section Heading */}
        <div className="section-header">
          <div className="section-badge">
            <CalendarDays size={14} />
            Monthly Teacher Plans
          </div>
          <h2 className="section-title">
            Tailored Creative Packages for <span className="highlight">Tuition Masters</span>
          </h2>
          <p className="section-description">
            High-converting social media posts and professionally typeset tute covers crafted 
            to boost student enrollments and brand your classes as top-tier.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="packages-grid">
          {packages.map((pkg) => (
            <motion.div
              key={pkg.id}
              className={`package-card glass-card theme-${pkg.colorTheme || 'purple'} ${pkg.highlight ? 'package-highlighted' : ''}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              {/* Highlight ribbon */}
              {pkg.highlight && (
                <div className="package-popular-ribbon">
                  <Star size={12} />
                  <span>{pkg.badge || 'Most Popular'}</span>
                </div>
              )}

              {/* Card Header */}
              <div className="package-header">
                <span className="package-plan-code">{pkg.planId || 'MONTHLY PLAN'}</span>
                <h3 className="package-name">{pkg.name}</h3>
                <span className="package-category-tag">{pkg.category || 'Tuition Plan'}</span>
              </div>

              {/* Price Banner */}
              <div className="package-price-wrap">
                <span className="package-currency">{pkg.currency || 'LKR'}</span>
                <span className="package-amount">
                  {Number(pkg.price).toLocaleString()}
                </span>
                <span className="package-period">/ {pkg.period || 'Month'}</span>
              </div>

              {/* Features List */}
              <div className="package-features-list">
                {pkg.features && pkg.features.map((feat, i) => (
                  <div key={i} className="package-feature-item">
                    <div className="feature-check-icon">
                      <Check size={14} />
                    </div>
                    <div className="feature-texts">
                      <span className="feature-label">{feat.label}</span>
                      <span className="feature-value">{feat.value}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* CTA Action */}
              <div className="package-action">
                <button
                  type="button"
                  className={`btn ${pkg.highlight ? 'btn-primary' : 'btn-outline'} btn-block package-buy-btn`}
                  onClick={() => startOrder(pkg)}
                >
                  <span>Order this package</span>
                  <ArrowRight size={16} />
                </button>
                <a
                  className="package-discuss-link"
                  href={`https://wa.me/${supportPhone}?text=${encodeURIComponent(`Hi Muxx Digital, I would like to discuss ${pkg.name} before ordering.`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={14} /> Discuss before ordering
                </a>
              </div>

              {/* Bottom Assurance */}
              <div className="package-guarantee">
                <ShieldCheck size={14} />
                <span>Bank Transfer with Verified Receipt</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

    </section>
  );
}
