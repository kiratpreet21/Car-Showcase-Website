import { useEffect, useRef, useState } from 'react';
import { HERO_SLIDES } from '../data/cars';

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isInView, setIsInView] = useState(true);
  const sectionRef = useRef(null);
  const videoRef = useRef(null);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  // Track whether the hero is actually visible in the viewport
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsInView(entry.isIntersecting);
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, []);

  // Only auto-advance while hero is visible (prevents decoding 50MB+ videos off-screen)
  useEffect(() => {
    if (!isInView) return;
    const timer = setTimeout(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 8000);
    return () => clearTimeout(timer);
  }, [currentSlide, isInView]);

  // Play/pause the single active video element
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isInView) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isInView, currentSlide]);

  const scrollToSection = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const activeSlide = HERO_SLIDES[currentSlide] || HERO_SLIDES[0];

  return (
    <section
      ref={sectionRef}
      className="cinematic-section hero-carousel-section"
      id="home"
      data-theme="dark"
    >
      {/* Mount only ONE active video decoder at a time instead of 5 simultaneous 40-70MB streams */}
      <div className="hero-slide active" style={{ opacity: 1, zIndex: 1 }}>
        <video
          key={activeSlide.id}
          ref={videoRef}
          src={activeSlide.video}
          poster={activeSlide.poster}
          autoPlay={isInView}
          muted
          loop
          playsInline
          preload="metadata"
          className="hero-video"
        />
      </div>

      <div className="video-overlay" />

      <div className="centered-content" style={{ zIndex: 4 }}>
        <h1 className="section-title">
          Experience Automotive
          <br />
          <span style={{ fontWeight: 300 }}>Excellence.</span>
        </h1>
        <p
          style={{
            color: '#ccc',
            fontSize: 'clamp(1rem, 2vw, 1.12rem)',
            margin: '-10px auto 30px auto',
            maxWidth: '620px',
            fontWeight: 300,
            lineHeight: 1.65,
          }}
        >
          LuxeAuto brings together curated performance vehicles, detailed
          engineering specifications, and an interactive 3D showroom built for
          bespoke commissioning.
        </p>
        <div
          style={{
            display: 'flex',
            gap: '15px',
            justifyContent: 'center',
            flexWrap: 'wrap',
            marginBottom: '2rem',
          }}
        >
          <a
            href="#featured"
            onClick={(e) => scrollToSection(e, 'featured')}
            className="btn-discover"
            style={{ background: '#E60000', borderColor: '#E60000' }}
          >
            Explore Collection
          </a>
          <a
            href="#discover"
            onClick={(e) => scrollToSection(e, 'discover')}
            className="btn-discover"
          >
            Discover LuxeAuto
          </a>
        </div>

        <div
          className="hero-indicators"
          style={{
            position: 'static',
            transform: 'none',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.id}
              className={`indicator${idx === currentSlide ? ' active' : ''}`}
              onClick={() => goToSlide(idx)}
              role="button"
              tabIndex={0}
              aria-label={`Go to slide ${idx + 1}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') goToSlide(idx);
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
