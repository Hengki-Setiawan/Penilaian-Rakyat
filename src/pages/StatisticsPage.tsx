import { useState, useEffect, useMemo } from 'react';
import { BarChart3, TrendingUp, Award, AlertTriangle } from 'lucide-react';
import StarRating from '../components/StarRating';
import { getInstitutionsWithStats, getAllRatings, getAllComments } from '../lib/api';
import type { InstitutionCategory, InstitutionWithStats } from '../types';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '../types';

const StatisticsPage = () => {
    const [institutions, setInstitutions] = useState<InstitutionWithStats[]>([]);
    const [totalRatings, setTotalRatings] = useState(0);
    const [totalComments, setTotalComments] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const [insts, ratings, comments] = await Promise.all([
                    getInstitutionsWithStats(),
                    getAllRatings(),
                    getAllComments(),
                ]);
                setInstitutions(insts);
                setTotalRatings(ratings.length);
                setTotalComments(comments.length);
            } catch (error) {
                console.error('Error loading statistics:', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const stats = useMemo(() => {
        if (institutions.length === 0) {
            return {
                totalRatings: 0,
                totalComments: 0,
                avgRating: 0,
                totalInstitutions: 0,
                topRated: [],
                lowestRated: [],
                mostCommented: [],
                categoryStats: {} as Record<InstitutionCategory, { count: number; avgRating: number; totalRatings: number }>,
            };
        }

        const avgRating = institutions.reduce((sum, inst) => sum + inst.rating_stats.average, 0) / institutions.length;

        const sortedByRating = [...institutions].sort((a, b) => b.rating_stats.average - a.rating_stats.average);
        const topRated = sortedByRating.slice(0, 5);
        const lowestRated = sortedByRating.slice(-5).reverse();
        const mostCommented = [...institutions].sort((a, b) => b.comment_count - a.comment_count).slice(0, 5);

        const categoryStats: Record<InstitutionCategory, { count: number; avgRating: number; totalRatings: number }> = {
            eksekutif: { count: 0, avgRating: 0, totalRatings: 0 },
            legislatif: { count: 0, avgRating: 0, totalRatings: 0 },
            yudikatif: { count: 0, avgRating: 0, totalRatings: 0 },
            lembaga_negara: { count: 0, avgRating: 0, totalRatings: 0 },
            kementerian: { count: 0, avgRating: 0, totalRatings: 0 },
            bumn: { count: 0, avgRating: 0, totalRatings: 0 },
        };

        institutions.forEach(inst => {
            categoryStats[inst.category].count++;
            categoryStats[inst.category].avgRating += inst.rating_stats.average;
            categoryStats[inst.category].totalRatings += inst.rating_stats.total;
        });

        Object.keys(categoryStats).forEach(key => {
            const cat = key as InstitutionCategory;
            if (categoryStats[cat].count > 0) categoryStats[cat].avgRating /= categoryStats[cat].count;
        });

        return { totalRatings, totalComments, avgRating, totalInstitutions: institutions.length, topRated, lowestRated, mostCommented, categoryStats };
    }, [institutions, totalRatings, totalComments]);

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Memuat statistik...</p>
                <style>{`
                    .loading-container { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 60vh; gap: var(--space-4); }
                    .spinner { width: 48px; height: 48px; border: 4px solid var(--neutral-200); border-top-color: var(--primary-600); border-radius: 50%; animation: spin 1s linear infinite; }
                    @keyframes spin { to { transform: rotate(360deg); } }
                `}</style>
            </div>
        );
    }

    return (
        <div className="statistics-page">
            <section className="stats-header">
                <div className="container">
                    <div className="stats-header-content">
                        <BarChart3 size={48} />
                        <div>
                            <h1>Statistik Penilaian</h1>
                            <p>Analisis komprehensif penilaian rakyat terhadap lembaga pemerintahan</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="stats-overview">
                <div className="container">
                    <div className="overview-grid">
                        <div className="overview-card primary"><div className="overview-icon"><TrendingUp size={32} /></div><div><div className="overview-value">{stats.totalRatings.toLocaleString()}</div><div className="overview-label">Total Rating</div></div></div>
                        <div className="overview-card secondary"><div className="overview-icon">💬</div><div><div className="overview-value">{stats.totalComments}</div><div className="overview-label">Total Komentar</div></div></div>
                        <div className="overview-card gold"><div className="overview-icon">⭐</div><div><div className="overview-value">{stats.avgRating.toFixed(2)}</div><div className="overview-label">Rata-rata Rating</div></div></div>
                        <div className="overview-card"><div className="overview-icon">🏛️</div><div><div className="overview-value">{stats.totalInstitutions}</div><div className="overview-label">Lembaga</div></div></div>
                    </div>
                </div>
            </section>

            <section className="stats-content">
                <div className="container">
                    <div className="stats-grid">
                        <div className="card">
                            <div className="card-header"><h3><Award size={20} className="success-icon" /> Rating Tertinggi</h3></div>
                            <div className="card-body">
                                {stats.topRated.map((inst, i) => (
                                    <div key={inst.id} className="ranking-item">
                                        <span className="rank success">{i + 1}</span>
                                        <div className="rank-info"><strong>{inst.acronym}</strong><small>{inst.name}</small></div>
                                        <div className="rank-rating"><StarRating rating={inst.rating_stats.average} size={14} /><span>{inst.rating_stats.average.toFixed(1)}</span></div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="card">
                            <div className="card-header"><h3><AlertTriangle size={20} className="danger-icon" /> Rating Terendah</h3></div>
                            <div className="card-body">
                                {stats.lowestRated.map((inst, i) => (
                                    <div key={inst.id} className="ranking-item">
                                        <span className="rank danger">{stats.totalInstitutions - i}</span>
                                        <div className="rank-info"><strong>{inst.acronym}</strong><small>{inst.name}</small></div>
                                        <div className="rank-rating"><StarRating rating={inst.rating_stats.average} size={14} /><span>{inst.rating_stats.average.toFixed(1)}</span></div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="card full-width">
                            <div className="card-header"><h3><BarChart3 size={20} /> Statistik per Kategori</h3></div>
                            <div className="card-body">
                                {Object.entries(stats.categoryStats).filter(([_, d]) => d.count > 0).map(([cat, data]) => (
                                    <div key={cat} className="category-row">
                                        <span className="cat-badge" style={{ background: `${CATEGORY_COLORS[cat as InstitutionCategory]}20`, color: CATEGORY_COLORS[cat as InstitutionCategory] }}>{CATEGORY_LABELS[cat as InstitutionCategory]}</span>
                                        <div className="cat-bar"><div style={{ width: `${(data.avgRating / 5) * 100}%`, background: CATEGORY_COLORS[cat as InstitutionCategory] }} /></div>
                                        <span className="cat-avg">{data.avgRating.toFixed(1)}</span>
                                        <span className="cat-meta">{data.count} lembaga</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <style>{`
        .stats-header{background:linear-gradient(135deg,var(--primary-900),var(--primary-800));color:#fff;padding:var(--space-12) 0}
        .stats-header-content{display:flex;align-items:center;gap:var(--space-6)}
        .stats-header h1{font-family:var(--font-serif);font-size:var(--text-4xl);color:#fff;margin-bottom:var(--space-2)}
        .stats-header p{opacity:.9;font-size:var(--text-lg)}
        .stats-overview{margin-top:-40px;position:relative;z-index:10;margin-bottom:var(--space-12)}
        .overview-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:var(--space-6)}
        .overview-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-xl);padding:var(--space-6);display:flex;align-items:center;gap:var(--space-4);box-shadow:var(--shadow-lg)}
        .overview-card.primary{background:linear-gradient(135deg,var(--primary-600),var(--primary-700));color:#fff;border:none}
        .overview-card.secondary{background:linear-gradient(135deg,#7c3aed,#6d28d9);color:#fff;border:none}
        .overview-card.gold{background:linear-gradient(135deg,var(--gold-500),var(--gold-600));color:#fff;border:none}
        .overview-icon{font-size:2rem}
        .overview-value{font-family:var(--font-serif);font-size:var(--text-3xl);font-weight:700}
        .overview-label{font-size:var(--text-sm);opacity:.9}
        .stats-content{padding-bottom:var(--space-16)}
        .stats-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:var(--space-6)}
        .card.full-width{grid-column:span 2}
        .card-header h3{display:flex;align-items:center;gap:var(--space-2);font-size:var(--text-lg);margin:0}
        .success-icon{color:var(--green-600)}.danger-icon{color:var(--secondary-600)}
        .ranking-item{display:flex;align-items:center;gap:var(--space-3);padding:var(--space-3);background:var(--neutral-50);border-radius:var(--radius-lg);margin-bottom:var(--space-2)}
        .rank{width:28px;height:28px;display:flex;align-items:center;justify-content:center;border-radius:50%;font-weight:600;font-size:var(--text-sm)}
        .rank.success{background:var(--green-100);color:var(--green-700)}
        .rank.danger{background:var(--secondary-100);color:var(--secondary-700)}
        .rank-info{flex:1}.rank-info strong{display:block}.rank-info small{color:var(--text-tertiary);font-size:var(--text-xs)}
        .rank-rating{display:flex;align-items:center;gap:var(--space-2)}.rank-rating span{font-weight:600;color:var(--gold-600)}
        .category-row{display:grid;grid-template-columns:140px 1fr 50px 80px;align-items:center;gap:var(--space-4);margin-bottom:var(--space-3)}
        .cat-badge{font-size:var(--text-sm);font-weight:600;padding:var(--space-2) var(--space-3);border-radius:var(--radius-lg);text-align:center}
        .cat-bar{flex:1;height:12px;background:var(--neutral-100);border-radius:var(--radius-full);overflow:hidden}
        .cat-bar div{height:100%;border-radius:var(--radius-full)}
        .cat-avg{font-weight:600}.cat-meta{font-size:var(--text-xs);color:var(--text-tertiary);text-align:right}
        @media(max-width:1024px){.overview-grid{grid-template-columns:repeat(2,1fr)}.stats-grid{grid-template-columns:1fr}.card.full-width{grid-column:span 1}}
        @media(max-width:768px){.stats-header-content{flex-direction:column;text-align:center}.category-row{grid-template-columns:1fr;gap:var(--space-2)}}
      `}</style>
        </div>
    );
};

export default StatisticsPage;
