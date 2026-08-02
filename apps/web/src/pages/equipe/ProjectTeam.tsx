import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { ModuleLayout } from '../../components/ModuleLayout';
import { HexLoader } from '../../components/HexLoader';
import { Trash2, UserPlus, Activity } from 'lucide-react';

interface TeamMember {
  id?: string;
  email: string;
  papel: string;
  user: {
    nome: string;
    foto_url: string | null;
  } | null;
}

interface ActivityLog {
  id: string;
  tipo: string;
  descricao: string;
  created_at: string;
  autor: {
    nome: string;
    foto_url: string | null;
  };
}

export function ProjectTeam() {
  const { id } = useParams<{ id: string }>();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [owner, setOwner] = useState<any>(null);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('VIEWER');
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [teamRes, activityRes] = await Promise.all([
        api.get(`projects/${id}/team`),
        api.get(`projects/${id}/activity`)
      ]);
      setOwner(teamRes.data.owner);
      setMembers(teamRes.data.members);
      setActivities(activityRes.data);
    } catch (err) {
      console.error(err);
      alert('Erro ao carregar dados da equipe');
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;

    try {
      setInviting(true);
      await api.post(`projects/${id}/team`, {
        email: inviteEmail,
        papel: inviteRole
      });
      alert('Convite enviado com sucesso');
      setInviteEmail('');
      loadData();
    } catch (err) {
      console.error(err);
      alert('Erro ao enviar convite');
    } finally {
      setInviting(false);
    }
  };

  const handleRemove = async (memberId: string) => {
    if (!confirm('Deseja realmente remover este membro?')) return;
    try {
      await api.delete(`projects/${id}/team/${memberId}`);
      alert('Membro removido');
      loadData();
    } catch (err) {
      console.error(err);
      alert('Erro ao remover membro');
    }
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="equipe"
      moduleName="Equipe do Projeto"
      icon="👥"
      color="var(--brand-2)"
      framework="Gestão de membros e acessos"
      bannerText="Gerencie os membros que têm acesso a este projeto e visualize as atividades recentes."
    >
      {loading ? (
        <div style={{ padding: '60px 0', display: 'flex', justifyContent: 'center' }}>
          <HexLoader />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '32px' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ background: 'var(--bg-2)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-1)' }}>
              <h3 style={{ margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-1)' }}>
                <UserPlus size={18} /> Convidar Membro
              </h3>
              <form onSubmit={handleInvite} style={{ display: 'flex', gap: '12px' }}>
                <input 
                  type="email" 
                  placeholder="E-mail do convidado" 
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                  style={{
                    flex: 1,
                    background: 'var(--bg-3)',
                    border: '1px solid var(--border-1)',
                    color: 'var(--text-1)',
                    padding: '10px 14px',
                    borderRadius: '6px',
                    outline: 'none'
                  }}
                />
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  style={{
                    background: 'var(--bg-3)',
                    border: '1px solid var(--border-1)',
                    color: 'var(--text-1)',
                    padding: '10px 14px',
                    borderRadius: '6px',
                    outline: 'none'
                  }}
                >
                  <option value="VIEWER">Visualizador</option>
                  <option value="EDITOR">Editor</option>
                  <option value="OWNER">Proprietário</option>
                </select>
                <button 
                  type="submit" 
                  disabled={inviting}
                  style={{
                    background: 'var(--primary)',
                    color: '#000',
                    border: 'none',
                    padding: '0 20px',
                    borderRadius: '6px',
                    fontWeight: 600,
                    cursor: inviting ? 'not-allowed' : 'pointer',
                    opacity: inviting ? 0.7 : 1
                  }}
                >
                  Convidar
                </button>
              </form>
            </div>

            <div style={{ background: 'var(--bg-2)', borderRadius: '12px', border: '1px solid var(--border-1)', overflow: 'hidden' }}>
              <div style={{ padding: '20px', borderBottom: '1px solid var(--border-1)' }}>
                <h3 style={{ margin: 0, color: 'var(--text-1)' }}>Membros Atuais</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {owner && (
                  <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-1)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--bg-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                        {owner.nome.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 500, color: 'var(--text-1)' }}>{owner.nome}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>{owner.email}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '12px', padding: '4px 8px', background: 'var(--primary)', color: '#000', borderRadius: '4px', fontWeight: 500 }}>
                        Proprietário
                      </span>
                    </div>
                  </div>
                )}
                
                {members.map(member => (
                  <div key={member.id} style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-1)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--bg-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'var(--text-2)' }}>
                        {member.user ? member.user.nome.charAt(0).toUpperCase() : member.email.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 500, color: 'var(--text-1)' }}>{member.user ? member.user.nome : 'Convite Pendente'}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>{member.email}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <span style={{ fontSize: '12px', padding: '4px 8px', background: 'var(--bg-1)', border: '1px solid var(--border-1)', color: 'var(--text-2)', borderRadius: '4px' }}>
                        {member.papel === 'EDITOR' ? 'Editor' : member.papel === 'OWNER' ? 'Proprietário' : 'Visualizador'}
                      </span>
                      <button 
                        onClick={() => handleRemove(member.id!)}
                        style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '4px' }}
                        title="Remover"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
                {members.length === 0 && (
                  <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-3)' }}>
                    Nenhum outro membro na equipe.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div>
            <div style={{ background: 'var(--bg-2)', borderRadius: '12px', border: '1px solid var(--border-1)', position: 'sticky', top: '24px' }}>
              <div style={{ padding: '20px', borderBottom: '1px solid var(--border-1)' }}>
                <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-1)' }}>
                  <Activity size={18} /> Histórico
                </h3>
              </div>
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '500px', overflowY: 'auto' }}>
                {activities.length === 0 ? (
                  <div style={{ textAlign: 'center', color: 'var(--text-3)', fontSize: '12px' }}>
                    Nenhuma atividade recente.
                  </div>
                ) : (
                  activities.map(act => (
                    <div key={act.id} style={{ display: 'flex', gap: '12px' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--bg-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '12px', fontWeight: 'bold' }}>
                        {act.autor.nome.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontSize: '13px', color: 'var(--text-1)', lineHeight: '1.4' }}>
                          <span style={{ fontWeight: 600 }}>{act.autor.nome}</span> {act.descricao.toLowerCase()}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '4px' }}>
                          {new Date(act.created_at).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

        </div>
      )}
    </ModuleLayout>
  );
}
