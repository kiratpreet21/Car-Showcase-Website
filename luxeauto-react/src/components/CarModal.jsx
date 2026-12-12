import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function CarModal({ car, onClose }) {
  useEffect(() => {
    if (!car) return;

    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [car, onClose]);

  const isSticker = car?.img?.toLowerCase().includes('sticker');
  const tags = car ? [car.year, car.fuel, car.drive, car.trans] : [];

  return (
    <div
      className={`car-modal-overlay${car ? ' active' : ''}`}
      id="carModal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="car-modal">
        <button
          type="button"
          className="car-modal-close"
          onClick={onClose}
          aria-label="Close modal"
        >
          &times;
        </button>

        <div className="car-modal-img-wrap">
          {car && (
            <img
              src={car.img}
              alt={car.name}
              className="car-modal-img"
              style={
                isSticker
                  ? {
                      objectFit: 'contain',
                      background: '#ffffff',
                      padding: '14px',
                    }
                  : { objectFit: 'cover' }
              }
            />
          )}
        </div>

        <div className="car-modal-body">
          <h2 className="car-modal-name">{car?.name}</h2>
          <div className="car-modal-tags">
            {tags.map((tag, idx) => (
              <span key={idx} className="car-modal-tag">
                {tag}
              </span>
            ))}
          </div>

          <div className="car-modal-specs">
            <div className="car-modal-spec">
              <h3>{car?.accel}</h3>
              <p>{car?.accelLabel}</p>
            </div>
            <div className="car-modal-spec">
              <h3>{car?.power}</h3>
              <p>{car?.powerLabel}</p>
            </div>
            <div className="car-modal-spec">
              <h3>{car?.speed}</h3>
              <p>Top speed</p>
            </div>
          </div>

          <p className="car-modal-consumption">{car?.consumption}</p>

          <div className="car-modal-actions">
            <Link
              to={car?.id ? `/detail?car=${car.id}` : '/detail'}
              className="car-modal-btn primary"
              onClick={() => {
                document.body.style.overflow = '';
              }}
            >
              Explore in Detail
            </Link>
            <Link
              to={car?.id ? `/detail?car=${car.id}#configurator` : '/detail#configurator'}
              className="car-modal-btn secondary"
              onClick={() => {
                document.body.style.overflow = '';
              }}
            >
              Configure
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
