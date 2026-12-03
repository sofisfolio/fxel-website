import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { getJob, type Job } from '../lib/content';
import { ErrorBox, Loading } from '../components/Loading';
import NotFound from './NotFound';

export default function JobDetail() {
  const { slug = '' } = useParams();
  const [job, setJob] = useState<Job | null | undefined>(undefined);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    getJob(slug).then(setJob).catch(setError);
  }, [slug]);

  if (error) return <ErrorBox error={error} />;
  if (job === undefined) return <Loading />;
  if (job === null) return <NotFound />;

  return (
    <article className="section">
      <div className="container narrow">
        <Link to="/careers" className="back">← All roles</Link>
        <h1>{job.title}</h1>
        <p className="muted">
          {[job.department, job.location, job.employment_type].filter(Boolean).join(' · ')}
        </p>
        {job.description ? <ReactMarkdown>{job.description}</ReactMarkdown> : null}
        {job.closes_at ? <p className="muted">Applications close {new Date(job.closes_at).toLocaleDateString('en-GB')}.</p> : null}
        {job.apply_url ? (
          <a href={job.apply_url} className="btn btn-orange" target="_blank" rel="noopener noreferrer">Apply now</a>
        ) : (
          <Link to="/contact" className="btn btn-orange">Contact us to apply</Link>
        )}
      </div>
    </article>
  );
}
