import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { api } from '../../lib/api';
import { HexLoader } from '../../components/HexLoader';
import { FunnelChart, Funnel, Tooltip, LabelList, ResponsiveContainer } from 'recharts';

export function PesquisaMercado() {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  
  const [setor, setSetor] = useState('Tecnologia');
  const [mercadoAlvo, setMercadoAlvo] = useState('');
  
  const [loadingStep, setLoadingStep] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get(`/projects/${id}/market-research`);
        if (res.data && res.data.length > 0) {
          setData(res.data[0].dados);
        }
      } catch (err) {
        console.error(err);
      }
    }
    load();
  }, [id]);

  const handlePesquisar = async () => {
    if (!id || !mercadoAlvo) return;
    setLoading(true);
    setLoadingStep('Buscando dados de mercado...');
    
    // Simulate steps since we don't have streaming from backend yet
    const t1 = setTimeout(() => setLoadingStep('Analisando concorrentes...'), 2000);
    const t2 = setTimeout(() => setLoadingStep('Estruturando resultado...'), 4000);

    try {
      const res = await api.post(`/projects/${id}/market-research`, {
        setor,
        mercadoAlvo
      });
      setData(res.data.dados);
    } catch (err) {
      console.error(err);
      alert("Ocorreu um erro ao processar a pesquisa.");
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      setLoading(false);
    }
  };

  const funnelData = data ? [
    { name: 'TAM', value: 100, label: data.tam.valor, fill: 'var(--brand-grad-start)' },
    { name: 'SAM', value: 60, label: data.sam.valor, fill: 'var(--brand-grad-end)' },
    { name: 'SOM', value: 20, label: data.som.valor, fill: 'var(--text-3)' }
  ] : [];

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="mercado"
      moduleName="Pesquisa de Mercado com IA"
      icon="◎"
      color="#00FFB2"
      framework="Google Search Grounding + Gemini"
      bannerText="Descubra o tamanho real do seu mercado (TAM, SAM, SOM), concorrentes e tendências utilizando inteligência artificial conectada à internet."
    >
      <Card className="mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-bold text-[var(--text-1)] mb-1">Setor</label>
            <select 
              value={setor}
              onChange={(e) => setSetor(e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-[var(--text-1)] focus:border-[var(--brand-grad-start)] outline-none"
            >
              <option value="Tecnologia">Tecnologia</option>
              <option value="Saúde">Saúde</option>
              <option value="Finanças">Finanças</option>
              <option value="Educação">Educação</option>
              <option value="Varejo">Varejo</option>
              <option value="Indústria">Indústria</option>
              <option value="Serviços">Serviços</option>
              <option value="Agrotech">Agrotech</option>
              <option value="Outro">Outro</option>
            </select>
          </div>
          <div className="flex-[2]">
            <label className="block text-sm font-bold text-[var(--text-1)] mb-1">Mercado-alvo (Público / Nicho)</label>
            <input 
              type="text"
              value={mercadoAlvo}
              onChange={(e) => setMercadoAlvo(e.target.value)}
              placeholder="Ex: Clínicas odontológicas de pequeno porte no Brasil"
              className="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-[var(--text-1)] focus:border-[var(--brand-grad-start)] outline-none"
            />
          </div>
          <Button onClick={handlePesquisar} disabled={loading || !mercadoAlvo}>
            {loading ? (
              <span className="flex items-center gap-2">
                <HexLoader size={16} /> {loadingStep}
              </span>
            ) : "◈ PESQUISAR MERCADO"}
          </Button>
        </div>
      </Card>

      {data && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="text-center">
              <div className="text-sm text-[var(--text-2)] mb-1 font-bold">TAM (Total Addressable Market)</div>
              <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[var(--brand-grad-start)] to-[var(--brand-grad-end)]">
                {data.tam?.valor || '-'}
              </div>
              <div className="text-xs text-[var(--text-3)] mt-2">Fonte: {data.tam?.fonte || '-'}</div>
            </Card>
            <Card className="text-center">
              <div className="text-sm text-[var(--text-2)] mb-1 font-bold">SAM (Serviceable Available Market)</div>
              <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[var(--brand-grad-start)] to-[var(--brand-grad-end)]">
                {data.sam?.valor || '-'}
              </div>
              <div className="text-xs text-[var(--text-3)] mt-2">Metodologia: {data.sam?.metodologia || '-'}</div>
            </Card>
            <Card className="text-center">
              <div className="text-sm text-[var(--text-2)] mb-1 font-bold">SOM (Serviceable Obtainable Market)</div>
              <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[var(--brand-grad-start)] to-[var(--brand-grad-end)]">
                {data.som?.valor || '-'}
              </div>
              <div className="text-xs text-[var(--text-3)] mt-2">Premissa: {data.som?.premissa || '-'}</div>
            </Card>
          </div>

          <Card>
            <h3 className="text-lg font-bold text-[var(--text-1)] mb-4">Proporção de Mercado</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <FunnelChart>
                  <Tooltip contentStyle={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }} />
                  <Funnel
                    dataKey="value"
                    data={funnelData}
                    isAnimationActive
                  >
                    <LabelList position="right" fill="var(--text-1)" stroke="none" dataKey="name" />
                    <LabelList position="center" fill="#fff" stroke="none" dataKey="label" />
                  </Funnel>
                </FunnelChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-bold text-[var(--text-1)] mb-4">CAGR (Taxa de Crescimento Anual Composta)</h3>
            <div className="flex items-center gap-4">
              <div className="text-4xl font-bold text-[var(--brand-grad-start)]">{data.cagr?.valor || '-'}</div>
              <div className="text-sm text-[var(--text-2)]">Período projetado: {data.cagr?.periodo || '-'}</div>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-bold text-[var(--text-1)] mb-4">Cenário Competitivo</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.concorrentes?.map((c: any, i: number) => (
                <div key={i} className="p-4 rounded border border-[var(--border)] bg-[var(--surface-1)]">
                  <div className="flex justify-between items-start mb-2">
                    <strong className="text-[var(--text-1)] text-lg">{c.nome}</strong>
                    <span className="text-xs px-2 py-1 rounded bg-[var(--surface-2)] text-[var(--text-2)]">{c.tipo}</span>
                  </div>
                  <div className="text-sm text-[var(--text-2)] mb-2"><strong>Diferencial:</strong> {c.diferencial}</div>
                  <div className="text-sm text-[var(--text-2)]"><strong>Tração:</strong> {c.tracao}</div>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <h3 className="text-lg font-bold text-[var(--text-1)] mb-4">Tendências de Mercado</h3>
              <ul className="list-disc pl-5 space-y-2 text-[var(--text-2)]">
                {data.tendencias?.map((t: string, i: number) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </Card>
            <Card>
              <h3 className="text-lg font-bold text-[var(--text-1)] mb-4">Contexto Regulatório e Oportunidade</h3>
              <div className="mb-4">
                <strong className="block text-[var(--text-1)] mb-1">Regulatório:</strong>
                <p className="text-[var(--text-2)] text-sm leading-relaxed">{data.regulatorio}</p>
              </div>
              <div>
                <strong className="block text-[var(--text-1)] mb-1">Oportunidade (Gap):</strong>
                <p className="text-[var(--text-2)] text-sm leading-relaxed">{data.oportunidade}</p>
              </div>
            </Card>
          </div>

          <div className="p-4 rounded border border-[var(--border)] bg-[var(--surface-1)]">
            <h4 className="text-sm font-bold text-[var(--text-2)] mb-2">Fontes Citadas</h4>
            <ul className="text-xs space-y-1">
              {data.fontes?.map((f: any, i: number) => (
                <li key={i}>
                  <a href={f.url} target="_blank" rel="noreferrer" className="text-[var(--brand-grad-start)] hover:underline">
                    {f.titulo}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </ModuleLayout>
  );
}
