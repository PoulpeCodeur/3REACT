import { Link } from "react-router";
import "./Header.css";

// Header minimal, un titre qui renvoie accueil (on ajoutera la barre de recherche après)

export function Header() {
  return (
    <header className="header">
      <div className="header_container">
        <Link to="/" className="header_title">
          Town Library
        </Link>
      </div>
    </header>
  );
}