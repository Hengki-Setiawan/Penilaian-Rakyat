import { useState, useEffect } from 'react';
import { Trash2, CheckCircle, Image, Clock, Eye, Search, Filter } from 'lucide-react';
import { getAllCommentsWithDetails, deleteComment, verifyComment } from '../../lib/adminApi';
import type { Comment } from '../../types';

type CommentWithDetails = Comment & { target_name: string; target_type: string };

const AdminComments = () => {
  const [comments, setComments] = useState<CommentWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'verified'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    loadComments();
  }, []);

  const loadComments = async () => {
    setLoading(true);
    try {
      const data = await getAllCommentsWithDetails();
      setComments(data);
    } catch (error) {
      console.error('Error loading comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id: string) => {
    await verifyComment(id);
    setComments(prev => prev.map(c => c.id === id ? { ...c, is_verified: true } : c));
  };

  const handleDelete = async (id: string) => {
    if (confirm('Hapus komentar ini secara permanen?')) {
      await deleteComment(id);
      setComments(prev => prev.filter(c => c.id !== id));
    }
  };

  const filteredComments = comments.filter(c => {
    const matchesFilter = filter === 'all' ? true :
      filter === 'pending' ? !c.is_verified : c.is_verified;
    const matchesSearch = searchQuery === '' ||
      c.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.target_name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const pendingCount = comments.filter(c => !c.is_verified).length;

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Memuat komentar...</p>
      </div>
    );
  }

  return (
    <div className="admin-comments">
      {/* Header Stats */}
      <div className="stats-row">
        <div className="stat-box">
          <span className="stat-number">{comments.length}</span>
          <span className="stat-label">Total Komentar</span>
        </div>
        <div className="stat-box warning">
          <span className="stat-number">{pendingCount}</span>
          <span className="stat-label">Menunggu Verifikasi</span>
        </div>
        <div className="stat-box success">
          <span className="stat-number">{comments.filter(c => c.is_verified).length}</span>
          <span className="stat-label">Terverifikasi</span>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Cari komentar..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-tabs">
          <button
            className={`tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            <Filter size={14} /> Semua
          </button>
          <button
            className={`tab pending ${filter === 'pending' ? 'active' : ''}`}
            onClick={() => setFilter('pending')}
          >
            <Clock size={14} /> Pending ({pendingCount})
          </button>
          <button
            className={`tab verified ${filter === 'verified' ? 'active' : ''}`}
            onClick={() => setFilter('verified')}
          >
            <CheckCircle size={14} /> Verified
          </button>
        </div>
      </div>

      {/* Comments Grid */}
      <div className="comments-grid">
        {filteredComments.length === 0 ? (
          <div className="empty-state">
            <p>Tidak ada komentar ditemukan.</p>
          </div>
        ) : (
          filteredComments.map((comment) => (
            <div key={comment.id} className={`comment-card ${!comment.is_verified ? 'pending' : ''}`}>
              <div className="card-header">
                <div className="target-info">
                  <span className="target-icon">{comment.target_type === 'institution' ? '🏛️' : '👤'}</span>
                  <span className="target-name">{comment.target_name}</span>
                </div>
                <div className={`status-badge ${comment.is_verified ? 'verified' : 'pending'}`}>
                  {comment.is_verified ? (
                    <><CheckCircle size={12} /> Verified</>
                  ) : (
                    <><Clock size={12} /> Pending</>
                  )}
                </div>
              </div>

              <p className="comment-text">{comment.content}</p>

              {comment.image_url && (
                <div className="image-attachment" onClick={() => setPreviewImage(comment.image_url || null)}>
                  <Image size={14} />
                  <span>Lihat Gambar Lampiran</span>
                  <Eye size={14} />
                </div>
              )}

              <div className="card-footer">
                <span className="comment-date">{formatDate(comment.created_at)}</span>
                <div className="card-actions">
                  {!comment.is_verified && (
                    <button className="btn-action verify" onClick={() => handleVerify(comment.id)}>
                      <CheckCircle size={16} /> Verifikasi
                    </button>
                  )}
                  <button className="btn-action delete" onClick={() => handleDelete(comment.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Image Preview Modal */}
      {previewImage && (
        <div className="modal-overlay" onClick={() => setPreviewImage(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setPreviewImage(null)}>×</button>
            <img src={previewImage} alt="Preview" />
          </div>
        </div>
      )}

      <style>{`
        .admin-comments { display: flex; flex-direction: column; gap: var(--space-6); }
        
        .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-4); }
        .stat-box { background: white; padding: var(--space-4); border-radius: var(--radius-lg); text-align: center; box-shadow: var(--shadow-sm); }
        .stat-box.warning { border-left: 4px solid var(--gold-500); }
        .stat-box.success { border-left: 4px solid var(--green-600); }
        .stat-number { display: block; font-size: var(--text-2xl); font-weight: 700; color: var(--primary-700); }
        .stat-label { font-size: var(--text-sm); color: var(--text-secondary); }
        
        .filters-bar { display: flex; gap: var(--space-4); align-items: center; flex-wrap: wrap; }
        .search-box { display: flex; align-items: center; gap: var(--space-2); background: white; padding: var(--space-2) var(--space-4); border-radius: var(--radius-lg); flex: 1; min-width: 200px; border: 1px solid var(--border); }
        .search-box input { border: none; outline: none; width: 100%; font-size: var(--text-sm); }
        .search-box svg { color: var(--text-tertiary); }
        
        .filter-tabs { display: flex; gap: var(--space-2); }
        .tab { display: flex; align-items: center; gap: var(--space-1); padding: var(--space-2) var(--space-3); background: white; border: 1px solid var(--border); border-radius: var(--radius-md); cursor: pointer; font-size: var(--text-sm); transition: all 0.2s; }
        .tab:hover { background: var(--neutral-50); }
        .tab.active { background: var(--primary-600); color: white; border-color: var(--primary-600); }
        .tab.pending.active { background: var(--gold-500); border-color: var(--gold-500); }
        .tab.verified.active { background: var(--green-600); border-color: var(--green-600); }
        
        .comments-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: var(--space-4); }
        .comment-card { background: white; border-radius: var(--radius-xl); padding: var(--space-4); box-shadow: var(--shadow-sm); display: flex; flex-direction: column; gap: var(--space-3); transition: all 0.2s; }
        .comment-card:hover { box-shadow: var(--shadow-md); }
        .comment-card.pending { border-left: 4px solid var(--gold-500); background: linear-gradient(to right, #fefce8, white); }
        
        .card-header { display: flex; justify-content: space-between; align-items: center; }
        .target-info { display: flex; align-items: center; gap: var(--space-2); }
        .target-icon { font-size: 1.2rem; }
        .target-name { font-weight: 600; color: var(--primary-700); font-size: var(--text-sm); }
        
        .status-badge { display: flex; align-items: center; gap: 4px; font-size: var(--text-xs); padding: 4px 8px; border-radius: var(--radius-full); font-weight: 500; }
        .status-badge.verified { background: #dcfce7; color: #166534; }
        .status-badge.pending { background: #fef3c7; color: #92400e; }
        
        .comment-text { font-size: var(--text-sm); line-height: 1.6; color: var(--text-primary); flex: 1; }
        
        .image-attachment { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-3); background: var(--primary-50); border-radius: var(--radius-md); cursor: pointer; font-size: var(--text-sm); color: var(--primary-600); transition: all 0.2s; }
        .image-attachment:hover { background: var(--primary-100); }
        
        .card-footer { display: flex; justify-content: space-between; align-items: center; padding-top: var(--space-3); border-top: 1px solid var(--border); }
        .comment-date { font-size: var(--text-xs); color: var(--text-tertiary); }
        .card-actions { display: flex; gap: var(--space-2); }
        
        .btn-action { display: flex; align-items: center; gap: var(--space-1); padding: var(--space-2) var(--space-3); border: none; border-radius: var(--radius-md); cursor: pointer; font-size: var(--text-xs); font-weight: 500; transition: all 0.2s; }
        .btn-action.verify { background: var(--green-100); color: var(--green-700); }
        .btn-action.verify:hover { background: var(--green-600); color: white; }
        .btn-action.delete { background: #fee2e2; color: #dc2626; }
        .btn-action.delete:hover { background: #dc2626; color: white; }
        
        .empty-state { grid-column: 1 / -1; text-align: center; padding: var(--space-8); background: white; border-radius: var(--radius-lg); color: var(--text-tertiary); }
        
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: var(--space-4); }
        .modal-content { position: relative; max-width: 90vw; max-height: 90vh; }
        .modal-content img { max-width: 100%; max-height: 85vh; border-radius: var(--radius-lg); }
        .modal-close { position: absolute; top: -40px; right: 0; background: none; border: none; color: white; font-size: 2rem; cursor: pointer; }
        
        .loading-container { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 300px; gap: var(--space-4); }
        .spinner { width: 40px; height: 40px; border: 4px solid var(--neutral-200); border-top-color: var(--primary-600); border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        
        @media (max-width: 768px) {
          .stats-row { grid-template-columns: 1fr; }
          .comments-grid { grid-template-columns: 1fr; }
          .filters-bar { flex-direction: column; align-items: stretch; }
          .filter-tabs { justify-content: center; }
        }
      `}</style>
    </div>
  );
};

export default AdminComments;
