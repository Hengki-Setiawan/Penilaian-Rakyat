import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Users, Star, MessageSquare, TrendingUp, AlertTriangle, Clock, ArrowRight } from 'lucide-react';
import { getInstitutions, getAllRatings, getAllComments } from '../../lib/api';
import { getPublicFigures, getAllCommentsWithDetails } from '../../lib/adminApi';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    institutions: 0,
    publicFigures: 0,
    ratings: 0,
    comments: 0,
    pendingComments: 0,
  });
  const [recentComments, setRecentComments] = useState<{ content: string; target: string; verified: boolean }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [institutions, publicFigures, ratings, comments, allCommentsDetails] = await Promise.all([
          getInstitutions(),
          getPublicFigures(),
          getAllRatings(),
          getAllComments(),
          getAllCommentsWithDetails(),
        ]);

        const pendingComments = allCommentsDetails.filter(c => !c.is_verified).length;

        setRecentComments(
          allCommentsDetails.slice(0, 5).map(c => ({
            content: c.content.substring(0, 60) + (c.content.length > 60 ? '...' : ''),
            target: c.target_name,
            verified: c.is_verified,
          }))
        );

        setStats({
          institutions: institutions.length,
          publicFigures: publicFigures.length,
          ratings: ratings.length,
          comments: comments.length,
          pendingComments,
        });
      } catch (error) {
        console.error('Error loading stats:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Memuat dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Stats Grid */}
      <div className="stats-grid">
        <Link to="/admin/institutions" className="stat-card clickable primary">
          <div className="stat-icon"><Building2 size={28} /></div>
          <div className="stat-info">
            <div className="stat-value">{stats.institutions}</div>
            <div className="stat-label">Lembaga</div>
          </div>
          <ArrowRight size={20} className="stat-arrow" />
        </Link>

        <Link to="/admin/public-figures" className="stat-card clickable purple">
          <div className="stat-icon"><Users size={28} /></div>
          <div className="stat-info">
            <div className="stat-value">{stats.publicFigures}</div>
            <div className="stat-label">Tokoh Publik</div>
          </div>
          <ArrowRight size={20} className="stat-arrow" />
        </Link>

        <Link to="/admin/ratings" className="stat-card clickable gold">
          <div className="stat-icon"><Star size={28} /></div>
          <div className="stat-info">
            <div className="stat-value">{stats.ratings}</div>
            <div className="stat-label">Total Rating</div>
          </div>
          <ArrowRight size={20} className="stat-arrow" />
        </Link>

        <Link to="/admin/comments" className="stat-card clickable">
          <div className="stat-icon"><MessageSquare size={28} /></div>
          <div className="stat-info">
            <div className="stat-value">{stats.comments}</div>
            <div className="stat-label">Total Komentar</div>
          </div>
          <ArrowRight size={20} className="stat-arrow" />
        </Link>
      </div>

      {/* Alerts */}
      {stats.pendingComments > 0 && (
        <Link to="/admin/comments" className="alert-card warning">
          <AlertTriangle size={24} />
          <div className="alert-content">
            <strong>{stats.pendingComments} Komentar Menunggu Verifikasi</strong>
            <p>Komentar dengan gambar perlu diverifikasi sebelum ditampilkan.</p>
          </div>
          <ArrowRight size={20} />
        </Link>
      )}

      {/* Quick Actions & Recent */}
      <div className="dashboard-grid">
        <div className="dashboard-section">
          <h3><TrendingUp size={18} /> Aksi Cepat</h3>
          <div className="quick-actions">
            <Link to="/admin/institutions" className="quick-btn">
              <Building2 size={20} />
              <span>Tambah Lembaga</span>
            </Link>
            <Link to="/admin/public-figures" className="quick-btn">
              <Users size={20} />
              <span>Tambah Tokoh</span>
            </Link>
            <Link to="/admin/comments" className="quick-btn highlight">
              <Clock size={20} />
              <span>Review Komentar ({stats.pendingComments})</span>
            </Link>
          </div>
        </div>

        <div className="dashboard-section">
          <h3><MessageSquare size={18} /> Komentar Terbaru</h3>
          <div className="recent-list">
            {recentComments.length === 0 ? (
              <p className="empty-text">Belum ada komentar.</p>
            ) : (
              recentComments.map((c, i) => (
                <div key={i} className="recent-item">
                  <div className="recent-content">
                    <span className="recent-target">{c.target}</span>
                    <p>{c.content}</p>
                  </div>
                  <span className={`status-dot ${c.verified ? 'verified' : 'pending'}`} title={c.verified ? 'Terverifikasi' : 'Pending'}></span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <style>{`
        .admin-dashboard { display: flex; flex-direction: column; gap: var(--space-6); }
        
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-4); }
        .stat-card { background: white; border-radius: var(--radius-xl); padding: var(--space-5); display: flex; align-items: center; gap: var(--space-4); box-shadow: var(--shadow-sm); transition: all 0.2s; text-decoration: none; color: inherit; }
        .stat-card.clickable:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
        .stat-card.primary { background: linear-gradient(135deg, var(--primary-600), var(--primary-700)); color: white; }
        .stat-card.purple { background: linear-gradient(135deg, #7c3aed, #6d28d9); color: white; }
        .stat-card.gold { background: linear-gradient(135deg, var(--gold-500), var(--gold-600)); color: white; }
        .stat-icon { opacity: 0.9; }
        .stat-info { flex: 1; }
        .stat-value { font-size: var(--text-2xl); font-weight: 700; }
        .stat-label { font-size: var(--text-sm); opacity: 0.9; }
        .stat-arrow { opacity: 0.5; }
        
        .alert-card { display: flex; align-items: center; gap: var(--space-4); padding: var(--space-4) var(--space-6); border-radius: var(--radius-lg); text-decoration: none; color: inherit; transition: all 0.2s; }
        .alert-card.warning { background: linear-gradient(to right, #fef3c7, #fef9c3); color: #92400e; border-left: 4px solid var(--gold-500); }
        .alert-card:hover { transform: translateX(4px); }
        .alert-content { flex: 1; }
        .alert-content p { margin: 0; font-size: var(--text-sm); opacity: 0.8; }
        
        .dashboard-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-6); }
        .dashboard-section { background: white; border-radius: var(--radius-xl); padding: var(--space-6); box-shadow: var(--shadow-sm); }
        .dashboard-section h3 { display: flex; align-items: center; gap: var(--space-2); font-size: var(--text-lg); margin-bottom: var(--space-4); color: var(--primary-700); }
        
        .quick-actions { display: flex; flex-direction: column; gap: var(--space-3); }
        .quick-btn { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-4); background: var(--neutral-50); border-radius: var(--radius-lg); text-decoration: none; color: var(--text-primary); transition: all 0.2s; }
        .quick-btn:hover { background: var(--primary-50); color: var(--primary-700); transform: translateX(4px); }
        .quick-btn.highlight { background: #fef3c7; color: #92400e; }
        .quick-btn.highlight:hover { background: #fde68a; }
        
        .recent-list { display: flex; flex-direction: column; gap: var(--space-3); }
        .recent-item { display: flex; align-items: flex-start; gap: var(--space-3); padding: var(--space-3); background: var(--neutral-50); border-radius: var(--radius-lg); }
        .recent-content { flex: 1; }
        .recent-target { font-size: var(--text-xs); font-weight: 600; color: var(--primary-600); }
        .recent-content p { margin: 4px 0 0; font-size: var(--text-sm); color: var(--text-secondary); }
        .status-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; margin-top: 6px; }
        .status-dot.verified { background: var(--green-500); }
        .status-dot.pending { background: var(--gold-500); }
        .empty-text { color: var(--text-tertiary); font-size: var(--text-sm); text-align: center; padding: var(--space-4); }
        
        .loading-container { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 300px; gap: var(--space-4); }
        .spinner { width: 40px; height: 40px; border: 4px solid var(--neutral-200); border-top-color: var(--primary-600); border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        
        @media (max-width: 1024px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
          .dashboard-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .stats-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
