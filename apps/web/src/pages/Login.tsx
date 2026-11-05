import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { routes } from '../lib/routes';
import { useAuthStore } from '../store/authStore';
import { api } from '../lib/api';
import { loginSchema } from '@gcanvas/shared';
import { GoogleButton } from '../components/GoogleButton';
import { Logo } from '../components/Logo';
import { Button } from '../components/Button';

export function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const errParam = params.get('error');
    if (errParam) {
      setError(`Erro de autenticação: ${errParam}`);
    }
  }, [location.search]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = loginSchema.parse({ email, senha });
      const response = await api.post('/auth/login', data);
      
      setAuth(response.data.user, response.data.accessToken, response.data.refreshToken);
      navigate(routes.dashboard());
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

  return (
    <div className="app auth-container">
      <div className="auth-box">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '40px' }}>
          <Logo variant="full" size={32} color="var(--text-1)" />
        </div>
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
            <GoogleButton />
            
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              color: 'var(--text-3)', 
              fontSize: '11px',
              margin: '12px 0'
            }}>
              <div style={{ flex: 1, height: '1px', backgroundColor: 'rgba(255,255,255,0.1)' }} />
              <span style={{ padding: '0 8px' }}>ou continue com e-mail</span>
              <div style={{ flex: 1, height: '1px', backgroundColor: 'rgba(255,255,255,0.1)' }} />
            </div>

            <Button type="submit" variant="primary" disabled={loading} style={{ width: '100%' }}>
              {loading ? 'PROCESSANDO...' : 'ENTRAR'}
            </Button>
          </div>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '11px' }}>
          Não possui conta? <Link to={routes.registro()}>Cadastre-se</Link>
        </div>
      </div>
    </div>
  );
}
