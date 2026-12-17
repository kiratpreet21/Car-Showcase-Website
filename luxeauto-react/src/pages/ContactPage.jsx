import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { formatCurrency } from '../data/cars';
import { submitInquiry } from '../services/carService';
import '../styles/contact.css';

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const rawConfig = searchParams.get('config');

  const [configBannerText, setConfigBannerText] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    config: '',
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    document.body.classList.add('contact-body');
    document.title = 'Contact | Luxe Auto';
    window.scrollTo(0, 0);
    return () => {
      document.body.classList.remove('contact-body');
    };
  }, []);

  useEffect(() => {
    if (!rawConfig) return;
    try {
      const cfg = JSON.parse(decodeURIComponent(rawConfig));
      const totalFmt = cfg.total ? formatCurrency(cfg.total) : '';
      setFormData((prev) => ({
        ...prev,
        config: rawConfig,
        subject: 'configuration',
      }));
      setConfigBannerText(
        `Your custom configuration${totalFmt ? ` (Total: ${totalFmt})` : ''} has been attached to this inquiry. Fill out the form and we'll get back to you.`
      );
    } catch {
      // ignore invalid config param
    }
  }, [rawConfig]);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    const name = formData.name.trim();
    const email = formData.email.trim();
    const subject = formData.subject;
    const message = formData.message.trim();

    if (!name) newErrors.name = 'Please enter your name';
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!subject) newErrors.subject = 'Please select a subject';
    if (!message) newErrors.message = 'Please enter your message';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const record = await submitInquiry({
      name,
      email,
      phone: formData.phone.trim(),
      subject,
      message,
      config: formData.config || null,
    });

    const inquiries = JSON.parse(
      localStorage.getItem('luxeAutoInquiries') || '[]'
    );
    inquiries.push(record);
    localStorage.setItem('luxeAutoInquiries', JSON.stringify(inquiries));
    setSubmitted(true);
  };

  return (
    <>
      <Navbar solidDark />
      <div className="contact-page">
        <div className="contact-hero">
          <p className="eyebrow">LuxeAuto Concierge</p>
          <h1>Get In Touch</h1>
          <p>
            Our luxury vehicle specialists are ready to help you discover,
            configure, and acquire your perfect driving machine.
          </p>
        </div>

        {configBannerText && (
          <div className="config-banner">
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{configBannerText}</span>
          </div>
        )}

        <div className="contact-grid">
          <div className="contact-form-panel">
            <h3 className="panel-title">Send a Message</h3>

            {submitted ? (
              <div className="form-success">
                <strong>&#10003; Message Received</strong>
                Thank you! One of our specialists will contact you within 24
                hours.
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleSubmit} noValidate>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="cf-name">Full Name *</label>
                    <input
                      type="text"
                      id="cf-name"
                      placeholder="Your full name"
                      value={formData.name}
                      onChange={handleChange('name')}
                      className={errors.name ? 'error' : ''}
                    />
                    {errors.name && (
                      <span className="field-error">{errors.name}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label htmlFor="cf-email">Email *</label>
                    <input
                      type="email"
                      id="cf-email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange('email')}
                      className={errors.email ? 'error' : ''}
                    />
                    {errors.email && (
                      <span className="field-error">{errors.email}</span>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="cf-phone">Phone Number (Optional)</label>
                  <input
                    type="tel"
                    id="cf-phone"
                    placeholder="+1 (800) 000-0000"
                    value={formData.phone}
                    onChange={handleChange('phone')}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="cf-subject">Subject *</label>
                  <select
                    id="cf-subject"
                    value={formData.subject}
                    onChange={handleChange('subject')}
                    className={errors.subject ? 'error' : ''}
                  >
                    <option value="">Select a subject...</option>
                    <option value="inquiry">Vehicle Inquiry</option>
                    <option value="test-drive">Schedule a Test Drive</option>
                    <option value="configuration">Configuration Request</option>
                    <option value="financing">Financing &amp; Leasing</option>
                    <option value="service">After-Sales Service</option>
                    <option value="other">Other</option>
                  </select>
                  {errors.subject && (
                    <span className="field-error">{errors.subject}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="cf-message">Message *</label>
                  <textarea
                    id="cf-message"
                    placeholder="Tell us how we can help you..."
                    value={formData.message}
                    onChange={handleChange('message')}
                    className={errors.message ? 'error' : ''}
                  />
                  {errors.message && (
                    <span className="field-error">{errors.message}</span>
                  )}
                </div>

                <button type="submit" className="btn-submit">
                  Send Message
                </button>
              </form>
            )}
          </div>

          <div className="contact-info-panel">
            <h3 className="panel-title">Our Showroom</h3>
            <div className="contact-info-list">
              <div className="contact-info-item">
                <div className="info-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                  </svg>
                </div>
                <div className="info-text">
                  <h4>Visit Us</h4>
                  <p>
                    123 Luxury Drive
                    <br />
                    Beverly Hills, CA 90210
                  </p>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="info-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.63A2 2 0 012 1h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
                  </svg>
                </div>
                <div className="info-text">
                  <h4>Call Us</h4>
                  <a href="tel:+18005550199">+1 (800) 555-0199</a>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="info-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </div>
                <div className="info-text">
                  <h4>Email Us</h4>
                  <a href="mailto:elite@luxeauto.com">elite@luxeauto.com</a>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="info-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div className="info-text">
                  <h4>Showroom Hours</h4>
                  <div className="hours-table">
                    <span className="day">Mon – Fri</span>
                    <span className="time">9:00 AM – 7:00 PM</span>
                    <span className="day">Saturday</span>
                    <span className="time">10:00 AM – 6:00 PM</span>
                    <span className="day">Sunday</span>
                    <span className="time">By Appointment Only</span>
                  </div>
                </div>
              </div>
            </div>

            <a
              href="https://maps.google.com/?q=Beverly+Hills+CA"
              target="_blank"
              rel="noopener noreferrer"
              className="map-placeholder"
            >
              <svg
                viewBox="0 0 24 24"
                width="28"
                height="28"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <polygon points="3 11 22 2 13 21 11 13 3 11" />
              </svg>
              <span>Open in Google Maps</span>
            </a>
          </div>
        </div>

        <div className="contact-footer">
          <p>
            &copy; 2026 Luxe Auto. All rights reserved. &nbsp;&middot;&nbsp;{' '}
            <Link to="/">Back to Home</Link>
          </p>
        </div>
      </div>
    </>
  );
}
