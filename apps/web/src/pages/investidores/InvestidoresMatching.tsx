import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { ModuleLayout } from '../../components/ModuleLayout';
import { HexLoader } from '../../components/HexLoader';
import { ExternalLink, CheckCircle2, XCircle, ChevronDown, ChevronUp, Search, Filter } from 'lucide-react';

interface Investor {
  nome: string;
  tipo: string;
  estagios: string[];
  setoresFoco: string[];
  ticketMin: number;
  ticketMax: number;
  regiaoFoco: string[];
  criterios: string[];
  portfolioDestaque: string[];
  site: string;
  score: number;
  matches: {
    estagio: boolean;
    setor: boolean;
    ticket: boolean;
    regiao: boolean;
  };
}

export function InvestidoresMatching() {
  const { id } = useParams<{ id: string }>();
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  
  const [filterType, setFilterType] = useState<string>('todos');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadMatching();
  }, [id]);

  const loadMatching = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`projects/${id}/investor-matching`);
      setInvestors(data);
    } catch (err) {
      console.error(err);
      alert('Erro ao carregar lista de investidores');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val: number) => {
    if (val === 0) return 'Indefinido/Varia';
    if (val >= 1000000) return `R$ ${(val / 1000000).toFixed(1)}M`;
    return `R$ ${(val / 1000).toFixed(0)}k`;
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'var(--success)';
    if (score >= 50) return 'var(--warning)';
    return 'var(--danger)';
  };

  const filteredInvestors = investors.filter(inv => {
    if (filterType !== 'todos' && inv.tipo !== filterType) return false;
    if (searchTerm && !inv.nome.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="investidores"
      moduleName="Matching de Investidores"
      icon="🎯"
      color="var(--brand-3)"
      framework="Fundos e investidores mais alinhados com o seu projeto"
      bannerText="Veja os fundos e investidores mais alinhados com o seu projeto, baseados no estágio, setor e ticket médio."
    >
      {loading ? (
        <div style={{ padding: '60px 0', display: 'flex', justifyContent: 'center' }}>
          <HexLoader />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div style={{ display: 'flex', gap: '16px', background: 'var(--bg-2)', padding: '16px', borderRadius: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '250px' }}>
              <Search size={16} color="var(--text-3)" />
              <input 
                type="text" 
                placeholder="Buscar por nome..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: 'var(--text-1)',
                  width: '100%',
                  fontSize: '14px'
                }}
              />
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Filter size={16} color="var(--text-3)" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                style={{
                  background: 'var(--bg-3)',
                  border: '1px solid var(--border-1)',
                  color: 'var(--text-1)',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  outline: 'none'
                }}
              >
                <option value="todos">Todos os tipos</option>
                <option value="VC">Venture Capital (VC)</option>
                <option value="Aceleradora">Aceleradora</option>
                <option value="Governo/Fomento">Governo/Fomento</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filteredInvestors.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-3)', background: 'var(--bg-2)', borderRadius: '12px' }}>
                Nenhum investidor encontrado para os filtros atuais.
              </div>
            ) : (
              filteredInvestors.map(inv => {
                const isExpanded = expanded === inv.nome;
                return (
                  <div key={inv.nome} style={{
                    background: 'var(--bg-2)',
                    borderRadius: '12px',
                    border: '1px solid var(--border-1)',
                    overflow: 'hidden'
                  }}>
                    <div 
                      onClick={() => setExpanded(isExpanded ? null : inv.nome)}
                      style={{
                        padding: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        transition: 'background 0.2s',
                        userSelect: 'none'
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-3)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ 
                          width: '48px', 
                          height: '48px', 
                          borderRadius: '50%', 
                          background: 'var(--bg-3)', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          color: 'var(--text-2)',
                          fontWeight: 'bold',
                          fontSize: '20px',
                          border: `2px solid ${getScoreColor(inv.score)}`
                        }}>
                          {inv.nome.charAt(0)}
                        </div>
                        <div>
                          <h3 style={{ margin: '0 0 4px 0', fontSize: '18px', color: 'var(--text-1)' }}>
                            {inv.nome}
                          </h3>
                          <div style={{ display: 'flex', gap: '8px', fontSize: '12px', color: 'var(--text-3)' }}>
                            <span style={{ padding: '2px 8px', background: 'var(--bg-1)', borderRadius: '4px' }}>
                              {inv.tipo}
                            </span>
                            <span style={{ padding: '2px 8px', background: 'var(--bg-1)', borderRadius: '4px' }}>
                              Score: {inv.score}%
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: 'var(--text-3)' }}>
                        <div style={{ textAlign: 'right', display: 'flex', gap: '4px' }}>
                          <MatchIndicator active={inv.matches.estagio} label="Estágio" />
                          <MatchIndicator active={inv.matches.setor} label="Setor" />
                          <MatchIndicator active={inv.matches.ticket} label="Ticket" />
                        </div>
                        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </div>
                    </div>
                    
                    {isExpanded && (
                      <div style={{
                        padding: '20px',
                        borderTop: '1px solid var(--border-1)',
                        background: 'var(--bg-1)',
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '24px'
                      }}>
                        
                        <div>
                          <h4 style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-3)', marginBottom: '12px' }}>Foco de Investimento</h4>
                          
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span style={{ color: 'var(--text-2)' }}>Estágios:</span>
                              <span style={{ color: 'var(--text-1)', textAlign: 'right' }}>{inv.estagios.join(', ')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span style={{ color: 'var(--text-2)' }}>Setores:</span>
                              <span style={{ color: 'var(--text-1)', textAlign: 'right' }}>{inv.setoresFoco.join(', ')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span style={{ color: 'var(--text-2)' }}>Ticket Médio:</span>
                              <span style={{ color: 'var(--text-1)' }}>{formatCurrency(inv.ticketMin)} - {formatCurrency(inv.ticketMax)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span style={{ color: 'var(--text-2)' }}>Regiões:</span>
                              <span style={{ color: 'var(--text-1)', textAlign: 'right' }}>{inv.regiaoFoco.join(', ')}</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-3)', marginBottom: '12px' }}>Perfil & Critérios</h4>
                          
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
                            <div>
                              <span style={{ color: 'var(--text-2)', display: 'block', marginBottom: '4px' }}>Critérios Chave:</span>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {inv.criterios.map(c => (
                                  <span key={c} style={{ fontSize: '12px', padding: '4px 8px', background: 'var(--bg-2)', border: '1px solid var(--border-1)', borderRadius: '4px', color: 'var(--text-1)' }}>
                                    {c}
                                  </span>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <span style={{ color: 'var(--text-2)', display: 'block', marginBottom: '4px' }}>Portfólio Destaque:</span>
                              <span style={{ color: 'var(--text-1)' }}>{inv.portfolioDestaque.join(', ')}</span>
                            </div>

                            <div style={{ marginTop: '8px' }}>
                              <a 
                                href={inv.site} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  color: 'var(--primary)',
                                  textDecoration: 'none',
                                  fontWeight: 500
                                }}
                              >
                                Visitar Site <ExternalLink size={14} />
                              </a>
                            </div>
                          </div>
                        </div>

                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </ModuleLayout>
  );
}

function MatchIndicator({ active, label }: { active: boolean; label: string }) {
  return (
    <div 
      title={`${label}: ${active ? 'Match' : 'Não alinhado'}`}
      style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '4px', 
        fontSize: '11px',
        padding: '2px 6px',
        background: active ? 'rgba(46, 213, 115, 0.1)' : 'var(--bg-1)',
        color: active ? 'var(--success)' : 'var(--text-3)',
        borderRadius: '12px',
        border: `1px solid ${active ? 'rgba(46, 213, 115, 0.2)' : 'var(--border-1)'}`
      }}
    >
      {active ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
      {label}
    </div>
  );
}
