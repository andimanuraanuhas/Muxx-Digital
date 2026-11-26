import { motion } from 'framer-motion';
import { Star, ExternalLink, Quote, CheckCircle2 } from 'lucide-react';
import './ReviewsSection.css';

// Real Google Reviews directly fetched from Muxx Digital Google Maps listing
const GOOGLE_REVIEWS = [
  {
    id: 1,
    name: 'Gimhan Inupa',
    time: 'Recently',
    rating: 5,
    avatar: 'GI',
    avatarBg: '#a855f7',
    review: 'Wonderful customer service and unique designs and works. Highly recommended.',
    verified: true,
  },
  {
    id: 2,
    name: 'Chanux N',
    time: '2 months ago',
    rating: 5,
    avatar: 'CN',
    avatarBg: '#06b6d4',
    review: 'Wonderful and professional experience with MUXX Digital and highly recommend for your design working and etc...',
    verified: true,
  },
  {
    id: 3,
    name: 'Binara Wijewickrama',
    time: '2 months ago',
    rating: 5,
    avatar: 'BW',
    avatarBg: '#3b82f6',
    review: 'Great experience with Mux Digital! Their service is professional, reliable, and customer-friendly. The team is helpful and ensures quality output every time.',
    verified: true,
  }
];

export default function ReviewsSection() {
  return (
    <section className="section reviews-section" id="reviews-section">
      <div className="container">
        <div className="reviews-header-wrap">
          <div className="section-header" style={{ marginBottom: 0, textAlign: 'left' }}>
            <div className="section-badge">
              <Star size={14} />
              Google Verified Reviews
            </div>
            <h2 className="section-title">
              What Our <span className="highlight">Clients Say</span>
            </h2>
            <p className="section-subtitle">
              Authentic 5.0 ★ Google reviews from our official business profile.
            </p>
          </div>

          <a
            href="https://maps.app.goo.gl/3ae2454471d0cd5d"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline leave-google-review-btn"
            id="leave-google-review-btn"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            Review Us on Google <ExternalLink size={14} />
          </a>
        </div>

        {/* 100% Clean, Plain, Professional Google Reviews Grid (No 3rd-party watermark or bad hover boxes) */}
        <div className="google-reviews-clean-grid">
          {GOOGLE_REVIEWS.map((rev, index) => (
            <motion.div
              key={rev.id}
              className="google-clean-card glass-card"
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <div className="google-card-header">
                <div className="google-stars">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} size={16} className="star-google" />
                  ))}
                </div>
                <div className="google-source-icon" title="Verified Google Review">
                  <svg width="18" height="18" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                  </svg>
                </div>
              </div>

              <p className="google-clean-review-text">"{rev.review}"</p>

              <div className="google-clean-author">
                <div className="google-clean-avatar" style={{ background: rev.avatarBg }}>
                  {rev.avatar}
                </div>
                <div className="google-clean-author-meta">
                  <div className="google-author-name-row">
                    <span className="google-clean-name">{rev.name}</span>
                    <CheckCircle2 size={13} className="google-verified-check" />
                  </div>
                  <span className="google-clean-time">{rev.time}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
