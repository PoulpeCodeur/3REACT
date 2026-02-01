import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { getWork, getAuthor } from '../services/openlibrary';
import type { WorkDetail } from '../types';
import '../styles/BookPage.css';

export default function BookPage() {
  const { bookId } = useParams();
  const [work, setWork] = useState<WorkDetail | null>(null);
  const [authors, setAuthors] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!bookId) {
      setError('Identifiant du livre invalide');
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError('');

      try {
        const w = await getWork(bookId);
        setWork(w);

        if (w.authors && w.authors.length > 0) {
          const names = await Promise.all(
            w.authors.map(async (a) => {
              try {
                const data = await getAuthor(a.author.key);
                return data.name || data.personal_name || null;
              } catch (e) {
                console.error('Erreur fetch author', e);
                return null;
              }
            })
          );

          setAuthors(names.filter(Boolean) as string[]);
        }
      } catch (e) {
        console.error(e);
        setError('Livre introuvable');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [bookId]);

  const renderDescription = () => {
    if (!work) return null;
    const desc = work.description;
    if (!desc) return <p>Pas de description disponible.</p>;
    if (typeof desc === 'string') return <p>{desc}</p>;
    return <p>{desc.value}</p>;
  };

  if (loading) return <div className="loading">Chargement...</div>;

  if (error || !work)
    return (
      <div className="book-page">
        <p>{error || 'Livre introuvable'}</p>
        <p>
          <Link to="/">Retour à l'accueil</Link> |{' '}
          <Link to="/recherche-avancee">Recherche avancée</Link>
        </p>
      </div>
    );

  const coverId = work.covers && work.covers.length > 0 ? work.covers[0] : null;
  const coverSrc = coverId
    ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
    : '/images/sauron.png';

  return (
    <div className="book-page">
      <div className="section-header">
        <h2 className="section-title">Détails du livre</h2>
        <Link to="/" className="section-link">Accueil</Link>
      </div>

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
          <h1>{work.title}</h1>

          {authors.length > 0 && (
            <p className="book-author">Par {authors.join(', ')}</p>
          )}

          {work.first_publish_date && (
            <p>Publié: {work.first_publish_date}</p>
          )}

          {work.subjects && work.subjects.length > 0 && (
            <div className="tags">
              {work.subjects.slice(0, 10).map((s, i) => (
                <span key={i} className="tag">
                  {s}
                </span>
              ))}
            </div>
          )}

          <div className="description">{renderDescription()}</div>

          <p>
            <a
              href={`https://openlibrary.org/works/${bookId}/editions`}
              target="_blank"
              rel="noreferrer"
            >
              Voir les éditions sur OpenLibrary
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
