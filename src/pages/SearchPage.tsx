import { useSearchParams, Link } from 'react-router';
import { useState, useEffect } from 'react';
import { searchBooks } from '../services/openlibrary';
import type { BookSearchResult } from '../types';
import '../styles/SearchPage.css';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [books, setBooks] = useState<BookSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!query.trim()) {
      setBooks([]);
      return;
    }

    const fetchBooks = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await searchBooks(query);
        setBooks(response.docs);
      } catch (err) {
        setError('Erreur lors de la recherche');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [query]);

  return (
    <div className="search-page">
      <h1>Résultats de recherche</h1>
      <p>Recherche pour: <strong>{query}</strong></p>

      {error && <div className="error">{error}</div>}
      {loading && <p>Chargement...</p>}

      {!loading && books.length === 0 && query && <p>Aucun résultat</p>}

      {!loading && books.length > 0 && (
        <div className="books-grid">
          {books.map((book) => (
            <article key={book.key} className="book-card">
              <Link to={`/livre${book.key}`}>
                {book.cover_i && (
                  <img 
                    src={`https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`}
                    alt={book.title}
                    className="book-cover"
                    onError={(e) => {
                      e.currentTarget.src = '../../public/images/sauron.png';
                    }}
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
                  {book.ratings_average && (
                    <p className="rating">
                      ⭐ {book.ratings_average.toFixed(1)} ({book.ratings_count || 0})
                    </p>
                  )}
                  {book.subject && (
                    <div className="tags">
                      {book.subject.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="tag">{tag}</span>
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
