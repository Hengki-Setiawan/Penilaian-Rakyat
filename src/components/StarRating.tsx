import { Star } from 'lucide-react';

interface StarRatingProps {
    rating: number;
    maxRating?: number;
    size?: number;
    interactive?: boolean;
    onRate?: (rating: number) => void;
    showValue?: boolean;
}

const StarRating = ({
    rating,
    maxRating = 5,
    size = 20,
    interactive = false,
    onRate,
    showValue = false,
}: StarRatingProps) => {
    const handleClick = (index: number) => {
        if (interactive && onRate) {
            onRate(index + 1);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick(index);
        }
    };

    return (
        <div className="star-rating-container">
            <div className="star-rating" role={interactive ? 'radiogroup' : 'img'} aria-label={`Rating: ${rating.toFixed(1)} dari ${maxRating}`}>
                {Array.from({ length: maxRating }).map((_, index) => {
                    const isFilled = index < Math.floor(rating);
                    const isPartial = index === Math.floor(rating) && rating % 1 !== 0;
                    const fillPercentage = isPartial ? (rating % 1) * 100 : 0;

                    return (
                        <span
                            key={index}
                            className={`star ${isFilled ? 'filled' : ''} ${interactive ? 'interactive' : ''}`}
                            onClick={() => handleClick(index)}
                            onKeyDown={(e) => handleKeyDown(e, index)}
                            role={interactive ? 'radio' : undefined}
                            aria-checked={interactive ? index < rating : undefined}
                            tabIndex={interactive ? 0 : undefined}
                            style={{ position: 'relative', display: 'inline-block' }}
                        >
                            {isPartial ? (
                                <>
                                    <Star
                                        size={size}
                                        fill="var(--neutral-300)"
                                        stroke="var(--neutral-300)"
                                    />
                                    <Star
                                        size={size}
                                        fill="var(--gold-500)"
                                        stroke="var(--gold-500)"
                                        style={{
                                            position: 'absolute',
                                            left: 0,
                                            top: 0,
                                            clipPath: `inset(0 ${100 - fillPercentage}% 0 0)`,
                                        }}
                                    />
                                </>
                            ) : (
                                <Star
                                    size={size}
                                    fill={isFilled ? 'var(--gold-500)' : 'var(--neutral-300)'}
                                    stroke={isFilled ? 'var(--gold-500)' : 'var(--neutral-300)'}
                                />
                            )}
                        </span>
                    );
                })}
            </div>
            {showValue && (
                <span className="star-rating-value">{rating.toFixed(1)}</span>
            )}

            <style>{`
        .star-rating-container {
          display: flex;
          align-items: center;
          gap: var(--space-2);
        }
        .star-rating-value {
          font-weight: 600;
          font-size: var(--text-lg);
          color: var(--text-primary);
        }
        .star.interactive {
          cursor: pointer;
          transition: transform var(--transition-fast);
        }
        .star.interactive:hover {
          transform: scale(1.2);
        }
        .star.interactive:focus {
          outline: 2px solid var(--primary-500);
          outline-offset: 2px;
          border-radius: 2px;
        }
      `}</style>
        </div>
    );
};

export default StarRating;
