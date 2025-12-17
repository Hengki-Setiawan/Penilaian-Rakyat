import { useState } from 'react';
import { Send, User, CheckCircle, Image, X, Clock } from 'lucide-react';
import { addComment } from '../lib/api';
import type { Comment } from '../types';

interface CommentSectionProps {
  institutionId: string;
  comments: Comment[];
  onCommentAdded?: (comment: Comment) => void;
}

const CommentSection = ({ institutionId, comments, onCommentAdded }: CommentSectionProps) => {
  const [newComment, setNewComment] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Baru saja';
    if (diffMins < 60) return `${diffMins} menit lalu`;
    if (diffHours < 24) return `${diffHours} jam lalu`;
    if (diffDays < 7) return `${diffDays} hari lalu`;

    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const comment = await addComment(institutionId, newComment.trim(), imageUrl || undefined);

      if (onCommentAdded) {
        onCommentAdded(comment);
      }

      setNewComment('');
      setImageUrl('');
      setShowImageInput(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Only show verified comments to public
  const verifiedComments = comments.filter(c => c.is_verified);

  return (
    <section className="comment-section">
      <h3 className="section-title">
        Komentar Rakyat
        <span className="comment-count">{verifiedComments.length}</span>
      </h3>

      {/* Comment Form */}
      <form onSubmit={handleSubmit} className="comment-form">
        <div className="form-header">
          <div className="anonymous-badge">
            <User size={16} />
            <span>Warga Anonim</span>
          </div>
          <span className="privacy-note">Identitas Anda dilindungi</span>
        </div>

        <textarea
          className="form-textarea"
          placeholder="Tuliskan kritik, saran, atau pendapat Anda tentang lembaga ini... (Anonim & Rahasia)"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          maxLength={500}
          rows={4}
        />

        {/* Image URL Input */}
        {showImageInput && (
          <div className="image-input-container">
            <input
              type="url"
              className="form-input"
              placeholder="Masukkan URL gambar (contoh: https://imgur.com/...)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            {imageUrl && (
              <div className="image-preview">
                <img src={imageUrl} alt="Preview" onError={(e) => e.currentTarget.style.display = 'none'} />
                <button type="button" className="remove-image" onClick={() => setImageUrl('')}>
                  <X size={16} />
                </button>
              </div>
            )}
            <p className="image-note">
              ⚠️ Komentar dengan gambar memerlukan verifikasi admin sebelum ditampilkan
            </p>
          </div>
        )}

        <div className="form-footer">
          <div className="form-actions-left">
            <span className="char-count">{newComment.length}/500</span>
            <button
              type="button"
              className={`btn-icon ${showImageInput ? 'active' : ''}`}
              onClick={() => setShowImageInput(!showImageInput)}
              title="Tambah gambar"
            >
              <Image size={18} />
            </button>
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!newComment.trim() || isSubmitting}
          >
            {isSubmitting ? (
              <span className="spinner-small" />
            ) : (
              <>
                <Send size={16} />
                Kirim Komentar
              </>
            )}
          </button>
        </div>
      </form>

      {/* Success Message */}
      {showSuccess && (
        <div className="success-message">
          <CheckCircle size={20} />
          <span>
            {imageUrl
              ? 'Komentar dikirim! Menunggu verifikasi admin karena ada gambar.'
              : 'Komentar Anda berhasil dikirim secara anonim!'
            }
          </span>
        </div>
      )}

      {/* Comments List */}
      <div className="comments-list">
        {verifiedComments.length === 0 ? (
          <div className="empty-comments">
            <p>Belum ada komentar. Jadilah yang pertama menyuarakan pendapat!</p>
          </div>
        ) : (
          verifiedComments.map((comment) => (
            <div key={comment.id} className="comment-card">
              <div className="comment-meta">
                <div className="comment-avatar">
                  <User size={16} />
                </div>
                <span className="comment-author">Warga Anonim</span>
                <span className="comment-date">{formatDate(comment.created_at)}</span>
                {!comment.is_verified && (
                  <span className="pending-badge">
                    <Clock size={12} /> Menunggu verifikasi
                  </span>
                )}
              </div>
              <p className="comment-content">{comment.content}</p>
              {comment.image_url && comment.is_verified && (
                <div className="comment-image">
                  <img src={comment.image_url} alt="Lampiran" />
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <style>{`
        .comment-section { margin-top: var(--space-8); }
        .section-title { display: flex; align-items: center; gap: var(--space-3); margin-bottom: var(--space-6); font-family: var(--font-serif); font-size: var(--text-2xl); }
        .comment-count { background: var(--primary-100); color: var(--primary-700); font-size: var(--text-sm); font-weight: 600; padding: var(--space-1) var(--space-3); border-radius: var(--radius-full); }
        .comment-form { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: var(--space-6); margin-bottom: var(--space-6); }
        .form-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-4); }
        .anonymous-badge { display: flex; align-items: center; gap: var(--space-2); background: var(--neutral-100); padding: var(--space-2) var(--space-3); border-radius: var(--radius-full); font-size: var(--text-sm); font-weight: 500; color: var(--text-secondary); }
        .privacy-note { font-size: var(--text-xs); color: var(--green-600); }
        .image-input-container { margin-top: var(--space-4); padding: var(--space-4); background: var(--neutral-50); border-radius: var(--radius-lg); }
        .image-preview { position: relative; margin-top: var(--space-3); max-width: 200px; }
        .image-preview img { width: 100%; border-radius: var(--radius-lg); }
        .remove-image { position: absolute; top: -8px; right: -8px; background: #dc2626; color: white; border: none; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; cursor: pointer; }
        .image-note { font-size: var(--text-xs); color: var(--gold-600); margin-top: var(--space-2); margin-bottom: 0; }
        .form-footer { display: flex; justify-content: space-between; align-items: center; margin-top: var(--space-4); }
        .form-actions-left { display: flex; align-items: center; gap: var(--space-3); }
        .char-count { font-size: var(--text-sm); color: var(--text-tertiary); }
        .btn-icon { background: none; border: 1px solid var(--border); border-radius: var(--radius-md); padding: var(--space-2); cursor: pointer; color: var(--text-tertiary); transition: all 0.2s; }
        .btn-icon:hover, .btn-icon.active { background: var(--primary-100); border-color: var(--primary-300); color: var(--primary-600); }
        .success-message { display: flex; align-items: center; gap: var(--space-2); background: #dcfce7; color: #166534; padding: var(--space-4); border-radius: var(--radius-lg); margin-bottom: var(--space-6); animation: slideIn 0.3s ease; }
        .comments-list { display: flex; flex-direction: column; gap: var(--space-4); }
        .empty-comments { text-align: center; padding: var(--space-8); color: var(--text-tertiary); background: var(--neutral-50); border-radius: var(--radius-lg); }
        .comment-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: var(--space-4); }
        .comment-meta { display: flex; align-items: center; gap: var(--space-2); margin-bottom: var(--space-3); flex-wrap: wrap; }
        .comment-avatar { width: 28px; height: 28px; background: var(--neutral-100); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--text-tertiary); }
        .comment-author { font-weight: 500; font-size: var(--text-sm); }
        .comment-date { font-size: var(--text-xs); color: var(--text-tertiary); }
        .pending-badge { display: flex; align-items: center; gap: 4px; font-size: var(--text-xs); background: #fef3c7; color: #92400e; padding: 2px 8px; border-radius: var(--radius-full); }
        .comment-content { line-height: 1.6; margin-bottom: var(--space-3); }
        .comment-image { margin-top: var(--space-3); }
        .comment-image img { max-width: 100%; max-height: 300px; border-radius: var(--radius-lg); object-fit: cover; }
        .spinner-small { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes slideIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </section>
  );
};

export default CommentSection;
