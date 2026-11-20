import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './Contact.css';

export default function Contact() {
  const location = useLocation();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [configPayload, setConfigPayload] = useState(null);
  const [bannerText, setBannerText] = useState('');

  useEffect(() => {
    document.body.classList.add('page-contact-body');
    document.title = 'Contact | Luxe Auto';

    return () => {
      document.body.classList.remove('page-contact-body');
    };
  }, []);

  // Parse config from URL query params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const raw = params.get('config');
    if (raw) {
      try {
        const cfg = JSON.parse(decodeURIComponent(raw));
        setConfigPayload(raw);
        setFormData((prev) => ({ ...prev, subject: 'configuration' }));

        const totalFmt = cfg.total
          ? new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
              maximumFractionDigits: 0
            }).format(cfg.total)
          : '';

        setBannerText(
          'Your custom configuration' +
            (totalFmt ? ' (Total: ' + totalFmt + ')' : '') +
            " has been attached to this inquiry. Fill out the form and we'll get back to you."
        );
      } catch (e) {
        // ignore bad config
      }
    }
  }, [location.search]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    const fieldName = id.replace('cf-', '');
    setFormData((prev) => ({ ...prev, [fieldName]: value }));

    if (errors[fieldName]) {
      setErrors((prev) => ({ ...prev, [fieldName]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};
    const nameTrim = formData.name.trim();
    const emailTrim = formData.email.trim();
    const messageTrim = formData.message.trim();

    if (!nameTrim) {
      newErrors.name = 'Please enter your name';
    }

    if (!emailTrim || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.subject) {
      newErrors.subject = 'Please select a subject';
    }

    if (!messageTrim) {
      newErrors.message = 'Please enter your message';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Save inquiry to localStorage
    const inquiries = JSON.parse(localStorage.getItem('luxeAutoInquiries') || '[]');
    inquiries.push({
      name: nameTrim,
      email: emailTrim,
      phone: formData.phone.trim(),
      subject: formData.subject,
      message: messageTrim,
      config: configPayload || null,
      date: new Date().toISOString()
    });
    localStorage.setItem('luxeAutoInquiries', JSON.stringify(inquiries));

    setIsSubmitted(true);
  };

  return (
    <div className="page-contact">
      {/* Navbar */}
      <Navbar backgroundColor="#0a0a0a" logoSrc="/car_logo.svg" />

      <div className="contact-page">
        {/* Hero */}
        <div className="contact-hero">
          <p className="eyebrow">LuxeAuto Concierge</p>
          <h1>Get In Touch</h1>
          <p>
            Our luxury vehicle specialists are ready to help you discover, configure, and acquire your perfect driving
            machine.
          </p>
        </div>

        {/* Config Banner */}
        {bannerText && (
          <div className="config-banner" id="configBanner" style={{ display: 'flex' }}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span id="configBannerText">{bannerText}</span>
          </div>
        )}

        {/* Main Grid */}
        <div className="contact-grid">
          {/* Form */}
          <div className="contact-form-panel">
            <h3 className="panel-title">Send a Message</h3>

            {isSubmitted ? (
              <div className="form-success" id="formSuccess" style={{ display: 'block' }}>
                <strong>✓ Message Received</strong>
                Thank you! One of our specialists will contact you within 24 hours.
              </div>
            ) : (
              <form className="contact-form" id="contactForm" noValidate onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="cf-name">Full Name *</label>
                    <input
                      type="text"
                      id="cf-name"
                      placeholder="Your full name"
                      value={formData.name}
                      onChange={handleChange}
                      className={errors.name ? 'error' : ''}
                    />
                    {errors.name && <span className="field-error">{errors.name}</span>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="cf-email">Email *</label>
                    <input
                      type="email"
                      id="cf-email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      className={errors.email ? 'error' : ''}
                    />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="cf-phone">Phone Number (Optional)</label>
                  <input
                    type="tel"
                    id="cf-phone"
                    placeholder="+1 (800) 000-0000"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="cf-subject">Subject *</label>
                  <select
                    id="cf-subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className={errors.subject ? 'error' : ''}
                  >
                    <option value="">Select a subject...</option>
                    <option value="inquiry">Vehicle Inquiry</option>
                    <option value="test-drive">Schedule a Test Drive</option>
                    <option value="configuration">Configuration Request</option>
                    <option value="financing">Financing & Leasing</option>
                    <option value="service">After-Sales Service</option>
                    <option value="other">Other</option>
                  </select>
                  {errors.subject && <span className="field-error">{errors.subject}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="cf-message">Message *</label>
                  <textarea
                    id="cf-message"
                    placeholder="Tell us how we can help you..."
                    value={formData.message}
                    onChange={handleChange}
                    className={errors.message ? 'error' : ''}
                  ></textarea>
                  {errors.message && <span className="field-error">{errors.message}</span>}
                </div>
                {/* Hidden config data */}
                <input type="hidden" id="cf-config" value={configPayload || ''} />
                <button type="submit" className="btn-submit">
                  Send Message
                </button>
              </form>
            )}
          </div>

          {/* Info */}
          <div className="contact-info-panel">
            <h3 className="panel-title">Our Showroom</h3>
            <div className="contact-info-list">
              <div className="contact-info-item">
                <div className="info-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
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
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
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
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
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
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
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
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.5">
                <polygon points="3 11 22 2 13 21 11 13 3 11" />
              </svg>
              <span>Open in Google Maps</span>
            </a>
          </div>
        </div>

        <div className="contact-footer">
          <p>
            &copy; 2026 Luxe Auto. All rights reserved. &nbsp;&middot;&nbsp; <Link to="/">Back to Home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
