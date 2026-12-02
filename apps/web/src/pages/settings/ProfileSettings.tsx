import { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/Button';
import { FormField } from '../../components/FormField';
import { LatticeLoader } from '../../components/LatticeLoader';
import { Notice } from '../../components/Notice';
import { useToast } from '../../components/Toast';

const PERFIL: Record<string, string> = {
  ESTUDANTE: 'Estudante', EMPREENDEDOR: 'Empreendedor', UNIVERSIDADE: 'Universidade',
  ESCOLA: 'Escola', MENTOR: 'Mentor', INVESTIDOR: 'Investidor',
};

/**
 * Perfil. Nome, e-mail e perfil vêm da sessão e sempre aparecem. Telefone e cargo dependem de
 * GET/PUT /settings, que hoje respondem 500 na produção (a rota não valida o login); enquanto for
 * assim, a tela diz isso em vez de mostrar um formulário que parece salvar.
 */
export function ProfileSettings() {
  const user = useAuthStore((s) => s.user);
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ nome: '', telefone: '', cargo: '', avatar_url: '' });

  const load = async () => {
    setLoading(true);
    setFailed(false);
    try {
      const { data } = await api.get('/settings');
      setForm({ nome: data.nome || '', telefone: data.telefone || '', cargo: data.cargo || '', avatar_url: data.avatar_url || '' });
    } catch (err) {
      console.error(err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/settings/perfil', form);
      toast.show({ kind: 'ok', text: 'Perfil salvo.' });
    } catch (err) {
      console.error(err);
      toast.show({ kind: 'error', text: 'Não foi possível salvar o perfil. O servidor recusou o pedido; tente de novo mais tarde.' });
    } finally {
      setSaving(false);
    }
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="stack">
      <section className="stack stack--sm" aria-labelledby="conta-titulo">
        <h2 id="conta-titulo">Sua conta</h2>
        <dl className="dl">
          <div className="dl-row"><dt>Nome</dt><dd>{user?.nome}</dd></div>
          <div className="dl-row"><dt>E-mail</dt><dd>{user?.email}</dd></div>
          <div className="dl-row"><dt>Perfil</dt><dd>{user ? PERFIL[user.perfil] ?? user.perfil : ''}</dd></div>
        </dl>
      </section>

      <section className="stack stack--sm" aria-labelledby="contato-titulo">
        <h2 id="contato-titulo">Dados de contato</h2>
        {loading && (
          <p role="status" className="muted"><LatticeLoader size={20} label="Carregando o perfil…" /> Carregando o perfil…</p>
        )}
        {failed && (
          <Notice title="Não foi possível carregar os dados de contato." action={<Button onClick={load}>Tentar de novo</Button>}>
            O servidor recusou o pedido. Seu nome, e-mail e perfil acima continuam corretos.
          </Notice>
        )}
        {!loading && !failed && (
          <form className="form form-card" onSubmit={handleSave}>
            <FormField label="Nome completo">{(a) => <input {...a} name="nome" value={form.nome} onChange={set('nome')} autoComplete="name" />}</FormField>
            <FormField label="Telefone" hint="Com DDD.">{(a) => <input {...a} name="telefone" value={form.telefone} onChange={set('telefone')} autoComplete="tel" />}</FormField>
            <FormField label="Qual é o seu cargo ou ocupação?">{(a) => <input {...a} name="cargo" value={form.cargo} onChange={set('cargo')} autoComplete="organization-title" />}</FormField>
            <div className="form-actions">
              <Button type="submit" variant="primary" disabled={saving}>
                {saving && <LatticeLoader size={16} label="" />}
                {saving ? 'Salvando perfil…' : 'Salvar perfil'}
              </Button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
