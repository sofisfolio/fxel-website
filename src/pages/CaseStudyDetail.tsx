import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { getCaseStudy, type CaseStudy } from '../lib/content';
import { ErrorBox, Loading } from '../components/Loading';
import NotFound from './NotFound';

export default function CaseStudyDetail() {
  const { slug = '' } = useParams();
  const [item, setItem] = useState<CaseStudy | null | undefined>(undefined);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    getCaseStudy(slug).then(setItem).catch(setError);
  }, [slug]);

  if (error) return <ErrorBox error={error} />;
  if (item === undefined) return <Loading />;
  if (item === null) return <NotFound />;

  return (
    <article className="section">
      <div className="container narrow">
        <Link to="/case-studies" className="back">← All case studies</Link>
        <h1>{item.title}</h1>
        {item.tagline ? <p className="lead">{item.tagline}</p> : null}
        {item.cover_url ? <img className="cover" src={item.cover_url} alt="" /> : null}
        {item.summary ? <p>{item.summary}</p> : null}
        {item.body ? <ReactMarkdown>{item.body}</ReactMarkdown> : null}
        {item.services.length ? <p><strong>Services:</strong> {item.services.join(', ')}</p> : null}
        {item.industries.length ? <p><strong>Industries:</strong> {item.industries.join(', ')}</p> : null}
        <div className="links">
          {item.website_url ? <a href={item.website_url} target="_blank" rel="noopener noreferrer">Visit website</a> : null}
          {item.pdf_url ? <a href={item.pdf_url} target="_blank" rel="noopener noreferrer">Download PDF</a> : null}
          {item.video_url ? <a href={item.video_url} target="_blank" rel="noopener noreferrer">Watch video</a> : null}
        </div>
      </div>
    </article>
  );
}
