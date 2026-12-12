import { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../data/cars';
import '../styles/pages.css';

export default function ProfilePage() {
  const { currentUser, wishlist, savedConfigs, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'My Profile | LuxeAuto';
    window.scrollTo(0, 0);
  }, []);

  const userTestDrives = useMemo(() => {
    if (!currentUser?.email) return [];
    try {
      const all = JSON.parse(localStorage.getItem('luxeAutoTestDrives') || '[]');
      return all.filter(
        (t) => (t.userEmail || '').toLowerCase() === currentUser.email.toLowerCase()
      );
    } catch {
      return [];
    }
  }, [currentUser?.email]);

  const userInquiries = useMemo(() => {
    if (!currentUser?.email) return [];
    try {
      const all = JSON.parse(localStorage.getItem('luxeAutoInquiries') || '[]');
      return all.filter(
        (i) => (i.email || '').toLowerCase() === currentUser.email.toLowerCase()
      );
    } catch {
      return [];
    }
  }, [currentUser?.email]);

  if (!currentUser) {
    return (
      <>
        <Navbar solidDark />
        <main className="page-shell">
          <section className="page-container" style={{ paddingTop: '6rem', textAlign: 'center' }}>
            <div className="empty-state-box">
              <h2>Sign In Required</h2>
              <p>Sign in to view your LuxeAuto profile, saved Garage, and enquiry history.</p>
              <Link to="/login" className="btn-red-sm">
                Sign In
              </Link>
            </div>
          </section>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar solidDark />
      <main className="page-shell">
        <section className="page-hero">
          <span className="page-eyebrow">Member Account</span>
          <h1>{currentUser.name}</h1>
          <p>{currentUser.email}</p>
        </section>

        <section className="page-container">
          <div className="profile-grid">
            <div className="profile-card">
              <h3>Account Summary</h3>
              <dl className="profile-dl">
                <dt>Name</dt>
                <dd>{currentUser.name}</dd>
                <dt>Email</dt>
                <dd>{currentUser.email}</dd>
                <dt>Saved Vehicles</dt>
                <dd>{wishlist.length}</dd>
                <dt>Saved 3D Builds</dt>
                <dd>{savedConfigs.length}</dd>
              </dl>

              <p className="demo-security-note">
                Demo Notice: Account data is stored locally in browser
                storage (`localStorage`) for demonstration purposes only and is
                not intended for production authentication.
              </p>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '1.5rem' }}>
                <Link to="/garage" className="btn-red-sm">
                  Open My Garage
                </Link>
                <button
                  type="button"
                  className="btn-danger-ghost"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                >
                  Logout
                </button>
              </div>
            </div>

            <div className="profile-card">
              <h3>Recent Activity</h3>

              <h4 className="profile-subhead">
                Test-Drive Enquiries ({userTestDrives.length})
              </h4>
              {userTestDrives.length === 0 ? (
                <p className="profile-empty-text">No test-drive enquiries yet.</p>
              ) : (
                <ul className="profile-activity-list">
                  {userTestDrives.map((td) => (
                    <li key={td.id}>
                      <strong>{td.vehicleName}</strong> &mdash; {td.date} at{' '}
                      {td.time} ({td.location})
                    </li>
                  ))}
                </ul>
              )}

              <h4 className="profile-subhead" style={{ marginTop: '1.8rem' }}>
                Concierge Enquiries ({userInquiries.length})
              </h4>
              {userInquiries.length === 0 ? (
                <p className="profile-empty-text">No concierge messages sent yet.</p>
              ) : (
                <ul className="profile-activity-list">
                  {userInquiries.map((inq, idx) => (
                    <li key={idx}>
                      <strong>{inq.subject}</strong> &mdash;{' '}
                      {new Date(inq.date).toLocaleDateString()}
                    </li>
                  ))}
                </ul>
              )}

              <h4 className="profile-subhead" style={{ marginTop: '1.8rem' }}>
                Saved 3D Builds ({savedConfigs.length})
              </h4>
              {savedConfigs.length === 0 ? (
                <p className="profile-empty-text">No saved builds yet.</p>
              ) : (
                <ul className="profile-activity-list">
                  {savedConfigs.slice(0, 4).map((cfg) => (
                    <li key={cfg.id}>
                      <strong>{cfg.carName}</strong> &mdash;{' '}
                      {cfg.exteriorName} ({formatCurrency(cfg.totalPrice || 0)})
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
