import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X, Search, Building2 } from 'lucide-react';
import { getInstitutions } from '../../lib/api';
import { createInstitution, updateInstitution, deleteInstitution } from '../../lib/adminApi';
import type { Institution, InstitutionCategory } from '../../types';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '../../types';

const AdminInstitutions = () => {
    const [institutions, setInstitutions] = useState<Institution[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        acronym: '',
        description: '',
        category: 'kementerian' as InstitutionCategory,
        logo_url: '',
    });

    useEffect(() => {
        loadInstitutions();
    }, []);

    const loadInstitutions = async () => {
        setLoading(true);
        try {
            const data = await getInstitutions();
            setInstitutions(data);
        } catch (error) {
            console.error('Error loading institutions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async () => {
        if (!formData.name || !formData.acronym) return;
        const newInst = await createInstitution(formData);
        setInstitutions(prev => [...prev, newInst]);
        setShowAddForm(false);
        resetForm();
    };

    const handleUpdate = async (id: string) => {
        await updateInstitution(id, formData);
        setInstitutions(prev => prev.map(i => i.id === id ? { ...i, ...formData } : i));
        setEditingId(null);
        resetForm();
    };

    const handleDelete = async (id: string) => {
        if (confirm('Hapus lembaga ini? Semua rating dan komentar terkait juga akan dihapus.')) {
            await deleteInstitution(id);
            setInstitutions(prev => prev.filter(i => i.id !== id));
        }
    };

    const startEdit = (inst: Institution) => {
        setEditingId(inst.id);
        setFormData({
            name: inst.name,
            acronym: inst.acronym,
            description: inst.description,
            category: inst.category,
            logo_url: inst.logo_url || '',
        });
    };

    const resetForm = () => {
        setFormData({ name: '', acronym: '', description: '', category: 'kementerian', logo_url: '' });
    };

    const filteredInstitutions = institutions.filter(i =>
        i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.acronym.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) {
        return <div className="loading-container"><div className="spinner"></div><p>Memuat lembaga...</p></div>;
    }

    return (
        <div className="admin-institutions">
            {/* Header */}
            <div className="page-header">
                <div className="header-left">
                    <div className="search-box">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Cari lembaga..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <span className="count-badge">{filteredInstitutions.length} lembaga</span>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
                    <Plus size={18} /> Tambah Lembaga
                </button>
            </div>

            {/* Add Form Modal */}
            {showAddForm && (
                <div className="modal-overlay" onClick={() => setShowAddForm(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3><Building2 size={20} /> Tambah Lembaga Baru</h3>
                            <button className="modal-close" onClick={() => { setShowAddForm(false); resetForm(); }}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Nama Lembaga *</label>
                                <input className="form-input" placeholder="contoh: Kementerian Keuangan" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Akronim *</label>
                                <input className="form-input" placeholder="contoh: Kemenkeu" value={formData.acronym} onChange={e => setFormData({ ...formData, acronym: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Kategori</label>
                                <select className="form-select" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value as InstitutionCategory })}>
                                    {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                                        <option key={key} value={key}>{label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Logo URL (opsional)</label>
                                <input className="form-input" placeholder="https://..." value={formData.logo_url} onChange={e => setFormData({ ...formData, logo_url: e.target.value })} />
                            </div>
                            <div className="form-group full-width">
                                <label>Deskripsi</label>
                                <textarea className="form-textarea" placeholder="Deskripsi singkat tentang lembaga..." value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} rows={3} />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => { setShowAddForm(false); resetForm(); }}>Batal</button>
                            <button className="btn btn-primary" onClick={handleAdd} disabled={!formData.name || !formData.acronym}>
                                <Save size={16} /> Simpan
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Institutions Grid */}
            <div className="institutions-grid">
                {filteredInstitutions.map((inst) => (
                    <div key={inst.id} className="institution-card">
                        {editingId === inst.id ? (
                            <div className="edit-form">
                                <input className="form-input" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Nama" />
                                <input className="form-input" value={formData.acronym} onChange={e => setFormData({ ...formData, acronym: e.target.value })} placeholder="Akronim" />
                                <select className="form-select" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value as InstitutionCategory })}>
                                    {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                                        <option key={key} value={key}>{label}</option>
                                    ))}
                                </select>
                                <textarea className="form-textarea" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Deskripsi" rows={2} />
                                <div className="edit-actions">
                                    <button className="btn btn-primary btn-sm" onClick={() => handleUpdate(inst.id)}><Save size={14} /> Simpan</button>
                                    <button className="btn btn-secondary btn-sm" onClick={() => { setEditingId(null); resetForm(); }}><X size={14} /> Batal</button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="card-header">
                                    <div className="inst-avatar">
                                        {inst.logo_url ? <img src={inst.logo_url} alt="" /> : <Building2 size={24} />}
                                    </div>
                                    <div className="card-actions">
                                        <button className="btn-icon" onClick={() => startEdit(inst)} title="Edit"><Edit2 size={16} /></button>
                                        <button className="btn-icon delete" onClick={() => handleDelete(inst.id)} title="Hapus"><Trash2 size={16} /></button>
                                    </div>
                                </div>
                                <span className="category-badge" style={{ background: `${CATEGORY_COLORS[inst.category]}20`, color: CATEGORY_COLORS[inst.category] }}>
                                    {CATEGORY_LABELS[inst.category]}
                                </span>
                                <h4 className="inst-name">{inst.name}</h4>
                                <span className="inst-acronym">{inst.acronym}</span>
                                <p className="inst-desc">{inst.description}</p>
                            </>
                        )}
                    </div>
                ))}
            </div>

            <style>{`
        .admin-institutions { display: flex; flex-direction: column; gap: var(--space-6); }
        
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
        
        .institutions-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: var(--space-4); }
        .institution-card { background: white; border-radius: var(--radius-xl); padding: var(--space-5); box-shadow: var(--shadow-sm); transition: all 0.2s; }
        .institution-card:hover { box-shadow: var(--shadow-md); }
        
        .card-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: var(--space-3); }
        .inst-avatar { width: 48px; height: 48px; background: var(--primary-100); border-radius: var(--radius-lg); display: flex; align-items: center; justify-content: center; color: var(--primary-600); overflow: hidden; }
        .inst-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .card-actions { display: flex; gap: var(--space-1); }
        .btn-icon { background: var(--neutral-100); border: none; border-radius: var(--radius-md); padding: var(--space-2); cursor: pointer; color: var(--text-secondary); transition: all 0.2s; }
        .btn-icon:hover { background: var(--primary-100); color: var(--primary-600); }
        .btn-icon.delete:hover { background: #fee2e2; color: #dc2626; }
        
        .category-badge { display: inline-block; font-size: var(--text-xs); font-weight: 600; padding: 4px 10px; border-radius: var(--radius-full); margin-bottom: var(--space-2); }
        .inst-name { font-size: var(--text-lg); font-weight: 600; margin-bottom: 2px; }
        .inst-acronym { font-size: var(--text-sm); color: var(--primary-600); font-weight: 500; }
        .inst-desc { font-size: var(--text-sm); color: var(--text-secondary); margin-top: var(--space-3); line-height: 1.5; }
        
        .edit-form { display: flex; flex-direction: column; gap: var(--space-3); }
        .edit-actions { display: flex; gap: var(--space-2); }
        .btn-sm { padding: var(--space-2) var(--space-3); font-size: var(--text-sm); }
        
        .loading-container { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 200px; gap: var(--space-4); }
        .spinner { width: 40px; height: 40px; border: 4px solid var(--neutral-200); border-top-color: var(--primary-600); border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        
        @media (max-width: 768px) {
          .form-grid { grid-template-columns: 1fr; }
          .form-group.full-width { grid-column: span 1; }
          .institutions-grid { grid-template-columns: 1fr; }
        }
      `}</style>
        </div>
    );
};

export default AdminInstitutions;
