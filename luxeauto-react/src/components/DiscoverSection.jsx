import { DISCOVER_CARDS } from '../data/cars';

export default function DiscoverSection({ sectionRef, containerRef }) {
  const scrollToFeatured = (e) => {
    e.preventDefault();
    const el = document.getElementById('featured');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      id="discover"
      className="section discover-section"
      data-theme="light"
      style={{ scrollSnapAlign: 'start' }}
    >
      <div ref={containerRef} className="discover-container">
        <div className="discover-headline reveal-item">
          <h2>Your LuxeAuto journey starts now.</h2>
        </div>

        <div className="discover-grid">
          {DISCOVER_CARDS.map((card) => (
            <a
              key={card.id}
              href={card.href}
              onClick={scrollToFeatured}
              className="discover-card"
            >
              <img
                src={card.img}
                alt={card.alt}
                className="discover-card-img"
                style={card.imgStyle}
              />
              <div className="discover-card-overlay" />
              <div className="discover-card-content">
                <h4>
                  {card.titleLines.map((line, idx) => (
                    <span key={idx}>
                      {line}
                      {idx < card.titleLines.length - 1 && <br />}
                    </span>
                  ))}
                </h4>
                <span
                  className="discover-btn-arrow"
                  aria-label={`Explore ${card.alt}`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </a>
          ))}
        </div>

        <div className="discover-fineprint">
          <p>
            LuxeAuto Global. All specifications are based on standard production
            models. Estimated performance figures, including electric range and
            fuel efficiency, are preliminary and may vary based on driving
            conditions, configuration, and region. Images shown may feature
            optional equipment. Please consult your local LuxeAuto dealership
            for exact configurations, pricing, and availability in your market.
          </p>
        </div>
      </div>
    </section>
  );
}
