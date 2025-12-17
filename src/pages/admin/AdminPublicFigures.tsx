import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X, Search, Users } from 'lucide-react';
import { getPublicFigures, createPublicFigure, updatePublicFigure, deletePublicFigure } from '../../lib/adminApi';
import type { PublicFigure, PublicFigureCategory } from '../../types';
import { PUBLIC_FIGURE_LABELS, PUBLIC_FIGURE_COLORS } from '../../types';

const AdminPublicFigures = () => {
    const [figures, setFigures] = useState<PublicFigure[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        position: '',
        description: '',
        category: 'pejabat' as PublicFigureCategory,
        image_url: '',
    });

    useEffect(() => {
        loadFigures();
    }, []);

    const loadFigures = async () => {
        setLoading(true);
        try {
            const data = await getPublicFigures();
            setFigures(data);
        } catch (error) {
            console.error('Error loading public figures:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async () => {
        if (!formData.name || !formData.position) return;
        const newFig = await createPublicFigure(formData);
        setFigures(prev => [...prev, newFig]);
        setShowAddForm(false);
        resetForm();
    };

    const handleUpdate = async (id: string) => {
        await updatePublicFigure(id, formData);
        setFigures(prev => prev.map(f => f.id === id ? { ...f, ...formData } : f));
        setEditingId(null);
        resetForm();
    };

    const handleDelete = async (id: string) => {
        if (confirm('Hapus tokoh publik ini? Semua rating dan komentar terkait juga akan dihapus.')) {
            await deletePublicFigure(id);
            setFigures(prev => prev.filter(f => f.id !== id));
        }
    };

    const startEdit = (fig: PublicFigure) => {
        setEditingId(fig.id);
        setFormData({
            name: fig.name,
            position: fig.position,
            description: fig.description,
            category: fig.category,
            image_url: fig.image_url || '',
        });
    };

    const resetForm = () => {
        setFormData({ name: '', position: '', description: '', category: 'pejabat', image_url: '' });
    };

    const filteredFigures = figures.filter(f =>
        f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.position.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) {
        return <div className="loading-container"><div className="spinner"></div><p>Memuat tokoh publik...</p></div>;
    }

    return (
        <div className="admin-figures">
            {/* Header */}
            <div className="page-header">
                <div className="header-left">
                    <div className="search-box">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Cari tokoh publik..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <span className="count-badge">{filteredFigures.length} tokoh</span>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
                    <Plus size={18} /> Tambah Tokoh
                </button>
            </div>

            {/* Add Form Modal */}
            {showAddForm && (
                <div className="modal-overlay" onClick={() => setShowAddForm(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3><Users size={20} /> Tambah Tokoh Publik Baru</h3>
                            <button className="modal-close" onClick={() => { setShowAddForm(false); resetForm(); }}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Nama *</label>
                                <input className="form-input" placeholder="contoh: Sri Mulyani" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Jabatan/Posisi *</label>
                                <input className="form-input" placeholder="contoh: Menteri Keuangan" value={formData.position} onChange={e => setFormData({ ...formData, position: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Kategori</label>
                                <select className="form-select" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value as PublicFigureCategory })}>
                                    {Object.entries(PUBLIC_FIGURE_LABELS).map(([key, label]) => (
                                        <option key={key} value={key}>{label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Foto URL (opsional)</label>
                                <input className="form-input" placeholder="https://..." value={formData.image_url} onChange={e => setFormData({ ...formData, image_url: e.target.value })} />
                            </div>
                            <div className="form-group full-width">
                                <label>Deskripsi</label>
                                <textarea className="form-textarea" placeholder="Deskripsi singkat..." value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} rows={3} />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => { setShowAddForm(false); resetForm(); }}>Batal</button>
                            <button className="btn btn-primary" onClick={handleAdd} disabled={!formData.name || !formData.position}>
                                <Save size={16} /> Simpan
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Figures Grid */}
            <div className="figures-grid">
                {filteredFigures.map((fig) => (
                    <div key={fig.id} className="figure-card">
                        {editingId === fig.id ? (
                            <div className="edit-form">
                                <input className="form-input" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Nama" />
                                <input className="form-input" value={formData.position} onChange={e => setFormData({ ...formData, position: e.target.value })} placeholder="Jabatan" />
                                <select className="form-select" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value as PublicFigureCategory })}>
                                    {Object.entries(PUBLIC_FIGURE_LABELS).map(([key, label]) => (
                                        <option key={key} value={key}>{label}</option>
                                    ))}
                                </select>
                                <input className="form-input" value={formData.image_url} onChange={e => setFormData({ ...formData, image_url: e.target.value })} placeholder="Foto URL" />
                                <textarea className="form-textarea" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Deskripsi" rows={2} />
                                <div className="edit-actions">
                                    <button className="btn btn-primary btn-sm" onClick={() => handleUpdate(fig.id)}><Save size={14} /> Simpan</button>
                                    <button className="btn btn-secondary btn-sm" onClick={() => { setEditingId(null); resetForm(); }}><X size={14} /> Batal</button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="card-header">
                                    <div className="fig-avatar">
                                        {fig.image_url ? <img src={fig.image_url} alt="" /> : <span>👤</span>}
                                    </div>
                                    <div className="card-actions">
                                        <button className="btn-icon" onClick={() => startEdit(fig)} title="Edit"><Edit2 size={16} /></button>
                                        <button className="btn-icon delete" onClick={() => handleDelete(fig.id)} title="Hapus"><Trash2 size={16} /></button>
                                    </div>
                                </div>
                                <span className="category-badge" style={{ background: `${PUBLIC_FIGURE_COLORS[fig.category]}20`, color: PUBLIC_FIGURE_COLORS[fig.category] }}>
                                    {PUBLIC_FIGURE_LABELS[fig.category]}
                                </span>
                                <h4 className="fig-name">{fig.name}</h4>
                                <span className="fig-position">{fig.position}</span>
                                <p className="fig-desc">{fig.description}</p>
                            </>
                        )}
                    </div>
                ))}
            </div>

            <style>{`
        .admin-figures { display: flex; flex-direction: column; gap: var(--space-6); }
        
        .page-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: var(--space-4); }
        .header-left { display: flex; align-items: center; gap: var(--space-4); }
        .search-box { display: flex; align-items: center; gap: var(--space-2); background: white; padding: var(--space-2) var(--space-4); border-radius: var(--radius-lg); border: 1px solid var(--border); min-width: 250px; }
        .search-box input { border: none; outline: none; width: 100%; }
        .search-box svg { color: var(--text-tertiary); }
        .count-badge { font-size: var(--text-sm); color: var(--text-secondary); background: white; padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); }
        
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: var(--space-4); }
        .modal-content { background: white; border-radius: var(--radius-xl); width: 100%; max-width: 600px; max-height: 90vh; overflow-y: auto; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: var(--space-5); border-bottom: 1px solid var(--border); }
        .modal-header h3 { display: flex; align-items: center; gap: var(--space-2); margin: 0; }
        .modal-close { background: none; border: none; cursor: pointer; color: var(--text-tertiary); }
        .modal-footer { display: flex; justify-content: flex-end; gap: var(--space-3); padding: var(--space-5); border-top: 1px solid var(--border); }
        
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); padding: var(--space-5); }
        .form-group { display: flex; flex-direction: column; gap: var(--space-2); }
        .form-group.full-width { grid-column: span 2; }
        .form-group label { font-size: var(--text-sm); font-weight: 500; color: var(--text-secondary); }
        
        .figures-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: var(--space-4); }
        .figure-card { background: white; border-radius: var(--radius-xl); padding: var(--space-5); box-shadow: var(--shadow-sm); transition: all 0.2s; }
        .figure-card:hover { box-shadow: var(--shadow-md); }
        
        .card-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: var(--space-3); }
        .fig-avatar { width: 56px; height: 56px; background: var(--neutral-100); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; overflow: hidden; }
        .fig-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .card-actions { display: flex; gap: var(--space-1); }
        .btn-icon { background: var(--neutral-100); border: none; border-radius: var(--radius-md); padding: var(--space-2); cursor: pointer; color: var(--text-secondary); transition: all 0.2s; }
        .btn-icon:hover { background: var(--primary-100); color: var(--primary-600); }
        .btn-icon.delete:hover { background: #fee2e2; color: #dc2626; }
        
        .category-badge { display: inline-block; font-size: var(--text-xs); font-weight: 600; padding: 4px 10px; border-radius: var(--radius-full); margin-bottom: var(--space-2); }
        .fig-name { font-size: var(--text-lg); font-weight: 600; margin-bottom: 2px; }
        .fig-position { font-size: var(--text-sm); color: var(--primary-600); font-weight: 500; }
        .fig-desc { font-size: var(--text-sm); color: var(--text-secondary); margin-top: var(--space-3); line-height: 1.5; }
        
        .edit-form { display: flex; flex-direction: column; gap: var(--space-3); }
        .edit-actions { display: flex; gap: var(--space-2); }
        .btn-sm { padding: var(--space-2) var(--space-3); font-size: var(--text-sm); }
        
        .loading-container { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 200px; gap: var(--space-4); }
        .spinner { width: 40px; height: 40px; border: 4px solid var(--neutral-200); border-top-color: var(--primary-600); border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        
        @media (max-width: 768px) {
          .form-grid { grid-template-columns: 1fr; }
          .form-group.full-width { grid-column: span 1; }
          .figures-grid { grid-template-columns: 1fr; }
        }
      `}</style>
        </div>
    );
};

export default AdminPublicFigures;
