import { useState, useEffect, createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, Building2, Users, Star, MessageSquare,
    LogOut, Menu, X, Shield
} from 'lucide-react';

// Admin Auth Context
interface AdminContextType {
    isAuthenticated: boolean;
    login: (username: string, password: string) => Promise<boolean>;
    logout: () => void;
}

const AdminContext = createContext<AdminContextType | null>(null);

export const useAdmin = () => {
    const context = useContext(AdminContext);
    if (!context) throw new Error('useAdmin must be used within AdminProvider');
    return context;
};

export const AdminProvider = ({ children }: { children: ReactNode }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('admin_token');
        if (token) setIsAuthenticated(true);
    }, []);

    const login = async (username: string, password: string): Promise<boolean> => {
        // Import dynamically to avoid circular dependency
        const { verifyAdmin } = await import('../../lib/adminApi');
        const valid = await verifyAdmin(username, password);
        if (valid) {
            localStorage.setItem('admin_token', btoa(`${username}:${Date.now()}`));
            setIsAuthenticated(true);
        }
        return valid;
    };

    const logout = () => {
        localStorage.removeItem('admin_token');
        setIsAuthenticated(false);
    };

    return (
        <AdminContext.Provider value={{ isAuthenticated, login, logout }}>
            {children}
        </AdminContext.Provider>
    );
};

// Admin Layout
interface AdminLayoutProps {
    children: ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const location = useLocation();
    const navigate = useNavigate();
    const { logout, isAuthenticated } = useAdmin();

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/admin');
        }
    }, [isAuthenticated, navigate]);

    const menuItems = [
        { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/admin/institutions', icon: Building2, label: 'Lembaga' },
        { path: '/admin/public-figures', icon: Users, label: 'Tokoh Publik' },
        { path: '/admin/ratings', icon: Star, label: 'Ratings' },
        { path: '/admin/comments', icon: MessageSquare, label: 'Komentar' },
    ];

    const handleLogout = () => {
        logout();
        navigate('/admin');
    };

    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className="admin-layout">
            {/* Sidebar */}
            <aside className={`admin-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
                <div className="sidebar-header">
                    <Shield size={32} />
                    <span className="sidebar-title">Admin Panel</span>
                    <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
                        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>

                <nav className="sidebar-nav">
                    {menuItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                        >
                            <item.icon size={20} />
                            <span>{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <button className="logout-btn" onClick={handleLogout}>
                        <LogOut size={20} />
                        <span>Keluar</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="admin-main">
                <header className="admin-header">
                    <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
                        <Menu size={24} />
                    </button>
                    <h1 className="page-title">
                        {menuItems.find(item => item.path === location.pathname)?.label || 'Admin'}
                    </h1>
                    <Link to="/" className="back-to-site">← Kembali ke Website</Link>
                </header>
                <div className="admin-content">
                    {children}
                </div>
            </main>

            <style>{`
        .admin-layout {
          display: flex;
          min-height: 100vh;
          background: var(--neutral-100);
        }
        .admin-sidebar {
          width: 260px;
          background: var(--primary-900);
          color: white;
          display: flex;
          flex-direction: column;
          transition: width 0.3s;
        }
        .admin-sidebar.closed {
          width: 70px;
        }
        .admin-sidebar.closed .sidebar-title,
        .admin-sidebar.closed .nav-item span,
        .admin-sidebar.closed .logout-btn span {
          display: none;
        }
        .sidebar-header {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-6);
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        .sidebar-title {
          font-weight: 700;
          font-size: var(--text-lg);
          flex: 1;
        }
        .sidebar-toggle {
          background: none;
          border: none;
          color: white;
          cursor: pointer;
          padding: var(--space-2);
        }
        .sidebar-nav {
          flex: 1;
          padding: var(--space-4);
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }
        .nav-item {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-3) var(--space-4);
          border-radius: var(--radius-lg);
          color: rgba(255,255,255,0.7);
          text-decoration: none;
          transition: all 0.2s;
        }
        .nav-item:hover, .nav-item.active {
          background: rgba(255,255,255,0.1);
          color: white;
        }
        .nav-item.active {
          background: var(--primary-600);
        }
        .sidebar-footer {
          padding: var(--space-4);
          border-top: 1px solid rgba(255,255,255,0.1);
        }
        .logout-btn {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          width: 100%;
          padding: var(--space-3) var(--space-4);
          background: none;
          border: none;
          color: rgba(255,255,255,0.7);
          cursor: pointer;
          border-radius: var(--radius-lg);
        }
        .logout-btn:hover {
          background: rgba(255,255,255,0.1);
          color: white;
        }
        .admin-main {
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        .admin-header {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding: var(--space-4) var(--space-6);
          background: white;
          border-bottom: 1px solid var(--border);
        }
        .mobile-menu-btn {
          display: none;
          background: none;
          border: none;
          cursor: pointer;
        }
        .page-title {
          flex: 1;
          font-size: var(--text-xl);
          font-weight: 600;
        }
        .back-to-site {
          font-size: var(--text-sm);
          color: var(--primary-600);
        }
        .admin-content {
          flex: 1;
          padding: var(--space-6);
          overflow-y: auto;
        }
        @media (max-width: 768px) {
          .admin-sidebar {
            position: fixed;
            left: -260px;
            z-index: 100;
            height: 100vh;
          }
          .admin-sidebar.open {
            left: 0;
          }
          .mobile-menu-btn {
            display: block;
          }
        }
      `}</style>
        </div>
    );
};

export default AdminLayout;
