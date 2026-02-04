import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { advancedSearch, buildAdvancedParams } from '../services/openlibrary';
import type { BookSearchResult } from '../types';
import { Pagination } from '../components/Pagination';
import { BookCard } from '../components/BookCard';
import '../styles/SearchPage.css';
import '../styles/BookCard.css';

const LANGUAGE_OPTIONS = [
  { value: '', label: 'Toutes les langues' },
  { value: 'fre', label: 'Français' },
  { value: 'eng', label: 'Anglais' },
  { value: 'spa', label: 'Espagnol' },
  { value: 'ger', label: 'Allemand' },
  { value: 'ita', label: 'Italien' },
  { value: 'por', label: 'Portugais' },
  { value: 'rus', label: 'Russe' },
  { value: 'chi', label: 'Chinois' },
  { value: 'jpn', label: 'Japonais' },
  { value: 'ara', label: 'Arabe' },
];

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
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const currentPage = Number(searchParams.get('page')) || 1;
  const resultsPerPage = 20;
  const maxPages = 100;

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
      setTotalResults(0);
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
        page: currentPage,
        limit: resultsPerPage,
      });

      const resp = await advancedSearch(params);
      setResults(resp.docs);
      setTotalResults(resp.numFound);
    } catch (err) {
      console.error(err);
      setError('Erreur lors de la recherche avancée');
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(totalResults / resultsPerPage);
  const effectiveTotalPages = Math.min(totalPages, maxPages);
  const goToPage = (page: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', page.toString());
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setForm({ ...form, [name]: checked });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    const params = new URLSearchParams();
    Object.entries(form).forEach(([key, value]) => {
      if ((typeof value === 'string' && value !== '') || (typeof value === 'boolean' && value === true)) {
        params.set(key, typeof value === 'boolean' ? '1' : value.toString());
      }
    });
    params.set('page', '1');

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
        onSubmit={handleSearch}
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
              name="title"
              value={form.title}
              onChange={handleInputChange}
              placeholder="Ex: Dracula"
            />
          </label>

          <label className="field">
            <span className="field__label">Auteur</span>
            <input
              className="field__input"
              name="author"
              value={form.author}
              onChange={handleInputChange}
              placeholder="Ex: Bram Stoker"
            />
          </label>
        </div>

        <div className="form-row">
          <label className="field">
            <span className="field__label">ISBN</span>
            <input
              className="field__input"
              name="isbn"
              value={form.isbn}
              onChange={handleInputChange}
              placeholder="10 ou 13 chiffres"
              inputMode="numeric"
            />
          </label>

          <label className="field">
            <span className="field__label">Sujet</span>
            <input
              className="field__input"
              name="subject"
              value={form.subject}
              onChange={handleInputChange}
              placeholder="Ex: gothic, horror, fantasy..."
            />
          </label>
        </div>

        <div className="form-row">
          <label className="field">
            <span className="field__label">Éditeur</span>
            <input
              className="field__input"
              name="publisher"
              value={form.publisher}
              onChange={handleInputChange}
              placeholder="Ex: Penguin"
            />
          </label>

          <label className="field">
            <span className="field__label">Langue</span>
            <select
              className="field__input"
              name="language"
              value={form.language}
              onChange={handleInputChange}
            >
              {LANGUAGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <span className="field__hint">Sélectionnez une langue</span>
          </label>
        </div>

        <div className="form-row">
          <label className="field">
            <span className="field__label">Année (de)</span>
            <input
              className="field__input"
              name="yearFrom"
              value={form.yearFrom}
              onChange={handleInputChange}
              type="number"
              min={0}
              placeholder="1900"
            />
          </label>

          <label className="field">
            <span className="field__label">Année (à)</span>
            <input
              className="field__input"
              name="yearTo"
              value={form.yearTo}
              onChange={handleInputChange}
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
              name="has_fulltext"
              checked={form.has_fulltext}
              onChange={handleInputChange}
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
        <>
          <div className="books-grid">
            {results.map((book) => (
              <BookCard key={book.key} book={book} />
            ))}
          </div>
          <Pagination 
            currentPage={currentPage}
            totalPages={effectiveTotalPages}
            onPageChange={goToPage}
          />
        </>
      )}
    </div>
  );
}