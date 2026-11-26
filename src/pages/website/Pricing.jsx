import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles, CheckCircle, ArrowRight, MessageCircle,
  Filter, Check, Star, Zap, Clock, ShieldCheck, ChevronRight,
  Search, X, Package, LayoutGrid
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import {
  BANK_DETAILS,
  subscribeToPackages,
  subscribeToIndividualServices,
  getInitialCachedPackages,
  getInitialCachedServices,
} from '../../services/packagesService';
import './Pricing.css';

function getDiscussionLink(serviceName) {
  const phone = BANK_DETAILS.contactPhone.replace(/\D/g, '').replace(/^0/, '94');
  const message = `Hi Muxx Digital, I would like to discuss ${serviceName} before placing an order.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export default function Pricing() {
  const { startOrder } = useCart();
  const [packages, setPackages]   = useState(() => getInitialCachedPackages());
  const [services, setServices]   = useState(() => getInitialCachedServices());
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Real-time instant listeners — updates in 0-100ms when admin saves
    const unsubPackages = subscribeToPackages((updatedList) => {
      if (updatedList && updatedList.length > 0) {
        setPackages(updatedList);
      }
    });

    const unsubServices = subscribeToIndividualServices((updatedList) => {
      if (updatedList && updatedList.length > 0) {
        setServices(updatedList);
      }
    });

    return () => {
      if (typeof unsubPackages === 'function') unsubPackages();
      if (typeof unsubServices === 'function') unsubServices();
    };
  }, []);

  const categories = useMemo(
    () => {
      const preferred = ['All', 'Video', 'Flyers', 'Logo & Branding', 'Digital'];
      const available = new Set(services.map((s) => s.category || 'General'));
      const ordered = preferred.filter((category) => category === 'All' || available.has(category));
      const remaining = [...available].filter((category) => !preferred.includes(category)).sort();
      return [...ordered, ...remaining];
    },
    [services]
  );

  const filteredServices = useMemo(() => {
    let list = selectedCategory === 'All'
      ? services
      : services.filter((s) => s.category === selectedCategory);

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (s) =>
          s.name?.toLowerCase().includes(q) ||
          s.description?.toLowerCase().includes(q) ||
          s.category?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [services, selectedCategory, searchQuery]);

  return (
    <div className="pricing-page">

      {/* ── Hero ── */}
      <section className="pricing-hero">
        <div className="pricing-hero-bg">
          <div className="glow-orb glow-orb-purple" style={{ width: 450, height: 450, top: -120, right: '15%', opacity: 0.2 }} />
          <div className="glow-orb glow-orb-cyan"   style={{ width: 320, height: 320, bottom: -50, left: '10%', opacity: 0.15 }} />
        </div>

        <div className="container">
          <div className="pricing-hero-content">
            <div className="section-badge">
              <Sparkles size={14} />
              Transparent Pricing &amp; Packages
            </div>
            <h1 className="pricing-hero-title">
              Flexible Plans &amp; <span className="highlight">Service Rates</span>
            </h1>
            <p className="pricing-hero-desc">
              Choose one service to send a direct request. Create an account to track it, or talk with our team before you decide.
            </p>
            <a className="pricing-preorder-chat" href={getDiscussionLink('a project')} target="_blank" rel="noreferrer">
              <MessageCircle size={16} /> Chat with us before ordering
            </a>

          </div>
        </div>
      </section>

      {/* ── Main Content ── */}
      <section className="pricing-content-section section">
        <div className="container">

            {/* Monthly packages */}
              <motion.div
                key="packages"
                className="pricing-packages-view"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {/* Dynamic Category Grouping if multiple categories exist, or clean list */}
                {(() => {
                  const packageCategories = [...new Set(packages.map(p => p.category || 'Teacher Plans'))];
                  
                  if (packageCategories.length <= 1) {
                    return (
                      <>
                        <div className="tab-section-header">
                          <div>
                            <h2 className="tab-section-title">
                              <Package size={22} /> {packageCategories[0] || 'Monthly Teacher Packages'}
                            </h2>
                            <p className="tab-section-subtitle">
                              All-inclusive monthly bundles crafted for tuition teachers & businesses — posts, content, thumbnails &amp; more.
                            </p>
                          </div>
                        </div>

                        <div className="pricing-grid">
                          {packages.map((pkg, idx) => (
                            <motion.div
                              key={pkg.id || idx}
                              className={`pricing-card glass-card theme-${pkg.colorTheme || 'purple'} ${pkg.highlight ? 'pricing-card-highlight' : ''}`}
                              initial={{ opacity: 0, y: 48, scale: 0.92 }}
                              whileInView={{ opacity: 1, y: 0, scale: pkg.highlight ? 1.02 : 1 }}
                              whileHover={{ y: -8, scale: pkg.highlight ? 1.04 : 1.02 }}
                              viewport={{ once: true, amount: 0.25 }}
                              transition={{
                                duration: 0.55,
                                delay: idx * 0.12,
                                type: 'spring',
                                stiffness: 110,
                                damping: 16
                              }}
                            >
                              {pkg.highlight && (
                                <div className="pricing-popular-badge">
                                  <Sparkles size={13} />
                                  <span>Most Popular Choice</span>
                                </div>
                              )}

                              <div className="pricing-card-top">
                                <span className="pricing-plan-id">{pkg.planId}</span>
                                <h3 className="pricing-card-name">{pkg.name}</h3>
                                <p className="pricing-card-category">{pkg.category || 'Monthly Plan'}</p>
                              </div>

                              <div className="pricing-card-price-box">
                                <div className="price-number-wrap">
                                  <span className="price-currency">{pkg.currency || 'LKR'}</span>
                                  <span className="price-amount">{Number(pkg.price).toLocaleString()}</span>
                                </div>
                                <span className="price-billing-period">/ {pkg.period || 'Month'}</span>
                              </div>

                              <div className="pricing-card-divider" />

                              <div className="pricing-features-list">
                                {pkg.features && pkg.features.map((feat, fIdx) => (
                                  <div key={fIdx} className="pricing-feature-item">
                                    <div className="feat-check-icon"><Check size={14} /></div>
                                    <div className="feat-text-wrap">
                                      <span className="feat-name">{feat.label}:</span>
                                      <strong className="feat-value">{feat.value}</strong>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className="pricing-card-actions">
                                <button
                                  type="button"
                                  className={`btn ${pkg.highlight ? 'btn-primary' : 'btn-outline'} btn-block pricing-buy-btn`}
                                  onClick={() => startOrder(pkg)}
                                  id={`pkg-add-${pkg.id || idx}`}
                                >
                                  <ArrowRight size={16} />
                                  <span>Order this package</span>
                                </button>
                                <a className="pricing-discuss-link" href={getDiscussionLink(pkg.name)} target="_blank" rel="noreferrer">
                                  <MessageCircle size={14} /> Discuss before ordering
                                </a>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </>
                    );
                  }

                  return packageCategories.map((catName) => {
                    const catPackages = packages.filter(p => (p.category || 'Teacher Plans') === catName);
                    return (
                      <div key={catName} className="package-category-section" style={{ marginBottom: '2.5rem' }}>
                        <div className="tab-section-header" style={{ marginBottom: '1.25rem' }}>
                          <div>
                            <h2 className="tab-section-title">
                              <Package size={22} /> {catName}
                            </h2>
                            <p className="tab-section-subtitle">
                              Specialized package bundles for {catName}.
                            </p>
                          </div>
                        </div>

                        <div className="pricing-grid">
                          {catPackages.map((pkg, idx) => (
                            <motion.div
                              key={pkg.id || idx}
                              className={`pricing-card glass-card theme-${pkg.colorTheme || 'purple'} ${pkg.highlight ? 'pricing-card-highlight' : ''}`}
                              initial={{ opacity: 0, y: 48, scale: 0.92 }}
                              whileInView={{ opacity: 1, y: 0, scale: pkg.highlight ? 1.02 : 1 }}
                              whileHover={{ y: -8, scale: pkg.highlight ? 1.04 : 1.02 }}
                              viewport={{ once: true, amount: 0.25 }}
                              transition={{
                                duration: 0.55,
                                delay: idx * 0.12,
                                type: 'spring',
                                stiffness: 110,
                                damping: 16
                              }}
                            >
                              {pkg.highlight && (
                                <div className="pricing-popular-badge">
                                  <Sparkles size={13} />
                                  <span>Most Popular Choice</span>
                                </div>
                              )}

                              <div className="pricing-card-top">
                                <span className="pricing-plan-id">{pkg.planId}</span>
                                <h3 className="pricing-card-name">{pkg.name}</h3>
                                <p className="pricing-card-category">{pkg.category || 'Monthly Plan'}</p>
                              </div>

                              <div className="pricing-card-price-box">
                                <div className="price-number-wrap">
                                  <span className="price-currency">{pkg.currency || 'LKR'}</span>
                                  <span className="price-amount">{Number(pkg.price).toLocaleString()}</span>
                                </div>
                                <span className="price-billing-period">/ {pkg.period || 'Month'}</span>
                              </div>

                              <div className="pricing-card-divider" />

                              <div className="pricing-features-list">
                                {pkg.features && pkg.features.map((feat, fIdx) => (
                                  <div key={fIdx} className="pricing-feature-item">
                                    <div className="feat-check-icon"><Check size={14} /></div>
                                    <div className="feat-text-wrap">
                                      <span className="feat-name">{feat.label}:</span>
                                      <strong className="feat-value">{feat.value}</strong>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className="pricing-card-actions">
                                <button
                                  type="button"
                                  className={`btn ${pkg.highlight ? 'btn-primary' : 'btn-outline'} btn-block pricing-buy-btn`}
                                  onClick={() => startOrder(pkg)}
                                  id={`pkg-add-${pkg.id || idx}`}
                                >
                                  <ArrowRight size={16} />
                                  <span>Order this package</span>
                                </button>
                                <a className="pricing-discuss-link" href={getDiscussionLink(pkg.name)} target="_blank" rel="noreferrer">
                                  <MessageCircle size={14} /> Discuss before ordering
                                </a>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    );
                  });
                })()}

                {/* "More Packages Coming Soon" — full-width banner */}
                <div className="pricing-coming-soon-banner glass-card">
                  <div className="coming-soon-banner-icon">
                    <Sparkles size={22} />
                  </div>
                  <div className="coming-soon-banner-text">
                    <h4>More Packages Coming Soon</h4>
                    <p>We're building new bundles tailored for videographers, video creators &amp; online educators. Stay tuned!</p>
                  </div>
                  <Link to="/contact" className="btn btn-outline btn-sm" id="pkg-notify-btn">
                    Get Notified <ChevronRight size={14} />
                  </Link>
                </div>


                {/* Benefits strip */}
                <div className="pricing-guarantee-strip glass-card">
                  <div className="guarantee-col">
                    <Clock size={20} className="g-icon" />
                    <div>
                      <h4>Fast Turnaround</h4>
                      <p>Get all posts &amp; tutes ready within 24-48 hours upon request.</p>
                    </div>
                  </div>
                  <div className="guarantee-col">
                    <ShieldCheck size={20} className="g-icon" />
                    <div>
                      <h4>High-Res Print Ready</h4>
                      <p>CMYK &amp; RGB ready formats (PDF, PNG, JPG) optimized for printing &amp; social media.</p>
                    </div>
                  </div>
                  <div className="guarantee-col">
                    <Zap size={20} className="g-icon" />
                    <div>
                      <h4>Monthly Rollover</h4>
                      <p>Flexible month-to-month subscription with dedicated designer support.</p>
                    </div>
                  </div>
                </div>
              </motion.div>

            {/* Individual services */}
              <motion.div
                key="services"
                className="pricing-services-view"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {/* Section header */}
                <div className="tab-section-header">
                  <div>
                    <h2 className="tab-section-title">
                      <Zap size={22} /> Individual Services — A La Carte
                    </h2>
                    <p className="tab-section-subtitle">
                      Choose one service to send a request. Place separate requests for other services when you need them.
                    </p>
                  </div>
                </div>

                {/* Search + Filter in one row */}
                <div className="services-controls-bar">
                  <div className="services-search-wrap" id="services-search-wrap">
                    <Search size={16} className="search-icon" />
                    <input
                      type="text"
                      className="services-search-input"
                      placeholder="Search services…"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      id="services-search-input"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        className="search-clear-btn"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  {/* Category filter pills — same row */}
                  <div className="services-filter-bar">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`filter-pill ${selectedCategory === cat ? 'active' : ''}`}
                        onClick={() => setSelectedCategory(cat)}
                        id={`filter-${cat.toLowerCase().replace(/\s/g, '-')}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Results count */}
                <div className="services-results-meta">
                  <LayoutGrid size={14} />
                  <span>
                    {filteredServices.length} service{filteredServices.length !== 1 ? 's' : ''}
                    {searchQuery ? ` matching "${searchQuery}"` : selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
                  </span>
                </div>

                {/* Grid */}
                {filteredServices.length > 0 ? (
                  <div className="individual-services-grid">
                    {filteredServices.map((srv, idx) => (
                      <motion.div
                        key={srv.id || idx}
                        className="ind-service-card glass-card"
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.25, delay: idx * 0.04 }}
                      >
                        <div className="ind-service-top">
                          <span className="ind-service-cat">{srv.category}</span>
                          {srv.popular && (
                            <span className="ind-popular-badge">
                              <Star size={11} fill="currentColor" /> Popular
                            </span>
                          )}
                        </div>

                        <h3 className="ind-service-title">{srv.name}</h3>
                        <p className="ind-service-desc">{srv.description}</p>

                        <div className="ind-service-meta">
                          {srv.deliveryTime && (
                            <span className="ind-meta-item">
                              <Clock size={13} /> {srv.deliveryTime}
                            </span>
                          )}
                        </div>

                        <div className="ind-service-bottom">
                          <div className="ind-price">
                            <span className="cur">{srv.currency || 'LKR'}</span>
                            <span className="val">{Number(srv.price).toLocaleString()}</span>
                          </div>
                          <div className="ind-service-actions">
                            <button
                              type="button"
                              className="btn btn-sm btn-primary order-service-btn"
                              onClick={() => startOrder(srv)}
                              id={`srv-add-${srv.id || idx}`}
                            >
                              <ArrowRight size={15} />
                              <span>Order this service</span>
                            </button>
                            <a className="pricing-discuss-link ind-service-discuss-link" href={getDiscussionLink(srv.name)} target="_blank" rel="noreferrer">
                              <MessageCircle size={14} /> Discuss before ordering
                            </a>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="services-empty-state">
                    <Search size={40} className="empty-icon" />
                    <h3>No services found</h3>
                    <p>Try a different search term or category.</p>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                    >
                      Clear Filters
                    </button>
                  </div>
                )}
              </motion.div>

          {/* Custom CTA */}
          <div className="pricing-custom-cta glass-card">
            <div className="custom-cta-text">
              <h3>Need a Custom Solution or High-Volume Retainer?</h3>
              <p>We tailor special corporate packages, full marketing suites, and complete video production runs to your exact schedule.</p>
            </div>
            <Link to="/contact" className="btn btn-secondary" id="cta-custom-quote">
              <span>Request Custom Quote</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
