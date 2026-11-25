import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { routes } from '../lib/routes';
import { useAuthStore } from '../store/authStore';
import { api } from '../lib/api';
import { UserPerfil, registerSchema } from '@gcanvas/shared';
import { GoogleButton } from '../components/GoogleButton';
import { AuthShell } from '../components/AuthShell';
import { Button, buttonClass } from '../components/Button';
import { FormField } from '../components/FormField';
import { tomarDestino, verDestino } from '../lib/destino';
import { Notice } from '../components/Notice';

const PERFIL_LABEL: Record<UserPerfil, string> = {
  [UserPerfil.ESTUDANTE]: 'Estudante',
  [UserPerfil.EMPREENDEDOR]: 'Empreendedor',
  [UserPerfil.UNIVERSIDADE]: 'Universidade',
  [UserPerfil.ESCOLA]: 'Escola',
  [UserPerfil.MENTOR]: 'Mentor',
  [UserPerfil.INVESTIDOR]: 'Investidor',
};

type Errors = Partial<Record<'nome' | 'email' | 'senha', string>>;

export function Register() {
  const [step, setStep] = useState(1);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [perfil, setPerfil] = useState<UserPerfil>(UserPerfil.EMPREENDEDOR);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (nome.trim().length < 2) next.nome = 'Escreva seu nome, com pelo menos 2 letras.';
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = 'Escreva um e-mail completo, como nome@exemplo.com.';
    if (senha.length < 6) next.senha = 'A senha precisa ter pelo menos 6 caracteres.';
    setErrors(next);
    if (Object.keys(next).length === 0) setStep(2);
  };

  const handleRegister = async () => {
    setError('');
    setLoading(true);
    try {
      const data = registerSchema.parse({ nome, email, senha, perfil });
      const response = await api.post('/auth/register', data);
      setAuth(response.data.user, response.data.accessToken, response.data.refreshToken);
      setStep(3);
    } catch (err: any) {
      if (err.issues) setError(err.issues[0].message);
      else if (err.response) setError(`${err.response.data?.error?.message || 'O cadastro foi recusado.'} Volte e confira os dados.`);
      else setError('Não foi possível criar a conta. A conexão caiu. Seus dados continuam aqui; tente de novo.');
    } finally {
      setLoading(false);
    }
  };

  if (step === 3) {
    const convite = verDestino();
    return (
      <AuthShell title="Conta criada" lede="Crie o primeiro projeto e comece pelo quadro do projeto." center>
        <div className="stack stack--sm">
          {convite && <Button variant="primary" block onClick={() => navigate(tomarDestino() ?? convite)}>Continuar para o convite</Button>}
          <Button variant="primary" block onClick={() => navigate(routes.novoProjeto())}>Criar projeto</Button>
          <Link to={routes.dashboard()} className={buttonClass('ghost', 'md', true)}>Ver meus projetos</Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title={step === 1 ? 'Criar conta' : 'Qual é o seu perfil?'}>
      <p className="auth__steps">Passo <span className="num">{step}</span> de <span className="num">2</span></p>

      {step === 1 && (
        <>
          <GoogleButton />
          <p className="divider-text" aria-hidden="true">ou crie com e-mail</p>
          <form className="form" onSubmit={handleNext} noValidate>
            <FormField label="Nome completo" error={errors.nome}>
              {(a) => <input {...a} autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} />}
            </FormField>
            <FormField label="E-mail" error={errors.email}>
              {(a) => <input {...a} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />}
            </FormField>
            <FormField label="Senha" hint="Pelo menos 6 caracteres." error={errors.senha}>
              {(a) => <input {...a} type="password" autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} />}
            </FormField>
            <Button type="submit" variant="primary" block>Continuar</Button>
          </form>
          <p className="auth__foot">
            Já tem conta? <Link to={routes.login()}>Entrar</Link>
          </p>
        </>
      )}

      {step === 2 && (
        <>
          {error && <Notice title={error} />}
          <fieldset className="choices choices--2">
            <legend className="sr-only">Perfil</legend>
            {Object.values(UserPerfil).map((p) => (
              <label key={p} className="choice">
                <input type="radio" name="perfil" value={p} checked={perfil === p} onChange={() => setPerfil(p)} />
                <span className="choice__mark" aria-hidden="true" />
                <span className="choice__body"><span className="choice__title">{PERFIL_LABEL[p]}</span></span>
              </label>
            ))}
          </fieldset>
          <p className="muted">Por enquanto, o perfil só identifica a sua conta: o painel é o mesmo para todos.</p>
          <div className="form-actions">
            <Button onClick={() => setStep(1)}>Voltar</Button>
            <Button variant="primary" onClick={handleRegister} disabled={loading}>
              {loading ? 'Criando conta…' : 'Criar conta'}
            </Button>
          </div>
        </>
      )}
    </AuthShell>
  );
}
