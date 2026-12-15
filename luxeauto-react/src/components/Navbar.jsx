import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { assetUrl } from '../utils/assetUrl';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const accountRef = useRef(null);

  const handleSectionLink = (e, hash) => {
    e.preventDefault();
    setMenuOpen(false);
    setAccountOpen(false);
    if (location.pathname === '/') {
      const target = document.getElementById(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(`/#${hash}`);
    }
  };

  const handleLogout = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    setAccountOpen(false);
    logout();
    if (location.pathname === '/profile') {
      navigate('/');
    }
  };

  useEffect(() => {
    const handleOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setAccountOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="cinematic-nav lx-navbar" aria-label="Main navigation">
      <div className="nav-content">
        <Link
          to="/"
          className="brand-logo"
          onClick={() => {
            setMenuOpen(false);
            setAccountOpen(false);
          }}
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

        <input
          type="checkbox"
          id="menu-toggle-cb"
          className="menu-checkbox"
          checked={menuOpen}
          onChange={(e) => setMenuOpen(e.target.checked)}
          hidden
        />
        <label
          htmlFor="menu-toggle-cb"
          className="menu-icon"
          aria-label="Toggle navigation"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setMenuOpen((o) => !o);
            }
          }}
        >
          <span />
          <span />
          <span />
        </label>

        <ul className="nav-links cinematic-nav-links">
          <li>
            <a
              href="#home"
              className={isActive('/') && !location.hash ? 'nav-active' : ''}
              onClick={(e) => handleSectionLink(e, 'home')}
            >
              Home
            </a>
          </li>
          <li>
            <a
              href="#featured"
              className={location.hash === '#featured' ? 'nav-active' : ''}
              onClick={(e) => handleSectionLink(e, 'featured')}
            >
              Collection
            </a>
          </li>
          <li>
            <Link
              to="/detail?car=bmw-m4#configurator"
              className={isActive('/detail') ? 'nav-active' : ''}
              onClick={() => {
                setMenuOpen(false);
                setAccountOpen(false);
              }}
            >
              Configurator
            </Link>
          </li>
          <li>
            <a
              href="#about"
              className={location.hash === '#about' ? 'nav-active' : ''}
              onClick={(e) => handleSectionLink(e, 'about')}
            >
              About
            </a>
          </li>
          <li>
            <Link
              to="/contact"
              className={isActive('/contact') ? 'nav-active' : ''}
              onClick={() => {
                setMenuOpen(false);
                setAccountOpen(false);
              }}
            >
              Contact
            </Link>
          </li>
        </ul>

        <div className="nav-auth cinematic-nav-auth" ref={accountRef}>
          <div className="account-dropdown-wrap">
            <button
              type="button"
              className={`account-trigger-btn${accountOpen ? ' open' : ''}`}
              onClick={() => setAccountOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={accountOpen}
            >
              <span>
                {currentUser ? currentUser.name.split(' ')[0] : 'Account'}
              </span>
              <svg
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
                style={{
                  transform: accountOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                }}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {accountOpen && (
              <div className="account-dropdown-menu" role="menu">
                {currentUser ? (
                  <>
                    <Link
                      to="/garage"
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false);
                        setMenuOpen(false);
                      }}
                    >
                      My Garage
                    </Link>
                    <Link
                      to="/garage#saved-configs"
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false);
                        setMenuOpen(false);
                      }}
                    >
                      Saved Configurations
                    </Link>
                    <Link
                      to="/profile"
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false);
                        setMenuOpen(false);
                      }}
                    >
                      Profile
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      className="account-logout-item"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false);
                        setMenuOpen(false);
                      }}
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false);
                        setMenuOpen(false);
                      }}
                    >
                      Register
                    </Link>
                    <Link
                      to="/garage"
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false);
                        setMenuOpen(false);
                      }}
                    >
                      My Garage
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
