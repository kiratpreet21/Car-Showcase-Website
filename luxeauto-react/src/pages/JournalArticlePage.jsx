import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { JOURNAL_ARTICLES } from '../data/journal';
import '../styles/pages.css';

export default function JournalArticlePage() {
  const { slug } = useParams();
  const article =
    JOURNAL_ARTICLES.find((a) => a.slug === slug) || JOURNAL_ARTICLES[0];
  const related = JOURNAL_ARTICLES.filter((a) => a.slug !== article.slug).slice(
    0,
    3
  );

  useEffect(() => {
    document.title = `${article.title} | LuxeAuto Journal`;
    window.scrollTo(0, 0);
  }, [article.title]);

  return (
    <>
      <Navbar solidDark />
      <main className="page-shell">
        <article className="article-reader">
          <Link to="/journal" className="article-back-link">
            &larr; Back to Automotive Journal
          </Link>

          <span className="journal-badge" style={{ marginTop: '1.5rem' }}>
            {article.category} &middot; Sample Editorial
          </span>
          <h1>{article.title}</h1>
          <div className="journal-meta-row" style={{ marginBottom: '2rem' }}>
            <span>{article.date}</span>
            <span>&middot;</span>
            <span>{article.readTime}</span>
          </div>

          <img
            src={article.image}
            alt={article.title}
            className="article-hero-img"
          />

          <div className="article-content">
            {article.content.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </article>

        <section className="page-container" style={{ marginTop: '4rem' }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '1.5rem' }}>
            Related Features
          </h2>
          <div className="journal-grid">
            {related.map((rel) => (
              <article key={rel.slug} className="journal-card">
                <Link to={`/journal/${rel.slug}`} className="journal-card-img-wrap">
                  <img src={rel.image} alt={rel.title} loading="lazy" />
                </Link>
                <div className="journal-card-body">
                  <span className="journal-badge">{rel.category}</span>
                  <h3>
                    <Link to={`/journal/${rel.slug}`}>{rel.title}</Link>
                  </h3>
                  <div className="journal-meta-row">
                    <span>{rel.date}</span>
                    <span>&middot;</span>
                    <span>{rel.readTime}</span>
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
