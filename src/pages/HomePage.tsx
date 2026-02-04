import "../styles/HomePage.css";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { useState, useEffect } from "react";
import { searchBooks } from "../services/openlibrary";
import type { BookSearchResult } from "../types";
import { BookCard } from "../components/BookCard";

export function HomePage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [popularBooks, setPopularBooks] = useState<BookSearchResult[]>([]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchBooks('popular books', 1, 10);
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
          <section className="section">
            <div className="section-header">
              <h2 className="section-title">Livres à découvrir</h2>
              <Link to="/recherche-avancee" className="section-link">
                Voir plus <ArrowRight size={16} />
              </Link>
            </div>
            <div className="books-grid">
              {popularBooks.map((book) => (
                <BookCard key={book.key} book={book} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}