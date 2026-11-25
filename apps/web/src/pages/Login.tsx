import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { routes } from '../lib/routes';
import { useAuthStore } from '../store/authStore';
import { api } from '../lib/api';
import { loginSchema } from '@gcanvas/shared';
import { GoogleButton } from '../components/GoogleButton';
import { AuthShell } from '../components/AuthShell';
import { Button } from '../components/Button';
import { FormField } from '../components/FormField';
import { tomarDestino } from '../lib/destino';
import { Notice } from '../components/Notice';

/** O backend e o callback do Google devolvem códigos em ?error=; aqui viram frases com saída. */
const OAUTH_ERRORS: Record<string, string> = {
  access_denied: 'Você cancelou a entrada com o Google. Tente de novo ou entre com e-mail e senha.',
};
const OAUTH_FALLBACK = 'Não foi possível entrar com o Google. Tente de novo ou entre com e-mail e senha.';

export function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; senha?: string }>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const code = new URLSearchParams(location.search).get('error');
    if (code) setError(OAUTH_ERRORS[code] ?? OAUTH_FALLBACK);
  }, [location.search]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);

    try {
      const data = loginSchema.parse({ email, senha });
      const response = await api.post('/auth/login', data);
      setAuth(response.data.user, response.data.accessToken, response.data.refreshToken);
      navigate(tomarDestino() ?? routes.dashboard());
    } catch (err: any) {
      if (err.issues) {
        const next: { email?: string; senha?: string } = {};
        for (const i of err.issues) next[i.path[0] as 'email' | 'senha'] ??= i.message;
        setFieldErrors(next);
      } else if (err.response) {
        setError(`${err.response.data?.error?.message || 'E-mail ou senha incorretos.'} Confira os dados e tente de novo.`);
      } else {
        setError('Não foi possível entrar. A conexão caiu. Seus dados continuam aqui; tente de novo.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Entrar" lede="Acesse seus projetos e continue de onde parou.">
      {error && <Notice title={error} />}

      <form className="form" onSubmit={handleLogin} noValidate>
        <FormField label="E-mail" error={fieldErrors.email}>
          {(a) => (
            <input {...a} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          )}
        </FormField>
        <FormField label="Senha" error={fieldErrors.senha}>
          {(a) => (
            <input {...a} type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
          )}
        </FormField>
        <Button type="submit" variant="primary" block disabled={loading}>
          {loading ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>

      <p className="divider-text" aria-hidden="true">ou</p>
      <GoogleButton />

      <p className="auth__foot">
        Ainda não tem conta? <Link to={routes.registro()}>Criar conta</Link>
      </p>
    </AuthShell>
  );
}
