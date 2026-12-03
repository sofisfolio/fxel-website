import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="section">
      <div className="container narrow">
        <h1>Page not found</h1>
        <p className="muted">The page you are looking for does not exist or has been unpublished.</p>
        <Link to="/" className="btn btn-orange">Back to home</Link>
      </div>
    </section>
  );
}
