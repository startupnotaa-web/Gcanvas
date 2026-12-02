import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { LatticeLoader } from '../../components/LatticeLoader';
import { Notice } from '../../components/Notice';
import { PageLayout } from '../../components/PageLayout';
import { useToast } from '../../components/Toast';

interface TeamMember {
  id?: string;
  email: string;
  papel: string;
  user: { nome: string } | null;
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

const PAPEL: Record<string, string> = { OWNER: 'Proprietário', EDITOR: 'Editor', VIEWER: 'Visualizador' };

/**
 * Equipe do projeto: quem tem acesso e o histórico. O convite por e-mail NÃO funciona hoje:
 * o backend só grava o convite, não envia e-mail e não há tela de aceite, e a pessoa convidada
 * nunca vê o projeto. Por isso o formulário de convite virou "em breve".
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

  const loadData = async () => {
    try {
      setLoading(true);
      setFailed(false);
      const [teamRes, activityRes] = await Promise.all([api.get(`projects/${id}/team`), api.get(`projects/${id}/activity`)]);
      setOwner(teamRes.data.owner);
      setMembers(teamRes.data.members);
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
      toast.show({ kind: 'removed', text: `${removing.email} saiu da equipe.` });
      setRemoving(null);
      void loadData();
    } catch (err) {
      console.error(err);
      toast.show({ kind: 'error', text: 'Não foi possível remover a pessoa. A conexão caiu; tente de novo.' });
    } finally {
      setBusy(false);
    }
  };

  const pendentes = members.filter((m) => !m.user).length;

  return (
    <PageLayout title="Equipe" lede="Quem tem acesso a este projeto e o que mudou nele.">
      {loading && (
        <p role="status" className="muted">
          <LatticeLoader size={20} label="Carregando a equipe…" /> Carregando a equipe…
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
            <section className="demo-box" aria-labelledby="eq-convite">
              <div className="demo-box__head">
                <h2 id="eq-convite">Convidar pessoas</h2>
                <Badge variant="soon">em breve</Badge>
              </div>
              <p>
                O convite por e-mail ainda não funciona: a pessoa não recebe o e-mail e não consegue aceitar o convite.
                Por isso o formulário está desligado.
              </p>
            </section>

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
                        <strong>{m.user ? m.user.nome : 'Convite pendente'}</strong>
                        <span className="muted">{m.email}</span>
                      </span>
                    </span>
                    <span className="cluster">
                      {!m.user && <Badge variant="warn">Pendente</Badge>}
                      <Badge>{PAPEL[m.papel] ?? 'Visualizador'}</Badge>
                      <Button size="sm" variant="ghost" onClick={() => setRemoving(m)} aria-label={`Remover ${m.email} da equipe`}>
                        <Trash2 size={16} aria-hidden="true" /> Remover
                      </Button>
                    </span>
                  </li>
                ))}
                {members.length === 0 && <li className="muted">Você é a única pessoa com acesso a este projeto.</li>}
              </ul>
              {pendentes > 0 && (
                <p className="muted">
                  Convites pendentes não são enviados por e-mail nem podem ser aceitos. Você pode removê-los.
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
