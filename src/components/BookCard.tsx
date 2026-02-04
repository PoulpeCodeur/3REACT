import { Link } from 'react-router';
import type { BookSearchResult } from '../types';
import '../styles/BookCard.css';

interface BookCardProps {
  book: BookSearchResult;
}

export function BookCard({ book }: BookCardProps) {
  const formatAuthors = (authors: string[]) => {
    const authorsText = authors.join(", ");
    return authorsText.length > 60 
      ? authorsText.substring(0, 60) + "..."
      : authorsText;
  };

  return (
    <article className="book-card">
      <Link to={`/livre${book.key}`}>
        <img
          src={book.cover_i
            ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
            : '/images/sauron.png'
          }
          alt={book.title}
          className="book-cover"
        />
        <div className="book-card-content">
          <h3 className="book-title">{book.title}</h3>
          {book.author_name && (
            <p className="book-author">{formatAuthors(book.author_name)}</p>
          )}
          {book.first_publish_year && (
            <p className="book-year">{book.first_publish_year}</p>
          )}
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
  );
}
