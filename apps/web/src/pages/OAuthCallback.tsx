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
    const token = params.get('token');
    const refreshToken = params.get('refreshToken');
    const error = params.get('error');

    if (error) {
      navigate(`/login?error=${error}`);
      return;
    }

    if (!token) {
      navigate('/login?error=oauth_failed_no_token_received');
      return;
    }

    const loadProfile = async () => {
      try {
        console.log('Loading profile with token', token.substring(0, 10) + '...');
        const response = await api.get('/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const user = response.data;
        console.log('Profile loaded', user);
        setAuth(user, token, refreshToken || '');
        
        if (false) {
          navigate('/onboarding'); // Replace with actual onboarding route if exists
        } else {
          navigate(routes.dashboard());
        }
      } catch (e: any) {
        console.error('Error loading profile in OAuthCallback:', e);
        if (e.response) {
          console.error('Response data:', e.response.data);
          console.error('Response status:', e.response.status);
        }
        navigate('/login?error=oauth_failed_profile_load');
      }
    };
    
    loadProfile();
  }, [location, navigate, setAuth]);

  return (
    <div className="auth-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div className="terminal-header" style={{ marginBottom: 20 }}>G-CANVAS :: AUTH</div>
      <div style={{ color: 'var(--text-1)' }}>PROCESSANDO...</div>
    </div>
  );
}
