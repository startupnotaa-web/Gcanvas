import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { routes } from '../lib/routes';
import { api } from '../lib/api';
import { ESTAGIOS, SETORES } from '../lib/labels';
import { createProjectSchema, type CreateProjectRequest } from '@gcanvas/shared';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LatticeLoader } from '../components/LatticeLoader';
import { FormField } from '../components/FormField';
import { Notice } from '../components/Notice';
import { PageLayout } from '../components/PageLayout';
import { useToast } from '../components/Toast';

type Errors = Partial<Record<'nome' | 'setor' | 'estagio' | 'objetivo', string>>;

export function NewProject() {
  const state = useLocation().state as { mentorDraft?: Partial<CreateProjectRequest> } | null;
  const draft = state?.mentorDraft;
  const [nome, setNome] = useState(draft?.nome ?? '');
  const [setor, setSetor] = useState(draft?.setor ?? '');
  const [estagio, setEstagio] = useState(draft?.estagio ?? '');
  const [objetivo, setObjetivo] = useState(draft?.objetivo ?? '');
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setErrors({});
    setLoading(true);

    try {
      const data = createProjectSchema.parse({ nome, setor, estagio, objetivo });
      const response = await api.post('/projects', data);
      toast.show({ kind: 'ok', text: `Projeto criado: ${data.nome}.` });
      navigate(routes.projeto(response.data.id));
    } catch (err: any) {
      if (err.issues) {
        const next: Errors = {};
        for (const i of err.issues) next[i.path[0] as keyof Errors] ??= i.message;
        setErrors(next);
      } else if (err.response) {
        setError(`${err.response.data?.error?.message || 'O servidor recusou o projeto.'} Confira os dados e tente de novo.`);
      } else {
        setError('Não foi possível criar o projeto. A conexão caiu. Seus dados continuam aqui; tente de novo.');
      }
      setLoading(false);
    }
  };

  return (
    <PageLayout title="Criar projeto" lede={draft
      ? 'Revise as sugestões do Mentor IA e confirme quando o projeto estiver pronto.'
      : 'Quatro respostas bastam. Você completa o resto no quadro do projeto.'}>
      <Card className="form-card">
        <form className="form" onSubmit={handleSubmit} noValidate>
          {error && <Notice title={error} />}
          <FormField label="Qual é o nome do projeto?" error={errors.nome}>
            {(a) => <input {...a} value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="off" />}
          </FormField>
          <FormField label="Em que setor ele atua?" error={errors.setor}>
            {(a) => (
              <select {...a} value={setor} onChange={(e) => setSetor(e.target.value)}>
                <option value="">Escolha um setor</option>
                {SETORES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            )}
          </FormField>
          <FormField label="Em que estágio ele está?" error={errors.estagio}>
            {(a) => (
              <select {...a} value={estagio} onChange={(e) => setEstagio(e.target.value)}>
                <option value="">Escolha um estágio</option>
                {ESTAGIOS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            )}
          </FormField>
          <FormField label="O que você quer alcançar com o projeto agora?" hint="Uma ou duas frases." error={errors.objetivo}>
            {(a) => <textarea {...a} rows={3} value={objetivo} onChange={(e) => setObjetivo(e.target.value)} />}
          </FormField>
          <div className="form-actions">
            <Button type="button" variant="ghost" onClick={() => navigate(routes.projetos())}>Cancelar</Button>
            <Button type="submit" variant="primary" disabled={loading}>
              {loading && <LatticeLoader size={16} label="" />}
              {loading ? 'Criando projeto…' : 'Criar projeto'}
            </Button>
          </div>
        </form>
      </Card>
    </PageLayout>
  );
}
