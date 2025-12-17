import { Link } from 'react-router-dom';
import { MessageSquare, TrendingUp, Building2 } from 'lucide-react';
import StarRating from './StarRating';
import type { InstitutionWithStats } from '../types';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '../types';

interface InstitutionCardProps {
  institution: InstitutionWithStats;
}

const InstitutionCard = ({ institution }: InstitutionCardProps) => {
  const { rating_stats, comment_count } = institution;

  const getCategoryStyle = () => ({
    backgroundColor: `${CATEGORY_COLORS[institution.category]}15`,
    color: CATEGORY_COLORS[institution.category],
    borderColor: `${CATEGORY_COLORS[institution.category]}30`,
  });

  return (
    <Link to={`/lembaga/${institution.id}`} className="institution-card-link">
      <article className="card institution-card">
        <div className="card-body">
          <div className="institution-header">
            <div className="institution-logo">
              <Building2 size={32} />
            </div>
            <div className="institution-badge" style={getCategoryStyle()}>
              {CATEGORY_LABELS[institution.category]}
            </div>
          </div>

          <h3 className="institution-name">{institution.name}</h3>
          <p className="institution-acronym">{institution.acronym}</p>
          <p className="institution-description">{institution.description}</p>

          <div className="institution-rating">
            <StarRating rating={rating_stats.average} size={18} showValue />
            <span className="rating-count">({rating_stats.total} penilaian)</span>
          </div>

          <div className="institution-stats">
            <div className="institution-stat">
              <TrendingUp size={16} />
              <span className="institution-stat-value">{rating_stats.average.toFixed(1)}</span>
              <span className="institution-stat-label">Rating</span>
            </div>
            <div className="institution-stat">
              <MessageSquare size={16} />
              <span className="institution-stat-value">{comment_count}</span>
              <span className="institution-stat-label">Komentar</span>
            </div>
          </div>
        </div>
      </article>

      <style>{`
        .institution-card-link {
          text-decoration: none;
          display: block;
        }
        .institution-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-4);
        }
        .institution-badge {
          font-size: var(--text-xs);
          font-weight: 600;
          padding: var(--space-1) var(--space-3);
          border-radius: var(--radius-full);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border: 1px solid;
        }
        .institution-acronym {
          font-size: var(--text-sm);
          color: var(--primary-600);
          font-weight: 600;
          margin-bottom: var(--space-2);
          letter-spacing: 0.05em;
        }
        .institution-description {
          font-size: var(--text-sm);
          color: var(--text-secondary);
          line-height: 1.6;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          margin-bottom: var(--space-4);
        }
        .institution-rating {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin-bottom: var(--space-4);
        }
        .rating-count {
          font-size: var(--text-sm);
          color: var(--text-tertiary);
        }
        .institution-stats {
          display: flex;
          gap: var(--space-8);
          padding-top: var(--space-4);
          border-top: 1px solid var(--border);
        }
        .institution-stat {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          color: var(--text-secondary);
        }
        .institution-stat svg {
          color: var(--primary-500);
        }
        .institution-stat-value {
          font-weight: 600;
          color: var(--text-primary);
        }
        .institution-stat-label {
          font-size: var(--text-sm);
          color: var(--text-tertiary);
        }
      `}</style>
    </Link>
  );
};

export default InstitutionCard;
