import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Loader from '../components/Loader';
import CarCard from '../components/CarCard';
import DiscoverCard from '../components/DiscoverCard';
import CarDetailModal from '../components/CarDetailModal';
import Footer from '../components/Footer';
import { carsData } from '../data/carsData';
import { discoverCardsData } from '../data/discoverCardsData';
import { heroSlidesData } from '../data/heroSlidesData';

export default function Index() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedCar, setSelectedCar] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const heroVideosRef = useRef([]);
  const slideTimeoutRef = useRef(null);
  const currentSlideRef = useRef(0);
  currentSlideRef.current = currentSlide;

  // Refs for scroll-driven animations
  const cinematicContainerRef = useRef(null);
  const discoverSectionRef = useRef(null);
  const featuredSectionRef = useRef(null);
  const discoverContainerRef = useRef(null);
  const featuredHeaderRef = useRef(null);
  const featuredGridRef = useRef(null);

  // Set document title
  useEffect(() => {
    document.title = 'LuxeAuto | Luxury Performance';
  }, []);

  // --- Hero Carousel Logic ---
  const goToSlide = useCallback((index) => {
    const total = heroSlidesData.length;
    if (total === 0) return;

    // Pause current video
    const currentVid = heroVideosRef.current[currentSlideRef.current];
    if (currentVid) {
      currentVid.pause();
      currentVid.onended = null;
    }

    // Set new slide
    setCurrentSlide(index);

    // Play new video
    const newVid = heroVideosRef.current[index];
    if (newVid) {
      if (newVid.readyState < 2) newVid.load();
      newVid.currentTime = 0;
      newVid.play().catch(() => {});
    }

    // Smart preload next video only
    const nextIdx = (index + 1) % total;
    const nextVid = heroVideosRef.current[nextIdx];
    if (nextVid && nextVid.preload !== 'auto') {
      nextVid.preload = 'auto';
    }

    // Reset 7s timer
    clearTimeout(slideTimeoutRef.current);
    slideTimeoutRef.current = setTimeout(() => {
      goToSlide((index + 1) % total);
    }, 7000);
  }, []);

  useEffect(() => {
    slideTimeoutRef.current = setTimeout(() => {
      goToSlide(1);
    }, 7000);

    return () => {
      clearTimeout(slideTimeoutRef.current);
    };
  }, [goToSlide]);

  // Pause hero video when scrolled out of viewport
  useEffect(() => {
    const heroSection = document.getElementById('home');
    if (!heroSection) return;

    const heroObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const activeVideo = heroVideosRef.current[currentSlideRef.current];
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

    heroObserver.observe(heroSection);
    return () => heroObserver.disconnect();
  }, []);

  // --- High-Performance Scroll Reveal ---
  useEffect(() => {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -50px 0px', threshold: 0.1 }
    );

    const items = document.querySelectorAll(
      '.car-card, .section-header, .stat-item, .contact-container, .discover-headline'
    );
    items.forEach((el) => {
      el.classList.add('reveal-item');
      revealObserver.observe(el);
    });

    return () => revealObserver.disconnect();
  }, []);

  // --- Smooth Porsche-Style Interactive Scroll Animation (White to Black) ---
  useEffect(() => {
    let isScrollAnimating = false;

    function handleThemeAndScrollAnimation() {
      const discoverSection = discoverSectionRef.current;
      const featuredSection = featuredSectionRef.current;
      const discoverContainer = discoverContainerRef.current;
      const featuredHeader = featuredHeaderRef.current;
      const featuredGrid = featuredGridRef.current;

      if (!discoverSection || !featuredSection) return;

      const vh = window.innerHeight;
      const dRect = discoverSection.getBoundingClientRect();
      const fRect = featuredSection.getBoundingClientRect();

      // 1. Dynamic Navbar Theme Toggle:
      const isLightActive = dRect.top <= 70 && fRect.top > 80;
      document.body.classList.toggle('theme-light', isLightActive);

      // 2. Real-Time Scroll Animation:
      const startY = vh * 0.95;
      const endY = 80;
      const progress = Math.max(0, Math.min(1, (startY - fRect.top) / (startY - endY)));

      if (fRect.top <= vh && fRect.top >= -vh) {
        // A. Dynamic Background Color Morph (White 255 -> Black 0)
        const colorVal = Math.round(255 * (1 - Math.pow(progress, 1.25)));
        discoverSection.style.backgroundColor = `rgb(${colorVal}, ${colorVal}, ${colorVal})`;

        // B. Discover Content Parallax Exit
        if (discoverContainer) {
          const exitProgress = Math.max(0, Math.min(1, progress * 1.4));
          const exitOpacity = Math.max(0, (1 - exitProgress * 1.1).toFixed(3));
          const exitScale = (1 - exitProgress * 0.04).toFixed(3);
          const exitY = (-exitProgress * 45).toFixed(1);
          discoverContainer.style.opacity = exitOpacity;
          discoverContainer.style.transform = `translateY(${exitY}px) scale(${exitScale})`;
        }

        // C. Featured Section Parallax Entrance
        const enterProgress = Math.max(0, Math.min(1, (progress - 0.1) / 0.9));
        const enterY = ((1 - enterProgress) * 45).toFixed(1);
        const enterOpacity = Math.min(1, enterProgress * 1.5).toFixed(3);

        if (featuredHeader) {
          featuredHeader.style.transform = `translateY(${enterY}px)`;
          featuredHeader.style.opacity = enterOpacity;
        }
        if (featuredGrid) {
          featuredGrid.style.transform = `translateY(${enterY}px)`;
          featuredGrid.style.opacity = enterOpacity;
        }
      } else if (fRect.top > vh) {
        discoverSection.style.backgroundColor = '#ffffff';
        if (discoverContainer) {
          discoverContainer.style.opacity = '1';
          discoverContainer.style.transform = 'none';
        }
        if (featuredHeader) {
          featuredHeader.style.transform = 'translateY(45px)';
          featuredHeader.style.opacity = '0';
        }
        if (featuredGrid) {
          featuredGrid.style.transform = 'translateY(45px)';
          featuredGrid.style.opacity = '0';
        }
      } else if (fRect.top < endY) {
        if (featuredHeader) {
          featuredHeader.style.transform = 'none';
          featuredHeader.style.opacity = '1';
        }
        if (featuredGrid) {
          featuredGrid.style.transform = 'none';
          featuredGrid.style.opacity = '1';
        }
      }
    }

    function triggerScrollTick() {
      if (!isScrollAnimating) {
        requestAnimationFrame(() => {
          handleThemeAndScrollAnimation();
          isScrollAnimating = false;
        });
        isScrollAnimating = true;
      }
    }

    const container = cinematicContainerRef.current;
    if (container) {
      container.addEventListener('scroll', triggerScrollTick, { passive: true });
    }
    window.addEventListener('scroll', triggerScrollTick, { passive: true });

    // Initial check
    handleThemeAndScrollAnimation();

    return () => {
      document.body.classList.remove('theme-light');
      if (container) {
        container.removeEventListener('scroll', triggerScrollTick);
      }
      window.removeEventListener('scroll', triggerScrollTick);
    };
  }, []);

  const handleOpenCarModal = (car) => {
    const carData = {
      name: car.name,
      img: car.img,
      stickerMain: car.stickerMain || car.img,
      stickerSecondary: car.stickerSecondary || car.img,
      defaultColor: car.defaultColor || 'wht',
      year: car.year,
      fuel: car.fuel,
      drive: car.drive,
      trans: car.trans,
      accel: car.accel,
      accelLabel: car.accelLabel,
      power: car.power,
      powerLabel: car.powerLabel,
      speed: car.speed,
      consumption: car.consumption,
      title: car.shortTitle
    };
    try {
      localStorage.setItem('selectedCar', JSON.stringify(carData));
    } catch (e) {
      console.error('Failed to save selected car:', e);
    }
    setSelectedCar(carData);
    setModalOpen(true);
  };

  const handleCloseCarModal = () => {
    setModalOpen(false);
  };

  return (
    <>
      <Loader />
      <Navbar />

      <div className="cinematic-container" ref={cinematicContainerRef}>
        {/* Section 1 (Carousel) */}
        <section className="cinematic-section hero-carousel-section" id="home" data-theme="dark">
          {heroSlidesData.map((slide, idx) => (
            <div
              key={slide.id}
              className={`hero-slide ${currentSlide === idx ? 'active' : ''}`}
            >
              <video
                ref={(el) => (heroVideosRef.current[idx] = el)}
                src={slide.video}
                autoPlay={idx === 0}
                muted
                loop
                playsInline
                preload={idx === 0 ? 'auto' : 'none'}
                className="hero-video"
              />
            </div>
          ))}

          <div className="video-overlay"></div>

          <div className="centered-content" style={{ zIndex: 4 }}>
            <h2 className="section-title">
              Experience Luxury<br />
              <span style={{ fontWeight: 300 }}>Like Never Before</span>
            </h2>
            <p
              style={{
                color: '#ccc',
                fontSize: 'clamp(1rem, 2vw, 1.1rem)',
                margin: '-10px auto 30px auto',
                maxWidth: '600px',
                fontWeight: 300,
                lineHeight: 1.6
              }}
            >
              Discover the world's finest collection of luxury performance vehicles. Engineered for passion, built for precision.
            </p>
            <div
              style={{
                display: 'flex',
                gap: '15px',
                justifyContent: 'center',
                flexWrap: 'wrap',
                marginBottom: '2rem'
              }}
            >
              <a
                href="#featured"
                className="btn-discover"
                style={{ background: '#E60000', borderColor: '#E60000' }}
              >
                Explore Collection
              </a>
              <a href="#about" className="btn-discover">
                Learn More
              </a>
            </div>

            {/* Carousel Indicators */}
            <div
              className="hero-indicators"
              style={{ position: 'static', transform: 'none', display: 'flex', justifyContent: 'center' }}
            >
              {heroSlidesData.map((slide, idx) => (
                <div
                  key={slide.id}
                  className={`indicator ${currentSlide === idx ? 'active' : ''}`}
                  onClick={() => goToSlide(idx)}
                ></div>
              ))}
            </div>
          </div>
        </section>

        {/* Discover Section (Porsche Style Crisp White Layout) */}
        <section
          id="discover"
          ref={discoverSectionRef}
          className="section discover-section"
          data-theme="light"
          style={{ scrollSnapAlign: 'start' }}
        >
          <div className="discover-container" ref={discoverContainerRef}>
            <div className="discover-headline">
              <h2>Your LuxeAuto journey starts now.</h2>
            </div>

            <div className="discover-grid">
              {discoverCardsData.map((card) => (
                <DiscoverCard key={card.id} card={card} />
              ))}
            </div>

            <div className="discover-fineprint">
              <p>
                LuxeAuto Global. All specifications are based on standard production models. Estimated performance figures, including electric range and fuel efficiency, are preliminary and may vary based on driving conditions, configuration, and region. Images shown may feature optional equipment. Please consult your local LuxeAuto dealership for exact configurations, pricing, and availability in your market.
              </p>
            </div>
          </div>
        </section>

        {/* Featured Collection */}
        <section
          id="featured"
          ref={featuredSectionRef}
          className="featured section"
          data-theme="dark"
          style={{
            minHeight: '100vh',
            scrollSnapAlign: 'start',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}
        >
          <div className="section-header" ref={featuredHeaderRef}>
            <h2>Featured Collection</h2>
            <p>Explore our handpicked selection of elite automobiles.</p>
          </div>
          <div className="car-grid" ref={featuredGridRef}>
            <div className="car-row">
              <CarCard car={carsData[0]} onSelect={handleOpenCarModal} />
              <CarCard car={carsData[1]} onSelect={handleOpenCarModal} />
            </div>
            <div className="car-row">
              <CarCard car={carsData[2]} onSelect={handleOpenCarModal} />
              <CarCard car={carsData[3]} onSelect={handleOpenCarModal} />
            </div>
          </div>
        </section>

        {/* Car Detail Modal */}
        <CarDetailModal
          car={selectedCar}
          isOpen={modalOpen}
          onClose={handleCloseCarModal}
        />

        {/* About Section (Full Screen) */}
        <section
          className="cinematic-section"
          id="about"
          style={{ justifyContent: 'center', paddingBottom: 0 }}
        >
          <img
            src="/peter-broomfield-m3m-lnR90uM-unsplash.jpg"
            className="bg-video"
            alt="About Us Garage"
            style={{ objectFit: 'cover' }}
          />
          <div
            className="video-overlay"
            style={{
              background:
                'linear-gradient(to right, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.7) 40%, rgba(0,0,0,0.2) 100%)'
            }}
          ></div>
          <div
            className="content-wrapper"
            style={{
              textAlign: 'left',
              padding: '0 clamp(20px, 3.5vw, 50px)',
              maxWidth: '100%',
              width: '100%',
              margin: '0 auto'
            }}
          >
            <h2
              className="section-title"
              style={{
                fontSize: 'clamp(3rem, 5vw, 5rem)',
                textTransform: 'none',
                fontWeight: 300,
                lineHeight: 1.2,
                letterSpacing: 0
              }}
            >
              <span style={{ color: '#ccc' }}>Driven by Passion.</span>
              <br />
              <span style={{ fontWeight: 600 }}>Built for Performance.</span>
            </h2>
            <p
              style={{
                color: '#ccc',
                fontSize: 'clamp(1rem, 1.2vw, 1.2rem)',
                maxWidth: '600px',
                lineHeight: 1.8,
                marginBottom: '40px',
                fontWeight: 300
              }}
            >
              We believe that driving is an art form. Our curated collection represents the pinnacle of automotive engineering, where luxury meets unmatched performance. From timeless classics to modern hypercars, we deliver excellence at every turn.
            </p>
            <div
              className="stats-row"
              style={{
                display: 'flex',
                gap: '50px',
                borderTop: '1px solid rgba(255,255,255,0.1)',
                paddingTop: '30px',
                maxWidth: '600px'
              }}
            >
              <div className="stat-item">
                <h3 style={{ fontSize: 'clamp(2rem, 3vw, 2.5rem)', fontWeight: 300, margin: '0 0 5px 0' }}>
                  500+
                </h3>
                <p style={{ fontSize: '0.7rem', color: '#888', textTransform: 'uppercase', letterSpacing: '2px', margin: 0 }}>
                  Premium Cars
                </p>
              </div>
              <div className="stat-item">
                <h3 style={{ fontSize: 'clamp(2rem, 3vw, 2.5rem)', fontWeight: 300, margin: '0 0 5px 0' }}>
                  200+
                </h3>
                <p style={{ fontSize: '0.7rem', color: '#888', textTransform: 'uppercase', letterSpacing: '2px', margin: 0 }}>
                  Brands
                </p>
              </div>
              <div className="stat-item">
                <h3 style={{ fontSize: 'clamp(2rem, 3vw, 2.5rem)', fontWeight: 300, margin: '0 0 5px 0' }}>
                  1000+
                </h3>
                <p style={{ fontSize: '0.7rem', color: '#888', textTransform: 'uppercase', letterSpacing: '2px', margin: 0 }}>
                  Customers
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Contact & Footer Section */}
        <section
          className="cinematic-section"
          id="contact"
          style={{
            height: 'auto',
            minHeight: '100vh',
            scrollSnapAlign: 'start',
            justifyContent: 'space-between',
            padding: 0,
            alignItems: 'stretch'
          }}
        >
          <div
            className="contact section"
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              padding: '100px 20px'
            }}
          >
            <div className="contact-container" style={{ textAlign: 'center' }}>
              <h2 style={{ marginBottom: '20px', fontWeight: 300 }}>Need Assistance?</h2>
              <p style={{ marginBottom: '40px', color: '#888' }}>
                Our luxury vehicle specialists are ready to help you find the perfect driving machine.
              </p>
              <div
                className="contact-actions"
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  gap: '20px',
                  justifyContent: 'center',
                  flexWrap: 'wrap'
                }}
              >
                <a
                  href="tel:+18005550199"
                  className="btn-contact"
                  style={{
                    minWidth: '150px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textDecoration: 'none'
                  }}
                >
                  Call Us
                </a>
                <a
                  href="mailto:elite@luxeauto.com"
                  className="btn-contact"
                  style={{
                    minWidth: '150px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textDecoration: 'none'
                  }}
                >
                  Email Us
                </a>
                <Link
                  to="/contact"
                  className="btn-contact"
                  style={{
                    minWidth: '150px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textDecoration: 'none'
                  }}
                >
                  Visit Showroom
                </Link>
              </div>
            </div>
          </div>

          <Footer />
        </section>
      </div>
    </>
  );
}
