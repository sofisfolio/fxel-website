import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCaseStudies, type CaseStudy } from '../lib/content';
import { ErrorBox, Loading } from '../components/Loading';

export default function CaseStudies() {
  const [items, setItems] = useState<CaseStudy[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    getCaseStudies().then(setItems).catch(setError);
  }, []);

  if (error) return <ErrorBox error={error} />;
  if (!items) return <Loading />;

  return (
    <section className="section">
      <div className="container">
        <h1>Case studies</h1>
        {items.length === 0 ? (
          <p className="muted">No case studies published yet.</p>
        ) : (
          <div className="grid">
            {items.map((c) => (
              <Link key={c.id} to={`/case-studies/${c.slug}`} className="card">
                {c.category ? <span className="tag">{c.category}</span> : null}
                <h3>{c.title}</h3>
                <p>{c.tagline ?? c.summary}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
