import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { DiagnosticResult } from '@gcanvas/shared';

interface DiagnosticRecord {
  id: string;
  project_id: string;
  resultado: DiagnosticResult & { tokens_used?: number; snapshot?: any };
  created_at: string;
}

export const Diagnostics: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const [project, setProject] = useState<{ id: string; nome: string; score_ia?: number; maturidade?: string } | null>(null);
  const [history, setHistory] = useState<DiagnosticRecord[]>([]);
  const [selectedDiagnostic, setSelectedDiagnostic] = useState<DiagnosticRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchDiagnostics = async () => {
    if (!id) return;
    try {
      const projRes = await api.get(`/projects/${id}`);
      setProject(projRes.data);

      const diagRes = await api.get<DiagnosticRecord[]>(`/projects/${id}/diagnostics`);
      setHistory(diagRes.data);

      if (diagRes.data.length > 0) {
        setSelectedDiagnostic(diagRes.data[0]);
      }
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => {
    fetchDiagnostics();
  }, [id]);

  const handleRunDiagnostic = async () => {
    if (!id || loading) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await api.post<DiagnosticRecord>(`/projects/${id}/diagnostics`);
      await fetchDiagnostics();
      setSelectedDiagnostic(response.data);
    } catch (err: any) {
      if (err.response?.status === 429) {
        setErrorMsg(
          err.response?.data?.error?.message ||
            'Limite mensal de diagnósticos estratégicos atingido para o seu plano.'
        );
      } else {
        setErrorMsg(
          err.response?.data?.error?.message ||
            'Erro ao processar o diagnóstico com a IA. Verifique se preencheu os módulos do projeto.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const currentResult = selectedDiagnostic?.resultado;

  const getScoreColor = (score: number) => {
    if (score < 40) return 'var(--ac2)'; // Vermelho
    if (score < 70) return 'var(--y)';   // Amarelo
    return 'var(--ac)';                  // Verde
  };

  const getUrgencyBadgeClass = (urgencia: string) => {
    if (urgencia === 'alta') return 'badge-ac2';
    if (urgencia === 'media') return 'badge-ac3';
    return 'badge-ac';
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', paddingBottom: 60 }}>
      {/* Top Header Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            DIAGNÓSTICO ESTRATÉGICO DE IA
          </span>
          <h1 style={{ fontSize: 28, marginTop: 4 }}>{project?.nome || 'Carregando...'}</h1>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Link to={`/app/mentor/${id}`}>
            <button style={{ background: 'rgba(0, 255, 178, 0.05)', borderColor: 'var(--ac)', color: 'var(--ac)' }}>
              💬 Falar com o Mentor IA
            </button>
          </Link>

          <button
            onClick={handleRunDiagnostic}
            disabled={loading}
            className="primary"
            style={{
              padding: '10px 20px',
              fontSize: 11,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              cursor: loading ? 'wait' : 'pointer'
            }}
          >
            {loading ? '⚡ ANALISANDO MÓDULOS...' : '⚡ RODAR DIAGNÓSTICO IA'}
          </button>
        </div>
      </div>

      {/* Alerta de Erro / Limite */}
      {errorMsg && (
        <div
          className="card"
          style={{
            marginBottom: 24,
            borderColor: 'var(--ac2)',
            backgroundColor: 'rgba(255, 77, 109, 0.1)',
            color: 'var(--ac2)',
          }}
        >
          🚨 <strong>Atenção:</strong> {errorMsg}
        </div>
      )}

      {/* Estado de Carregamento Explícito */}
      {loading && (
        <div
          className="card"
          style={{
            textAlign: 'center',
            padding: 40,
            marginBottom: 24,
            borderColor: 'var(--ac)',
            background: 'rgba(0, 255, 178, 0.02)',
          }}
        >
          <div style={{ fontSize: 32, marginBottom: 12 }}>🤖 ⚡</div>
          <h2 style={{ fontSize: 20, color: 'var(--ac)', marginBottom: 8 }}>
            O Gemini 2.5 Pro está analisando a coerência estratégica da sua startup
          </h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 600, margin: '0 auto' }}>
            Cruzando Proposta de Valor, Análise de Mercado, Modelo de Receita, Planejamento Financeiro e Concorrência. Isso pode levar até 30 segundos...
          </p>
        </div>
      )}

      {/* Conteúdo do Diagnóstico */}
      {!loading && !currentResult && history.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>📊</div>
          <h2>Nenhum Diagnóstico Gerado Ainda</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: 500, margin: '12px auto 24px auto', lineHeight: 1.6 }}>
            Clique no botão abaixo para rodar uma análise cruzada de todos os módulos preenchidos do projeto com o modelo de inteligência avançada Gemini 2.5 Pro.
          </p>
          <button onClick={handleRunDiagnostic} className="primary" style={{ padding: '12px 24px' }}>
            ⚡ RODAR DIAGNÓSTICO IA AGORA
          </button>
        </div>
      )}

      {!loading && currentResult && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Card Principal: Score & Maturidade */}
          <div
            className="card"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: 24,
              borderLeft: `6px solid ${getScoreColor(currentResult.score)}`,
            }}
          >
            <div>
              <span className="terminal-header">SCORE DE MATURIDADE ESTRATÉGICA</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 4 }}>
                <span
                  style={{
                    fontSize: 48,
                    fontWeight: 800,
                    fontFamily: 'var(--font-display)',
                    color: getScoreColor(currentResult.score),
                  }}
                >
                  {currentResult.score}
                  <span style={{ fontSize: 24, color: 'var(--text-muted)' }}>/100</span>
                </span>

                <div>
                  <span
                    className="badge"
                    style={{
                      fontSize: 12,
                      padding: '4px 10px',
                      borderColor: getScoreColor(currentResult.score),
                      color: getScoreColor(currentResult.score),
                    }}
                  >
                    NÍVEL: {currentResult.nivel.toUpperCase()}
                  </span>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 6 }}>
                    Gerado em: {new Date(selectedDiagnostic!.created_at).toLocaleString('pt-BR')}
                  </div>
                </div>
              </div>
            </div>

            {/* Seletor de Histórico se houver mais de 1 */}
            {history.length > 1 && (
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: 10, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                  HISTÓRICO DE ANÁLISES ({history.length})
                </span>
                <select
                  value={selectedDiagnostic!.id}
                  onChange={(e) => {
                    const found = history.find(h => h.id === e.target.value);
                    if (found) setSelectedDiagnostic(found);
                  }}
                  style={{ width: 'auto', minWidth: 200 }}
                >
                  {history.map((h) => (
                    <option key={h.id} value={h.id}>
                      {new Date(h.created_at).toLocaleDateString('pt-BR')} — Score: {h.resultado.score}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Duas Colunas: Forças (Esquerda) vs Próximos Passos (Direita) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            {/* Forças */}
            <div className="card">
              <div className="terminal-header" style={{ color: 'var(--ac)' }}>
                💪 FORÇAS IDENTIFICADAS ({currentResult.forcas?.length || 0})
              </div>
              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
                {currentResult.forcas?.map((item, idx) => (
                  <li key={idx} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 12, lineHeight: 1.5 }}>
                    <span style={{ color: 'var(--ac)' }}>✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Próximos Passos */}
            <div className="card">
              <div className="terminal-header" style={{ color: 'var(--ac3)' }}>
                🚀 PRÓXIMOS PASSOS RECOMENDADOS ({currentResult.proximos_passos?.length || 0})
              </div>
              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
                {currentResult.proximos_passos?.map((item, idx) => (
                  <li key={idx} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 12, lineHeight: 1.5 }}>
                    <span style={{ color: 'var(--ac3)' }}>➔</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Cards de Gaps com Badge de Urgência */}
          <div className="card">
            <div className="terminal-header" style={{ color: 'var(--ac2)' }}>
              ⚠️ GAPS E PONTOS DE ATENÇÃO ({currentResult.gaps?.length || 0})
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16, marginTop: 12 }}>
              {currentResult.gaps?.map((gap, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: 14,
                    borderRadius: 6,
                    backgroundColor: 'var(--su2)',
                    border: '1px solid var(--bo)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontWeight: 700, fontSize: 11, color: '#fff' }}>{gap.campo}</span>
                      <span
                        className={`badge ${getUrgencyBadgeClass(gap.urgencia)}`}
                        style={{ fontSize: 9 }}
                      >
                        URGÊNCIA: {gap.urgencia.toUpperCase()}
                      </span>
                    </div>

                    <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, lineHeight: 1.4 }}>
                      <strong>Problema:</strong> {gap.problema}
                    </p>
                  </div>

                  <div style={{ paddingTop: 8, borderTop: '1px solid var(--bo)', fontSize: 11, color: 'var(--ac)' }}>
                    🎯 <strong>Ação recomendada:</strong> {gap.acao}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Inconsistências Detectadas */}
          {currentResult.inconsistencias && currentResult.inconsistencias.length > 0 && (
            <div className="card" style={{ borderColor: 'var(--y)' }}>
              <div className="terminal-header" style={{ color: 'var(--y)' }}>
                🔀 INCONSISTÊNCIAS ENTRE MÓDULOS ({currentResult.inconsistencias.length})
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
                {currentResult.inconsistencias.map((inc, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 12,
                      borderRadius: 6,
                      background: 'rgba(255, 209, 102, 0.05)',
                      border: '1px solid rgba(255, 209, 102, 0.2)',
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--y)', marginBottom: 4 }}>
                      {inc.entre}
                    </div>
                    <p style={{ fontSize: 11, color: '#e2e8f0', marginBottom: 4 }}>{inc.descricao}</p>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                      <strong>Impacto no Negócio:</strong> {inc.impacto}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
