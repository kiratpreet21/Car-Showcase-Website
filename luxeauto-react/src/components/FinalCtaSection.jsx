import { Link } from 'react-router-dom';

export default function FinalCtaSection() {
  const scrollToFeatured = (e) => {
    e.preventDefault();
    const el = document.getElementById('featured');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="final-cta-section">
      <div className="final-cta-inner reveal-item">
        <span className="experience-eyebrow">Bespoke Commissioning</span>
        <h2>Your Dream Car. Your Configuration.</h2>
        <p>
          Explore our curated collection, compare specifications side-by-side, or
          step directly into the 3D showroom to tailor every finish.
        </p>
        <div className="final-cta-actions">
          <a
            href="#featured"
            onClick={scrollToFeatured}
            className="btn-discover"
            style={{ background: '#E60000', borderColor: '#E60000' }}
          >
            Explore Collection
          </a>
          <Link to="/detail?car=bmw-m4#configurator" className="btn-discover">
            Start Configuring
          </Link>
        </div>
      </div>
    </section>
  );
}
