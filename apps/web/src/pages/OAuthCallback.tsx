import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { routes } from '../lib/routes';
import { useAuthStore } from '../store/authStore';
import { api } from '../lib/api';

export function OAuthCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const setAuth = useAuthStore(state => state.setAuth);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const code = params.get('code');
    const error = params.get('error');

    if (error) {
      navigate(`/login?error=${error}`);
      return;
    }

    if (!code) {
      navigate('/login?error=oauth_failed_no_token_received');
      return;
    }

    const loadProfile = async () => {
      try {
        // Troca o código de uso único pelos tokens (eles nunca passam pela URL).
        const exchange = await api.post('/auth/oauth/exchange', { code });
        const { accessToken, refreshToken } = exchange.data;
        const response = await api.get('/auth/me', {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        const user = response.data;
        setAuth(user, accessToken, refreshToken || '');
        
        if (false) {
          navigate('/onboarding'); // Replace with actual onboarding route if exists
        } else {
          navigate(routes.dashboard());
        }
      } catch (e: any) {
        console.error('Error in OAuthCallback:', e?.response?.status);
        navigate('/login?error=oauth_failed_profile_load');
      }
    };
    
    loadProfile();
  }, [location, navigate, setAuth]);

  return (
    <div className="app auth-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div className="terminal-header" style={{ marginBottom: 20 }}>G-CANVAS :: AUTH</div>
      <div style={{ color: 'var(--text-1)' }}>PROCESSANDO...</div>
    </div>
  );
}
