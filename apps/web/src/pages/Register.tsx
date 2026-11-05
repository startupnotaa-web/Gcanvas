import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { routes } from '../lib/routes';
import { useAuthStore } from '../store/authStore';
import { api } from '../lib/api';
import { UserPerfil, registerSchema } from '@gcanvas/shared';
import { GoogleButton } from '../components/GoogleButton';
import { Logo } from '../components/Logo';
import { Button } from '../components/Button';

export function Register() {
  const [step, setStep] = useState(1);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [perfil, setPerfil] = useState<UserPerfil>(UserPerfil.EMPREENDEDOR);
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();

  const handleNext = () => {
    if (step === 1) {
      if (!nome || !email || !senha) {
        setError('Preencha todos os campos.');
        return;
      }
      if (senha.length < 6) {
        setError('A senha deve ter pelo menos 6 caracteres.');
        return;
      }
      setError('');
      setStep(2);
    }
  };

  const handleRegister = async () => {
    setError('');
    setLoading(true);

    try {
      const data = registerSchema.parse({ nome, email, senha, perfil });
      const response = await api.post('/auth/register', data);
      
      setAuth(response.data.user, response.data.accessToken, response.data.refreshToken);
      setStep(3); // Success Screen
    } catch (err: any) {
      if (err.issues) {
        setError(err.issues[0].message);
      } else {
        setError(err.response?.data?.error?.message || 'Erro ao realizar cadastro');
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
        <div className="terminal-header">G-CANVAS :: REGISTRO [PASSO {step}/3]</div>
        
        {step === 1 && (
          <>
            <h2 style={{ marginBottom: '24px' }}>Dados Básicos</h2>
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

            <div className="form-group">
              <label className="form-label">Nome Completo</label>
              <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome" />
            </div>
            <div className="form-group">
              <label className="form-label">E-mail</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" />
            </div>
            <div className="form-group">
              <label className="form-label">Senha</label>
              <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="••••••••" />
            </div>
            {error && <div className="error-text">{error}</div>}
            <Button onClick={handleNext} variant="primary" style={{ width: '100%', marginTop: '12px' }}>
              PROXIMO PASSO
            </Button>
            <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '11px' }}>
              Já possui conta? <Link to={routes.login()}>Faça Login</Link>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 style={{ marginBottom: '24px' }}>Qual é o seu perfil?</h2>
            <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {Object.values(UserPerfil).map((p) => (
                <Button
                  key={p}
                  type="button"
                  variant={perfil === p ? 'primary' : 'default'}
                  onClick={() => setPerfil(p)}
                >
                  {p}
                </Button>
              ))}
            </div>
            {error && <div className="error-text">{error}</div>}
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <Button onClick={() => setStep(1)} style={{ flex: 1 }}>VOLTAR</Button>
              <Button onClick={handleRegister} variant="primary" style={{ flex: 1 }} disabled={loading}>
                {loading ? 'AGUARDE...' : 'FINALIZAR'}
              </Button>
            </div>
          </>
        )}

        {step === 3 && (
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ marginBottom: '16px', color: 'var(--text-1)' }}>Cadastro Concluído!</h2>
            <p style={{ color: 'var(--text-3)', marginBottom: '32px' }}>Sua conta foi criada com sucesso.</p>
            <Button onClick={() => navigate(routes.dashboard())} variant="primary" style={{ width: '100%' }}>
              IR PARA O DASHBOARD
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
