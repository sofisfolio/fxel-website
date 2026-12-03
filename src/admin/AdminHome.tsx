import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { collections } from './collections';

interface Counts {
  [slug: string]: { total: number; published: number } | null;
}

export default function AdminHome() {
  const [counts, setCounts] = useState<Counts>({});

  useEffect(() => {
    (async () => {
      const entries = await Promise.all(
        Object.entries(collections).map(async ([slug, c]) => {
          const total = await supabase.from(c.table).select('id', { count: 'exact', head: true });
          const pub = c.publishable
            ? await supabase.from(c.table).select('id', { count: 'exact', head: true }).eq('status', 'published')
            : null;
          return [
            slug,
            total.error ? null : { total: total.count ?? 0, published: pub?.count ?? 0 },
          ] as const;
        }),
      );
      setCounts(Object.fromEntries(entries));
    })();
  }, []);

  return (
    <div>
      <h1>Dashboard</h1>
      <p className="muted">Create, edit, publish and schedule website content.</p>
      <div className="stat-grid">
        {Object.entries(collections).map(([slug, c]) => {
          const n = counts[slug];
          return (
            <Link key={slug} to={`/admin/${slug}`} className="stat">
              <span className="muted">{c.label}</span>
              <strong>{n ? n.total : '…'}</strong>
              {c.publishable && n ? <span className="muted">{n.published} published</span> : null}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
