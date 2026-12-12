import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CAR_CATEGORIES, FEATURED_CARS, formatCurrency } from '../data/cars';
import { fetchCarCollection } from '../services/carService';
import { useAuth } from '../context/AuthContext';
import CarCard from './CarCard';

export default function CarShowcase({
  sectionRef,
  headerRef,
  gridRef,
  onSelectCar,
}) {
  const { preferences, updatePreferences, recentlyViewed } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(
    preferences?.defaultCategory || 'All'
  );
  const [cars, setCars] = useState(FEATURED_CARS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetchCarCollection({ category: selectedCategory, search: searchQuery })
      .then((result) => {
        if (!cancelled) {
          setCars(result);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Failed to load vehicles.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCategory, searchQuery, retryTick]);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    updatePreferences({ defaultCategory: cat });
  };

  const recentCars = recentlyViewed
    .map((id) => FEATURED_CARS.find((c) => c.id === id))
    .filter(Boolean);

  return (
    <section
      ref={sectionRef}
      id="featured"
      className="featured section"
      data-theme="dark"
      style={{
        minHeight: '100vh',
        scrollSnapAlign: 'start',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <div ref={headerRef} className="section-header">
        <h2>Featured Collection</h2>
        <p>Explore our handpicked selection of elite automobiles.</p>
        <div style={{ marginTop: '1.1rem' }}>
          <Link to="/compare" className="collection-compare-link">
            Compare Models Side-by-Side &rarr;
          </Link>
        </div>

        {/* Search & Category Filter Controls */}
        <div className="collection-controls">
          <div className="collection-search-wrap">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by brand, model, or powertrain..."
              aria-label="Search vehicles"
              className="collection-search-input"
            />
          </div>

          <div
            className="collection-filter-pills"
            role="tablist"
            aria-label="Filter collection by category"
          >
            {CAR_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`collection-filter-btn${selectedCategory === cat ? ' active' : ''}`}
                onClick={() => handleCategoryChange(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div ref={gridRef} className="car-grid">
        {loading && (
          <div className="collection-status-box">
            <span>Loading vehicles...</span>
          </div>
        )}

        {!loading && error && (
          <div className="collection-status-box error">
            <p>{error}</p>
            <button
              type="button"
              className="btn-red-sm"
              onClick={() => setRetryTick((t) => t + 1)}
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && cars.length === 0 && (
          <div className="collection-status-box">
            <p>No vehicles matched your search or category filter.</p>
            <button
              type="button"
              className="btn-ghost-sm"
              onClick={() => {
                setSearchQuery('');
                handleCategoryChange('All');
              }}
            >
              Reset Filters
            </button>
          </div>
        )}

        {!loading && !error && cars.length > 0 && (
          <div className="car-row-grid">
            {cars.map((car) => (
              <CarCard key={car.id} car={car} onSelect={onSelectCar} />
            ))}
          </div>
        )}
      </div>

      {recentCars.length > 0 && (
        <div className="recently-viewed-bar">
          <span className="recently-viewed-label">Recently Viewed</span>
          <div className="recently-viewed-list">
            {recentCars.map((rc) => (
              <Link
                key={rc.id}
                to={`/detail?car=${rc.id}`}
                className="recently-viewed-chip"
              >
                <img src={rc.img} alt={rc.name} />
                <div>
                  <strong>{rc.name}</strong>
                  <span>From {formatCurrency(rc.basePrice)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
