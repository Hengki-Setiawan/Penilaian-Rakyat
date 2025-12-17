import { useState } from 'react';
import { Star, CheckCircle, AlertCircle } from 'lucide-react';
import { addRating } from '../lib/api';
import type { Rating } from '../types';

interface RatingFormProps {
  institutionId: string;
  institutionName: string;
  onRatingAdded?: (rating: Rating) => void;
}

const RatingForm = ({ institutionId, institutionName, onRatingAdded }: RatingFormProps) => {
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ratingLabels = [
    'Sangat Buruk',
    'Buruk',
    'Cukup',
    'Baik',
    'Sangat Baik',
  ];

  const handleSubmit = async () => {
    if (selectedRating === 0) {
      setError('Silakan pilih rating terlebih dahulu');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const rating = await addRating(institutionId, selectedRating);

      if (onRatingAdded) {
        onRatingAdded(rating);
      }

      setSubmitted(true);
    } catch (err) {
      setError('Gagal mengirim rating. Silakan coba lagi.');
      console.error('Error submitting rating:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayRating = hoveredRating || selectedRating;

  if (submitted) {
    return (
      <div className="rating-form-success">
        <CheckCircle size={48} />
        <h4>Terima Kasih!</h4>
        <p>Rating Anda telah tercatat secara anonim.</p>
        <button
          className="btn btn-secondary"
          onClick={() => {
            setSubmitted(false);
            setSelectedRating(0);
          }}
        >
          Beri Rating Lagi
        </button>

        <style>{`
          .rating-form-success {
            text-align: center;
            padding: var(--space-8);
            background: #dcfce7;
            border-radius: var(--radius-xl);
          }
          .rating-form-success svg {
            color: var(--green-600);
            margin-bottom: var(--space-4);
          }
          .rating-form-success h4 {
            color: var(--green-700);
            margin-bottom: var(--space-2);
          }
          .rating-form-success p {
            color: var(--green-600);
            margin-bottom: var(--space-4);
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="rating-form">
      <div className="rating-form-header">
        <h4>Beri Penilaian Anda</h4>
        <p>Bagaimana kinerja {institutionName} menurut Anda?</p>
      </div>

      <div className="rating-stars-container">
        <div className="rating-stars">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button
              key={rating}
              type="button"
              className={`rating-star ${rating <= displayRating ? 'active' : ''}`}
              onMouseEnter={() => setHoveredRating(rating)}
              onMouseLeave={() => setHoveredRating(0)}
              onClick={() => setSelectedRating(rating)}
              aria-label={`Rating ${rating}: ${ratingLabels[rating - 1]}`}
            >
              <Star
                size={40}
                fill={rating <= displayRating ? 'var(--gold-500)' : 'transparent'}
                stroke={rating <= displayRating ? 'var(--gold-500)' : 'var(--neutral-300)'}
              />
            </button>
          ))}
        </div>

        <div className="rating-label">
          {displayRating > 0 ? (
            <span className="rating-text">{ratingLabels[displayRating - 1]}</span>
          ) : (
            <span className="rating-hint">Klik bintang untuk memberi rating</span>
          )}
        </div>
      </div>

      {error && (
        <div className="rating-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <button
        className="btn btn-primary btn-lg rating-submit"
        onClick={handleSubmit}
        disabled={selectedRating === 0 || isSubmitting}
      >
        {isSubmitting ? (
          <span className="spinner-small" />
        ) : (
          'Kirim Rating Anonim'
        )}
      </button>

      <p className="rating-privacy">
        🔒 Rating Anda sepenuhnya anonim dan tidak dapat dilacak
      </p>

      <style>{`
        .rating-form {
          background: linear-gradient(135deg, var(--primary-50), var(--neutral-50));
          border: 1px solid var(--border);
          border-radius: var(--radius-xl);
          padding: var(--space-8);
          text-align: center;
        }
        .rating-form-header h4 {
          font-family: var(--font-serif);
          font-size: var(--text-xl);
          margin-bottom: var(--space-2);
        }
        .rating-form-header p {
          color: var(--text-secondary);
          font-size: var(--text-sm);
          margin-bottom: var(--space-6);
        }
        .rating-stars-container {
          margin-bottom: var(--space-6);
        }
        .rating-stars {
          display: flex;
          justify-content: center;
          gap: var(--space-2);
          margin-bottom: var(--space-4);
        }
        .rating-star {
          background: none;
          border: none;
          cursor: pointer;
          padding: var(--space-2);
          border-radius: var(--radius-lg);
          transition: transform var(--transition-fast);
        }
        .rating-star:hover {
          transform: scale(1.15);
        }
        .rating-star:focus {
          outline: 2px solid var(--primary-500);
          outline-offset: 2px;
        }
        .rating-label {
          height: 24px;
        }
        .rating-text {
          font-weight: 600;
          color: var(--gold-600);
          font-size: var(--text-lg);
        }
        .rating-hint {
          color: var(--text-tertiary);
          font-size: var(--text-sm);
        }
        .rating-error {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-2);
          color: var(--secondary-600);
          margin-bottom: var(--space-4);
        }
        .rating-submit {
          width: 100%;
          margin-bottom: var(--space-4);
        }
        .rating-privacy {
          font-size: var(--text-xs);
          color: var(--text-tertiary);
          margin: 0;
        }
        .spinner-small {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default RatingForm;
