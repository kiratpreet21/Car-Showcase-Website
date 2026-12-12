import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import DetailHero from '../components/DetailHero';
import DetailStats from '../components/DetailStats';
import Configurator from '../components/Configurator';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { FEATURED_CARS, formatCurrency, getCarById, getCarByName } from '../data/cars';
import { fetchVehicleBundle } from '../services/carService';
import { readStorage, writeStorage } from '../utils/storage';
import '../styles/detail.css';

function resolveFallbackCar(carParam) {
  if (carParam) {
    const byId = getCarById(carParam);
    if (byId) return byId;
  }
  const stored = readStorage('selectedCar', null);
  if (stored?.id) {
    const found = getCarById(stored.id);
    if (found) return found;
  }
  if (stored?.name) {
    return getCarByName(stored.name);
  }
  return FEATURED_CARS[0];
}

export default function DetailPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { addRecentlyViewed } = useAuth();
  const carParam = searchParams.get('car');

  const initialCar = resolveFallbackCar(carParam);
  const [car, setCar] = useState(initialCar);
  const [relatedCars, setRelatedCars] = useState(() =>
    FEATURED_CARS.filter((c) => c.id !== initialCar.id).slice(0, 3)
  );
  const [loadingBundle, setLoadingBundle] = useState(false);
  const [bundleError, setBundleError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const targetId = carParam || initialCar.id;
    setLoadingBundle(true);
    setBundleError('');

    fetchVehicleBundle(targetId)
      .then(({ car: loadedCar, relatedCars: rel }) => {
        if (cancelled) return;
        setCar(loadedCar);
        setRelatedCars(rel);
        setLoadingBundle(false);
        writeStorage('selectedCar', loadedCar);
        addRecentlyViewed(loadedCar.id);
      })
      .catch((err) => {
        if (cancelled) return;
        setBundleError(err.message || 'Unable to load vehicle details.');
        setLoadingBundle(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [carParam, retryCount]);

  useEffect(() => {
    document.body.classList.add('detail-body');
    document.title = `${car.name} | LuxeAuto`;
    return () => {
      document.body.classList.remove('detail-body');
    };
  }, [car.name]);

  useEffect(() => {
    if (location.hash === '#configurator') {
      const el = document.getElementById('configurator');
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.hash, car.id]);

  return (
    <>
      <Navbar solidDark />

      {bundleError && (
        <div className="detail-error-banner" role="alert">
          <span>{bundleError}</span>
          <button
            type="button"
            className="btn-red-sm"
            onClick={() => setRetryCount((c) => c + 1)}
          >
            Retry
          </button>
        </div>
      )}

      {loadingBundle && (
        <div className="detail-loading-pill" aria-live="polite">
          Synchronizing vehicle telemetry...
        </div>
      )}

      <DetailHero car={car} />
      <DetailStats car={car} />

      {/* Overview, Design Highlights & Technical Specifications */}
      <section className="vehicle-specs-band">
        <div className="vehicle-specs-inner">
          <div className="vehicle-overview-col">
            <span className="specs-eyebrow">Vehicle Overview</span>
            <h2>{car.name}</h2>
            <p className="vehicle-overview-text">{car.overview}</p>

            <h3 className="specs-subhead">Design Highlights</h3>
            <ul className="design-highlights-list">
              {(car.designHighlights || []).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>

            <div className="vehicle-switch-row">
              <span className="specs-eyebrow" style={{ marginBottom: '0.5rem', display: 'block' }}>
                Switch Model
              </span>
              <div className="vehicle-switch-pills">
                {FEATURED_CARS.map((c) => (
                  <Link
                    key={c.id}
                    to={`/detail?car=${c.id}`}
                    className={`vehicle-switch-pill${c.id === car.id ? ' active' : ''}`}
                  >
                    {c.shortTitle}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="vehicle-table-col">
            <span className="specs-eyebrow">Technical Specifications</span>
            <table className="tech-specs-table">
              <tbody>
                <tr>
                  <th>Starting Price</th>
                  <td>{formatCurrency(car.basePrice)}</td>
                </tr>
                <tr>
                  <th>Category</th>
                  <td>{car.category}</td>
                </tr>
                <tr>
                  <th>Model Year</th>
                  <td>{car.year}</td>
                </tr>
                <tr>
                  <th>Fuel / Powertrain</th>
                  <td>{car.fuel}</td>
                </tr>
                {Object.entries(car.specs || {}).map(([label, val]) => (
                  <tr key={label}>
                    <th>{label}</th>
                    <td>{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <Configurator key={car.id} car={car} />

      {/* Related Vehicles */}
      {relatedCars.length > 0 && (
        <section className="related-vehicles-section">
          <div className="related-vehicles-inner">
            <span className="specs-eyebrow">Explore Further</span>
            <h2>Related Vehicles</h2>
            <div className="related-vehicles-grid">
              {relatedCars.map((rel) => (
                <article key={rel.id} className="related-vehicle-card">
                  <img src={rel.img} alt={rel.name} loading="lazy" />
                  <div className="related-vehicle-body">
                    <span className="related-vehicle-cat">
                      {rel.brand} &middot; {rel.category}
                    </span>
                    <h3>{rel.name}</h3>
                    <p>
                      {rel.hp} &middot; 0–100 in {rel.accel} &middot; From{' '}
                      {formatCurrency(rel.basePrice)}
                    </p>
                    <div className="related-vehicle-actions">
                      <Link
                        to={`/detail?car=${rel.id}`}
                        className="card-action-link primary"
                      >
                        View Details
                      </Link>
                      <Link
                        to={`/detail?car=${rel.id}#configurator`}
                        className="card-action-link secondary"
                      >
                        Configure
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </>
  );
}
