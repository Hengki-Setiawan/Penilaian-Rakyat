import { Link, useLocation } from 'react-router-dom';
import { Scale, Menu, X } from 'lucide-react';
import { useState } from 'react';

const Header = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  const navLinks = [
    { path: '/', label: 'Beranda' },
    { path: '/lembaga', label: 'Lembaga' },
    { path: '/tokoh', label: 'Tokoh Publik' },
    { path: '/statistik', label: 'Statistik' },
    { path: '/faq', label: 'FAQ' },
    { path: '/tentang', label: 'Tentang' },
  ];

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="logo">
            <div className="logo-icon">
              <Scale size={24} />
            </div>
            <div className="logo-text-container">
              <span className="logo-text">PENILAIAN RAKYAT</span>
              <span className="logo-subtitle">Suara Rakyat untuk Negeri</span>
            </div>
          </Link>

          <nav className="nav desktop-nav">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`nav-link ${isActive(link.path) ? 'active' : ''}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <nav className="mobile-nav">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`mobile-nav-link ${isActive(link.path) ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>

      <style>{`
        .logo-text-container {
          display: flex;
          flex-direction: column;
        }
        .logo-subtitle {
          font-size: 0.7rem;
          opacity: 0.7;
          font-family: var(--font-sans);
          font-weight: 400;
          letter-spacing: 0.05em;
        }
        .desktop-nav {
          display: flex;
        }
        .mobile-menu-btn {
          display: none;
          background: none;
          border: none;
          color: white;
          cursor: pointer;
          padding: 8px;
        }
        .mobile-nav {
          display: none;
          flex-direction: column;
          padding: var(--space-4) 0;
          border-top: 1px solid rgba(255,255,255,0.1);
          margin-top: var(--space-4);
        }
        .mobile-nav-link {
          color: rgba(255,255,255,0.8);
          padding: var(--space-3) 0;
          font-weight: 500;
          text-decoration: none;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        .mobile-nav-link:last-child {
          border-bottom: none;
        }
        .mobile-nav-link.active {
          color: white;
        }
        @media (max-width: 768px) {
          .desktop-nav {
            display: none;
          }
          .mobile-menu-btn {
            display: block;
          }
          .mobile-nav {
            display: flex;
          }
          .logo-text {
            font-size: 1rem;
          }
          .logo-subtitle {
            font-size: 0.6rem;
          }
        }
      `}</style>
    </header>
  );
};

export default Header;
