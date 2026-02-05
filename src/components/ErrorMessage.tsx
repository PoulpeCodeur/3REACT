import "../styles/ErrorMessage.css";

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  variant?: "inline" | "card";
}

export function ErrorMessage({ 
  message, 
  onRetry, 
  variant = "inline" 
}: ErrorMessageProps) {
  if (variant === "card") {
    return (
      <div className="error-card">
        <img 
          src="/images/mark.png" alt="Error" className="error-image" />
        <h2 className="error-title">Oops!</h2>
        <p className="error-text">{message}</p>
        {onRetry && (
          <div className="error-actions">
            <button onClick={onRetry} className="btn btn--primary">
              Try again
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="error-inline">
        <img src="/images/mark.png" alt="Error" className="error-inline-image" />
      <span className="error-inline-text">{message}</span>
      {onRetry && (
        <button onClick={onRetry} className="error-inline-retry">
          Try again
        </button>
      )}
    </div>
  );
}
