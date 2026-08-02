import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { routes } from '../lib/routes';
import { Plus } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { HexLoader } from '../components/HexLoader';
import { EmptyState } from '../components/EmptyState';
import { ProgressHex } from '../components/ProgressHex';

interface Project {
  id: string;
  nome: string;
  setor: string;
  estagio: string;
  descricao?: string;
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
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '64px' }}>
        <HexLoader size={48} />
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <div className="terminal-header">G-CANVAS :: DASHBOARD</div>
          <h2>Meus Projetos</h2>
        </div>
        <Button variant="primary" onClick={() => navigate(routes.novoProjeto())} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={14} /> NOVO PROJETO
        </Button>
      </div>

      {projects.length === 0 ? (
        <EmptyState 
          title="Nenhum projeto encontrado"
          description="Que tal começar um agora e dar vida à sua ideia?"
          action={
            <Button variant="primary" onClick={() => navigate(routes.novoProjeto())}>
              CRIAR PRIMEIRO PROJETO
            </Button>
          }
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {projects.map(project => (
            <Link key={project.id} to={routes.canvasBase(project.id)} style={{ display: 'block', textDecoration: 'none' }}>
              <Card style={{ position: 'relative' }}>
                <h3 style={{ marginBottom: '8px', color: 'var(--text-1)', paddingRight: '48px' }}>{project.nome}</h3>
                <p style={{ fontSize: '12px', lineHeight: 1.5, color: 'var(--text-2)', marginBottom: '24px', flex: 1 }}>
                  {project.descricao || 'Sem descrição.'}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <p style={{ fontSize: '10px', color: 'var(--text-3)' }}>
                    Atualizado em {new Date(project.updated_at).toLocaleDateString()}
                  </p>
                </div>
                <div style={{ position: 'absolute', top: '16px', right: '16px' }}>
                  <ProgressHex progress={0} size={40} />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
