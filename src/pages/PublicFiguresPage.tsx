import { useState, useEffect, useMemo } from 'react';
import { Search, Filter, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getPublicFigures, getPublicFigureRatings, getPublicFigureComments } from '../lib/adminApi';
import StarRating from '../components/StarRating';
import type { PublicFigure, PublicFigureCategory, RatingStats } from '../types';
import { PUBLIC_FIGURE_LABELS, PUBLIC_FIGURE_COLORS } from '../types';

interface PublicFigureWithStats extends PublicFigure {
    rating_stats: RatingStats;
    comment_count: number;
}

const PublicFiguresPage = () => {
    const [figures, setFigures] = useState<PublicFigureWithStats[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<PublicFigureCategory | 'all'>('all');

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const figs = await getPublicFigures();
                const figsWithStats: PublicFigureWithStats[] = await Promise.all(
                    figs.map(async (fig) => {
                        const ratings = await getPublicFigureRatings(fig.id);
                        const comments = await getPublicFigureComments(fig.id);

                        const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
                        ratings.forEach(r => {
                            distribution[r.score as keyof typeof distribution]++;
                        });

                        const total = ratings.length;
                        const sum = ratings.reduce((acc, r) => acc + r.score, 0);
                        const average = total > 0 ? sum / total : 0;

                        return {
                            ...fig,
                            rating_stats: { average, total, distribution },
                            comment_count: comments.length,
                        };
                    })
                );
                setFigures(figsWithStats);
            } catch (error) {
                console.error('Error loading public figures:', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const filteredFigures = useMemo(() => {
        let result = [...figures];
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(f =>
                f.name.toLowerCase().includes(query) ||
                f.position.toLowerCase().includes(query)
            );
        }
        if (selectedCategory !== 'all') {
            result = result.filter(f => f.category === selectedCategory);
        }
        return result.sort((a, b) => b.rating_stats.average - a.rating_stats.average);
    }, [figures, searchQuery, selectedCategory]);

    const categories: { value: PublicFigureCategory | 'all'; label: string }[] = [
        { value: 'all', label: 'Semua' },
        ...Object.entries(PUBLIC_FIGURE_LABELS).map(([key, label]) => ({ value: key as PublicFigureCategory, label })),
    ];

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Memuat tokoh publik...</p>
                <style>{`
          .loading-container { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 60vh; gap: var(--space-4); }
          .spinner { width: 48px; height: 48px; border: 4px solid var(--neutral-200); border-top-color: var(--primary-600); border-radius: 50%; animation: spin 1s linear infinite; }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
            </div>
        );
    }

    return (
        <div className="public-figures-page">
            <section className="page-hero">
                <div className="container">
                    <div className="hero-icon"><Users size={48} /></div>
                    <h1>Tokoh Publik</h1>
                    <p>Berikan penilaian Anda terhadap tokoh-tokoh publik Indonesia</p>
                </div>
            </section>

            <section className="main-content">
                <div className="container">
                    <div className="filters-container">
                        <div className="search-bar">
                            <Search className="search-icon" size={20} />
                            <input
                                type="text"
                                className="search-input"
                                placeholder="Cari tokoh publik..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <div className="filter-group">
                            <Filter size={16} />
                            <span>Kategori:</span>
                            <div className="filter-pills">
                                {categories.map((cat) => (
                                    <button
                                        key={cat.value}
                                        className={`filter-pill ${selectedCategory === cat.value ? 'active' : ''}`}
                                        onClick={() => setSelectedCategory(cat.value)}
                                    >
                                        {cat.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="figures-grid">
                        {filteredFigures.length === 0 ? (
                            <div className="empty-state">
                                <Users size={48} />
                                <h3>Tidak ada tokoh publik ditemukan</h3>
                                <p>Coba ubah filter atau kata kunci pencarian Anda</p>
                            </div>
                        ) : (
                            filteredFigures.map((fig) => (
                                <Link to={`/tokoh/${fig.id}`} key={fig.id} className="figure-card">
                                    <div className="figure-avatar">
                                        {fig.image_url ? <img src={fig.image_url} alt={fig.name} /> : <span>👤</span>}
                                    </div>
                                    <div className="figure-info">
                                        <span className="category-badge" style={{ background: `${PUBLIC_FIGURE_COLORS[fig.category]}20`, color: PUBLIC_FIGURE_COLORS[fig.category] }}>
                                            {PUBLIC_FIGURE_LABELS[fig.category]}
                                        </span>
                                        <h3>{fig.name}</h3>
                                        <p className="position">{fig.position}</p>
                                        <div className="figure-stats">
                                            <StarRating rating={fig.rating_stats.average} size={16} />
                                            <span className="rating-text">{fig.rating_stats.average.toFixed(1)} ({fig.rating_stats.total})</span>
                                        </div>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </section>

            <style>{`
        .public-figures-page { min-height: 100vh; }
        .page-hero { background: linear-gradient(135deg, #7c3aed, #6d28d9); color: white; padding: var(--space-12) 0; text-align: center; }
        .hero-icon { margin-bottom: var(--space-4); opacity: 0.9; }
        .page-hero h1 { font-family: var(--font-serif); font-size: var(--text-4xl); margin-bottom: var(--space-2); color: white; }
        .page-hero p { opacity: 0.9; font-size: var(--text-lg); }
        .main-content { padding: var(--space-12) 0; }
        .filters-container { margin-bottom: var(--space-8); }
        .search-bar { position: relative; max-width: 400px; margin: 0 auto var(--space-6); }
        .filter-group { display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap; justify-content: center; }
        .filter-group svg { color: var(--text-secondary); }
        .filter-group > span { font-weight: 500; color: var(--text-secondary); }
        .figures-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-6); }
        .figure-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: var(--space-6); text-align: center; transition: all 0.2s; text-decoration: none; color: inherit; }
        .figure-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }
        .figure-avatar { width: 80px; height: 80px; border-radius: 50%; background: var(--neutral-100); margin: 0 auto var(--space-4); display: flex; align-items: center; justify-content: center; font-size: 2.5rem; overflow: hidden; }
        .figure-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .category-badge { display: inline-block; font-size: var(--text-xs); font-weight: 600; padding: var(--space-1) var(--space-3); border-radius: var(--radius-full); margin-bottom: var(--space-2); }
        .figure-info h3 { font-size: var(--text-lg); margin-bottom: var(--space-1); }
        .position { font-size: var(--text-sm); color: var(--text-secondary); margin-bottom: var(--space-3); }
        .figure-stats { display: flex; align-items: center; justify-content: center; gap: var(--space-2); }
        .rating-text { font-size: var(--text-sm); color: var(--gold-600); font-weight: 600; }
        .empty-state { grid-column: 1 / -1; text-align: center; padding: var(--space-16); color: var(--text-tertiary); }
        @media (max-width: 1024px) { .figures-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 768px) { .figures-grid { grid-template-columns: repeat(2, 1fr); } .filter-pills { flex-wrap: wrap; } }
        @media (max-width: 480px) { .figures-grid { grid-template-columns: 1fr; } }
      `}</style>
        </div>
    );
};

export default PublicFiguresPage;
