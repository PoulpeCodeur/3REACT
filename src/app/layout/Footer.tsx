import "../../styles/Footer.css";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3 className="footer-title">Bibliothèque OpenLibrary</h3>
          <p className="footer-description">
            Découvrez des millions de livres grâce à l'API OpenLibrary.
            Informations complémentaires fournies par Wikipedia.
          </p>
        </div>
        <div className="footer-section">
          <h4 className="footer-subtitle">À propos</h4>
          <p className="footer-text">
            Projet réalisé dans le cadre du cours 3WEBD.
            Utilise les APIs OpenLibrary et Wikipedia.
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © {currentYear} Bibliothèque OpenLibrary.
        </p>
      </div>
    </footer>
  );
}