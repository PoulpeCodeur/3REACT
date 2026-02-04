import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router';
import { getAuthor, getWork } from '../services/openlibrary';
import type { WorkDetail, WikiSummary } from '../types';
import { ArrowLeft } from 'lucide-react';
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

  useEffect(() => {
    if (!bookId) {
      setError('Identifiant du livre invalide');
      setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchData = async () => {
      setLoading(true);
      setError('');
      setWork(null);
      setAuthors([]);

      try {
        const w = await getWork(bookId);
        if (cancelled) return;
        setWork(w);

        const refs = w.authors ?? [];
        if (refs.length > 0) {
          const names = await Promise.all(
            refs.map(async (a) => {
              try {
                const data = await getAuthor(a.author.key);
                return data.name || data.personal_name || null;
              } catch (e) {
                console.error('Erreur fetch author', e);
                return null;
              }
            })
          );

          if (!cancelled) {
            setAuthors(names.filter((n): n is string => Boolean(n)));
          }
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) setError('Livre introuvable');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [bookId]);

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
          setWikiError('Infos Wikipedia indisponibles.');
        }
      } catch (err) {
        console.error('wikipedia fetch failed', err);
        if (!cancelled) setWikiError('Infos Wikipedia indisponibles.');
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
    if (!desc) return <p>Pas de description disponible.</p>;
    if (typeof desc === 'string') return <p>{desc}</p>;
    return <p>{desc.value}</p>;
  }, [work]);

  
  if (loading) return <div className="loading">Chargement...</div>;

  if (error || !work) {
    return (
      <div className="book-page">
        <div className="error-card">
          <h2 className="error-title">Oups</h2>
          <p className="error-text">{error || 'Livre introuvable'}</p>
          <div className="error-actions">
            <Link className="section-link" to="/">
              Retour à l'accueil
            </Link>
            <Link className="ghost-link" to="/recherche-avancee">
              Recherche avancée
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="book-page">
      <div className="section-header">
        <button onClick={() => navigate(-1)} className="back-button">
          <ArrowLeft size={18} />
          Retour
        </button>
        <h2 className="section-title">Détails du livre</h2>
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
              <p className="book-author">Par {authors.join(', ')}</p>
            )}

            <div className="book-meta">
              {work.first_publish_date && (
                <span>Publié : {work.first_publish_date}</span>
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
                Voir les éditions sur OpenLibrary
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
              {wikiLoading && <span className="wiki-badge">Chargement…</span>}

              {!wikiLoading && wiki && (
                <>
                  <span className="wiki-badge">{wiki.lang.toUpperCase()}</span>
                  <span className="wiki-badge">{wiki.title}</span>
                </>
              )}

              {!wikiLoading && !wiki && (
                <span className="wiki-badge">Indisponible</span>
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
                  {wikiError || 'Infos Wikipedia indisponibles pour ce livre.'}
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
                    Lire sur Wikipedia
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
