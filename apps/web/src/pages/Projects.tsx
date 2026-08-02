import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { routes } from '../lib/routes';
import { Plus, Search } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { HexLoader } from '../components/HexLoader';
import { EmptyState } from '../components/EmptyState';
import { ProgressHex } from '../components/ProgressHex';

interface ModuleData {
  modulo: string;
  pct_completo: number;
}

interface Project {
  id: string;
  nome: string;
  setor: string;
  estagio: string;
  descricao?: string;
  updated_at: string;
  modules?: ModuleData[];
}

export function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters state
  const [search, setSearch] = useState('');
  const [setor, setSetor] = useState('');
  const [estagio, setEstagio] = useState('');
  const [sort, setSort] = useState('recent'); // recent, maturidade, alfabetica

  const navigate = useNavigate();

  const fetchProjects = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (setor) params.append('setor', setor);
    if (estagio) params.append('estagio', estagio);
    if (sort) params.append('sort', sort);

    api.get(`/projects?${params.toString()}`)
      .then(res => setProjects(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  // Fetch when filters change. 
  // We debounce the search to avoid too many requests.
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchProjects();
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [search, setor, estagio, sort]);

  const calculateMaturity = (modules?: ModuleData[]) => {
    if (!modules || modules.length === 0) return 0;
    // Assuming 18 is the total number of modules (7 from canvas, 11 from PN)
    const totalMaturity = modules.reduce((sum, m) => sum + (m.pct_completo || 0), 0);
    return Math.round(totalMaturity / 18); 
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <div className="terminal-header">G-CANVAS :: PROJETOS</div>
          <h2>Todos os Projetos</h2>
        </div>
        <Button variant="primary" onClick={() => navigate(routes.novoProjeto())} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={14} /> NOVO PROJETO
        </Button>
      </div>

      <div style={{ 
        display: 'flex', 
        gap: '16px', 
        marginBottom: '32px',
        flexWrap: 'wrap'
      }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '250px' }}>
          <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
          <input
            type="text"
            placeholder="Buscar projetos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--su)',
              border: '1px solid var(--border-1)',
              borderRadius: '0',
              padding: '12px 16px 12px 40px',
              color: 'var(--text-1)',
              fontFamily: 'inherit',
              outline: 'none'
            }}
          />
        </div>

        <select
          value={setor}
          onChange={(e) => setSetor(e.target.value)}
          style={{
            background: 'var(--su)',
            border: '1px solid var(--border-1)',
            color: 'var(--text-2)',
            padding: '12px 16px',
            fontFamily: 'inherit',
            outline: 'none',
            minWidth: '180px'
          }}
        >
          <option value="">Todos os Setores</option>
          <option value="SaaS">SaaS (Software as a Service)</option>
          <option value="E-commerce">E-commerce / Varejo</option>
          <option value="Healthtech">Healthtech</option>
          <option value="Fintech">Fintech</option>
          <option value="Edtech">Edtech</option>
          <option value="Agtech">Agtech</option>
          <option value="Hardware">Hardware / IoT</option>
          <option value="Serviços">Serviços / Consultoria</option>
          <option value="Outro">Outro</option>
        </select>

        <select
          value={estagio}
          onChange={(e) => setEstagio(e.target.value)}
          style={{
            background: 'var(--su)',
            border: '1px solid var(--border-1)',
            color: 'var(--text-2)',
            padding: '12px 16px',
            fontFamily: 'inherit',
            outline: 'none',
            minWidth: '180px'
          }}
        >
          <option value="">Todos os Estágios</option>
          <option value="Ideação">Ideação (Apenas uma ideia)</option>
          <option value="MVP">MVP (Produto Mínimo Viável)</option>
          <option value="Validação">Validação (Primeiros clientes)</option>
          <option value="Tração">Tração (Crescimento constante)</option>
          <option value="Escala">Escala (Expansão de mercado)</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          style={{
            background: 'var(--su)',
            border: '1px solid var(--border-1)',
            color: 'var(--text-2)',
            padding: '12px 16px',
            fontFamily: 'inherit',
            outline: 'none',
            minWidth: '180px'
          }}
        >
          <option value="recent">Mais recentes</option>
          <option value="maturidade">Maturidade</option>
          <option value="alfabetica">Ordem alfabética</option>
        </select>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '64px' }}>
          <HexLoader size={48} />
        </div>
      ) : projects.length === 0 ? (
        <EmptyState 
          title="Nenhum projeto encontrado"
          description={search || setor || estagio ? "Não encontramos projetos com os filtros selecionados." : "Que tal começar um agora e dar vida à sua ideia?"}
          action={
            <Button variant="primary" onClick={() => navigate(routes.novoProjeto())}>
              CRIAR PROJETO
            </Button>
          }
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {projects.map(project => {
            const maturity = calculateMaturity(project.modules);
            return (
              <Link key={project.id} to={routes.canvasBase(project.id)} style={{ display: 'block', textDecoration: 'none' }}>
                <Card style={{ position: 'relative' }}>
                  <h3 style={{ marginBottom: '8px', color: 'var(--text-1)', paddingRight: '48px', fontSize: '18px' }}>
                    {project.nome}
                  </h3>
                  <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '16px', display: 'flex', gap: '8px' }}>
                    <span>Setor: {project.setor || 'Não definido'}</span>
                    <span>•</span>
                    <span>Estágio: {project.estagio || 'Não definido'}</span>
                  </div>
                  <p style={{ fontSize: '12px', lineHeight: 1.5, color: 'var(--text-2)', marginBottom: '24px', flex: 1 }}>
                    {project.descricao || 'Sem descrição.'}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ fontSize: '10px', color: 'var(--text-3)' }}>
                      Atualizado em {new Date(project.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div style={{ position: 'absolute', top: '16px', right: '16px' }}>
                    <ProgressHex progress={maturity} size={40} />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
