import { useEffect, useRef, useState } from 'react';
import { HERO_SLIDES } from '../data/cars';

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const sectionRef = useRef(null);
  const videoRefs = useRef([]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => clearTimeout(timer);
  }, [currentSlide]);

  useEffect(() => {
    videoRefs.current.forEach((video, idx) => {
      if (!video) return;
      if (idx === currentSlide) {
        if (video.readyState < 2) video.load();
        video.currentTime = 0;
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });

    const nextIdx = (currentSlide + 1) % HERO_SLIDES.length;
    const nextVideo = videoRefs.current[nextIdx];
    if (nextVideo && nextVideo.preload !== 'auto') {
      nextVideo.preload = 'auto';
    }
  }, [currentSlide]);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const activeVideo = videoRefs.current[currentSlide];
          if (!activeVideo) return;
          if (entry.isIntersecting) {
            activeVideo.play().catch(() => {});
          } else {
            activeVideo.pause();
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, [currentSlide]);

  const scrollToSection = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      className="cinematic-section hero-carousel-section"
      id="home"
      data-theme="dark"
    >
      {HERO_SLIDES.map((slide, idx) => (
        <div
          key={slide.id}
          className={`hero-slide${idx === currentSlide ? ' active' : ''}`}
        >
          <video
            ref={(el) => {
              videoRefs.current[idx] = el;
            }}
            src={slide.video}
            poster={slide.poster}
            autoPlay={idx === 0}
            muted
            loop
            playsInline
            preload={idx === 0 ? 'auto' : 'none'}
            className="hero-video"
          />
        </div>
      ))}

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
