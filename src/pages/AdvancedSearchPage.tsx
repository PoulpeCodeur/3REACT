import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { advancedSearch } from '../services/openlibrary';
import type { BookSearchResult } from '../types';
import { Pagination } from '../components/Pagination';
import { BookCard } from '../components/BookCard';
import { ErrorMessage } from '../components/ErrorMessage';
import '../styles/SearchPage.css';
import '../styles/BookCard.css';

const LANGUAGE_OPTIONS = [
  { value: '', label: 'All languages' },
  { value: 'fre', label: 'French' },
  { value: 'eng', label: 'English' },
  { value: 'spa', label: 'Spanish' },
  { value: 'ger', label: 'German' },
  { value: 'ita', label: 'Italian' },
  { value: 'por', label: 'Portuguese' },
  { value: 'rus', label: 'Russian' },
  { value: 'chi', label: 'Chinese' },
  { value: 'jpn', label: 'Japanese' },
  { value: 'ara', label: 'Arabic' },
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
    }));

    const hasQuery = Array.from(searchParams.keys()).length > 0;

    if (hasQuery) {
      fetchResultsFromParams();
    } else {
      setResults([]);
      setTotalResults(0);
    }
  }, [searchParams]);

  const fetchResultsFromParams = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const resp = await advancedSearch({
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
        page: currentPage,
        limit: resultsPerPage,
      });

      setResults(resp.docs);
      setTotalResults(resp.numFound);
    } catch (err) {
      console.error(err);
      setError('Error during advanced search');
    } finally {
      setLoading(false);
    }
  }, [searchParams, currentPage]);

  const totalPages = Math.ceil(totalResults / resultsPerPage);
  const effectiveTotalPages = Math.min(totalPages, maxPages);
  const goToPage = useCallback((page: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', page.toString());
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [searchParams, setSearchParams]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setForm({ ...form, [name]: checked });
    } else {
      setForm({ ...form, [name]: value });
    }
  }, [form]);

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();

    const params = new URLSearchParams();
    Object.entries(form).forEach(([key, value]) => {
      if ((typeof value === 'string' && value !== '') || (typeof value === 'boolean' && value === true)) {
        params.set(key, typeof value === 'boolean' ? '1' : value.toString());
      }
    });
    params.set('page', '1');

    setSearchParams(params);
  }, [form, setSearchParams]);

  const onReset = useCallback(() => {
    setForm({
      title: '',
      author: '',
      isbn: '',
      subject: '',
      publisher: '',
      yearFrom: '',
      yearTo: '',
      language: '',
    });

    setSearchParams({});
    setResults([]);
  }, [setSearchParams]);

  return (
    <div className="search-page">
      <h1>Advanced Search</h1>

      <form
        className="advanced-form"
        onSubmit={handleSearch}
        onReset={(e) => {
          e.preventDefault();
          onReset();
        }}
      >
        <p className="form-help">
          Fill in 1 or more fields then click <strong>Search</strong>. The more filters you add, the more precise the search.
        </p>
        <div className="form-row">
          <label className="field">
            <span className="field__label">Title</span>
            <input
              className="field__input"
              name="title"
              value={form.title}
              onChange={handleInputChange}
              placeholder="E.g.: The Hobbit"
            />
          </label>

          <label className="field">
            <span className="field__label">Author</span>
            <input
              className="field__input"
              name="author"
              value={form.author}
              onChange={handleInputChange}
              placeholder="E.g.: J.R.R. Tolkien"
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
              placeholder="10 or 13 digits"
              inputMode="numeric"
            />
          </label>

          <label className="field">
            <span className="field__label">Subject</span>
            <input
              className="field__input"
              name="subject"
              value={form.subject}
              onChange={handleInputChange}
              placeholder="E.g.: gothic, horror, fantasy..."
            />
          </label>
        </div>

        <div className="form-row">
          <label className="field">
            <span className="field__label">Publisher</span>
            <input
              className="field__input"
              name="publisher"
              value={form.publisher}
              onChange={handleInputChange}
              placeholder="E.g.: Gallimard"
            />
          </label>

          <label className="field">
            <span className="field__label">Language</span>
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
            <span className="field__hint">Select a language</span>
          </label>
        </div>

        <div className="form-row">
          <label className="field">
            <span className="field__label">Year (from)</span>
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
            <span className="field__label">Year (to)</span>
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

        <div className="form-actions">
          <button type="submit" className="btn btn--primary">
            Search
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onReset}
          >
            Reset
          </button>
        </div>
      </form>

      {error && <ErrorMessage message={error} />}
      {loading && <p>Loading...</p>}

      {!loading &&
        results.length === 0 &&
        Array.from(searchParams.keys()).length > 0 && (
          <p>No results</p>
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