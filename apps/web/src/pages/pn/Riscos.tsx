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

  // O backend devolve 3 riscos FIXOS (iguais para todos os projetos): demonstração, só entram depois de confirmar.
  const adicionarExemplos = async () => {
    setBusy(true);
    try {
      const res = await api.post(`/projects/${id}/modules/pn_risco/identify`);
      let existentes: unknown[] = [];
      try {
        if (campos.riscos_gut) existentes = JSON.parse(campos.riscos_gut);
      } catch {
        existentes = [];
      }
      const novos = res.data.riscos.map((r: object) => ({ ...r, id: Math.random().toString(36).substring(7) }));
      set('riscos_gut', JSON.stringify([...existentes, ...novos]));
      toast.show({ kind: 'info', text: `${novos.length} riscos de exemplo adicionados à matriz.` });
      setAsking(false);
    } catch {
      toast.show({ kind: 'error', text: 'Não foi possível adicionar os riscos de exemplo. A conexão caiu; tente de novo.' });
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
        title="Adicionar 3 riscos de exemplo?"
        text="É uma demonstração: os riscos são os mesmos para todos os projetos e entram na sua matriz. Você pode removê-los depois."
        confirmLabel="Adicionar riscos de exemplo"
        cancelLabel="Cancelar"
        busy={busy}
        onConfirm={adicionarExemplos}
        onCancel={() => setAsking(false)}
      />
    </ModuleLayout>
  );
}
