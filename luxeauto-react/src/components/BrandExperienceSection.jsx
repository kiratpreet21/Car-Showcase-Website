import { Link } from 'react-router-dom';
import { assetUrl } from '../utils/assetUrl';

const PILLARS = [
  {
    num: '01',
    category: 'Engineering',
    title: 'PERFORMANCE',
    desc: 'Precision engineering, exhilarating acceleration, and performance designed around the driving experience.',
    img: assetUrl('/photos/josh-berquist-_4sWbzH5fp8-unsplash.jpg'),
    alt: 'Performance luxury sports car',
  },
  {
    num: '02',
    category: 'Aesthetics',
    title: 'DESIGN',
    desc: 'Sculpted silhouettes, aerodynamic proportions, and distinctive automotive design.',
    img: assetUrl('/photos/kevin-jiner-Tos5GOUnnHo-unsplash.jpg'),
    alt: 'Sculpted automotive exterior design',
  },
  {
    num: '03',
    category: 'Materials',
    title: 'CRAFTSMANSHIP',
    desc: 'Premium materials, refined interiors, meticulous detailing, and exceptional finishes.',
    img: assetUrl('/photos/rana-singh-Vo28HDfaYR4-unsplash.jpg'),
    alt: 'Luxury automotive craftsmanship and detailing',
  },
  {
    num: '04',
    category: 'Technology',
    title: 'INNOVATION',
    desc: 'Interactive 3D vehicle visualization, modern technology, and immersive customization.',
    img: assetUrl('/photos/peter-miranda-a2Qs_LkM8-8-unsplash.jpg'),
    alt: 'Modern automotive innovation',
  },
  {
    num: '05',
    category: 'Bespoke',
    title: 'PERSONALIZATION',
    desc: 'Make every detail yours with custom exterior colours, wheels, interior materials, and optional packages.',
    img: assetUrl('/photos/samuel-hagger-LjaixrF1Y9Q-unsplash.jpg'),
    alt: 'Custom luxury vehicle exterior personalization',
  },
];

export default function BrandExperienceSection() {
  const scrollToFeatured = (e) => {
    e.preventDefault();
    const el = document.getElementById('featured');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="pillars-section" id="experience">
      <div className="pillars-inner">
        <header className="pillars-header">
          <span className="pillars-eyebrow">THE LUXEAUTO PHILOSOPHY</span>
          <h2>Crafted Around Five Pillars of Automotive Luxury.</h2>
          <p className="pillars-lead">
            Every detail matters. From engineering and design to the final
            personal touch, discover what defines the LuxeAuto experience.
          </p>
        </header>

        <div className="pillars-grid">
          {PILLARS.map((pillar, idx) => (
            <article
              key={pillar.num}
              className={`pillar-card${idx >= 3 ? ' pillar-card-wide' : ''}`}
            >
              <div className="pillar-media">
                <img src={pillar.img} alt={pillar.alt} loading="lazy" />
                <div className="pillar-media-overlay" />
                <span className="pillar-number">{pillar.num}</span>
              </div>
              <div className="pillar-body">
                <span className="pillar-category">{pillar.category}</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.desc}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="pillars-cta-band">
          <h3>Your Dream Car. Your Configuration.</h3>
          <p>
            Explore our collection or enter the 3D showroom to create a vehicle
            that reflects your style.
          </p>
          <div className="pillars-cta-actions">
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
          <div className="pillars-journal-link-wrap">
            <Link to="/journal" className="pillars-journal-link">
              Read the Automotive Journal &rarr;
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
