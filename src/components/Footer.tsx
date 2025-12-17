import { Link, useNavigate } from 'react-router-dom';
import { Scale, Github, Mail, Shield } from 'lucide-react';
import { useState } from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const navigate = useNavigate();
  const [clickCount, setClickCount] = useState(0);

  // Secret admin access: triple-click on copyright year
  const handleSecretClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);

    if (newCount >= 3) {
      navigate('/admin');
      setClickCount(0);
    }

    // Reset after 1 second if not enough clicks
    setTimeout(() => setClickCount(0), 1000);
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-brand-section">
            <div className="footer-logo">
              <Scale size={32} />
              <span className="footer-brand">PENILAIAN RAKYAT</span>
            </div>
            <p className="footer-description">
              Platform satire untuk menyuarakan pendapat rakyat tentang kinerja lembaga pemerintahan.
              Semua rating dan komentar bersifat anonim.
            </p>
            <div className="footer-social">
              <a href="#" className="social-link" aria-label="GitHub">
                <Github size={20} />
              </a>
              <a href="#" className="social-link" aria-label="Email">
                <Mail size={20} />
              </a>
            </div>
          </div>

          <div className="footer-links-section">
            <h4 className="footer-title">Navigasi</h4>
            <Link to="/" className="footer-link">Beranda</Link>
            <Link to="/lembaga" className="footer-link">Semua Lembaga</Link>
            <Link to="/tokoh" className="footer-link">Tokoh Publik</Link>
            <Link to="/statistik" className="footer-link">Statistik</Link>
            <Link to="/tentang" className="footer-link">Tentang Kami</Link>
          </div>

          <div className="footer-links-section">
            <h4 className="footer-title">Kategori</h4>
            <Link to="/lembaga?kategori=eksekutif" className="footer-link">Eksekutif</Link>
            <Link to="/lembaga?kategori=legislatif" className="footer-link">Legislatif</Link>
            <Link to="/lembaga?kategori=yudikatif" className="footer-link">Yudikatif</Link>
            <Link to="/lembaga?kategori=kementerian" className="footer-link">Kementerian</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-disclaimer">
            <Shield size={16} />
            <span>
              <strong>DISCLAIMER:</strong> Website ini adalah parodi satire untuk tujuan hiburan dan kritik sosial.
              Tidak berafiliasi dengan pemerintah manapun.
            </span>
          </div>
          <p className="footer-copyright">
            © <span onClick={handleSecretClick} style={{ cursor: 'default' }}>{currentYear}</span> Penilaian Rakyat. Dibuat dengan ❤️ untuk demokrasi Indonesia.
          </p>
        </div>
      </div>

      <style>{`
        .footer-brand-section {
          max-width: 350px;
        }
        .footer-logo {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          color: white;
          margin-bottom: var(--space-4);
        }
        .footer-description {
          font-size: var(--text-sm);
          line-height: 1.7;
          margin-bottom: var(--space-4);
        }
        .footer-social {
          display: flex;
          gap: var(--space-3);
        }
        .social-link {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255,255,255,0.1);
          border-radius: var(--radius-lg);
          color: var(--neutral-400);
          transition: all var(--transition-fast);
        }
        .social-link:hover {
          background: rgba(255,255,255,0.2);
          color: white;
        }
        .footer-links-section {
          display: flex;
          flex-direction: column;
        }
        .footer-disclaimer {
          display: flex;
          align-items: flex-start;
          gap: var(--space-2);
          background: rgba(255,255,255,0.05);
          padding: var(--space-4);
          border-radius: var(--radius-lg);
          margin-bottom: var(--space-4);
          font-size: var(--text-sm);
          line-height: 1.6;
        }
        .footer-disclaimer svg {
          flex-shrink: 0;
          margin-top: 2px;
          color: var(--gold-500);
        }
        .footer-copyright {
          font-size: var(--text-sm);
          text-align: center;
        }
        @media (max-width: 768px) {
          .footer-content {
            grid-template-columns: 1fr;
            gap: var(--space-8);
          }
          .footer-brand-section {
            max-width: 100%;
            text-align: center;
          }
          .footer-logo {
            justify-content: center;
          }
          .footer-social {
            justify-content: center;
          }
          .footer-links-section {
            text-align: center;
          }
        }
      `}</style>
    </footer>
  );
};

export default Footer;
