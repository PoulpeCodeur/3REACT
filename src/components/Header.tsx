import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import { Search, Menu, X } from 'lucide-react';
import "../styles/Header.css";

export function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/recherche?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setIsMenuOpen(false);
    }
  }, [searchQuery, navigate]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-top">
          <Link to="/" className="logo" onClick={closeMenu}>
            <span className="logo-text">Town Library</span>
          </Link>

          <button 
            className="hamburger-btn" 
            onClick={toggleMenu}
            aria-label="Menu"
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <div className={`header-content ${isMenuOpen ? 'mobile-menu-open' : ''}`}>
          <form className="search-form" onSubmit={handleSearch}>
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
          <nav className="nav">
            <Link to="/" className="nav-link" onClick={closeMenu}>Accueil</Link>
            <Link to="/recherche-avancee" className="nav-link" onClick={closeMenu}>Recherche avancée</Link>
          </nav>
        </div>
      </div>
    </header>
  );
}