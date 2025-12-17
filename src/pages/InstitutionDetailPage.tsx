import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Building2, Users, TrendingUp, Calendar, Share2 } from 'lucide-react';
import StarRating from '../components/StarRating';
import RatingForm from '../components/RatingForm';
import CommentSection from '../components/CommentSection';
import { getInstitutionById, calculateRatingStats, getCommentsForInstitution } from '../lib/api';
import type { Institution, Comment, RatingStats, Rating } from '../types';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '../types';

const InstitutionDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [institution, setInstitution] = useState<Institution | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [ratingStats, setRatingStats] = useState<RatingStats>({ average: 0, total: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const [inst, stats, comms] = await Promise.all([
          getInstitutionById(id),
          calculateRatingStats(id),
          getCommentsForInstitution(id),
        ]);
        setInstitution(inst);
        setRatingStats(stats);
        setComments(comms);
      } catch (error) {
        console.error('Error loading institution data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleCommentAdded = (comment: Comment) => {
    setComments(prev => [comment, ...prev]);
  };

  const handleRatingAdded = async (_rating: Rating) => {
    // Recalculate stats after new rating
    if (id) {
      const stats = await calculateRatingStats(id);
      setRatingStats(stats);
    }
  };

  const getCategoryStyle = () => {
    if (!institution) return {};
    return {
      backgroundColor: `${CATEGORY_COLORS[institution.category]}15`,
      color: CATEGORY_COLORS[institution.category],
      borderColor: `${CATEGORY_COLORS[institution.category]}30`,
    };
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Memuat data lembaga...</p>
        <style>{`
                    .loading-container { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 60vh; gap: var(--space-4); }
                    .spinner { width: 48px; height: 48px; border: 4px solid var(--neutral-200); border-top-color: var(--primary-600); border-radius: 50%; animation: spin 1s linear infinite; }
                    @keyframes spin { to { transform: rotate(360deg); } }
                `}</style>
      </div>
    );
  }

  if (!institution) {
    return (
      <div className="container py-16">
        <div className="empty-state">
          <Building2 size={64} />
          <h2>Lembaga Tidak Ditemukan</h2>
          <p>Maaf, lembaga yang Anda cari tidak tersedia.</p>
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="institution-detail-page">
      {/* Breadcrumb */}
      <div className="breadcrumb-section">
        <div className="container">
          <Link to="/" className="breadcrumb-link">
            <ArrowLeft size={18} />
            Kembali ke Daftar Lembaga
          </Link>
        </div>
      </div>

      {/* Institution Header */}
      <section className="institution-header-section">
        <div className="container">
          <div className="institution-header-content">
            <div className="institution-logo-large">
              <Building2 size={48} />
            </div>
            <div className="institution-info">
              <div className="institution-badge-inline" style={getCategoryStyle()}>
                {CATEGORY_LABELS[institution.category]}
              </div>
              <h1 className="institution-title">{institution.name}</h1>
              <p className="institution-acronym-large">{institution.acronym}</p>
              <p className="institution-description-full">{institution.description}</p>

              <div className="institution-meta">
                <div className="meta-item">
                  <Calendar size={16} />
                  <span>Ditambahkan: {formatDate(institution.created_at)}</span>
                </div>
                <button className="btn btn-secondary btn-sm share-btn">
                  <Share2 size={16} />
                  Bagikan
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="detail-content">
        <div className="container">
          <div className="detail-grid">
            {/* Left Column - Stats & Rating Form */}
            <div className="detail-sidebar">
              {/* Overall Rating */}
              <div className="card rating-overview-card">
                <div className="card-body">
                  <h3 className="card-title">Rating Keseluruhan</h3>
                  <div className="rating-big">
                    <span className="rating-value-big">{ratingStats.average.toFixed(1)}</span>
                    <span className="rating-max">/5</span>
                  </div>
                  <StarRating rating={ratingStats.average} size={28} />
                  <p className="rating-total">Berdasarkan {ratingStats.total} penilaian</p>
                </div>
              </div>

              {/* Rating Distribution */}
              <div className="card">
                <div className="card-body">
                  <h3 className="card-title">Distribusi Rating</h3>
                  <div className="rating-distribution">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = ratingStats.distribution[star as keyof typeof ratingStats.distribution];
                      const percentage = ratingStats.total > 0 ? (count / ratingStats.total) * 100 : 0;

                      return (
                        <div key={star} className="rating-row">
                          <span className="rating-row-label">{star} ⭐</span>
                          <div className="rating-row-bar">
                            <div
                              className="rating-row-fill"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="rating-row-count">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="card">
                <div className="card-body">
                  <h3 className="card-title">Statistik</h3>
                  <div className="quick-stats">
                    <div className="quick-stat">
                      <TrendingUp size={20} />
                      <div>
                        <div className="quick-stat-value">{ratingStats.total}</div>
                        <div className="quick-stat-label">Total Rating</div>
                      </div>
                    </div>
                    <div className="quick-stat">
                      <Users size={20} />
                      <div>
                        <div className="quick-stat-value">{comments.length}</div>
                        <div className="quick-stat-label">Komentar</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rating Form */}
              <RatingForm
                institutionId={institution.id}
                institutionName={institution.acronym}
                onRatingAdded={handleRatingAdded}
              />
            </div>

            {/* Right Column - Comments */}
            <div className="detail-main">
              <CommentSection
                institutionId={institution.id}
                comments={comments}
                onCommentAdded={handleCommentAdded}
              />
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .institution-detail-page {
          min-height: 100vh;
        }
        .breadcrumb-section {
          background: var(--neutral-100);
          padding: var(--space-4) 0;
        }
        .breadcrumb-link {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          color: var(--text-secondary);
          font-size: var(--text-sm);
          font-weight: 500;
          transition: color var(--transition-fast);
        }
        .breadcrumb-link:hover {
          color: var(--primary-600);
        }
        .institution-header-section {
          background: linear-gradient(135deg, var(--primary-900), var(--primary-800));
          color: white;
          padding: var(--space-12) 0;
        }
        .institution-header-content {
          display: flex;
          gap: var(--space-8);
          align-items: flex-start;
        }
        .institution-logo-large {
          width: 120px;
          height: 120px;
          background: rgba(255,255,255,0.1);
          border: 2px solid rgba(255,255,255,0.2);
          border-radius: var(--radius-xl);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .institution-info {
          flex: 1;
        }
        .institution-badge-inline {
          display: inline-block;
          font-size: var(--text-xs);
          font-weight: 600;
          padding: var(--space-1) var(--space-3);
          border-radius: var(--radius-full);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border: 1px solid;
          margin-bottom: var(--space-3);
        }
        .institution-title {
          font-family: var(--font-serif);
          font-size: var(--text-4xl);
          font-weight: 700;
          color: white;
          margin-bottom: var(--space-2);
        }
        .institution-acronym-large {
          font-size: var(--text-xl);
          font-weight: 600;
          opacity: 0.9;
          margin-bottom: var(--space-4);
        }
        .institution-description-full {
          font-size: var(--text-lg);
          opacity: 0.85;
          line-height: 1.7;
          margin-bottom: var(--space-6);
          max-width: 700px;
        }
        .institution-meta {
          display: flex;
          align-items: center;
          gap: var(--space-6);
          flex-wrap: wrap;
        }
        .meta-item {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-sm);
          opacity: 0.8;
        }
        .share-btn {
          background: rgba(255,255,255,0.1);
          border-color: rgba(255,255,255,0.2);
          color: white;
        }
        .share-btn:hover {
          background: rgba(255,255,255,0.2);
        }
        .detail-content {
          padding: var(--space-12) 0;
        }
        .detail-grid {
          display: grid;
          grid-template-columns: 350px 1fr;
          gap: var(--space-8);
          align-items: start;
        }
        .detail-sidebar {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
        }
        .card-title {
          font-family: var(--font-serif);
          font-size: var(--text-lg);
          margin-bottom: var(--space-4);
        }
        .rating-overview-card {
          text-align: center;
          background: linear-gradient(135deg, var(--gold-500), var(--gold-600));
          color: white;
        }
        .rating-overview-card .card-title {
          color: white;
        }
        .rating-big {
          margin-bottom: var(--space-3);
        }
        .rating-value-big {
          font-family: var(--font-serif);
          font-size: var(--text-6xl);
          font-weight: 700;
        }
        .rating-max {
          font-size: var(--text-2xl);
          opacity: 0.7;
        }
        .rating-total {
          font-size: var(--text-sm);
          margin-top: var(--space-3);
          opacity: 0.9;
        }
        .quick-stats {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .quick-stat {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }
        .quick-stat svg {
          color: var(--primary-500);
        }
        .quick-stat-value {
          font-weight: 600;
          font-size: var(--text-lg);
          color: var(--text-primary);
        }
        .quick-stat-label {
          font-size: var(--text-sm);
          color: var(--text-tertiary);
        }
        @media (max-width: 1024px) {
          .detail-grid {
            grid-template-columns: 1fr;
          }
          .detail-sidebar {
            order: 1;
          }
          .detail-main {
            order: 2;
          }
        }
        @media (max-width: 768px) {
          .institution-header-content {
            flex-direction: column;
            text-align: center;
            align-items: center;
          }
          .institution-title {
            font-size: var(--text-2xl);
          }
          .institution-description-full {
            font-size: var(--text-base);
          }
          .institution-meta {
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

export default InstitutionDetailPage;
