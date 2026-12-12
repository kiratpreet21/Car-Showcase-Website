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

  useEffect(() => {
    const cinematicContainer = cinematicContainerRef.current;
    const discoverSection = discoverSectionRef.current;
    const discoverContainer = discoverContainerRef.current;
    const featuredSection = featuredSectionRef.current;
    const featuredHeader = featuredHeaderRef.current;
    const featuredGrid = featuredGridRef.current;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let isScrollAnimating = false;
    let rafId = null;

    const handleThemeAndScrollAnimation = () => {
      if (!discoverSection || !featuredSection) return;

      const vh = window.innerHeight;
      const dRect = discoverSection.getBoundingClientRect();
      const fRect = featuredSection.getBoundingClientRect();

      const isLightActive = dRect.top <= 70 && fRect.top > 80;
      document.body.classList.toggle('theme-light', isLightActive);

      if (prefersReducedMotion) {
        discoverSection.style.backgroundColor = '#ffffff';
        if (discoverContainer) {
          discoverContainer.style.opacity = '1';
          discoverContainer.style.transform = 'none';
        }
        if (featuredHeader) {
          featuredHeader.style.transform = 'none';
          featuredHeader.style.opacity = '1';
        }
        if (featuredGrid) {
          featuredGrid.style.transform = 'none';
          featuredGrid.style.opacity = '1';
        }
        return;
      }

      const startY = vh * 0.95;
      const endY = 80;
      const progress = Math.max(
        0,
        Math.min(1, (startY - fRect.top) / (startY - endY))
      );

      if (fRect.top <= vh && fRect.top >= -vh) {
        const colorVal = Math.round(255 * (1 - Math.pow(progress, 1.25)));
        discoverSection.style.backgroundColor = `rgb(${colorVal}, ${colorVal}, ${colorVal})`;

        if (discoverContainer) {
          const exitProgress = Math.max(0, Math.min(1, progress * 1.4));
          const exitOpacity = Math.max(0, (1 - exitProgress * 1.1).toFixed(3));
          const exitScale = (1 - exitProgress * 0.04).toFixed(3);
          const exitY = (-exitProgress * 45).toFixed(1);
          discoverContainer.style.opacity = exitOpacity;
          discoverContainer.style.transform = `translateY(${exitY}px) scale(${exitScale})`;
        }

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
    };

    const triggerScrollTick = () => {
      if (!isScrollAnimating) {
        rafId = requestAnimationFrame(() => {
          handleThemeAndScrollAnimation();
          isScrollAnimating = false;
        });
        isScrollAnimating = true;
      }
    };

    if (cinematicContainer) {
      cinematicContainer.addEventListener('scroll', triggerScrollTick, {
        passive: true,
      });
    }
    window.addEventListener('scroll', triggerScrollTick, { passive: true });
    handleThemeAndScrollAnimation();

    return () => {
      if (cinematicContainer) {
        cinematicContainer.removeEventListener('scroll', triggerScrollTick);
      }
      window.removeEventListener('scroll', triggerScrollTick);
      if (rafId) cancelAnimationFrame(rafId);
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
