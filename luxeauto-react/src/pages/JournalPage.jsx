import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { JOURNAL_ARTICLES, JOURNAL_CATEGORIES } from '../data/journal';
import '../styles/pages.css';

export default function JournalPage() {
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    document.title = 'Automotive Journal | LuxeAuto';
    window.scrollTo(0, 0);
  }, []);

  const featured = JOURNAL_ARTICLES.find((a) => a.featured) || JOURNAL_ARTICLES[0];
  const filtered = JOURNAL_ARTICLES.filter(
    (a) => activeCategory === 'All' || a.category === activeCategory
  );

  return (
    <>
      <Navbar solidDark />
      <main className="page-shell">
        <section className="page-hero">
          <span className="page-eyebrow">Editorial Features &amp; Sample Stories</span>
          <h1>Automotive Journal</h1>
          <p>
            Essays on automotive paintwork, powertrain engineering, bespoke
            interiors, and modern performance design.
          </p>
        </section>

        <section className="page-container">
          {/* Featured Article */}
          <article className="journal-featured-card">
            <img src={featured.image} alt={featured.title} loading="lazy" />
            <div className="journal-featured-body">
              <span className="journal-badge">
                Featured &middot; {featured.category}
              </span>
              <h2>{featured.title}</h2>
              <p>{featured.excerpt}</p>
              <div className="journal-meta-row">
                <span>{featured.date}</span>
                <span>&middot;</span>
                <span>{featured.readTime}</span>
              </div>
              <Link
                to={`/journal/${featured.slug}`}
                className="btn-red-sm"
                style={{ alignSelf: 'flex-start', marginTop: '1rem' }}
              >
                Read Feature
              </Link>
            </div>
          </article>

          {/* Category Filters */}
          <div className="journal-filters" role="tablist" aria-label="Article categories">
            {JOURNAL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`journal-filter-btn${activeCategory === cat ? ' active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Article Grid */}
          <div className="journal-grid">
            {filtered.map((article) => (
              <article key={article.slug} className="journal-card">
                <Link to={`/journal/${article.slug}`} className="journal-card-img-wrap">
                  <img src={article.image} alt={article.title} loading="lazy" />
                </Link>
                <div className="journal-card-body">
                  <span className="journal-badge">{article.category}</span>
                  <h3>
                    <Link to={`/journal/${article.slug}`}>{article.title}</Link>
                  </h3>
                  <p>{article.excerpt}</p>
                  <div className="journal-meta-row">
                    <span>{article.date}</span>
                    <span>&middot;</span>
                    <span>{article.readTime}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
