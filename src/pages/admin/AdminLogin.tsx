import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAdmin } from '../../components/admin/AdminLayout';

const AdminLogin = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { login, isAuthenticated } = useAdmin();

    // If already authenticated, redirect to dashboard
    if (isAuthenticated) {
        navigate('/admin/dashboard');
        return null;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const success = await login(username, password);
            if (success) {
                navigate('/admin/dashboard');
            } else {
                setError('Username atau password salah');
            }
        } catch {
            setError('Terjadi kesalahan. Silakan coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-login-page">
            <div className="login-container">
                <div className="login-header">
                    <div className="login-icon">
                        <Shield size={48} />
                    </div>
                    <h1>Admin Panel</h1>
                    <p>Penilaian Rakyat</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    {error && (
                        <div className="error-message">
                            <AlertCircle size={16} />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="username">Username</label>
                        <input
                            type="text"
                            id="username"
                            className="form-input"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Masukkan username"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <div className="password-input">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                id="password"
                                className="form-input"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Masukkan password"
                                required
                            />
                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg login-btn" disabled={loading}>
                        {loading ? 'Memverifikasi...' : 'Masuk'}
                    </button>
                </form>

                <div className="login-footer">
                    <a href="/">← Kembali ke Website</a>
                </div>
            </div>

            <style>{`
        .admin-login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, var(--primary-900), var(--primary-800));
          padding: var(--space-4);
        }
        .login-container {
          width: 100%;
          max-width: 400px;
          background: white;
          border-radius: var(--radius-xl);
          padding: var(--space-8);
          box-shadow: var(--shadow-xl);
        }
        .login-header {
          text-align: center;
          margin-bottom: var(--space-8);
        }
        .login-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 80px;
          height: 80px;
          background: linear-gradient(135deg, var(--primary-600), var(--primary-700));
          border-radius: var(--radius-xl);
          color: white;
          margin-bottom: var(--space-4);
        }
        .login-header h1 {
          font-family: var(--font-serif);
          font-size: var(--text-2xl);
          margin-bottom: var(--space-1);
        }
        .login-header p {
          color: var(--text-secondary);
        }
        .login-form {
          display: flex;
          flex-direction: column;
          gap: var(--space-5);
        }
        .error-message {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3) var(--space-4);
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: var(--radius-lg);
          color: #dc2626;
          font-size: var(--text-sm);
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }
        .form-group label {
          font-weight: 500;
          font-size: var(--text-sm);
        }
        .password-input {
          position: relative;
        }
        .password-input .form-input {
          padding-right: 48px;
        }
        .password-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: var(--text-tertiary);
          cursor: pointer;
        }
        .login-btn {
          width: 100%;
          margin-top: var(--space-2);
        }
        .login-footer {
          text-align: center;
          margin-top: var(--space-6);
          padding-top: var(--space-6);
          border-top: 1px solid var(--border);
        }
        .login-footer a {
          color: var(--text-secondary);
          font-size: var(--text-sm);
        }
        .login-footer a:hover {
          color: var(--primary-600);
        }
      `}</style>
        </div>
    );
};

export default AdminLogin;
