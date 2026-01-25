import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import { Search} from 'lucide-react';
import "../../styles/Header.css";

export function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/recherche?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  }, [searchQuery, navigate]);

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          <span className="logo-text">Town Library</span>
        </Link>

        {/* Recherche rapide - Desktop */}
        <form className="search-form desktop-search" onSubmit={handleSearch}>
          <div className="search-input-wrapper">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Rechercher un livre..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
              aria-label="Rechercher un livre"
            />
          </div>
          <button type="submit" className="search-button">
            Rechercher
          </button>
        </form>

        {/* Navigation - Desktop */}
        <nav className="nav desktop-nav">
          <Link to="/" className="nav-link">Accueil</Link>
          <Link to="/recherche-avancee" className="nav-link">Recherche avancée</Link>
        </nav>
      </div>
    </header>
  );
}