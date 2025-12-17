import { useState, useMemo, useEffect } from 'react';
import { Search, Filter, TrendingUp, MessageSquare, Building2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import InstitutionCard from '../components/InstitutionCard';
import IndonesiaMap from '../components/IndonesiaMap';
import WeatherWidget from '../components/WeatherWidget';
import NewsTicker from '../components/NewsTicker';
import { getInstitutionsWithStats, getAllRatings, getAllComments } from '../lib/api';
import type { InstitutionCategory, InstitutionWithStats } from '../types';

type SortOption = 'rating' | 'comments' | 'name';

const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<InstitutionCategory | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('rating');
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
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredInstitutions = useMemo(() => {
    let result = [...institutions];

    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (inst) =>
          inst.name.toLowerCase().includes(query) ||
          inst.acronym.toLowerCase().includes(query) ||
          inst.description.toLowerCase().includes(query)
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      result = result.filter((inst) => inst.category === selectedCategory);
    }

    // Sort
    switch (sortBy) {
      case 'rating':
        result.sort((a, b) => b.rating_stats.average - a.rating_stats.average);
        break;
      case 'comments':
        result.sort((a, b) => b.comment_count - a.comment_count);
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return result;
  }, [institutions, searchQuery, selectedCategory, sortBy]);

  const stats = useMemo(() => ({
    totalInstitutions: institutions.length,
    totalRatings,
    totalComments,
    averageRating: institutions.length > 0
      ? (institutions.reduce((sum, inst) => sum + inst.rating_stats.average, 0) / institutions.length).toFixed(1)
      : '0.0',
  }), [institutions, totalRatings, totalComments]);

  const categories: { value: InstitutionCategory | 'all'; label: string }[] = [
    { value: 'all', label: 'Semua' },
    { value: 'eksekutif', label: 'Eksekutif' },
    { value: 'legislatif', label: 'Legislatif' },
    { value: 'yudikatif', label: 'Yudikatif' },
    { value: 'lembaga_negara', label: 'Lembaga Negara' },
    { value: 'kementerian', label: 'Kementerian' },
    { value: 'bumn', label: 'BUMN' },
  ];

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

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-badge">🏛️ Platform Penilaian Rakyat #1 Indonesia</div>
          <h1 className="hero-title">Suara Rakyat untuk Negeri</h1>
          <p className="hero-subtitle">
            Berikan penilaian dan komentar anonim Anda terhadap kinerja lembaga pemerintahan.
            Suara Anda penting untuk Indonesia yang lebih baik.
          </p>
          <div className="hero-cta">
            <Link to="/lembaga" className="btn btn-primary btn-lg">
              Mulai Menilai
              <ArrowRight size={20} />
            </Link>
            <Link to="/tentang" className="btn btn-secondary btn-lg">
              Pelajari Lebih Lanjut
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <Building2 className="stat-icon" size={32} />
              <div className="stat-value">{stats.totalInstitutions}</div>
              <div className="stat-label">Lembaga</div>
            </div>
            <div className="stat-card">
              <TrendingUp className="stat-icon" size={32} />
              <div className="stat-value">{stats.totalRatings.toLocaleString()}</div>
              <div className="stat-label">Total Rating</div>
            </div>
            <div className="stat-card">
              <MessageSquare className="stat-icon" size={32} />
              <div className="stat-value">{stats.totalComments}</div>
              <div className="stat-label">Komentar</div>
            </div>
            <div className="stat-card">
              <div className="stat-value-stars">⭐ {stats.averageRating}</div>
              <div className="stat-label">Rata-rata Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* News Ticker */}
      <section className="news-section">
        <div className="container">
          <NewsTicker />
        </div>
      </section>

      {/* Interactive Section */}
      <section className="interactive-section">
        <div className="container">
          <div className="interactive-grid">
            <div className="map-column">
              <IndonesiaMap />
            </div>
            <div className="sidebar-column">
              <WeatherWidget />
              <div className="quick-links">
                <h4>🔗 Akses Cepat</h4>
                <Link to="/tokoh" className="quick-link">👤 Nilai Tokoh Publik</Link>
                <Link to="/statistik" className="quick-link">📊 Lihat Statistik</Link>
                <Link to="/faq" className="quick-link">❓ FAQ</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="main-content">
        <div className="container">
          <div className="section-header">
            <h2>Lembaga Pemerintahan</h2>
            <p>Pilih lembaga untuk melihat detail dan memberikan penilaian Anda</p>
          </div>

          {/* Filters */}
          <div className="filters-container">
            <div className="search-bar">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                className="search-input"
                placeholder="Cari lembaga..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="filters-row">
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

              <div className="sort-group">
                <label>Urutkan:</label>
                <select
                  className="form-select sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                >
                  <option value="rating">Rating Tertinggi</option>
                  <option value="comments">Komentar Terbanyak</option>
                  <option value="name">Nama A-Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* Institution Grid */}
          <div className="institution-grid">
            {filteredInstitutions.length > 0 ? (
              filteredInstitutions.map((institution) => (
                <InstitutionCard key={institution.id} institution={institution} />
              ))
            ) : (
              <div className="empty-state">
                <Building2 size={48} className="empty-icon" />
                <h3>Tidak ada lembaga ditemukan</h3>
                <p>Coba ubah filter atau kata kunci pencarian Anda</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Suara Anda Penting!</h2>
            <p>
              Setiap rating dan komentar yang Anda berikan membantu membangun transparansi
              dan akuntabilitas pemerintahan Indonesia.
            </p>
            <div className="cta-features">
              <div className="cta-feature">
                <span className="feature-icon">🔒</span>
                <span>100% Anonim</span>
              </div>
              <div className="cta-feature">
                <span className="feature-icon">⚡</span>
                <span>Cepat & Mudah</span>
              </div>
              <div className="cta-feature">
                <span className="feature-icon">📊</span>
                <span>Data Transparan</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .home-page {
          min-height: 100vh;
        }
        .hero-cta {
          display: flex;
          gap: var(--space-4);
          justify-content: center;
          flex-wrap: wrap;
        }
        .stats-section {
          margin-top: -60px;
          position: relative;
          z-index: 10;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-6);
        }
        .stat-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-xl);
          padding: var(--space-6);
          text-align: center;
          box-shadow: var(--shadow-lg);
        }
        .stat-icon {
          color: var(--primary-600);
          margin-bottom: var(--space-3);
        }
        .stat-value {
          font-family: var(--font-serif);
          font-size: var(--text-3xl);
          font-weight: 700;
          color: var(--primary-700);
        }
        .stat-value-stars {
          font-size: var(--text-3xl);
          font-weight: 700;
          color: var(--gold-600);
        }
        .main-content {
          padding: var(--space-16) 0;
        }
        .section-header {
          text-align: center;
          margin-bottom: var(--space-10);
        }
        .section-header h2 {
          font-family: var(--font-serif);
          font-size: var(--text-4xl);
          margin-bottom: var(--space-2);
        }
        .section-header p {
          color: var(--text-secondary);
          font-size: var(--text-lg);
        }
        .filters-container {
          margin-bottom: var(--space-8);
        }
        .search-bar {
          position: relative;
          max-width: 500px;
          margin: 0 auto var(--space-6);
        }
        .filters-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: var(--space-6);
          flex-wrap: wrap;
        }
        .filter-group {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          flex-wrap: wrap;
        }
        .filter-group svg {
          color: var(--text-secondary);
        }
        .filter-group > span {
          font-weight: 500;
          color: var(--text-secondary);
        }
        .sort-group {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }
        .sort-group label {
          font-weight: 500;
          color: var(--text-secondary);
        }
        .sort-select {
          width: auto;
          min-width: 180px;
        }
        .institution-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-6);
        }
        .empty-state {
          grid-column: 1 / -1;
          text-align: center;
          padding: var(--space-16);
        }
        .empty-icon {
          color: var(--neutral-400);
          margin-bottom: var(--space-4);
        }
        .empty-state h3 {
          font-size: var(--text-xl);
          margin-bottom: var(--space-2);
        }
        .empty-state p {
          color: var(--text-secondary);
        }
        .cta-section {
          background: linear-gradient(135deg, var(--primary-900), var(--primary-800));
          color: white;
          padding: var(--space-16) 0;
        }
        .cta-content {
          text-align: center;
          max-width: 700px;
          margin: 0 auto;
        }
        .cta-content h2 {
          font-family: var(--font-serif);
          font-size: var(--text-3xl);
          margin-bottom: var(--space-4);
          color: white;
        }
        .cta-content p {
          font-size: var(--text-lg);
          opacity: 0.9;
          margin-bottom: var(--space-8);
        }
        .cta-features {
          display: flex;
          justify-content: center;
          gap: var(--space-8);
          flex-wrap: wrap;
        }
        .cta-feature {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-weight: 500;
        }
        .feature-icon {
          font-size: 1.5rem;
        }
        
        /* Interactive Section Styles */
        .news-section { padding: var(--space-4) 0; }
        .interactive-section { padding: var(--space-8) 0; background: var(--neutral-50); }
        .interactive-grid { display: grid; grid-template-columns: 2fr 1fr; gap: var(--space-6); }
        .map-column { min-height: 400px; }
        .sidebar-column { display: flex; flex-direction: column; gap: var(--space-4); }
        .quick-links { background: var(--surface); border-radius: var(--radius-xl); padding: var(--space-5); box-shadow: var(--shadow-sm); }
        .quick-links h4 { margin-bottom: var(--space-4); font-size: var(--text-lg); }
        .quick-link { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-3); background: var(--neutral-50); border-radius: var(--radius-lg); margin-bottom: var(--space-2); text-decoration: none; color: var(--text-primary); transition: all 0.2s; }
        .quick-link:hover { background: var(--primary-50); color: var(--primary-700); transform: translateX(4px); }
        
        @media (max-width: 1024px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .institution-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .interactive-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 768px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .institution-grid {
            grid-template-columns: 1fr;
          }
          .filters-row {
            flex-direction: column;
          }
          .filter-pills {
            flex-wrap: wrap;
          }
          .cta-features {
            flex-direction: column;
            align-items: center;
          }
        }
      `}</style>
    </div>
  );
};

export default HomePage;
