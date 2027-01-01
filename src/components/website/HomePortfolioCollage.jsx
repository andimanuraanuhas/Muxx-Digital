import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getProjectGallery } from '../../utils/portfolioMedia';
import { MAX_HERO_FEATURED_PROJECTS } from '../../services/projectsService';

export default function HomePortfolioCollage({ projects = [] }) {
  const reduceMotion = useReducedMotion();
  const collageRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [shouldLoadImages, setShouldLoadImages] = useState(false);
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

  useEffect(() => {
    const collage = collageRef.current;
    if (!collage || shouldLoadImages) return undefined;
    if (!('IntersectionObserver' in window)) {
      const fallbackId = window.setTimeout(() => setShouldLoadImages(true), 0);
      return () => window.clearTimeout(fallbackId);
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShouldLoadImages(true);
        observer.disconnect();
      }
    }, { rootMargin: '400px 0px' });

    observer.observe(collage);
    return () => observer.disconnect();
  }, [shouldLoadImages]);

  const initialIndex = Math.max(0, slides.findIndex(({ project }) => /web launch/i.test(project.title || '')));

  useEffect(() => {
    if (reduceMotion || isPaused || slides.length < 2) return undefined;

    const intervalId = window.setInterval(() => {
      setActiveIndex((index) => ((index ?? initialIndex) + 1) % slides.length);
    }, 4200);

    return () => window.clearInterval(intervalId);
  }, [initialIndex, isPaused, reduceMotion, slides.length]);

  if (!slides.length) {
    return (
      <div ref={collageRef} className="home-portfolio-collage home-portfolio-collage--loading" aria-hidden="true">
        <div className="home-collage-glow" />
      </div>
    );
  }

  const currentIndex = activeIndex === null ? initialIndex : activeIndex % slides.length;
  const visibleCount = Math.min(slides.length, MAX_HERO_FEATURED_PROJECTS);
  const firstIndex = currentIndex - Math.floor(visibleCount / 2);
  const mobileFirstRowCount = visibleCount > 6 ? Math.ceil(visibleCount / 2) : visibleCount;
  const cardSpacing = visibleCount > 1 ? Math.min(8, 84 / (visibleCount - 1)) : 0;
  const cardStart = (100 - ((visibleCount - 1) * cardSpacing + 14)) / 2;
  const visibleSlides = Array.from({ length: visibleCount }, (_, positionIndex) => {
    const slideIndex = (firstIndex + positionIndex + slides.length) % slides.length;
    const currentSlide = slides[slideIndex];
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
    const curveDepth = Math.min(1, Math.abs(spread) / spreadRange);
    const isFront = positionIndex === Math.floor(visibleCount / 2);
    const cardTop = isFront ? 36 : 36 + curveDepth * 24;

    return {
      ...currentSlide,
      positionIndex,
      isFront,
      key: currentSlide.project.id || currentSlide.project.slug || currentSlide.image,
      style: {
        '--project-emerge-delay': `${160 + positionIndex * 85}ms`,
        '--project-emerge-x': `${-spread * 22}px`,
        '--card-x': `${cardStart + positionIndex * cardSpacing - (isFront ? 3 : 0)}%`,
        '--card-top': `${cardTop}%`,
        '--card-rotation': `${spread * 2.2}deg`,
        '--card-tilt': `${-spread * 5.2}deg`,
        '--card-depth': `${isFront ? 110 : 110 - curveDepth * 82}px`,
        '--card-scale': `${isFront ? 1.08 : 1.08 - curveDepth * 0.12}`,
        '--card-blur': `${Math.max(0, (curveDepth - 0.55) * 2.2)}px`,
        '--mobile-x': `${mobileCardStart + mobileColumn * mobileCardSpacing}%`,
        '--mobile-y': mobileRow === 0 ? '37%' : '67%',
        '--mobile-rotation': `${spread * 1.4}deg`,
        '--mobile-z-index': `${mobileRow * 10 + mobileColumn + 1}`,
      },
      zIndex: Math.round(100 - Math.abs(spread) * 5),
    };
  });

  const changeSlide = (direction) => {
    setActiveIndex((index) => ((index ?? initialIndex) + direction + slides.length) % slides.length);
  };

  return (
    <div
      ref={collageRef}
      className="home-portfolio-collage"
      role="region"
      aria-label="Featured portfolio work"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsPaused(false);
      }}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className="home-collage-clouds" aria-hidden="true" />
      <div className="home-collage-deck">
        {visibleSlides.map((slide, positionIndex) => (
          <motion.div
            key={slide.key}
            className={`home-collage-card${slide.isFront ? ' home-collage-card--front' : ''}`}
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
                src={shouldLoadImages ? slide.image : undefined}
                alt=""
                loading="lazy"
                decoding="async"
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
