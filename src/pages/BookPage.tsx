import { useEffect, useMemo, useState, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router';
import { getAuthor, getWork } from '../services/openlibrary';
import type { WorkDetail, WikiSummary } from '../types';
import { ArrowLeft } from 'lucide-react';
import { ErrorMessage } from '../components/ErrorMessage';
import '../styles/BookPage.css';

export default function BookPage() {
  const { bookId } = useParams();
  const navigate = useNavigate();

  const [work, setWork] = useState<WorkDetail | null>(null);
  const [authors, setAuthors] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [wiki, setWiki] = useState<WikiSummary | null>(null);
  const [wikiLoading, setWikiLoading] = useState(false);
  const [wikiError, setWikiError] = useState('');

  const fetchData = useCallback(async () => {
    if (!bookId) {
      setError('Invalid book ID');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    setWork(null);
    setAuthors([]);

    try {
      const w = await getWork(bookId);
      setWork(w);

      const refs = w.authors ?? [];
      if (refs.length > 0) {
        const names = await Promise.all(
          refs.map(async (a) => {
            try {
              const data = await getAuthor(a.author.key);
              return data.name || data.personal_name || null;
            } catch (e) {
              console.error('Error fetching author', e);
              return null;
            }
          })
        );

        setAuthors(names.filter((n): n is string => Boolean(n)));
      }
    } catch (e) {
      console.error(e);
      setError('Book not found. Check the ID or try searching again.');
    } finally {
      setLoading(false);
    }
  }, [bookId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const firstAuthor = authors[0];

  useEffect(() => {
    if (!work?.title) return;

    let cancelled = false;

    const fetchWiki = async () => {
      setWiki(null);
      setWikiError('');
      setWikiLoading(true);

      try {
        const { getBestWikipediaData } = await import('../services/wikipedia');
        const best = await getBestWikipediaData(work.title, firstAuthor, 'en');

        if (cancelled) return;

        if (best) {
          setWiki(best);
        } else {
          setWikiError('Wikipedia info unavailable.');
        }
      } catch (err) {
        console.error('wikipedia fetch failed', err);
        if (!cancelled) setWikiError('Wikipedia info unavailable.');
      } finally {
        if (!cancelled) setWikiLoading(false);
      }
    };

    fetchWiki();

    return () => {
      cancelled = true;
    };
  }, [work?.title, firstAuthor]);

  const coverSrc = useMemo(() => {
    const coverId = work?.covers?.[0];
    return coverId
      ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
      : '/images/sauron.png';
  }, [work?.covers]);

  const descriptionNode = useMemo(() => {
    if (!work) return null;
    const desc = work.description;
    if (!desc) return <p>No description available.</p>;
    if (typeof desc === 'string') return <p>{desc}</p>;
    return <p>{desc.value}</p>;
  }, [work]);

  
  if (loading) return <div className="loading">Loading...</div>;

  if (error || !work) {
    return (
      <div className="book-page">
        <ErrorMessage 
          message={error || 'Book not found'} 
          onRetry={fetchData}
          variant="card"
        />
        <div className="error-actions">
          <Link to="/" className="btn btn--primary">
            Back to home
          </Link>
          <Link to="/recherche-avancee" className="btn btn--ghost">
            Advanced Search
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="book-page">
      <div className="section-header">
        <button onClick={() => navigate(-1)} className="back-button">
          <ArrowLeft size={18} />
          Back
        </button>
        <h2 className="section-title">Book Details</h2>
      </div>

      <section className="ol-section">
        <div className="book-detail">
          <div className="book-cover-wrapper">
            <img
              src={coverSrc}
              alt={work.title}
              className="book-cover"
              onError={(e) => {
                e.currentTarget.src = '/images/sauron.png';
              }}
            />
          </div>

          <div className="book-info">
            <h1 className="book-title">{work.title}</h1>

            {authors.length > 0 && (
              <p className="book-author">By {authors.join(', ')}</p>
            )}

            <div className="book-meta">
              {work.first_publish_date && (
                <span>Published: {work.first_publish_date}</span>
              )}
            </div>

            {work.subjects && work.subjects.length > 0 && (
              <div className="tags" aria-label="Tags">
                {work.subjects.slice(0, 10).map((s, i) => (
                  <span key={`${s}-${i}`} className="tag">
                    {s}
                  </span>
                ))}
              </div>
            )}

            <div className="description">{descriptionNode}</div>

            <div className="links-row">
              <a
                className="primary-link"
                href={`https://openlibrary.org/works/${bookId}/editions`}
                target="_blank"
                rel="noreferrer"
              >
                View editions on OpenLibrary
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="wiki-section">
        <div className="wiki-card">
          <div className="wiki-header">
            <h3 className="wiki-title">Wikipedia</h3>

            <div className="wiki-badges">
              {wikiLoading && <span className="wiki-badge">Loading…</span>}

              {!wikiLoading && wiki && (
                <>
                  <span className="wiki-badge">{wiki.lang.toUpperCase()}</span>
                  <span className="wiki-badge">{wiki.title}</span>
                </>
              )}

              {!wikiLoading && !wiki && (
                <span className="wiki-badge">Unavailable</span>
              )}
            </div>
          </div>

          {wikiLoading && (
            <div className="wiki-skeleton">
              <div className="wiki-skel-thumb" />
              <div>
                <div className="wiki-skel-line wide" />
                <div className="wiki-skel-line mid" />
                <div className="wiki-skel-line wide" />
                <div className="wiki-skel-line short" />
              </div>
            </div>
          )}

          {!wikiLoading && (wikiError || !wiki) && (
            <div className="wiki-body">
              <div className="wiki-skel-thumb" />
              <div className="wiki-content">
                <p className="wiki-muted">
                  {wikiError || 'Wikipedia info unavailable for this book.'}
                </p>
              </div>
            </div>
          )}

          {!wikiLoading && !wikiError && wiki && (
            <div className="wiki-body">
              {wiki.thumbnail ? (
                <img className="wiki-thumb" src={wiki.thumbnail} alt={wiki.title} />
              ) : (
                <div className="wiki-skel-thumb" />
              )}

              <div className="wiki-content">
                <p className="wiki-extract">
                  {wiki.extract.length > 380
                    ? wiki.extract.slice(0, 380) + '…'
                    : wiki.extract}
                </p>

                <div className="wiki-actions">
                  <a
                    className="wiki-link"
                    href={wiki.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Read on Wikipedia
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
