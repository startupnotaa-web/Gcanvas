import { useNavigate } from 'react-router-dom';
import { Button } from './Button';
import { routes } from '../lib/routes';

export function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="app" style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      minHeight: '60vh',
      textAlign: 'center',
      position: 'relative'
    }}>
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '400px',
        height: '400px',
        background: 'var(--gradient-brand-subtle)',
        clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
        opacity: 0.1,
        zIndex: 0
      }} />
      
      <div style={{ position: 'relative', zIndex: 1 }}>
        <h1 style={{ 
          fontFamily: 'Syne, sans-serif', 
          fontSize: '120px', 
          margin: 0, 
          lineHeight: 1,
          background: 'var(--gradient-brand)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          404
        </h1>
        <h2 style={{ color: 'var(--text-1)', marginBottom: '16px' }}>Página não encontrada</h2>
        <p style={{ color: 'var(--text-2)', maxWidth: '400px', margin: '0 auto 32px' }}>
          A rota que você tentou acessar não existe ou não foi implementada ainda.
        </p>
        
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
          <Button onClick={() => navigate(-1)} variant="ghost">
            Voltar
          </Button>
          <Button onClick={() => navigate(routes.dashboard())} variant="primary">
            Ir para o Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
