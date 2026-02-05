import "../styles/Footer.css";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <p className="footer-text">
          OpenLibrary Library - Data provided by OpenLibrary & Wikipedia
        </p>
        <p className="footer-copyright">
          © {currentYear} Town Library - 3WEBD Project
        </p>
      </div>
    </footer>
  );
}