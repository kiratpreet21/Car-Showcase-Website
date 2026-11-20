import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function CarDetailModal({ car, isOpen, onClose }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') onClose();
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        document.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [isOpen, onClose]);

  if (!isOpen || !car) return null;

  const isSticker = car.img && car.img.toLowerCase().includes('sticker');
  const imgStyle = isSticker
    ? { objectFit: 'contain', background: '#ffffff', padding: '14px' }
    : { objectFit: 'cover' };

  const tags = [car.year, car.fuel, car.drive, car.trans].filter(Boolean);

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="car-modal-overlay active" id="carModal" onClick={handleOverlayClick}>
      <div className="car-modal">
        <button className="car-modal-close" onClick={onClose} aria-label="Close modal">
          &times;
        </button>
        <div className="car-modal-img-wrap">
          <img src={car.img} alt={car.name} id="modalCarImg" className="car-modal-img" style={imgStyle} />
        </div>
        <div className="car-modal-body">
          <h2 className="car-modal-name" id="modalCarName">
            {car.name}
          </h2>
          <div className="car-modal-tags" id="modalCarTags">
            {tags.map((tag, idx) => (
              <span key={idx} className="car-modal-tag">
                {tag}
              </span>
            ))}
          </div>

          <div className="car-modal-specs">
            <div className="car-modal-spec">
              <h3 id="modalAccel">{car.accel}</h3>
              <p id="modalAccelLabel">{car.accelLabel}</p>
            </div>
            <div className="car-modal-spec">
              <h3 id="modalPower">{car.power}</h3>
              <p id="modalPowerLabel">{car.powerLabel}</p>
            </div>
            <div className="car-modal-spec">
              <h3 id="modalSpeed">{car.speed}</h3>
              <p>Top speed</p>
            </div>
          </div>

          <p className="car-modal-consumption" id="modalConsumption">
            {car.consumption}
          </p>

          <div className="car-modal-actions">
            <Link to="/detail" className="car-modal-btn primary">
              Explore in Detail
            </Link>
            <Link to="/detail#configurator" className="car-modal-btn secondary">
              Configure
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
