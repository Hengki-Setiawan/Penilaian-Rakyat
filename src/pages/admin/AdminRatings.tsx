import { useState, useEffect } from 'react';
import { Trash2, Star } from 'lucide-react';
import { getAllRatingsWithDetails, deleteRating } from '../../lib/adminApi';
import type { Rating } from '../../types';

type RatingWithDetails = Rating & { target_name: string; target_type: string };

const AdminRatings = () => {
    const [ratings, setRatings] = useState<RatingWithDetails[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadRatings();
    }, []);

    const loadRatings = async () => {
        setLoading(true);
        try {
            const data = await getAllRatingsWithDetails();
            setRatings(data);
        } catch (error) {
            console.error('Error loading ratings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('Hapus rating ini?')) {
            await deleteRating(id);
            setRatings(prev => prev.filter(r => r.id !== id));
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const renderStars = (score: number) => {
        return Array.from({ length: 5 }, (_, i) => (
            <Star
                key={i}
                size={16}
                fill={i < score ? 'var(--gold-500)' : 'transparent'}
                stroke={i < score ? 'var(--gold-500)' : 'var(--neutral-300)'}
            />
        ));
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Memuat ratings...</p>
            </div>
        );
    }

    return (
        <div className="admin-ratings">
            <div className="page-header">
                <p className="total-count">Total: {ratings.length} ratings</p>
            </div>

            <div className="ratings-table-container">
                <table className="ratings-table">
                    <thead>
                        <tr>
                            <th>Target</th>
                            <th>Tipe</th>
                            <th>Rating</th>
                            <th>Tanggal</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ratings.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="empty-cell">Tidak ada rating ditemukan.</td>
                            </tr>
                        ) : (
                            ratings.map((rating) => (
                                <tr key={rating.id}>
                                    <td className="target-cell">{rating.target_name}</td>
                                    <td>
                                        <span className={`type-badge ${rating.target_type}`}>
                                            {rating.target_type === 'institution' ? '🏛️ Lembaga' : '👤 Tokoh'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="stars-cell">
                                            {renderStars(rating.score)}
                                            <span className="score-num">{rating.score}</span>
                                        </div>
                                    </td>
                                    <td className="date-cell">{formatDate(rating.created_at)}</td>
                                    <td>
                                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(rating.id)}>
                                            <Trash2 size={14} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <style>{`
        .admin-ratings {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
        }
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .total-count {
          color: var(--text-secondary);
        }
        .ratings-table-container {
          background: white;
          border-radius: var(--radius-xl);
          overflow: hidden;
          box-shadow: var(--shadow-sm);
        }
        .ratings-table {
          width: 100%;
          border-collapse: collapse;
        }
        .ratings-table th,
        .ratings-table td {
          padding: var(--space-3) var(--space-4);
          text-align: left;
          border-bottom: 1px solid var(--border);
        }
        .ratings-table th {
          background: var(--neutral-50);
          font-weight: 600;
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }
        .target-cell {
          font-weight: 500;
        }
        .type-badge {
          display: inline-block;
          padding: var(--space-1) var(--space-2);
          border-radius: var(--radius-md);
          font-size: var(--text-xs);
        }
        .type-badge.institution {
          background: var(--primary-100);
          color: var(--primary-700);
        }
        .type-badge.public_figure {
          background: #ede9fe;
          color: #6d28d9;
        }
        .stars-cell {
          display: flex;
          align-items: center;
          gap: var(--space-1);
        }
        .score-num {
          margin-left: var(--space-2);
          font-weight: 600;
          color: var(--gold-600);
        }
        .date-cell {
          font-size: var(--text-sm);
          color: var(--text-tertiary);
        }
        .empty-cell {
          text-align: center;
          color: var(--text-tertiary);
          padding: var(--space-8) !important;
        }
        .btn-sm {
          padding: var(--space-2);
          font-size: var(--text-xs);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .btn-danger {
          background: #dc2626;
          color: white;
          border: none;
          border-radius: var(--radius-md);
          cursor: pointer;
        }
        .btn-danger:hover {
          background: #b91c1c;
        }
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 200px;
          gap: var(--space-4);
        }
        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid var(--neutral-200);
          border-top-color: var(--primary-600);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
      `}</style>
        </div>
    );
};

export default AdminRatings;
