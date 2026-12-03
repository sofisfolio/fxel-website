import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getBlogPosts, getCaseStudies, getTestimonials, type BlogPost, type CaseStudy, type Testimonial } from '../lib/content';
import { ErrorBox, Loading } from '../components/Loading';

export default function Home() {
  const [cases, setCases] = useState<CaseStudy[] | null>(null);
  const [posts, setPosts] = useState<BlogPost[] | null>(null);
  const [quotes, setQuotes] = useState<Testimonial[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    Promise.all([getCaseStudies(3), getBlogPosts(3), getTestimonials(3)])
      .then(([c, p, t]) => {
        setCases(c);
        setPosts(p);
        setQuotes(t);
      })
      .catch(setError);
  }, []);

  if (error) return <ErrorBox error={error} />;

  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="eyebrow">Debt and equity advisory</p>
          <h1>Structuring the capital behind growth across Asia, the Middle East and Africa.</h1>
          <p className="lead">
            From working capital and trade finance to acquisitions and fundraising, we help companies raise
            the right capital on the right terms.
          </p>
          <div className="hero-actions">
            <Link to="/contact" className="btn btn-orange">Get started today</Link>
            <Link to="/case-studies" className="btn btn-ghost">See our work</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>Case studies</h2>
          {!cases ? (
            <Loading />
          ) : cases.length === 0 ? (
            <p className="muted">No case studies published yet.</p>
          ) : (
            <div className="grid">
              {cases.map((c) => (
                <Link key={c.id} to={`/case-studies/${c.slug}`} className="card">
                  <h3>{c.title}</h3>
                  <p>{c.tagline ?? c.summary}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <h2>What clients say</h2>
          {!quotes ? (
            <Loading />
          ) : quotes.length === 0 ? (
            <p className="muted">No testimonials published yet.</p>
          ) : (
            <div className="grid">
              {quotes.map((t) => (
                <blockquote key={t.id} className="card quote">
                  <p>“{t.quote}”</p>
                  <footer>
                    <strong>{t.person_name}</strong>
                    {t.role || t.company ? <span className="muted"> · {[t.role, t.company].filter(Boolean).join(', ')}</span> : null}
                  </footer>
                </blockquote>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>Insights</h2>
          {!posts ? (
            <Loading />
          ) : posts.length === 0 ? (
            <p className="muted">No posts published yet.</p>
          ) : (
            <div className="grid">
              {posts.map((p) => (
                <Link key={p.id} to={`/blogs/${p.slug}`} className="card">
                  <h3>{p.title}</h3>
                  <p>{p.excerpt}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
