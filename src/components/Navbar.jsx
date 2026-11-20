import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar({ backgroundColor, logoSrc = '/car_logo.svg' }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const location = useLocation();

  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem('luxeAutoCurrentUser') || 'null');
      setCurrentUser(user);
    } catch {
      setCurrentUser(null);
    }
  }, [location.pathname]);

  const handleLogout = (e) => {
    e.preventDefault();
    localStorage.removeItem('luxeAutoCurrentUser');
    setCurrentUser(null);
    window.location.reload();
  };

  const isHome = location.pathname === '/';

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="cinematic-nav" style={backgroundColor ? { backgroundColor } : undefined}>
      <div className="nav-content">
        <Link to="/" className="brand-logo" onClick={closeMenu}>
          <img src={logoSrc} alt="LuxeAuto Logo" className="brand-logo-img" />
          <span className="logo-text">
            LUXE<span style={{ color: '#E60000' }}>AUTO</span>
          </span>
        </Link>

        <input
          type="checkbox"
          id="menu-toggle-cb"
          className="menu-checkbox"
          hidden
          checked={menuOpen}
          onChange={(e) => setMenuOpen(e.target.checked)}
        />
        <label htmlFor="menu-toggle-cb" className="menu-icon" aria-label="Toggle navigation">
          <span></span>
          <span></span>
          <span></span>
        </label>

        <ul className="nav-links cinematic-nav-links">
          <li>
            <Link to={isHome ? '#home' : '/#home'} onClick={closeMenu}>
              Home
            </Link>
          </li>
          <li>
            <Link to={isHome ? '#featured' : '/#featured'} onClick={closeMenu}>
              Featured Cars
            </Link>
          </li>
          <li>
            <Link to={isHome ? '#about' : '/#about'} onClick={closeMenu}>
              About
            </Link>
          </li>
          <li>
            <Link
              to={isHome ? '#contact' : '/contact'}
              style={location.pathname === '/contact' ? { color: '#fff' } : undefined}
              onClick={closeMenu}
            >
              Contact
            </Link>
          </li>
        </ul>

        <div className="nav-auth cinematic-nav-auth">
          {currentUser ? (
            <>
              <span className="nav-link-login" style={{ cursor: 'default' }}>
                {currentUser.name ? currentUser.name.split(' ')[0] : 'User'}
              </span>
              <a href="#" className="btn-register" onClick={handleLogout}>
                Logout
              </a>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link-login" onClick={closeMenu}>
                Sign In
              </Link>
              <Link to="/register" className="btn-register" onClick={closeMenu}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
