import { Shield, Target, Eye, Users, Scale, Heart } from 'lucide-react';

const AboutPage = () => {
    return (
        <div className="about-page">
            <section className="about-header">
                <div className="container">
                    <div className="about-header-content">
                        <Scale size={64} />
                        <h1>Tentang Penilaian Rakyat</h1>
                        <p className="tagline">Platform Satire untuk Suara Demokrasi</p>
                    </div>
                </div>
            </section>

            <section className="about-content">
                <div className="container">
                    <div className="about-grid">
                        <div className="about-main">
                            <div className="about-section">
                                <h2>Apa Itu Penilaian Rakyat?</h2>
                                <p>
                                    <strong>Penilaian Rakyat</strong> adalah platform satire yang memungkinkan warga negara
                                    untuk menyuarakan pendapat mereka tentang kinerja lembaga-lembaga pemerintahan Indonesia
                                    secara anonim dan bebas.
                                </p>
                                <p>
                                    Di sini, setiap suara memiliki nilai yang sama. Tidak ada privilege, tidak ada tekanan.
                                    Hanya suara rakyat yang jujur dan terbuka untuk Indonesia yang lebih baik.
                                </p>
                            </div>

                            <div className="about-section">
                                <h2>Misi Kami</h2>
                                <div className="mission-grid">
                                    <div className="mission-card">
                                        <Target className="mission-icon" size={32} />
                                        <h3>Transparansi</h3>
                                        <p>Mendorong keterbukaan informasi dan akuntabilitas lembaga pemerintahan melalui partisipasi publik.</p>
                                    </div>
                                    <div className="mission-card">
                                        <Eye className="mission-icon" size={32} />
                                        <h3>Pengawasan</h3>
                                        <p>Menjadi mata dan telinga rakyat dalam mengawasi kinerja pemerintah dan lembaga negara.</p>
                                    </div>
                                    <div className="mission-card">
                                        <Users className="mission-icon" size={32} />
                                        <h3>Partisipasi</h3>
                                        <p>Memberikan ruang bagi seluruh warga negara untuk berpartisipasi dalam demokrasi.</p>
                                    </div>
                                    <div className="mission-card">
                                        <Heart className="mission-icon" size={32} />
                                        <h3>Keadilan</h3>
                                        <p>Memperjuangkan keadilan sosial melalui kritik konstruktif dan dialog terbuka.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="about-section">
                                <h2>Bagaimana Cara Kerjanya?</h2>
                                <div className="how-it-works">
                                    <div className="step"><span className="step-number">1</span><div><h4>Pilih Lembaga</h4><p>Jelajahi dan pilih lembaga pemerintahan yang ingin Anda nilai.</p></div></div>
                                    <div className="step"><span className="step-number">2</span><div><h4>Berikan Rating</h4><p>Beri rating 1-5 bintang berdasarkan kinerja menurut Anda.</p></div></div>
                                    <div className="step"><span className="step-number">3</span><div><h4>Tulis Komentar</h4><p>Sampaikan kritik, saran, atau pendapat Anda secara anonim.</p></div></div>
                                    <div className="step"><span className="step-number">4</span><div><h4>Suara Tercatat</h4><p>Penilaian Anda tercatat dan berkontribusi pada statistik keseluruhan.</p></div></div>
                                </div>
                            </div>
                        </div>

                        <div className="about-sidebar">
                            <div className="disclaimer-card">
                                <Shield className="disclaimer-icon" size={32} />
                                <h3>⚠️ DISCLAIMER</h3>
                                <p>Website ini adalah <strong>PARODI SATIRE</strong> yang dibuat untuk tujuan:</p>
                                <ul>
                                    <li>Hiburan dan kritik sosial</li>
                                    <li>Edukasi tentang pentingnya transparansi pemerintahan</li>
                                    <li>Mendorong partisipasi demokratis</li>
                                </ul>
                                <p className="disclaimer-note">
                                    Website ini <strong>TIDAK</strong> berafiliasi dengan pemerintah atau lembaga negara manapun.
                                    Semua rating dan komentar merupakan opini anonim pengguna dan tidak mencerminkan kinerja
                                    aktual lembaga yang dinilai.
                                </p>
                            </div>

                            <div className="privacy-card">
                                <h3>🔒 Privasi Anda</h3>
                                <p>Kami menjamin keamanan dan privasi Anda:</p>
                                <ul>
                                    <li>✅ 100% Anonim</li>
                                    <li>✅ Tidak ada tracking</li>
                                    <li>✅ Tidak ada login required</li>
                                    <li>✅ Tidak ada data pribadi</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="cta-section">
                <div className="container">
                    <div className="cta-content">
                        <h2>Siap Menyuarakan Pendapat Anda?</h2>
                        <p>Bergabunglah dengan ribuan warga lainnya dalam menyuarakan aspirasi untuk Indonesia yang lebih baik.</p>
                        <a href="/" className="btn btn-primary btn-lg">Mulai Menilai Sekarang</a>
                    </div>
                </div>
            </section>

            <style>{`
        .about-header{background:linear-gradient(135deg,var(--primary-900),var(--primary-800));color:#fff;padding:var(--space-16) 0;text-align:center}
        .about-header-content svg{margin-bottom:var(--space-4)}
        .about-header h1{font-family:var(--font-serif);font-size:var(--text-5xl);color:#fff;margin-bottom:var(--space-2)}
        .tagline{font-size:var(--text-xl);opacity:.9}
        .about-content{padding:var(--space-16) 0}
        .about-grid{display:grid;grid-template-columns:1fr 350px;gap:var(--space-10);align-items:start}
        .about-section{margin-bottom:var(--space-12)}
        .about-section h2{font-family:var(--font-serif);font-size:var(--text-2xl);margin-bottom:var(--space-6);padding-bottom:var(--space-3);border-bottom:2px solid var(--primary-100)}
        .about-section p{color:var(--text-secondary);line-height:1.8;margin-bottom:var(--space-4)}
        .mission-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:var(--space-4)}
        .mission-card{background:var(--neutral-50);border:1px solid var(--border);border-radius:var(--radius-xl);padding:var(--space-6);text-align:center}
        .mission-icon{color:var(--primary-600);margin-bottom:var(--space-3)}
        .mission-card h3{font-size:var(--text-lg);margin-bottom:var(--space-2)}
        .mission-card p{font-size:var(--text-sm);color:var(--text-secondary);margin:0}
        .how-it-works{display:flex;flex-direction:column;gap:var(--space-4)}
        .step{display:flex;gap:var(--space-4);align-items:start}
        .step-number{width:40px;height:40px;background:var(--primary-600);color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;flex-shrink:0}
        .step h4{margin:0 0 var(--space-1) 0}
        .step p{margin:0;color:var(--text-secondary);font-size:var(--text-sm)}
        .disclaimer-card{background:linear-gradient(135deg,#fef2f2,#fff);border:2px solid var(--secondary-200);border-radius:var(--radius-xl);padding:var(--space-6);margin-bottom:var(--space-6)}
        .disclaimer-icon{color:var(--secondary-600);margin-bottom:var(--space-3)}
        .disclaimer-card h3{color:var(--secondary-700);margin-bottom:var(--space-4)}
        .disclaimer-card ul{margin:var(--space-4) 0;padding-left:var(--space-5)}
        .disclaimer-card li{margin-bottom:var(--space-2);color:var(--text-secondary)}
        .disclaimer-note{font-size:var(--text-sm);color:var(--secondary-700);background:var(--secondary-50);padding:var(--space-3);border-radius:var(--radius-md);margin-top:var(--space-4)}
        .privacy-card{background:linear-gradient(135deg,#f0fdf4,#fff);border:2px solid #86efac;border-radius:var(--radius-xl);padding:var(--space-6)}
        .privacy-card h3{color:#166534;margin-bottom:var(--space-4)}
        .privacy-card ul{list-style:none;padding:0}
        .privacy-card li{margin-bottom:var(--space-2)}
        .cta-section{background:var(--primary-900);color:#fff;padding:var(--space-16) 0;text-align:center}
        .cta-content h2{font-family:var(--font-serif);font-size:var(--text-3xl);color:#fff;margin-bottom:var(--space-4)}
        .cta-content p{opacity:.9;margin-bottom:var(--space-6);max-width:500px;margin-left:auto;margin-right:auto}
        @media(max-width:1024px){.about-grid{grid-template-columns:1fr}.about-sidebar{order:-1}}
        @media(max-width:768px){.about-header h1{font-size:var(--text-3xl)}.mission-grid{grid-template-columns:1fr}}
      `}</style>
        </div>
    );
};

export default AboutPage;
