import { useState, useEffect } from 'react';
import { Newspaper, ExternalLink, RefreshCw } from 'lucide-react';

interface NewsItem {
    title: string;
    url: string;
    source: string;
}

// Mock Indonesian government news (since free news APIs often don't have Indonesian content)
const mockNewsData: NewsItem[] = [
    { title: 'Presiden Resmikan Proyek Infrastruktur Baru di IKN', url: '#', source: 'Kompas' },
    { title: 'DPR Sahkan RUU Anggaran 2025', url: '#', source: 'Detik' },
    { title: 'Menteri Keuangan: Ekonomi Indonesia Tumbuh 5.1%', url: '#', source: 'CNN Indonesia' },
    { title: 'KPK Tetapkan Tersangka Baru Kasus Korupsi', url: '#', source: 'Tempo' },
    { title: 'Pemerintah Luncurkan Program Bantuan Sosial Baru', url: '#', source: 'Republika' },
    { title: 'MA Tolak Kasasi Terdakwa Korupsi Bansos', url: '#', source: 'Tribun' },
    { title: 'Kemendikbud Umumkan Kurikulum Merdeka 2.0', url: '#', source: 'Antara' },
    { title: 'BPS: Inflasi Desember Terkendali di 2.8%', url: '#', source: 'Bisnis.com' },
];

const NewsTicker = () => {
    const [news, setNews] = useState<NewsItem[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate API fetch
        setTimeout(() => {
            setNews(mockNewsData);
            setLoading(false);
        }, 500);
    }, []);

    useEffect(() => {
        if (news.length === 0) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % news.length);
        }, 5000);

        return () => clearInterval(interval);
    }, [news]);

    if (loading) {
        return (
            <div className="news-ticker loading">
                <RefreshCw size={16} className="spinning" />
                <span>Memuat berita...</span>
            </div>
        );
    }

    const currentNews = news[currentIndex];

    return (
        <div className="news-ticker">
            <div className="ticker-badge">
                <Newspaper size={14} />
                <span>BERITA</span>
            </div>
            <div className="ticker-content">
                <a href={currentNews.url} className="ticker-link">
                    {currentNews.title}
                    <ExternalLink size={12} />
                </a>
                <span className="ticker-source">{currentNews.source}</span>
            </div>
            <div className="ticker-dots">
                {news.map((_, i) => (
                    <button
                        key={i}
                        className={`dot ${i === currentIndex ? 'active' : ''}`}
                        onClick={() => setCurrentIndex(i)}
                    />
                ))}
            </div>

            <style>{`
        .news-ticker { display: flex; align-items: center; gap: var(--space-3); background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: var(--space-3) var(--space-4); overflow: hidden; }
        .news-ticker.loading { justify-content: center; color: var(--text-tertiary); }
        .ticker-badge { display: flex; align-items: center; gap: var(--space-1); background: #dc2626; color: white; padding: 4px 8px; border-radius: var(--radius-md); font-size: var(--text-xs); font-weight: 700; flex-shrink: 0; animation: pulse 2s infinite; }
        .ticker-content { flex: 1; display: flex; align-items: center; gap: var(--space-3); min-width: 0; }
        .ticker-link { display: flex; align-items: center; gap: var(--space-2); color: var(--text-primary); text-decoration: none; font-size: var(--text-sm); font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color 0.2s; }
        .ticker-link:hover { color: var(--primary-600); }
        .ticker-source { font-size: var(--text-xs); color: var(--text-tertiary); flex-shrink: 0; }
        .ticker-dots { display: flex; gap: 4px; flex-shrink: 0; }
        .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--neutral-300); border: none; cursor: pointer; padding: 0; transition: all 0.2s; }
        .dot.active { background: var(--primary-600); width: 16px; border-radius: 3px; }
        .spinning { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.8; } }
        @media (max-width: 640px) {
          .ticker-content { flex-direction: column; align-items: flex-start; gap: var(--space-1); }
          .ticker-link { white-space: normal; }
        }
      `}</style>
        </div>
    );
};

export default NewsTicker;
