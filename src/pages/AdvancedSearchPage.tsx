import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router';
import { advancedSearch, buildAdvancedParams } from '../services/openlibrary';
import type { BookSearchResult } from '../types';
import '../styles/SearchPage.css';

type FormState = {
  title: string;
  author: string;
  isbn: string;
  subject: string;
  publisher: string;
  yearFrom: string;
  yearTo: string;
  language: string;
  has_fulltext: boolean;
};

export default function AdvancedSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [form, setForm] = useState<FormState>({
    title: searchParams.get('title') || '',
    author: searchParams.get('author') || '',
    isbn: searchParams.get('isbn') || '',
    subject: searchParams.get('subject') || '',
    publisher: searchParams.get('publisher') || '',
    yearFrom: searchParams.get('yearFrom') || '',
    yearTo: searchParams.get('yearTo') || '',
    language: searchParams.get('language') || '',
    has_fulltext: searchParams.get('has_fulltext') === '1',
  });

  const [results, setResults] = useState<BookSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      title: searchParams.get('title') || '',
      author: searchParams.get('author') || '',
      isbn: searchParams.get('isbn') || '',
      subject: searchParams.get('subject') || '',
      publisher: searchParams.get('publisher') || '',
      yearFrom: searchParams.get('yearFrom') || '',
      yearTo: searchParams.get('yearTo') || '',
      language: searchParams.get('language') || '',
      has_fulltext: searchParams.get('has_fulltext') === '1',
    }));

    const hasQuery = Array.from(searchParams.keys()).length > 0;

    if (hasQuery) {
      fetchResultsFromParams();
    } else {
      setResults([]);
    }
  }, [searchParams.toString()]);

  const fetchResultsFromParams = async () => {
    setLoading(true);
    setError('');

    try {
      const params = buildAdvancedParams({
        title: searchParams.get('title') || undefined,
        author: searchParams.get('author') || undefined,
        isbn: searchParams.get('isbn') || undefined,
        subject: searchParams.get('subject') || undefined,
        publisher: searchParams.get('publisher') || undefined,
        yearFrom: searchParams.get('yearFrom')
          ? Number(searchParams.get('yearFrom'))
          : undefined,
        yearTo: searchParams.get('yearTo')
          ? Number(searchParams.get('yearTo'))
          : undefined,
        language: searchParams.get('language') || undefined,
        has_fulltext:
          searchParams.get('has_fulltext') === '1' ? true : undefined,
      });

      const resp = await advancedSearch(params);
      setResults(resp.docs);
    } catch (err) {
      console.error(err);
      setError('Erreur lors de la recherche avancée');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const params: Record<string, string> = {};

    if (form.title.trim()) params.title = form.title.trim();
    if (form.author.trim()) params.author = form.author.trim();
    if (form.isbn.trim()) params.isbn = form.isbn.trim();
    if (form.subject.trim()) params.subject = form.subject.trim();
    if (form.publisher.trim()) params.publisher = form.publisher.trim();
    if (form.yearFrom.trim()) params.yearFrom = form.yearFrom.trim();
    if (form.yearTo.trim()) params.yearTo = form.yearTo.trim();
    if (form.language.trim()) params.language = form.language.trim();
    if (form.has_fulltext) params.has_fulltext = '1';

    setSearchParams(params);
  };

  const onReset = () => {
    setForm({
      title: '',
      author: '',
      isbn: '',
      subject: '',
      publisher: '',
      yearFrom: '',
      yearTo: '',
      language: '',
      has_fulltext: false,
    });

    setSearchParams({});
    setResults([]);
  };

  return (
    <div className="search-page">
      <h1>Recherche avancée</h1>

      <form
        className="advanced-form"
        onSubmit={onSubmit}
        onReset={(e) => {
          e.preventDefault();
          onReset();
        }}
      >
        <p className="form-help">
          Remplis 1 ou plusieurs champs puis clique sur{' '}
          <strong>Rechercher</strong>. Plus tu ajoutes de filtres, plus la
          recherche est précise.
        </p>

        <div className="form-row">
          <label className="field">
            <span className="field__label">Titre</span>
            <input
              className="field__input"
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              placeholder="Ex: Dracula"
            />
          </label>

          <label className="field">
            <span className="field__label">Auteur</span>
            <input
              className="field__input"
              value={form.author}
              onChange={(e) =>
                setForm({ ...form, author: e.target.value })
              }
              placeholder="Ex: Bram Stoker"
            />
          </label>
        </div>

        <div className="form-row">
          <label className="field">
            <span className="field__label">ISBN</span>
            <input
              className="field__input"
              value={form.isbn}
              onChange={(e) =>
                setForm({ ...form, isbn: e.target.value })
              }
              placeholder="10 ou 13 chiffres"
              inputMode="numeric"
            />
          </label>

          <label className="field">
            <span className="field__label">Sujet</span>
            <input
              className="field__input"
              value={form.subject}
              onChange={(e) =>
                setForm({ ...form, subject: e.target.value })
              }
              placeholder="Ex: gothic, horror, fantasy..."
            />
          </label>
        </div>

        <div className="form-row">
          <label className="field">
            <span className="field__label">Éditeur</span>
            <input
              className="field__input"
              value={form.publisher}
              onChange={(e) =>
                setForm({ ...form, publisher: e.target.value })
              }
              placeholder="Ex: Penguin"
            />
          </label>

          <label className="field">
            <span className="field__label">Langue</span>
            <input
              className="field__input"
              value={form.language}
              onChange={(e) =>
                setForm({ ...form, language: e.target.value })
              }
              placeholder="fr, en, es..."
            />
            <span className="field__hint">Code ISO (ex: fr, en)</span>
          </label>
        </div>

        <div className="form-row">
          <label className="field">
            <span className="field__label">Année (de)</span>
            <input
              className="field__input"
              value={form.yearFrom}
              onChange={(e) =>
                setForm({ ...form, yearFrom: e.target.value })
              }
              type="number"
              min={0}
              placeholder="1900"
            />
          </label>

          <label className="field">
            <span className="field__label">Année (à)</span>
            <input
              className="field__input"
              value={form.yearTo}
              onChange={(e) =>
                setForm({ ...form, yearTo: e.target.value })
              }
              type="number"
              min={0}
              placeholder="2025"
            />
          </label>
        </div>

        <div className="form-row-form-row--single">
          <label className="checkbox">
            <input
              type="checkbox"
              checked={form.has_fulltext}
              onChange={(e) =>
                setForm({
                  ...form,
                  has_fulltext: e.target.checked,
                })
              }
            />
            <span>Texte intégral disponible</span>
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn--primary">
            Rechercher
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onReset}
          >
            Réinitialiser
          </button>
        </div>
      </form>

      {error && <div className="error">{error}</div>}
      {loading && <p>Chargement...</p>}

      {!loading &&
        results.length === 0 &&
        Array.from(searchParams.keys()).length > 0 && (
          <p>Aucun résultat</p>
        )}

      {!loading && results.length > 0 && (
        <div className="books-grid">
          {results.map((book) => (
            <article key={book.key} className="book-card">
              <Link to={`/livre${book.key}`}>
                {book.cover_i ? (
                  <img
                    src={`https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`}
                    alt={book.title}
                    className="book-cover"
                  />
                ) : (
                  <img
                    src="/images/sauron.png"
                    alt="placeholder"
                    className="book-cover"
                  />
                )}

                <div className="book-card-content">
                  <h3 className="book-title">{book.title}</h3>

                  {book.author_name && (
                    <p className="book-author">
                      {book.author_name.slice(0, 2).join(', ')}
                    </p>
                  )}

                  <div className="book-meta">
                    {book.first_publish_year && (
                      <span>{book.first_publish_year}</span>
                    )}
                    {book.edition_count && (
                      <span>{book.edition_count} éditions</span>
                    )}
                  </div>

                  {book.subject && (
                    <div className="tags">
                      {book.subject.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}