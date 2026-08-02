import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { api } from '../lib/api';
import { UserPerfil, registerSchema } from '@gcanvas/shared';
import { GoogleButton } from '../components/GoogleButton';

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
    <div className="auth-container">
      <div className="auth-box">
        <div className="terminal-header">G-CANVAS :: REGISTRO [PASSO {step}/3]</div>
        
        {step === 1 && (
          <>
            <h2 style={{ marginBottom: '24px' }}>Dados Básicos</h2>
            <GoogleButton />
            
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              color: 'var(--text-muted)', 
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
            <button onClick={handleNext} className="primary" style={{ width: '100%', marginTop: '12px' }}>
              PROXIMO PASSO
            </button>
            <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '11px' }}>
              Já possui conta? <Link to="/login">Faça Login</Link>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 style={{ marginBottom: '24px' }}>Qual é o seu perfil?</h2>
            <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {Object.values(UserPerfil).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={perfil === p ? 'primary' : ''}
                  onClick={() => setPerfil(p)}
                >
                  {p}
                </button>
              ))}
            </div>
            {error && <div className="error-text">{error}</div>}
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button onClick={() => setStep(1)} style={{ flex: 1 }}>VOLTAR</button>
              <button onClick={handleRegister} className="primary" style={{ flex: 1 }} disabled={loading}>
                {loading ? 'AGUARDE...' : 'FINALIZAR'}
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ marginBottom: '16px', color: 'var(--ac)' }}>Cadastro Concluído!</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>Sua conta foi criada com sucesso.</p>
            <button onClick={() => navigate('/dashboard')} className="primary" style={{ width: '100%' }}>
              IR PARA O DASHBOARD
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
