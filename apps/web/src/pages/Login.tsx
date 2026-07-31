import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { api } from '../lib/api';
import { loginSchema } from '@gcanvas/shared';

export function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = loginSchema.parse({ email, senha });
      const response = await api.post('/auth/login', data);
      
      setAuth(response.data.user, response.data.accessToken, response.data.refreshToken);
      navigate('/dashboard');
    } catch (err: any) {
      if (err.issues) {
        setError(err.issues[0].message);
      } else {
        setError(err.response?.data?.error?.message || 'Erro ao realizar login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = () => {
    window.location.href = `${api.defaults.baseURL}/auth/oauth/google`;
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="terminal-header">G-CANVAS :: AUTH</div>
        <h2 style={{ marginBottom: '24px' }}>Acesse sua conta</h2>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <div className="error-text">{error}</div>}

          <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button type="submit" className="primary" disabled={loading} style={{ width: '100%' }}>
              {loading ? 'PROCESSANDO...' : 'ENTRAR'}
            </button>
            <button type="button" onClick={handleGoogleAuth} style={{ width: '100%' }}>
              CONTINUAR COM GOOGLE
            </button>
          </div>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '11px' }}>
          Não possui conta? <Link to="/register">Cadastre-se</Link>
        </div>
      </div>
    </div>
  );
}
