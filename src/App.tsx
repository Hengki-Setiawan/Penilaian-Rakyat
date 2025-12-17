import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import InstitutionDetailPage from './pages/InstitutionDetailPage';
import StatisticsPage from './pages/StatisticsPage';
import AboutPage from './pages/AboutPage';
import PublicFiguresPage from './pages/PublicFiguresPage';
import FAQPage from './pages/FAQPage';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminInstitutions from './pages/admin/AdminInstitutions';
import AdminPublicFigures from './pages/admin/AdminPublicFigures';
import AdminRatings from './pages/admin/AdminRatings';
import AdminComments from './pages/admin/AdminComments';
import AdminLayout, { AdminProvider } from './components/admin/AdminLayout';
import { initializeDatabase, seedInstitutions, seedPublicFigures, seedAdmin, isTursoConfigured } from './lib/turso';
import './index.css';

// Error Boundary Component
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', textAlign: 'center', color: 'red' }}>
          <h1>Oops! Something went wrong.</h1>
          <pre style={{ textAlign: 'left', background: '#fee', padding: '20px' }}>
            {this.state.error?.message}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

// Database initialization component
const DatabaseInitializer = ({ children }: { children: ReactNode }) => {
  const [initialized, setInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      if (!isTursoConfigured()) {
        console.log('⚠️ Turso not configured, using demo mode');
        setInitialized(true);
        return;
      }

      try {
        console.log('🔧 Initializing Turso database...');
        await initializeDatabase();
        await seedInstitutions();
        await seedPublicFigures();
        await seedAdmin();
        console.log('✅ Database ready!');
        setInitialized(true);
      } catch (err) {
        console.error('❌ Database initialization failed:', err);
        setError('Failed to initialize database. Using demo mode.');
        setInitialized(true);
      }
    };

    init();
  }, []);

  if (!initialized) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        gap: '16px'
      }}>
        <div style={{
          width: '48px',
          height: '48px',
          border: '4px solid #e5e7eb',
          borderTopColor: '#1e40af',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <p>Menginisialisasi database...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    console.warn(error);
  }

  return <>{children}</>;
};

// Public layout wrapper
const PublicLayout = ({ children }: { children: ReactNode }) => (
  <div className="app">
    <Header />
    <main className="main-content">
      {children}
    </main>
    <Footer />
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <DatabaseInitializer>
        <Router>
          <AdminProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
              <Route path="/lembaga" element={<PublicLayout><HomePage /></PublicLayout>} />
              <Route path="/lembaga/:id" element={<PublicLayout><InstitutionDetailPage /></PublicLayout>} />
              <Route path="/tokoh" element={<PublicLayout><PublicFiguresPage /></PublicLayout>} />
              <Route path="/tokoh/:id" element={<PublicLayout><InstitutionDetailPage /></PublicLayout>} />
              <Route path="/statistik" element={<PublicLayout><StatisticsPage /></PublicLayout>} />
              <Route path="/tentang" element={<PublicLayout><AboutPage /></PublicLayout>} />
              <Route path="/faq" element={<PublicLayout><FAQPage /></PublicLayout>} />

              {/* Admin Routes */}
              <Route path="/admin" element={<AdminLogin />} />
              <Route path="/admin/dashboard" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
              <Route path="/admin/institutions" element={<AdminLayout><AdminInstitutions /></AdminLayout>} />
              <Route path="/admin/public-figures" element={<AdminLayout><AdminPublicFigures /></AdminLayout>} />
              <Route path="/admin/ratings" element={<AdminLayout><AdminRatings /></AdminLayout>} />
              <Route path="/admin/comments" element={<AdminLayout><AdminComments /></AdminLayout>} />
            </Routes>
          </AdminProvider>
        </Router>
      </DatabaseInitializer>
    </ErrorBoundary>
  );
}

export default App;
