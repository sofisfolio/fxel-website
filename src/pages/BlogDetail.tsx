import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { getBlogPost, type BlogPost } from '../lib/content';
import { ErrorBox, Loading } from '../components/Loading';
import NotFound from './NotFound';

export default function BlogDetail() {
  const { slug = '' } = useParams();
  const [item, setItem] = useState<BlogPost | null | undefined>(undefined);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    getBlogPost(slug).then(setItem).catch(setError);
  }, [slug]);

  useEffect(() => {
    if (item) document.title = `${item.title} | Graystone Capital`;
  }, [item]);

  if (error) return <ErrorBox error={error} />;
  if (item === undefined) return <Loading />;
  if (item === null) return <NotFound />;

  return (
    <article className="section">
      <div className="container narrow">
        <Link to="/blogs" className="back">← All insights</Link>
        <h1>{item.title}</h1>
        <p className="muted">
          {[item.author, item.published_at ? new Date(item.published_at).toLocaleDateString('en-GB') : null]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {item.cover_url ? <img className="cover" src={item.cover_url} alt="" /> : null}
        {item.body ? <ReactMarkdown>{item.body}</ReactMarkdown> : null}
      </div>
    </article>
  );
}
