import { Link, NavLink, Outlet } from 'react-router-dom';

const nav = [
  { to: '/case-studies', label: 'Case studies' },
  { to: '/blogs', label: 'Insights' },
  { to: '/careers', label: 'Careers' },
  { to: '/contact', label: 'Contact' },
];

export default function Layout() {
  return (
    <div className="site">
      <header className="header">
        <div className="container header-inner">
          <Link to="/" className="brand">Graystone Capital</Link>
          <nav className="nav">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? 'active' : undefined)}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <Link to="/contact" className="btn btn-orange btn-small">Discuss a requirement</Link>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div>
            <strong>Graystone Capital</strong>
            <p>Strategic debt and equity advisory across Asia, the Middle East and Africa.</p>
          </div>
          <div className="footer-links">
            <Link to="/case-studies">Case studies</Link>
            <Link to="/blogs">Insights</Link>
            <Link to="/careers">Careers</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/admin">Admin</Link>
          </div>
        </div>
        <div className="container footer-copy">© {new Date().getFullYear()} Graystone Capital. All rights reserved.</div>
      </footer>
    </div>
  );
}
