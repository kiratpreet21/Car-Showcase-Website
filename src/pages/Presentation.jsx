import React, { useState, useEffect, useCallback, useRef } from 'react';
import { presentationSlidesData } from '../data/presentationSlidesData';
import './Presentation.css';

export default function Presentation() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const touchStartXRef = useRef(null);
  const totalSlides = presentationSlidesData.length;

  useEffect(() => {
    document.documentElement.classList.add('page-presentation-html');
    document.body.classList.add('page-presentation-body');
    document.title = 'LuxeAuto — JavaScript Architecture & Feature Deck';

    return () => {
      document.documentElement.classList.remove('page-presentation-html');
      document.body.classList.remove('page-presentation-body');
    };
  }, []);

  const go = useCallback(
    (n) => {
      setCurrentSlide(Math.max(0, Math.min(totalSlides - 1, n)));
    },
    [totalSlides]
  );

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.closest && e.target.closest('summary')) {
        if (e.key === ' ' || e.key === 'Enter') return;
      }
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        go(currentSlide + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(currentSlide - 1);
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentSlide, go, toggleFullscreen]);

  // Touch navigation
  useEffect(() => {
    const handleTouchStart = (e) => {
      touchStartXRef.current = e.touches[0].clientX;
    };

    const handleTouchEnd = (e) => {
      if (touchStartXRef.current !== null) {
        const d = e.changedTouches[0].clientX - touchStartXRef.current;
        if (Math.abs(d) > 60) {
          go(currentSlide + (d < 0 ? 1 : -1));
        }
        touchStartXRef.current = null;
      }
    };

    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchend', handleTouchEnd);
    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [currentSlide, go]);

  const progressPercent = ((currentSlide + 1) / totalSlides) * 100;

  return (
    <div className="page-presentation">
      {/* Progress Bar */}
      <div id="prog" style={{ width: `${progressPercent}%` }}></div>

      {/* Slide Deck */}
      <div id="deck">
        {presentationSlidesData.map((s, idx) => (
          <section key={idx} className={`slide ${idx === currentSlide ? 'on' : ''}`}>
            <div className="slide-header">
              {s.k && <div className="kick">{s.k}</div>}
              {s.h && <h2>{s.h}</h2>}
            </div>

            {/* Static code/mockup blocks from presentation content */}
            <div dangerouslySetInnerHTML={{ __html: s.b }} style={{ display: 'contents' }} />

            <details className="presenter-notes">
              <summary>Presenter Notes (Click to expand what to say)</summary>
              <p>{s.n}</p>
            </details>
          </section>
        ))}
      </div>

      {/* Bottom Toolbar */}
      <div id="bar">
        <button id="pv" onClick={() => go(currentSlide - 1)}>
          ← Prev
        </button>
        <span id="ctr">
          Slide {currentSlide + 1} / {totalSlides}
        </span>
        <button id="nx" onClick={() => go(currentSlide + 1)}>
          Next →
        </button>
        <button id="fs" onClick={toggleFullscreen}>
          ⛶ Fullscreen
        </button>
      </div>
    </div>
  );
}
