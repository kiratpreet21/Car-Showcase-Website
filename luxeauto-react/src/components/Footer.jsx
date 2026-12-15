import { Link } from 'react-router-dom';
import { FEATURED_CARS } from '../data/cars';
import { assetUrl } from '../utils/assetUrl';

export default function Footer() {
  return (
    <footer
      className="footer"
      style={{
        width: '100%',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        padding: '60px 0 30px 0',
        background: '#080808',
      }}
    >
      <div
        className="footer-container"
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '40px',
          padding: '0 clamp(20px, 3.5vw, 50px)',
        }}
      >
        <div className="footer-brand" style={{ textAlign: 'left' }}>
          <Link
            to="/"
            className="brand-logo"
            style={{ marginBottom: '18px', display: 'inline-flex' }}
          >
            <img
              src={assetUrl('/photos/car_logo.svg')}
              alt="LuxeAuto Logo"
              className="brand-logo-img"
            />
            <span className="logo-text">
              LUXE<span style={{ color: '#E60000' }}>AUTO</span>
            </span>
          </Link>
          <p
            style={{
              textAlign: 'left',
              color: '#888',
              fontSize: '0.88rem',
              lineHeight: '1.75',
            }}
          >
            A luxury automotive showroom and interactive 3D configurator
            dedicated to personalized performance commissioning.
          </p>
        </div>

        <div className="footer-col" style={{ textAlign: 'left' }}>
          <h4 className="footer-heading">NAVIGATION</h4>
          <ul className="footer-list">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/compare">Compare Vehicles</Link></li>
            <li><Link to="/detail?car=bmw-m4#configurator">3D Configurator</Link></li>
            <li><Link to="/garage">My Garage</Link></li>
            <li><Link to="/journal">Automotive Journal</Link></li>
            <li><Link to="/test-drive">Book a Test Drive</Link></li>
          </ul>
        </div>

        <div className="footer-col" style={{ textAlign: 'left' }}>
          <h4 className="footer-heading">COLLECTION</h4>
          <ul className="footer-list">
            {FEATURED_CARS.map((car) => (
              <li key={car.id}>
                <Link to={`/detail?car=${car.id}`}>{car.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col" style={{ textAlign: 'left' }}>
          <h4 className="footer-heading">DEMO CONCIERGE</h4>
          <ul className="footer-list">
            <li style={{ color: '#888', fontSize: '0.88rem' }}>
              123 Luxury Drive, Beverly Hills (Demo)
            </li>
            <li>
              <a href="tel:+18005550199">+1 (800) 555-0199 (Demo)</a>
            </li>
            <li>
              <a href="mailto:elite@luxeauto.com">elite@luxeauto.com</a>
            </li>
            <li>
              <Link to="/contact">Concierge Contact</Link>
            </li>
          </ul>
        </div>
      </div>

      <div
        className="footer-bottom"
        style={{
          maxWidth: '1400px',
          margin: '48px auto 0',
          padding: '26px clamp(20px, 3.5vw, 50px) 0',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <p style={{ margin: 0, color: '#666', fontSize: '0.84rem' }}>
          &copy; 2026 LuxeAuto. Demonstration Platform.
        </p>
        <div className="social-links" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <Link to="/privacy">PRIVACY POLICY</Link>
          <Link to="/terms">TERMS</Link>
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">INSTAGRAM</a>
          <a href="https://x.com" target="_blank" rel="noopener noreferrer">X / TWITTER</a>
        </div>
      </div>
    </footer>
  );
}
