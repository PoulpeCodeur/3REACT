import { useSearchParams } from 'react-router';
import { useState, useEffect, useCallback } from 'react';
import { searchBooks } from '../services/openlibrary';
import type { BookSearchResult } from '../types';
import { Pagination } from '../components/Pagination';
import { BookCard } from '../components/BookCard';
import { ErrorMessage } from '../components/ErrorMessage';
import '../styles/SearchPage.css';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const currentPage = Number(searchParams.get('page')) || 1;
  const [books, setBooks] = useState<BookSearchResult[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const resultsPerPage = 20;
  const maxPages = 100;

  useEffect(() => {
    if (!query.trim()) {
      setBooks([]);
      setTotalResults(0);
      return;
    }

    const fetchBooks = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await searchBooks(query, currentPage, resultsPerPage);
        setBooks(response.docs);
        setTotalResults(response.numFound);
      } catch (err) {
        setError('Error during search');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [query, currentPage]);

  const totalPages = Math.min(Math.ceil(totalResults / resultsPerPage), maxPages);

  const goToPage = useCallback((page: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', page.toString());
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [searchParams, setSearchParams]);

  return (
    <div className="search-page">
      <h1>Search Results</h1>
      <p>Search for: <strong>{query}</strong></p>

      {error && <ErrorMessage message={error} />}
      {loading && <p>Loading...</p>}

      {!loading && books.length === 0 && query && <p>No results</p>}

      {!loading && books.length > 0 && (
        <>
          <div className="books-grid">
            {books.map((book) => (
              <BookCard key={book.key} book={book} />
            ))}
          </div>
          <Pagination 
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={goToPage}
          />
        </>
      )}
    </div>
  );
}
