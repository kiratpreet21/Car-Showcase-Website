import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { FEATURED_CARS, formatCurrency } from '../data/cars';
import { assetUrl } from '../utils/assetUrl';
import '../styles/pages.css';

export default function GaragePage() {
  const {
    currentUser,
    wishlist,
    savedConfigs,
    toggleWishlist,
    deleteUserConfiguration,
  } = useAuth();

  useEffect(() => {
    document.title = 'My Garage | LuxeAuto';
    window.scrollTo(0, 0);
  }, []);

  const wishlistedCars = FEATURED_CARS.filter((c) => wishlist.includes(c.id));

  return (
    <>
      <Navbar solidDark />
      <main className="page-shell">
        <section className="page-hero">
          <span className="page-eyebrow">
            {currentUser
              ? `${currentUser.name}'s Personal Collection`
              : 'Guest Garage (Local Browser Storage)'}
          </span>
          <h1>My Garage</h1>
          <p>
            Manage your favourite vehicles and saved 3D configurations.{' '}
            {!currentUser && (
              <>
                <Link to="/login" className="inline-red-link">
                  Sign in
                </Link>{' '}
                to isolate saved builds under your account.
              </>
            )}
          </p>
        </section>

        <section className="page-container">
          {/* Saved Vehicles / Wishlist */}
          <div className="garage-section">
            <div className="garage-section-header">
              <h2>Saved Vehicles ({wishlistedCars.length})</h2>
              {wishlistedCars.length >= 2 && (
                <Link
                  to={`/compare?cars=${wishlistedCars.slice(0, 3).map((c) => c.id).join(',')}`}
                  className="btn-outline-luxury"
                >
                  Compare Saved Vehicles
                </Link>
              )}
            </div>

            {wishlistedCars.length === 0 ? (
              <div className="empty-state-box">
                <h3>Your Garage Wishlist is Empty</h3>
                <p>
                  Save any vehicle from the Featured Collection or Vehicle
                  Details page to keep track of your favourites.
                </p>
                <Link to="/#featured" className="btn-red-sm">
                  Explore Collection
                </Link>
              </div>
            ) : (
              <div className="garage-grid">
                {wishlistedCars.map((car) => (
                  <article key={car.id} className="garage-card">
                    <img src={car.img} alt={car.name} loading="lazy" />
                    <div className="garage-card-body">
                      <span className="garage-meta">
                        {car.manufacturer} &middot; {car.year}
                      </span>
                      <h3>{car.name}</h3>
                      <p className="garage-specs">
                        {car.hp} &middot; 0–100 in {car.accel} &middot; From{' '}
                        {formatCurrency(car.basePrice)}
                      </p>
                      <div className="garage-card-actions">
                        <Link
                          to={`/detail?car=${car.id}#configurator`}
                          className="btn-red-sm"
                        >
                          Configure
                        </Link>
                        <Link
                          to={`/detail?car=${car.id}`}
                          className="btn-ghost-sm"
                        >
                          Details
                        </Link>
                        <button
                          type="button"
                          className="btn-danger-ghost"
                          onClick={() => toggleWishlist(car.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Saved 3D Configurations */}
          <div className="garage-section" style={{ marginTop: '4rem' }}>
            <div className="garage-section-header">
              <h2>Saved 3D Configurations ({savedConfigs.length})</h2>
            </div>

            {savedConfigs.length === 0 ? (
              <div className="empty-state-box">
                <h3>No Saved Configurations Yet</h3>
                <p>
                  Customize exterior paint, forged wheels, and cabin materials in
                  the 3D Configurator and click &ldquo;Save Locally&rdquo; to
                  store your build here.
                </p>
                <Link to="/detail?car=bmw-m4#configurator" className="btn-red-sm">
                  Open 3D Configurator
                </Link>
              </div>
            ) : (
              <div className="garage-grid">
                {savedConfigs.map((cfg) => (
                  <article key={cfg.id} className="garage-card">
                    <img
                      src={assetUrl(cfg.carImg || '/photos/download.jpg')}
                      alt={cfg.carName || 'Saved Vehicle'}
                      loading="lazy"
                    />
                    <div className="garage-card-body">
                      <span className="garage-meta">
                        Saved {new Date(cfg.savedAt).toLocaleDateString()}
                      </span>
                      <h3>{cfg.carName || 'Custom Build'}</h3>
                      <ul className="garage-config-list">
                        <li>Exterior: {cfg.exteriorName || cfg.color}</li>
                        <li>Wheels: {cfg.wheelName || cfg.wheelDesign}</li>
                        <li>Interior: {cfg.interiorName || cfg.interiorColor}</li>
                        <li>
                          <strong>
                            Total: {formatCurrency(cfg.totalPrice || 0)}
                          </strong>
                        </li>
                      </ul>
                      <div className="garage-card-actions">
                        <Link
                          to={`/detail?${cfg.queryString || `car=${cfg.carId || 'bmw-m4'}`}#configurator`}
                          className="btn-red-sm"
                        >
                          Continue Editing
                        </Link>
                        <button
                          type="button"
                          className="btn-danger-ghost"
                          onClick={() => deleteUserConfiguration(cfg.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
