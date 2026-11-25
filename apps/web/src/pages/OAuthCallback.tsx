import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { routes } from '../lib/routes';
import { useAuthStore } from '../store/authStore';
import { api } from '../lib/api';
import { AuthShell } from '../components/AuthShell';
import { tomarDestino } from '../lib/destino';
import { HexLoader } from '../components/HexLoader';

export function OAuthCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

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
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        setAuth(response.data, accessToken, refreshToken || '');
        navigate(tomarDestino() ?? routes.dashboard());
      } catch (e: any) {
        console.error('Error in OAuthCallback:', e?.response?.status);
        navigate('/login?error=oauth_failed_profile_load');
      }
    };

    loadProfile();
  }, [location, navigate, setAuth]);

  return (
    <AuthShell title="Entrando…" lede="Estamos confirmando seu acesso com o Google. Leva alguns segundos." center>
      <HexLoader size={40} label="Entrando…" />
    </AuthShell>
  );
}
