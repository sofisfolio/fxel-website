import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getBlogPosts, type BlogPost } from '../lib/content';
import { ErrorBox, Loading } from '../components/Loading';

export default function Blogs() {
  const [items, setItems] = useState<BlogPost[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    getBlogPosts().then(setItems).catch(setError);
  }, []);

  if (error) return <ErrorBox error={error} />;
  if (!items) return <Loading />;

  return (
    <section className="section">
      <div className="container">
        <h1>Insights</h1>
        {items.length === 0 ? (
          <p className="muted">No posts published yet.</p>
        ) : (
          <div className="grid">
            {items.map((p) => (
              <Link key={p.id} to={`/blogs/${p.slug}`} className="card">
                {p.category ? <span className="tag">{p.category}</span> : null}
                <h3>{p.title}</h3>
                <p>{p.excerpt}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
