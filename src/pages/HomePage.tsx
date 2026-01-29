import "../styles/HomePage.css";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { useState, useEffect } from "react";
import { searchBooks } from "../services/openlibrary";
import type { BookSearchResult } from "../types";

export function HomePage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [popularBooks, setPopularBooks] = useState<BookSearchResult[]>([]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchBooks("bestseller", 1, 10);
      setPopularBooks(response.docs);
    } catch (err) {
      setError("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="home-page">
      {loading ? (
        <div className="loading">Chargement...</div>
      ) : error ? (
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchData}>Réessayer</button>
        </div>
      ) : (
        <>
          {/* Livres populaires */}
          <section className="section">
            <div className="section-header">
              <h2 className="section-title">Livres à découvrir</h2>
              <Link to="/recherche-avancee" className="section-link">
                Voir plus <ArrowRight size={16} />
              </Link>
            </div>
            <div className="books-grid">
              {popularBooks.map((book) => (
                <article key={book.key} className="book-card">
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
                        <p className="book-author">{book.author_name.join(", ")}</p>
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
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}