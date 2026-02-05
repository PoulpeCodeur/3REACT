import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import "../styles/RecentChangeCard.css";

interface EnrichedChange {
  id: string;
  kind: string;
  timestamp: string;
  comment?: string;
  author?: {
    key: string;
  };
  changes: Array<{
    key: string;
    revision: number;
  }>;
  workTitle?: string;
  authorName?: string;
  bookKey?: string;
  workKey?: string;
}

interface RecentChangeCardProps {
  change: EnrichedChange;
}

export function RecentChangeCard({ change }: RecentChangeCardProps) {
  const userName = change.author?.key.replace('/people/', '') || 'Anonymous user';

  return (
    <div className="change-item">
      <div className="change-header">
        <span className="change-kind">{change.kind}</span>
        <span className="change-timestamp">
          {new Date(change.timestamp).toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </span>
      </div>
      
      <div className="change-info">
        <p className="change-user">By: <strong>{userName}</strong></p>
        {change.workTitle && (
          <p className="change-book-title">
            Book: <strong>{change.workTitle}</strong>
          </p>
        )}
        {change.authorName && (
          <p className="change-author-name">
            Author: <strong>{change.authorName}</strong>
          </p>
        )}
      </div>
      
      {change.workKey && (
        <Link 
          to={`/livre${change.workKey}`} 
          className="btn-view-book"
        >
          View book <ArrowRight size={16} />
        </Link>
      )}
      
      {change.comment && (
        <p className="change-comment">{change.comment}</p>
      )}
      
      <div className="change-details">
        {change.changes.length > 3 && (
          <span className="change-more">
            +{change.changes.length - 3} more
          </span>
        )}
      </div>
    </div>
  );
}
