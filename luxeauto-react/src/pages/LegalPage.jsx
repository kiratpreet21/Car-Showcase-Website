import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import '../styles/pages.css';

export default function LegalPage({ type = 'privacy' }) {
  const isPrivacy = type === 'privacy';
  const title = isPrivacy ? 'Privacy Policy' : 'Terms of Use';

  useEffect(() => {
    document.title = `${title} | LuxeAuto`;
    window.scrollTo(0, 0);
  }, [title]);

  return (
    <>
      <Navbar solidDark />
      <main className="page-shell">
        <section className="page-hero">
          <span className="page-eyebrow">Demonstration Platform Notice</span>
          <h1>{title}</h1>
        </section>

        <section className="page-container" style={{ maxWidth: '820px' }}>
          <div className="luxury-form-card" style={{ lineHeight: 1.8, color: '#ccc' }}>
            {isPrivacy ? (
              <>
                <p>
                  LuxeAuto operates as a client-side demonstration showcase. All
                  account details, Garage wishlists, 3D configurations, and
                  concierge/test-drive enquiries are stored exclusively inside
                  your browser&apos;s <code>localStorage</code> and{' '}
                  <code>sessionStorage</code>.
                </p>
                <p style={{ marginTop: '1rem' }}>
                  No personal information is transmitted to external servers or
                  third-party databases. You may clear your browser storage at
                  any time to remove all saved entries.
                </p>
              </>
            ) : (
              <>
                <p>
                  All vehicle specifications, pricing figures, and showroom
                  locations presented on LuxeAuto are for interactive 3D
                  visualization and demonstration purposes.
                </p>
                <p style={{ marginTop: '1rem' }}>
                  3D vehicle models are rendered in-browser using WebGL and
                  Three.js. Final factory specifications and pricing would be
                  confirmed through an authorized dealer in a production
                  deployment.
                </p>
              </>
            )}
            <div style={{ marginTop: '2rem' }}>
              <Link to="/" className="btn-red-sm">
                Return Home
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
