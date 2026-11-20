import React, { useRef } from 'react';

export default function CarCard({ car, onSelect }) {
  const videoRef = useRef(null);

  const handleMouseEnter = () => {
    if (videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  const handleClick = (e) => {
    e.preventDefault();
    onSelect(car);
  };

  return (
    <div
      className="car-card premium-card"
      style={{ cursor: 'pointer' }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      <img src={car.img} alt={car.name} className="premium-card-bg" />
      <video
        ref={videoRef}
        src={car.video}
        className="premium-card-video"
        loop
        muted
        playsInline
        preload="none"
      />
      <div className="premium-card-overlay"></div>
      <div className="premium-card-top">
        <h3 style={car.isItalicTitle ? { fontStyle: 'italic' } : undefined}>
          {car.shortTitle}
        </h3>
      </div>
      <div className="premium-card-bottom">
        <div className="premium-card-content">
          <span className="premium-tag">{car.tag}</span>
          <p>{car.desc}</p>
        </div>
        <a
          href="#"
          className="premium-btn-arrow"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onSelect(car);
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
          <span className="explore-text">Explore</span>
        </a>
      </div>
    </div>
  );
}
