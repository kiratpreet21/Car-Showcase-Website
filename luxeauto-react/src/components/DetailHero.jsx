import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../data/cars';
import WishlistButton from './WishlistButton';

function resolveAssetSrc(src, fallback) {
  const value = src || fallback;
  if (!value) return fallback;
  if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/')) {
    return value;
  }
  return `/${value}`;
}

export default function DetailHero({ car }) {
  const gallery =
    Array.isArray(car.images) && car.images.length > 0
      ? car.images
      : [car.stickerMain || car.img || '/BMW sticker 1.png'];

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [car.id]);

  const currentSrc = resolveAssetSrc(gallery[activeIndex] || gallery[0], '/BMW sticker 1.png');
  const isSticker = currentSrc.toLowerCase().includes('sticker');

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % gallery.length);
  };

  const scrollToConfigurator = (e) => {
    e.preventDefault();
    const el = document.getElementById('configurator');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="hero-detail">
      <Link to="/" className="btn-back-link">
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        Back to Collection
      </Link>

      <div className="car-image-container gallery-stage">
        {gallery.length > 1 && (
          <button
            type="button"
            className="gallery-nav-btn prev"
            onClick={handlePrev}
            aria-label="Previous vehicle image"
          >
            &lsaquo;
          </button>
        )}

        <img
          src={currentSrc}
          alt={`${car.name} view ${activeIndex + 1}`}
          style={
            isSticker
              ? {
                  mixBlendMode: 'multiply',
                  objectFit: 'contain',
                  borderRadius: 0,
                  boxShadow: 'none',
                }
              : {
                  mixBlendMode: 'normal',
                  objectFit: 'contain',
                  borderRadius: '16px',
                  boxShadow: '0 20px 45px rgba(0,0,0,0.14)',
                }
          }
        />

        {gallery.length > 1 && (
          <button
            type="button"
            className="gallery-nav-btn next"
            onClick={handleNext}
            aria-label="Next vehicle image"
          >
            &rsaquo;
          </button>
        )}
      </div>

      {gallery.length > 1 && (
        <div className="detail-gallery-thumbs" role="tablist" aria-label="Vehicle image gallery">
          {gallery.map((imgUrl, idx) => (
            <button
              key={`${car.id}-img-${idx}`}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              className={`detail-gallery-thumb${idx === activeIndex ? ' active' : ''}`}
              onClick={() => setActiveIndex(idx)}
              aria-label={`View ${car.name} angle ${idx + 1}`}
            >
              <img src={resolveAssetSrc(imgUrl, '/download.jpg')} alt={`${car.name} thumbnail ${idx + 1}`} />
            </button>
          ))}
        </div>
      )}

      <div className="car-info">
        <span
          style={{
            fontFamily: 'Montserrat, sans-serif',
            fontSize: '0.78rem',
            letterSpacing: '3px',
            textTransform: 'uppercase',
            color: '#E60000',
            fontWeight: 600,
            marginBottom: '0.6rem',
          }}
        >
          {car.manufacturer} &middot; {car.year} &middot; Starting at{' '}
          {formatCurrency(car.basePrice)}
        </span>
        <h1 className="car-title">{car.name}</h1>

        <div className="action-buttons">
          <a
            href="#configurator"
            onClick={scrollToConfigurator}
            className="btn-action btn-black"
          >
            Configure in 3D
          </a>
          <Link
            to={`/test-drive?car=${car.id}`}
            className="btn-action btn-grey"
            style={{ textDecoration: 'none' }}
          >
            Book a Test Drive
          </Link>
          <WishlistButton carId={car.id} carName={car.name} className="wishlist-btn-light" />
        </div>

        <div className="car-consumption-text">
          {car.consumption}
        </div>
      </div>
    </section>
  );
}
