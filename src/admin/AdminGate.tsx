import { useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { collections } from './collections';

type Gate = 'checking' | 'signed-out' | 'not-admin' | 'ok';

// Protects every /admin route. The real protection is row-level security in
// Supabase; this only decides which screen to show.
export default function AdminGate() {
  const [gate, setGate] = useState<Gate>('checking');
  const [email, setEmail] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function check() {
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      if (!data.session) {
        setGate('signed-out');
        return;
      }
      setEmail(data.session.user.email ?? null);
      const { data: isAdmin, error } = await supabase.rpc('is_admin');
      if (!active) return;
      setGate(!error && isAdmin === true ? 'ok' : 'not-admin');
    }

    check();
    const { data: sub } = supabase.auth.onAuthStateChange(() => check());
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (gate === 'checking') return <div className="admin-loading">Checking access…</div>;
  if (gate === 'signed-out') return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  if (gate === 'not-admin') {
    return (
      <div className="admin-denied">
        <h1>No admin access</h1>
        <p>
          The account <strong>{email}</strong> is signed in but is not an admin of this site.
        </p>
        <button
          className="btn btn-ghost-dark"
          onClick={async () => {
            await supabase.auth.signOut();
            navigate('/admin/login');
          }}
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="admin">
      <aside className="admin-side">
        <Link to="/admin" className="admin-brand">Graystone admin</Link>
        <nav>
          {Object.entries(collections).map(([slug, c]) => (
            <Link key={slug} to={`/admin/${slug}`}>{c.label}</Link>
          ))}
        </nav>
        <div className="admin-side-foot">
          <span>{email}</span>
          <button
            className="link-button"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate('/admin/login');
            }}
          >
            Sign out
          </button>
          <Link to="/" target="_blank">View site ↗</Link>
        </div>
      </aside>
      <section className="admin-main">
        <Outlet />
      </section>
    </div>
  );
}
