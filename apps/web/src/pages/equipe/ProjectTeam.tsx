import { useState, useEffect, useId, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { Copy, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { HexLoader } from '../../components/HexLoader';
import { Notice } from '../../components/Notice';
import { PageLayout } from '../../components/PageLayout';
import { useToast } from '../../components/Toast';

interface TeamMember {
  id?: string;
  email: string;
  papel: string;
  user: { nome: string } | null;
  aceito_em?: string | null;
  /** Só vem para o dono, enquanto o convite não foi aceito. */
  convite_token?: string;
}

interface Owner {
  nome: string;
  email: string;
}

interface ActivityLog {
  id: string;
  descricao: string;
  created_at: string;
  autor: { nome: string };
}

const PAPEL: Record<string, string> = { OWNER: 'Proprietário', EDITOR: 'Editor', VIEWER: 'Leitor', MENTOR: 'Mentor' };

const PAPEIS_CONVITE = [
  { id: 'MENTOR', nome: 'Mentor', descricao: 'Lê o projeto, comenta e lança as notas dos cinco eixos no painel da turma. Não altera as respostas.' },
  { id: 'VIEWER', nome: 'Leitor', descricao: 'Lê o projeto e comenta. Não altera as respostas.' },
  { id: 'EDITOR', nome: 'Editor', descricao: 'Lê e altera as respostas, como um sócio.' },
];

const linkConvite = (m: TeamMember) => `${window.location.origin}/convite/${m.id}?t=${m.convite_token}`;

/**
 * Equipe do projeto: quem tem acesso e o histórico. O convite é por link: o dono gera o link e
 * envia como preferir (WhatsApp, e-mail). A pessoa abre o link já logada e aceita. A plataforma
 * não envia e-mails.
 */
export function ProjectTeam() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [owner, setOwner] = useState<Owner | null>(null);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  const [busy, setBusy] = useState(false);
  const [meuPapel, setMeuPapel] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [papel, setPapel] = useState('MENTOR');
  const [convidando, setConvidando] = useState(false);
  const [novoLink, setNovoLink] = useState<{ email: string; link: string } | null>(null);
  const idEmail = useId();
  const dono = meuPapel === 'OWNER';

  const copiar = async (texto: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      toast.show({ kind: 'ok', text: 'Link copiado. Envie para a pessoa convidada.' });
    } catch {
      toast.show({ kind: 'info', text: 'Não deu para copiar automaticamente. Selecione o link e copie.' });
    }
  };

  const convidar = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setConvidando(true);
    try {
      const { data } = await api.post(`projects/${id}/team`, { email: email.trim(), papel });
      setNovoLink({ email: data.email, link: linkConvite(data) });
      setEmail('');
      void loadData();
    } catch (err: any) {
      toast.show({ kind: 'error', text: err?.response?.data?.error?.message || 'Não foi possível criar o convite. Confira o e-mail e tente de novo.' });
    } finally {
      setConvidando(false);
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setFailed(false);
      const [teamRes, activityRes] = await Promise.all([api.get(`projects/${id}/team`), api.get(`projects/${id}/activity`)]);
      setOwner(teamRes.data.owner);
      setMembers(teamRes.data.members);
      setMeuPapel(teamRes.data.meu_papel ?? null);
      setActivities(activityRes.data);
    } catch (err) {
      console.error(err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleRemove = async () => {
    if (!removing?.id) return;
    setBusy(true);
    try {
      await api.delete(`projects/${id}/team/${removing.id}`);
      toast.show({ kind: 'ok', text: `${removing.email} saiu da equipe.` });
      setRemoving(null);
      void loadData();
    } catch (err) {
      console.error(err);
      toast.show({ kind: 'error', text: 'Não foi possível remover a pessoa. A conexão caiu; tente de novo.' });
    } finally {
      setBusy(false);
    }
  };

  const pendentes = members.filter((m) => !m.aceito_em).length;

  return (
    <PageLayout title="Equipe" lede="Quem tem acesso a este projeto e o que mudou nele.">
      {loading && (
        <p role="status" className="muted">
          <HexLoader size={20} label="Carregando a equipe…" /> Carregando a equipe…
        </p>
      )}
      {failed && (
        <Notice title="Não foi possível carregar a equipe." action={<Button onClick={loadData}>Tentar de novo</Button>}>
          A conexão pode ter caído.
        </Notice>
      )}

      {!loading && !failed && (
        <div className="project-grid project-grid--team">
          <div className="stack">
            {dono && (
              <section className="stack stack--sm" aria-labelledby="eq-convite">
                <h2 id="eq-convite">Convidar pessoas</h2>
                <p className="muted">
                  Gere um link e envie como preferir. A pessoa precisa ter conta no gcanvas: ela abre o link, entra e aceita.
                  O link vale uma vez. Em um programa de incubação, convide o coordenador e os mentores como <strong>Mentor</strong>.
                </p>
                <form className="form" onSubmit={convidar}>
                  <div className="ff">
                    <label className="ff__label" htmlFor={idEmail}>E-mail de quem você vai convidar</label>
                    <p className="ff__hint">Serve para você saber para quem mandou. A plataforma não envia e-mail.</p>
                    <input id={idEmail} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />
                  </div>
                  <fieldset className="ff mentor-modos">
                    <legend className="ff__label">O que a pessoa pode fazer</legend>
                    <div className="choices">
                      {PAPEIS_CONVITE.map((p) => (
                        <label key={p.id} className="choice">
                          <input type="radio" name="papel-convite" value={p.id} checked={papel === p.id} onChange={() => setPapel(p.id)} />
                          <span className="choice__mark" aria-hidden="true" />
                          <span className="choice__body">
                            <span className="choice__title">{p.nome}</span>
                            <span className="choice__meta">{p.descricao}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <Button variant="primary" type="submit" disabled={convidando || !email.trim()}>
                    {convidando ? 'Gerando link…' : 'Gerar link de convite'}
                  </Button>
                </form>
                {novoLink && (
                  <Notice kind="ok" title={`Convite criado para ${novoLink.email}`} action={<Button size="sm" onClick={() => copiar(novoLink.link)}><Copy size={16} aria-hidden="true" /> Copiar link</Button>}>
                    <span className="eq-link">{novoLink.link}</span>
                  </Notice>
                )}
              </section>
            )}

            <section className="stack stack--sm" aria-labelledby="eq-membros">
              <h2 id="eq-membros">Quem tem acesso</h2>
              <ul className="list-rows">
                {owner && (
                  <li>
                    <span className="person">
                      <span className="person__initial" aria-hidden="true">{owner.nome.charAt(0).toUpperCase()}</span>
                      <span className="person__text"><strong>{owner.nome}</strong><span className="muted">{owner.email}</span></span>
                    </span>
                    <Badge variant="info">Proprietário</Badge>
                  </li>
                )}
                {members.map((m) => (
                  <li key={m.id}>
                    <span className="person">
                      <span className="person__initial" aria-hidden="true">{(m.user?.nome ?? m.email).charAt(0).toUpperCase()}</span>
                      <span className="person__text">
                        <strong>{m.aceito_em && m.user ? m.user.nome : 'Convite pendente'}</strong>
                        <span className="muted">{m.email}</span>
                      </span>
                    </span>
                    <span className="cluster">
                      {!m.aceito_em && <Badge variant="warn">Pendente</Badge>}
                      <Badge>{PAPEL[m.papel] ?? 'Leitor'}</Badge>
                      {dono && !m.aceito_em && m.convite_token && (
                        <Button size="sm" variant="ghost" onClick={() => copiar(linkConvite(m))} aria-label={`Copiar link do convite de ${m.email}`}>
                          <Copy size={16} aria-hidden="true" /> Copiar link
                        </Button>
                      )}
                      {dono && (
                        <Button size="sm" variant="ghost" onClick={() => setRemoving(m)} aria-label={`Remover ${m.email} da equipe`}>
                          <Trash2 size={16} aria-hidden="true" /> Remover
                        </Button>
                      )}
                    </span>
                  </li>
                ))}
                {members.length === 0 && <li className="muted">Você é a única pessoa com acesso a este projeto.</li>}
              </ul>
              {pendentes > 0 && (
                <p className="muted">
                  Convite pendente: a pessoa ainda não abriu o link. Você pode copiar o link de novo ou remover o convite.
                </p>
              )}
            </section>
          </div>

          <section className="stack stack--sm" aria-labelledby="eq-hist">
            <h2 id="eq-hist">Histórico</h2>
            {activities.length === 0 ? (
              <p className="muted">Nada aconteceu neste projeto ainda. As mudanças da equipe aparecem aqui.</p>
            ) : (
              <ul className="activity">
                {activities.map((a) => (
                  <li key={a.id}>
                    <span><strong>{a.autor.nome}</strong> {a.descricao.toLowerCase()}</span>
                    <span className="muted num">{new Date(a.created_at).toLocaleString('pt-BR')}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      <ConfirmDialog
        open={!!removing}
        title={`Remover ${removing?.email ?? ''} da equipe?`}
        text="Essa pessoa deixa de ter acesso ao projeto. Você pode convidá-la de novo depois."
        confirmLabel="Remover da equipe"
        cancelLabel="Manter"
        danger
        busy={busy}
        onConfirm={handleRemove}
        onCancel={() => setRemoving(null)}
      />
    </PageLayout>
  );
}
