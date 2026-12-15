import { assetUrl } from '../utils/assetUrl';

export default function AboutSection() {
  return (
    <section
      className="cinematic-section"
      id="about"
      style={{ justifyContent: 'center', paddingBottom: 0 }}
    >
      <img
        src={assetUrl('/photos/peter-broomfield-m3m-lnR90uM-unsplash.jpg')}
        className="bg-video"
        alt="LuxeAuto Luxury Showroom"
        loading="lazy"
        style={{ objectFit: 'cover' }}
      />
      <div
        className="video-overlay"
        style={{
          background:
            'linear-gradient(to right, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.72) 45%, rgba(0,0,0,0.22) 100%)',
        }}
      />
      <div
        className="content-wrapper"
        style={{
          textAlign: 'left',
          padding: '0 clamp(20px, 3.5vw, 50px)',
          maxWidth: '100%',
          width: '100%',
          margin: '0 auto',
        }}
      >
        <span className="experience-eyebrow" style={{ marginBottom: '1rem', display: 'inline-block' }}>
          About LuxeAuto
        </span>
        <h2
          className="section-title"
          style={{
            fontSize: 'clamp(2.4rem, 4.8vw, 4.5rem)',
            textTransform: 'none',
            fontWeight: 300,
            lineHeight: 1.18,
            letterSpacing: 0,
          }}
        >
          <span style={{ color: '#ccc' }}>Curated Performance.</span>
          <br />
          <span style={{ fontWeight: 600 }}>Tailored in 3D.</span>
        </h2>
        <p
          style={{
            color: '#ccc',
            fontSize: 'clamp(1rem, 1.2vw, 1.15rem)',
            maxWidth: '640px',
            lineHeight: 1.8,
            marginBottom: '28px',
            fontWeight: 300,
          }}
        >
          LuxeAuto is a digital automotive showroom dedicated to the art of
          high-performance grand touring and supercar design. Rather than
          browsing static brochures, enthusiasts can inspect sculpted bodywork,
          compare engineering specifications, and commission bespoke exterior,
          wheel, and cabin combinations in real time.
        </p>
        <div
          className="stats-row"
          style={{
            display: 'flex',
            gap: '40px',
            flexWrap: 'wrap',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            paddingTop: '28px',
            maxWidth: '640px',
          }}
        >
          <div className="stat-item reveal-item">
            <h3 style={{ fontSize: 'clamp(1.6rem, 2.5vw, 2rem)', fontWeight: 400, margin: '0 0 6px 0' }}>
              3D WebGL
            </h3>
            <p style={{ fontSize: '0.7rem', color: '#888', textTransform: 'uppercase', letterSpacing: '2px', margin: 0 }}>
              Real-Time Configurator
            </p>
          </div>
          <div className="stat-item reveal-item">
            <h3 style={{ fontSize: 'clamp(1.6rem, 2.5vw, 2rem)', fontWeight: 400, margin: '0 0 6px 0' }}>
              14 Finishes
            </h3>
            <p style={{ fontSize: '0.7rem', color: '#888', textTransform: 'uppercase', letterSpacing: '2px', margin: 0 }}>
              Clearcoat Paint System
            </p>
          </div>
          <div className="stat-item reveal-item">
            <h3 style={{ fontSize: 'clamp(1.6rem, 2.5vw, 2rem)', fontWeight: 400, margin: '0 0 6px 0' }}>
              Bespoke
            </h3>
            <p style={{ fontSize: '0.7rem', color: '#888', textTransform: 'uppercase', letterSpacing: '2px', margin: 0 }}>
              Wheel &amp; Cabin Pairing
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
