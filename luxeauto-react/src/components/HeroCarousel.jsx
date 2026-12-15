import { useEffect, useRef, useState } from 'react';
import { HERO_SLIDES } from '../data/cars';

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeSlot, setActiveSlot] = useState(0);
  const [slotSlides, setSlotSlides] = useState([0, 1 % HERO_SLIDES.length]);
  const [isInView, setIsInView] = useState(true);

  const sectionRef = useRef(null);
  const slotRefs = [useRef(null), useRef(null)];
  const pendingTargetRef = useRef(null);

  const standbySlot = 1 - activeSlot;

  // Commit the switch once the standby video has buffered enough frames to play smoothly
  const activateStandbySlot = (targetIdx) => {
    const nextSlot = 1 - activeSlot;
    const nextVideo = slotRefs[nextSlot].current;
    if (nextVideo) {
      nextVideo.currentTime = 0;
      nextVideo.play().catch(() => {});
    }
    pendingTargetRef.current = null;
    setCurrentSlide(targetIdx);
    setActiveSlot(nextSlot);

    // After the 1s crossfade finishes, preload the following slide into the old slot
    const upcomingIdx = (targetIdx + 1) % HERO_SLIDES.length;
    setTimeout(() => {
      setSlotSlides((prev) => {
        const updated = [...prev];
        updated[activeSlot] = upcomingIdx;
        return updated;
      });
    }, 1050);
  };

  const requestSlide = (targetIdx) => {
    if (targetIdx === currentSlide) return;

    const nextSlot = 1 - activeSlot;
    const standbyVideo = slotRefs[nextSlot].current;

    if (slotSlides[nextSlot] === targetIdx && standbyVideo && standbyVideo.readyState >= 2) {
      activateStandbySlot(targetIdx);
      return;
    }

    pendingTargetRef.current = targetIdx;
    if (slotSlides[nextSlot] !== targetIdx) {
      setSlotSlides((prev) => {
        const updated = [...prev];
        updated[nextSlot] = targetIdx;
        return updated;
      });
    }
  };

  const goToSlide = (index) => {
    requestSlide(index);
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

  // Auto-advance every 7 seconds while hero is visible
  useEffect(() => {
    if (!isInView) return;
    const timer = setTimeout(() => {
      requestSlide((currentSlide + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => clearTimeout(timer);
  }, [currentSlide, isInView, activeSlot, slotSlides]);

  // Play the active slot when in view; pause both when scrolled away
  useEffect(() => {
    const activeVideo = slotRefs[activeSlot].current;
    const otherVideo = slotRefs[1 - activeSlot].current;

    if (isInView) {
      activeVideo?.play().catch(() => {});
    } else {
      activeVideo?.pause();
      otherVideo?.pause();
    }
  }, [isInView, activeSlot]);

  const handleStandbyReady = (slotIndex) => {
    if (slotIndex !== standbySlot) return;
    const target = pendingTargetRef.current;
    if (target !== null && slotSlides[slotIndex] === target) {
      activateStandbySlot(target);
    }
  };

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
      {/* Two-slot crossfade: keeps current video looping with no poster flash until next video is ready */}
      {[0, 1].map((slotIdx) => {
        const slide = HERO_SLIDES[slotSlides[slotIdx]] || HERO_SLIDES[0];
        const isActive = slotIdx === activeSlot;
        return (
          <div key={slotIdx} className={`hero-slide${isActive ? ' active' : ''}`}>
            <video
              ref={slotRefs[slotIdx]}
              src={slide.video}
              autoPlay={isActive && isInView}
              muted
              loop
              playsInline
              preload="auto"
              onCanPlay={() => handleStandbyReady(slotIdx)}
              className="hero-video"
            />
          </div>
        );
      })}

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
