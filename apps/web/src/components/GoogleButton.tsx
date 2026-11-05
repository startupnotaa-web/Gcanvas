import { API_BASE_URL } from '../lib/api';
import { buttonClass } from './Button';

/** Entrada com Google: leva o navegador ao fluxo OAuth da API. */
export function GoogleButton() {
  return (
    <button
      type="button"
      className={buttonClass('secondary', 'md', true)}
      onClick={() => {
        window.location.href = `${API_BASE_URL}/auth/oauth/google`;
      }}
    >
      <img src="/google-logo.svg" alt="" width="18" height="18" />
      Continuar com Google
    </button>
  );
}
