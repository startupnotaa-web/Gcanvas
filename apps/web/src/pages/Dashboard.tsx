import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { Plus } from 'lucide-react';

interface Project {
  id: string;
  nome: string;
  setor: string;
  estagio: string;
  updated_at: string;
}

export function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/projects')
      .then(res => setProjects(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="terminal-header">CARREGANDO PROJETOS...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <div className="terminal-header">G-CANVAS :: DASHBOARD</div>
          <h2>Meus Projetos</h2>
        </div>
        <button className="primary" onClick={() => navigate('/dashboard/new')} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={14} /> NOVO PROJETO
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '64px 32px' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>Nenhum projeto encontrado. Que tal começar um agora?</p>
          <button className="primary" onClick={() => navigate('/dashboard/new')}>
            CRIAR PRIMEIRO PROJETO
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {projects.map(project => (
            <Link key={project.id} to={`/dashboard/projects/${project.id}`} className="card" style={{ display: 'block', textDecoration: 'none' }}>
              <h3 style={{ marginBottom: '8px', color: 'var(--ac)' }}>{project.nome}</h3>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                <span className="badge badge-ac3">{project.setor}</span>
                <span className="badge badge-ac">{project.estagio}</span>
              </div>
              <p style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                Atualizado em {new Date(project.updated_at).toLocaleDateString()}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
