import "../styles/HomePage.css";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { useState, useEffect } from "react";
import { searchBooks, getRecentChanges, getWork, getAuthor } from "../services/openlibrary";
import type { BookSearchResult, RecentChange } from "../types";
import { BookCard } from "../components/BookCard";
import { RecentChangeCard } from "../components/RecentChangeCard";
import { ErrorMessage } from "../components/ErrorMessage";

interface ChangeWithDetails extends RecentChange {
  workTitle?: string;
  authorName?: string;
  bookKey?: string;
  workKey?: string;
}

export function HomePage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [popularBooks, setPopularBooks] = useState<BookSearchResult[]>([]);
  const [recentChanges, setRecentChanges] = useState<ChangeWithDetails[]>([]);
  const [changeType, setChangeType] = useState<string>('add-book');

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [booksResponse, changesResponse] = await Promise.all([
        searchBooks('popular books', 1, 10),
        getRecentChanges(10, changeType || undefined)
      ]);
      setPopularBooks(booksResponse.docs);
      
      const changesWithDetails = await Promise.all(
        changesResponse.map(async (change) => {
          const detailedChange: ChangeWithDetails = { ...change };
          
          const workChange = change.changes.find(c => c.key.startsWith('/works/'));
          const authorChange = change.changes.find(c => c.key.startsWith('/authors/'));
          const bookChange = change.changes.find(c => c.key.startsWith('/books/'));
          
          if (workChange) {
            try {
              const workData = await getWork(workChange.key.replace('/works/', ''));
              detailedChange.workTitle = workData.title;
              detailedChange.workKey = workChange.key;
              
              if (workData.authors && workData.authors.length > 0) {
                const authorKey = workData.authors[0].author.key.replace('/authors/', '');
                try {
                  const authorData = await getAuthor(authorKey);
                  detailedChange.authorName = authorData.name;
                } catch (err) {
                  console.error('Erreur récupération auteur:', err);
                }
              }
            } catch (err) {
              console.error('Erreur récupération work:', err);
            }
          }
          
          if (!detailedChange.authorName && authorChange) {
            try {
              const authorData = await getAuthor(authorChange.key.replace('/authors/', ''));
              detailedChange.authorName = authorData.name;
            } catch (err) {
              console.error('Erreur récupération auteur:', err);
            }
          }
          
          if (bookChange) {
            detailedChange.bookKey = bookChange.key;
          }
          
          return detailedChange;
        })
      );
      
      setRecentChanges(changesWithDetails);
    } catch (err) {
      setError("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [changeType]);

  return (
    <div className="home-page">
      {loading ? (
        <div className="loading">Chargement...</div>
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchData} variant="card" />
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
          <section className="section">
            <div className="section-header">
              <h2 className="section-title">Changements récents</h2>
              <div className="filter-container">
                <label htmlFor="change-type-filter" className="filter-label">
                  Type :
                </label>
                <select
                  id="change-type-filter"
                  value={changeType}
                  onChange={(e) => setChangeType(e.target.value)}
                  className="filter-select"
                >
                  <option value="">Tous</option>
                  <option value="add-book">Ajout de livre</option>
                  <option value="edit-book">Modification de livre</option>
                  <option value="add-cover">Ajout de couverture</option>
                  <option value="merge-authors">Fusion d'auteurs</option>
                </select>
              </div>
            </div>
            <div className="recent-changes">
              {recentChanges.map((change) => (
                <RecentChangeCard key={change.id} change={change} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}