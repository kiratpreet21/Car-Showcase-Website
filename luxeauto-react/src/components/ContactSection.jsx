import { Link } from 'react-router-dom';
import Footer from './Footer';

export default function ContactSection() {
  return (
    <section
      className="cinematic-section"
      id="contact"
      style={{
        height: 'auto',
        minHeight: '100vh',
        scrollSnapAlign: 'start',
        justifyContent: 'space-between',
        padding: 0,
        alignItems: 'stretch',
      }}
    >
      <div
        className="contact section"
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          padding: '100px 20px',
        }}
      >
        <div
          className="contact-container reveal-item"
          style={{ textAlign: 'center' }}
        >
          <h2 style={{ marginBottom: '20px', fontWeight: 300 }}>
            Need Assistance?
          </h2>
          <p style={{ marginBottom: '40px', color: '#888' }}>
            Reach out to our demo concierge team, schedule a test drive, or
            attach your 3D configuration to an enquiry.
          </p>
          <div
            className="contact-actions"
            style={{
              display: 'flex',
              flexDirection: 'row',
              gap: '20px',
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            <Link
              to="/test-drive"
              className="btn-contact"
              style={{
                minWidth: '170px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                borderColor: '#E60000',
              }}
            >
              Book Test Drive
            </Link>
            <a
              href="mailto:elite@luxeauto.com"
              className="btn-contact"
              style={{
                minWidth: '150px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
              }}
            >
              Email Us
            </a>
            <Link
              to="/contact"
              className="btn-contact"
              style={{
                minWidth: '170px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
              }}
            >
              Concierge Form
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </section>
  );
}
