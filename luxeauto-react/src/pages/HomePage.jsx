import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import Navbar from '../components/Navbar';
import HeroCarousel from '../components/HeroCarousel';
import DiscoverSection from '../components/DiscoverSection';
import CarShowcase from '../components/CarShowcase';
import CarModal from '../components/CarModal';
import AboutSection from '../components/AboutSection';
import BrandExperienceSection from '../components/BrandExperienceSection';
import ContactSection from '../components/ContactSection';

export default function HomePage() {
  const [selectedCar, setSelectedCar] = useState(null);
  const { addRecentlyViewed } = useAuth();
  const location = useLocation();

  const cinematicContainerRef = useRef(null);
  const discoverSectionRef = useRef(null);
  const discoverContainerRef = useRef(null);
  const featuredSectionRef = useRef(null);
  const featuredHeaderRef = useRef(null);
  const featuredGridRef = useRef(null);

  useEffect(() => {
    document.body.classList.add('cinematic-body');
    document.title = 'LuxeAuto | Luxury Performance';
    return () => {
      document.body.classList.remove('cinematic-body');
      document.body.classList.remove('theme-light');
    };
  }, []);

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      }
    }
  }, [location.hash]);

  useEffect(() => {
    const elements = document.querySelectorAll('.reveal-item');
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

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

    elements.forEach((el) => revealObserver.observe(el));
    return () => revealObserver.disconnect();
  }, []);

  // Lightweight IntersectionObserver navbar theme toggle (avoids scroll-event layout thrashing & full-screen repaints)
  useEffect(() => {
    const discoverSection = discoverSectionRef.current;
    if (!discoverSection) return;

    const themeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          document.body.classList.toggle('theme-light', entry.isIntersecting);
        });
      },
      { rootMargin: '-70px 0px -70% 0px', threshold: 0 }
    );

    themeObserver.observe(discoverSection);
    return () => {
      themeObserver.disconnect();
      document.body.classList.remove('theme-light');
    };
  }, []);

  const handleSelectCar = useCallback(
    (car) => {
      localStorage.setItem('selectedCar', JSON.stringify(car));
      addRecentlyViewed(car.id);
      setSelectedCar(car);
    },
    [addRecentlyViewed]
  );

  const handleCloseModal = useCallback(() => {
    setSelectedCar(null);
  }, []);

  return (
    <>
      <Loader />
      <Navbar />
      <div ref={cinematicContainerRef} className="cinematic-container">
        <HeroCarousel />
        <DiscoverSection
          sectionRef={discoverSectionRef}
          containerRef={discoverContainerRef}
        />
        <CarShowcase
          sectionRef={featuredSectionRef}
          headerRef={featuredHeaderRef}
          gridRef={featuredGridRef}
          onSelectCar={handleSelectCar}
        />
        <AboutSection />
        <BrandExperienceSection />
        <ContactSection />
      </div>
      <CarModal car={selectedCar} onClose={handleCloseModal} />
    </>
  );
}
