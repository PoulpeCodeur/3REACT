import "../styles/Footer.css";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <p className="footer-text">
          Bibliothèque OpenLibrary - Données fournies par OpenLibrary & Wikipedia
        </p>
        <p className="footer-copyright">
          © {currentYear} Town Library - Projet 3WEBD
        </p>
      </div>
    </footer>
  );
}