import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { GutMatrix } from '../../components/GutMatrix';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useToast } from '../../components/Toast';
import { useModule } from '../../lib/useModule';
import { api } from '../../lib/api';

export function Riscos() {
  const { id } = useParams<{ id: string }>();
  const { campos, set } = useModule('pn_risco', 3);
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const partes = [campos.riscos_gut, campos.mitigacao, campos.contingencia].filter((v) => typeof v === 'string' && v.trim()).length;

  // A IA sugere riscos a partir do que está nos módulos. Eles entram com G, U e T neutros (3), como um risco novo; quem pontua é a pessoa.
  const adicionarSugestoes = async () => {
    setBusy(true);
    try {
      const res = await api.post(`/projects/${id}/metodo/riscos`);
      let existentes: unknown[] = [];
      try {
        if (campos.riscos_gut) existentes = JSON.parse(campos.riscos_gut);
      } catch {
        existentes = [];
      }
      const lista: { risco: string }[] = Array.isArray(res.data?.riscos) ? res.data.riscos : [];
      const novos = lista.map((r) => ({ id: Math.random().toString(36).substring(7), risco: r.risco, g: 3, u: 3, t: 3 }));
      if (novos.length === 0) {
        toast.show({ kind: 'info', text: 'A IA não encontrou riscos novos no que você escreveu.' });
      } else {
        set('riscos_gut', JSON.stringify([...existentes, ...novos]));
        toast.show({ kind: 'ok', text: `${novos.length} riscos sugeridos entraram na matriz com nota neutra. Ajuste G, U e T de cada um.` });
      }
      setAsking(false);
    } catch (e: any) {
      toast.show({ kind: 'error', text: e?.response?.data?.error?.message || 'A IA não respondeu agora. Tente de novo em instantes.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="pn_risco"
      moduleName="Análise de riscos"
      framework="Matriz GUT"
      bannerText="Um plano realista olha para o que pode dar errado. Liste os riscos e priorize pela gravidade, urgência e tendência de piorar (matriz GUT)."
      basePath="pn"
      progressText={<><span className="num">{partes}</span> de <span className="num">3</span> partes preenchidas</>}
    >
      <GutMatrix value={campos.riscos_gut || ''} onChange={(v) => set('riscos_gut', v === '[]' ? '' : v)} onAutoIdentify={() => setAsking(true)} />

      <Field
        label="O que você vai fazer para evitar os principais riscos?"
        hint="São os planos de prevenção para os riscos mais altos da matriz."
        value={campos.mitigacao || ''}
        onChange={(v) => set('mitigacao', v)}
      />
      <Field
        label="Se um risco acontecer, qual é o plano B?"
        hint="Descreva a ação imediata para reduzir o dano."
        value={campos.contingencia || ''}
        onChange={(v) => set('contingencia', v)}
      />

      <ConfirmDialog
        open={asking}
        title="Pedir à IA riscos do seu negócio?"
        text="A IA lê o que você escreveu nos módulos e sugere até 5 riscos. Eles entram na matriz com nota neutra (3) para você pontuar ou remover."
        confirmLabel="Sugerir riscos"
        cancelLabel="Cancelar"
        busy={busy}
        onConfirm={adicionarSugestoes}
        onCancel={() => setAsking(false)}
      />
    </ModuleLayout>
  );
}
