import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getJobs, type Job } from '../lib/content';
import { ErrorBox, Loading } from '../components/Loading';

export default function Careers() {
  const [items, setItems] = useState<Job[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    getJobs().then(setItems).catch(setError);
  }, []);

  if (error) return <ErrorBox error={error} />;
  if (!items) return <Loading />;

  return (
    <section className="section">
      <div className="container">
        <h1>Careers</h1>
        {items.length === 0 ? (
          <p className="muted">There are no open roles at the moment. Check back soon.</p>
        ) : (
          <ul className="list">
            {items.map((j) => (
              <li key={j.id}>
                <Link to={`/careers/${j.slug}`} className="list-item">
                  <strong>{j.title}</strong>
                  <span className="muted">
                    {[j.department, j.location, j.employment_type].filter(Boolean).join(' · ')}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
