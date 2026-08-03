import { API_BASE_URL } from '../lib/api';

export function GoogleButton() {
  const handleGoogleAuth = () => {
    window.location.href = `${API_BASE_URL}/auth/oauth/google`;
  };

  return (
    <button
      type="button"
      onClick={handleGoogleAuth}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        width: '100%',
        height: '40px',
        backgroundColor: 'transparent',
        border: '1px solid rgba(0,255,178,0.08)',
        borderRadius: '8px',
        color: '#c8d4e0',
        fontFamily: '"IBM Plex Mono", monospace',
        fontSize: '11px',
        cursor: 'pointer',
        transition: 'background-color 0.2s',
      }}
      onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.03)')}
      onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
    >
      <img src="/google-logo.svg" alt="Google" width="18" height="18" />
      Continuar com Google
    </button>
  );
}
