import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { FEATURED_CARS } from '../data/cars';
import '../styles/pages.css';

export default function TestDrivePage() {
  const [searchParams] = useSearchParams();
  const { currentUser } = useAuth();

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    vehicleId: searchParams.get('car') || FEATURED_CARS[0].id,
    date: '',
    time: '10:00',
    location: 'Beverly Hills Flagship Showroom (Demo)',
    message: '',
  });

  const [errors, setErrors] = useState({});
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    document.title = 'Book a Test Drive | LuxeAuto';
    window.scrollTo(0, 0);
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = 'Full name is required';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Valid email address is required';
    }
    if (!form.phone.trim()) nextErrors.phone = 'Phone number is required';
    if (!form.vehicleId) nextErrors.vehicleId = 'Please select a vehicle';
    if (!form.date) {
      nextErrors.date = 'Preferred date is required';
    } else if (form.date < todayStr) {
      nextErrors.date = 'Please choose today or a future date';
    }
    if (!form.time) nextErrors.time = 'Preferred time is required';
    if (!form.location.trim()) nextErrors.location = 'Location is required';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const car = FEATURED_CARS.find((c) => c.id === form.vehicleId);
    const record = {
      id: `td_${Date.now()}`,
      ...form,
      vehicleName: car?.name || form.vehicleId,
      userEmail: currentUser?.email || 'guest',
      submittedAt: new Date().toISOString(),
    };

    const existing = JSON.parse(localStorage.getItem('luxeAutoTestDrives') || '[]');
    existing.push(record);
    localStorage.setItem('luxeAutoTestDrives', JSON.stringify(existing));
    setConfirmed(record);
  };

  return (
    <>
      <Navbar solidDark />
      <main className="page-shell">
        <section className="page-hero">
          <span className="page-eyebrow">Private Concierge Experience (Demo)</span>
          <h1>Book a Test Drive</h1>
          <p>
            Submit a demonstration test-drive enquiry for your preferred
            LuxeAuto model. No live dealership backend is connected; requests
            are stored locally in your browser.
          </p>
        </section>

        <section className="page-container" style={{ maxWidth: '820px' }}>
          {confirmed ? (
            <div className="booking-confirmation-card">
              <span className="page-eyebrow">Demo Enquiry Recorded</span>
              <h2>Request Received for {confirmed.vehicleName}</h2>
              <p>
                Thank you, <strong>{confirmed.name}</strong>. Your demonstration
                test-drive enquiry has been saved locally for{' '}
                <strong>{confirmed.date}</strong> at{' '}
                <strong>{confirmed.time}</strong> ({confirmed.location}).
              </p>
              <button
                type="button"
                className="btn-red-sm"
                onClick={() => setConfirmed(null)}
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form className="luxury-form-card" onSubmit={handleSubmit} noValidate>
              <div className="form-grid-2">
                <div className="lx-field">
                  <label htmlFor="td-name">Full Name *</label>
                  <input
                    id="td-name"
                    type="text"
                    value={form.name}
                    onChange={handleChange('name')}
                    placeholder="Alex Mercer"
                    className={errors.name ? 'input-err' : ''}
                  />
                  {errors.name && <span className="lx-err">{errors.name}</span>}
                </div>

                <div className="lx-field">
                  <label htmlFor="td-email">Email Address *</label>
                  <input
                    id="td-email"
                    type="email"
                    value={form.email}
                    onChange={handleChange('email')}
                    placeholder="you@example.com"
                    className={errors.email ? 'input-err' : ''}
                  />
                  {errors.email && <span className="lx-err">{errors.email}</span>}
                </div>
              </div>

              <div className="form-grid-2">
                <div className="lx-field">
                  <label htmlFor="td-phone">Phone Number *</label>
                  <input
                    id="td-phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange('phone')}
                    placeholder="+1 (800) 555-0199"
                    className={errors.phone ? 'input-err' : ''}
                  />
                  {errors.phone && <span className="lx-err">{errors.phone}</span>}
                </div>

                <div className="lx-field">
                  <label htmlFor="td-vehicle">Preferred Vehicle *</label>
                  <select
                    id="td-vehicle"
                    value={form.vehicleId}
                    onChange={handleChange('vehicleId')}
                  >
                    {FEATURED_CARS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="lx-field">
                  <label htmlFor="td-date">Preferred Date *</label>
                  <input
                    id="td-date"
                    type="date"
                    min={todayStr}
                    value={form.date}
                    onChange={handleChange('date')}
                    className={errors.date ? 'input-err' : ''}
                  />
                  {errors.date && <span className="lx-err">{errors.date}</span>}
                </div>

                <div className="lx-field">
                  <label htmlFor="td-time">Preferred Time *</label>
                  <select
                    id="td-time"
                    value={form.time}
                    onChange={handleChange('time')}
                  >
                    <option value="09:30">09:30 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="11:30">11:30 AM</option>
                    <option value="14:00">02:00 PM</option>
                    <option value="16:00">04:00 PM</option>
                  </select>
                </div>
              </div>

              <div className="lx-field">
                <label htmlFor="td-location">Preferred Showroom Location *</label>
                <select
                  id="td-location"
                  value={form.location}
                  onChange={handleChange('location')}
                >
                  <option value="Beverly Hills Flagship Showroom (Demo)">
                    Beverly Hills Flagship Showroom (Demo)
                  </option>
                  <option value="Miami Design District Lounge (Demo)">
                    Miami Design District Lounge (Demo)
                  </option>
                  <option value="New York Manhattan Studio (Demo)">
                    New York Manhattan Studio (Demo)
                  </option>
                </select>
              </div>

              <div className="lx-field">
                <label htmlFor="td-message">Additional Notes (Optional)</label>
                <textarea
                  id="td-message"
                  rows="4"
                  value={form.message}
                  onChange={handleChange('message')}
                  placeholder="Share any preferred routes, driving priorities, or questions..."
                />
              </div>

              <button type="submit" className="btn-red-full">
                Submit Demo Test-Drive Enquiry
              </button>
            </form>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
