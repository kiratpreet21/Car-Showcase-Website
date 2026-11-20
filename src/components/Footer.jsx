import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer" style={{ width: '100%', borderTop: '1px solid rgba(255,255,255,0.05)', padding: '60px 0 30px 0' }}>
      <div
        className="footer-container"
        style={{
          maxWidth: '100%',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '40px',
          padding: '0 clamp(20px, 3.5vw, 50px)'
        }}
      >
        <div className="footer-brand" style={{ textAlign: 'left' }}>
          <Link to="/" className="brand-logo" style={{ marginBottom: '20px', display: 'inline-flex' }}>
            <img src="/car_logo.svg" alt="LuxeAuto Logo" className="brand-logo-img" />
            <span className="logo-text">
              LUXE<span style={{ color: '#E60000' }}>AUTO</span>
            </span>
          </Link>
          <p style={{ textAlign: 'left', color: '#666', fontSize: '0.9rem', lineHeight: 1.8 }}>
            The ultimate destination for luxury automotive enthusiasts, offering the world's most prestigious vehicles.
          </p>
        </div>

        <div className="footer-col" style={{ textAlign: 'left' }}>
          <h4 style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 500, marginBottom: '20px', letterSpacing: '2px' }}>
            QUICK LINKS
          </h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <li>
              <Link to="/#home" style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem', transition: 'color 0.3s' }}>
                Home
              </Link>
            </li>
            <li>
              <Link to="/#featured" style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem', transition: 'color 0.3s' }}>
                Featured Cars
              </Link>
            </li>
            <li>
              <Link to="/#about" style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem', transition: 'color 0.3s' }}>
                Our Story
              </Link>
            </li>
            <li>
              <Link to="/login" style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem', transition: 'color 0.3s' }}>
                Sign In
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer-col" style={{ textAlign: 'left' }}>
          <h4 style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 500, marginBottom: '20px', letterSpacing: '2px' }}>
            FEATURED CARS
          </h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <li>
              <a href="#" style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem', transition: 'color 0.3s' }}>
                Porsche 911 GT3
              </a>
            </li>
            <li>
              <a href="#" style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem', transition: 'color 0.3s' }}>
                Mercedes-AMG GT
              </a>
            </li>
            <li>
              <a href="#" style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem', transition: 'color 0.3s' }}>
                McLaren 720S
              </a>
            </li>
          </ul>
        </div>

        <div className="footer-col" style={{ textAlign: 'left' }}>
          <h4 style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 500, marginBottom: '20px', letterSpacing: '2px' }}>
            CONTACT
          </h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <li style={{ color: '#888', fontSize: '0.9rem' }}>123 Luxury Drive, Beverly Hills</li>
            <li style={{ color: '#888', fontSize: '0.9rem' }}>+1 (800) 555-0199</li>
            <li>
              <a href="mailto:elite@luxeauto.com" style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem', transition: 'color 0.3s' }}>
                elite@luxeauto.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div
        className="footer-bottom"
        style={{
          maxWidth: '100%',
          margin: '60px auto 0',
          padding: '30px clamp(20px, 3.5vw, 50px) 0',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px'
        }}
      >
        <p style={{ margin: 0, color: '#555', fontSize: '0.85rem' }}>&copy; 2026 Luxe Auto. All rights reserved.</p>
        <div className="social-links" style={{ display: 'flex', gap: '20px' }}>
          <a href="#" style={{ color: '#888', textDecoration: 'none', fontSize: '0.85rem', letterSpacing: '1px', transition: 'color 0.3s' }}>
            INSTAGRAM
          </a>
          <a href="#" style={{ color: '#888', textDecoration: 'none', fontSize: '0.85rem', letterSpacing: '1px', transition: 'color 0.3s' }}>
            TWITTER
          </a>
          <a href="#" style={{ color: '#888', textDecoration: 'none', fontSize: '0.85rem', letterSpacing: '1px', transition: 'color 0.3s' }}>
            LINKEDIN
          </a>
        </div>
      </div>
    </footer>
  );
}
