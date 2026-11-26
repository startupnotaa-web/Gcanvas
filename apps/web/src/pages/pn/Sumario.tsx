import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { Button } from '../../components/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useToast } from '../../components/Toast';
import { useModule } from '../../lib/useModule';
import { api } from '../../lib/api';
import { Link } from 'react-router-dom';
import { routes } from '../../lib/routes';
import { useProjectStore } from '../../store/useProjectStore';

export function Sumario() {
  const { id } = useParams<{ id: string }>();
  const { campos, set } = useModule('pn_sumario', 5);
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  const [rascunho, setRascunho] = useState('');
  // O briefing escrito na Síntese do negócio é o ponto de partida do resumo.
  const briefing: string = useProjectStore((s) => s.modules.canvas?.campos?.briefing) || '';
  const usarBriefing = () => {
    set('resumo', campos.resumo ? `${campos.resumo}\n\n${briefing}` : briefing);
    toast.show({ kind: 'ok', text: 'Briefing acrescentado a “O que o seu negócio faz?”. Ajuste o texto para quem vai ler o plano.' });
  };

  // A IA escreve um rascunho só com o que já está nos módulos. Ele aparece para revisão e só entra no campo se a pessoa quiser.
  const gerarRascunho = async () => {
    setBusy(true);
    try {
      const res = await api.post(`/projects/${id}/metodo/sumario`);
      setRascunho(String(res.data?.sumario ?? ''));
      setAsking(false);
    } catch (e: any) {
      toast.show({ kind: 'error', text: e?.response?.data?.error?.message || 'A IA não respondeu agora. Tente de novo em instantes.' });
    } finally {
      setBusy(false);
    }
  };
  const usarRascunho = () => {
    set('resumo', campos.resumo ? `${campos.resumo}\n\n${rascunho}` : rascunho);
    setRascunho('');
    toast.show({ kind: 'ok', text: 'Rascunho acrescentado a “O que o seu negócio faz?”. Complete o que estiver entre colchetes.' });
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="pn_sumario"
      moduleName="Sumário executivo"
      framework="Estrutura sintética"
      bannerText="O sumário executivo é o cartão de visitas do plano. Escreva por último, resumindo os outros módulos de forma clara para quem investe."
      basePath="pn"
      onSocraticGlobal={() => setAsking(true)}
      globalActionLabel="Escrever rascunho com IA"
    >
      {rascunho && (
        <div className="ai-card" aria-live="polite">
          <p className="hip-ia__title"><span className="ai-mark">Rascunho da IA</span>, feito só com o que está nos módulos</p>
          <p style={{ whiteSpace: 'pre-wrap' }}>{rascunho}</p>
          <div className="cluster">
            <Button variant="primary" onClick={usarRascunho}>Usar no resumo</Button>
            <Button variant="ghost" onClick={() => setRascunho('')}>Descartar</Button>
          </div>
        </div>
      )}
      {briefing.trim() && (
        <div className="briefing-ref">
          <p className="briefing-ref__title">Seu briefing, da <Link to={routes.canvas(id!, 'canvas')}>Síntese do negócio</Link></p>
          <p style={{ whiteSpace: 'pre-wrap' }}>{briefing}</p>
          <Button size="sm" onClick={usarBriefing}>Usar como ponto de partida do resumo</Button>
        </div>
      )}
      <Field
        label="O que o seu negócio faz?"
        hint="Diga em poucas frases qual é a sua proposta de valor."
        rows={6}
        value={campos.resumo || ''}
        onChange={(v) => set('resumo', v)}
      />
      <Field
        label="Por que o negócio existe?"
        hint="Inclua aonde você quer chegar."
        value={campos.missao || ''}
        onChange={(v) => set('missao', v)}
      />
      <Field
        label="Que problema você resolve?"
        hint="Diga também o tamanho do mercado."
        value={campos.oportunidade || ''}
        onChange={(v) => set('oportunidade', v)}
      />
      <Field
        label="O que torna a sua solução melhor que as alternativas?"
        value={campos.vantagem || ''}
        onChange={(v) => set('vantagem', v)}
      />
      <Field
        label="Quanto dinheiro você precisa e para quê?"
        hint="Se não busca investimento, escreva isso."
        value={campos.capital || ''}
        onChange={(v) => set('capital', v)}
      />

      <ConfirmDialog
        open={asking}
        title="Escrever um rascunho do sumário com IA?"
        text="A IA lê o que você já escreveu nos módulos e propõe um rascunho. Você revisa antes de usar; nada é alterado sem a sua confirmação."
        confirmLabel="Escrever rascunho"
        cancelLabel="Cancelar"
        busy={busy}
        onConfirm={gerarRascunho}
        onCancel={() => setAsking(false)}
      />
    </ModuleLayout>
  );
}
