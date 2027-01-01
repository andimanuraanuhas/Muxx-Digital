import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getProjectGallery } from '../../utils/portfolioMedia';
import { MAX_HERO_FEATURED_PROJECTS } from '../../services/projectsService';

export default function HomePortfolioCollage({ projects = [] }) {
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const seenTitles = new Set();
  const slides = projects
    .map((project) => ({
      project,
      image: project.heroImageUrl || project.thumbnailUrl || getProjectGallery(project)[0],
    }))
    .filter((slide) => {
      if (!slide.image) return false;
      const title = String(slide.project.title || '').trim().toLowerCase();
      if (!title || !seenTitles.has(title)) {
        if (title) seenTitles.add(title);
        return true;
      }
      return false;
    });

  if (!slides.length) {
    return (
      <div className="home-portfolio-collage home-portfolio-collage--loading" aria-hidden="true">
        <div className="home-collage-glow" />
      </div>
    );
  }

  const currentIndex = activeIndex % slides.length;
  const visibleCount = Math.min(slides.length, MAX_HERO_FEATURED_PROJECTS);
  const firstIndex = currentIndex - Math.floor(visibleCount / 2);
  const mobileFirstRowCount = visibleCount > 6 ? Math.ceil(visibleCount / 2) : visibleCount;
  const cardSpacing = visibleCount > 1 ? Math.min(8, 84 / (visibleCount - 1)) : 0;
  const cardStart = (100 - ((visibleCount - 1) * cardSpacing + 14)) / 2;
  const visibleSlides = Array.from({ length: visibleCount }, (_, positionIndex) => {
    const slideIndex = (firstIndex + positionIndex + slides.length) % slides.length;
    const spread = positionIndex - (visibleCount - 1) / 2;
    const spreadRange = Math.max(1, (visibleCount - 1) / 2);
    const mobileRow = positionIndex < mobileFirstRowCount ? 0 : 1;
    const mobileColumn = mobileRow === 0
      ? positionIndex
      : positionIndex - mobileFirstRowCount;
    const mobileColumnCount = mobileRow === 0
      ? mobileFirstRowCount
      : visibleCount - mobileFirstRowCount;
    const mobileCardSpacing = mobileColumnCount > 1
      ? Math.min(20, 72 / (mobileColumnCount - 1))
      : 0;
    const mobileCardStart = (100 - ((mobileColumnCount - 1) * mobileCardSpacing + 22)) / 2;

    return {
      ...slides[slideIndex],
      positionIndex,
      style: {
        '--project-emerge-delay': `${160 + positionIndex * 85}ms`,
        '--project-emerge-x': `${-spread * 22}px`,
        '--card-x': `${cardStart + positionIndex * cardSpacing}%`,
        '--card-top': `${50 - (1 - Math.abs(spread) / spreadRange) * 9}%`,
        '--card-rotation': `${spread * 1.15}deg`,
        '--card-tilt': `${-spread * 1.2}deg`,
        '--mobile-x': `${mobileCardStart + mobileColumn * mobileCardSpacing}%`,
        '--mobile-y': mobileRow === 0 ? '37%' : '67%',
        '--mobile-rotation': `${spread * 1.4}deg`,
        '--mobile-z-index': `${mobileRow * 10 + mobileColumn + 1}`,
      },
      zIndex: Math.round(100 - Math.abs(spread) * 5),
    };
  });

  const changeSlide = (direction) => {
    setActiveIndex((index) => (index + direction + slides.length) % slides.length);
  };

  return (
    <div className="home-portfolio-collage" role="region" aria-label="Featured portfolio work">
      <div className="home-collage-clouds" aria-hidden="true" />
      <div className="home-collage-deck">
        {visibleSlides.map((slide, positionIndex) => (
          <motion.div
            key={slide.project.id || slide.project.slug || slide.image}
            className="home-collage-card"
            style={{ ...slide.style, zIndex: slide.zIndex }}
            initial={reduceMotion ? false : { opacity: 0.65 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.45, delay: reduceMotion ? 0 : positionIndex * 0.055 }}
          >
            <Link
              to="/portfolio"
              aria-label={`View ${slide.project.title} in the portfolio`}
            >
              <img
                src={slide.image}
                alt=""
                loading="eager"
                decoding="async"
                fetchPriority={positionIndex === Math.floor(visibleCount / 2) ? 'high' : 'auto'}
              />
            </Link>
          </motion.div>
        ))}
      </div>

      {slides.length > 1 && (
        <div className="home-collage-controls">
          <button type="button" onClick={() => changeSlide(-1)} aria-label="Previous featured project">
            <ChevronLeft size={17} />
          </button>
          <button type="button" onClick={() => changeSlide(1)} aria-label="Next featured project">
            <ChevronRight size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
