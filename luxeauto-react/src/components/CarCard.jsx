import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../data/cars';
import WishlistButton from './WishlistButton';

export default function CarCard({ car, onSelect }) {
  const [hovered, setHovered] = useState(false);

  const persistSelectedCar = () => {
    localStorage.setItem('selectedCar', JSON.stringify(car));
  };

  return (
    <article
      className="car-card premium-card"
      style={{ cursor: 'pointer' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onSelect(car)}
    >
      <img
        src={car.img}
        alt={car.name}
        loading="lazy"
        decoding="async"
        className="premium-card-bg"
      />
      {/* Only mount the 30-50MB preview video while actively hovered */}
      {hovered && (
        <video
          src={car.video}
          className="premium-card-video"
          style={{ opacity: 1 }}
          autoPlay
          loop
          muted
          playsInline
          preload="none"
        />
      )}
      <div className="premium-card-overlay" />

      <div className="premium-card-top">
        <div className="card-top-meta">
          <span className="card-manufacturer">
            {car.manufacturer} &middot; {car.year}
          </span>
          <h3 style={car.italicTitle ? { fontStyle: 'italic' } : undefined}>
            {car.name}
          </h3>
        </div>
        <WishlistButton carId={car.id} carName={car.name} />
      </div>

      <div className="premium-card-bottom">
        <div className="premium-card-content" style={{ width: '100%' }}>
          <div className="card-specs-strip">
            <span className="premium-tag">{car.tag}</span>
            <span className="card-spec-pill">{car.hp}</span>
            <span className="card-spec-pill">0–100: {car.accel}</span>
            <span className="card-price-pill">
              From {formatCurrency(car.basePrice)}
            </span>
          </div>
          <p style={{ marginTop: '0.5rem' }}>{car.description}</p>

          <div
            className="card-cta-row"
            onClick={(e) => e.stopPropagation()}
          >
            <Link
              to={`/detail?car=${car.id}`}
              className="card-action-link primary"
              onClick={persistSelectedCar}
            >
              View Details
            </Link>
            <Link
              to={`/detail?car=${car.id}#configurator`}
              className="card-action-link secondary"
              onClick={persistSelectedCar}
            >
              Configure
            </Link>
            <Link
              to={`/compare?cars=${car.id},${car.id === 'ferrari-812' ? 'bmw-m4' : 'ferrari-812'}`}
              className="card-action-link secondary"
            >
              Compare
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
