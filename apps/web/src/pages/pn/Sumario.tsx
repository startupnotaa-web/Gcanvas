import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useToast } from '../../components/Toast';
import { useModule } from '../../lib/useModule';
import { api } from '../../lib/api';

export function Sumario() {
  const { id } = useParams<{ id: string }>();
  const { campos, set } = useModule('pn_sumario', 5);
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  // O backend devolve um texto FIXO (igual para todos os projetos): é demonstração, e só entra depois de confirmar.
  const inserirExemplo = async () => {
    setBusy(true);
    try {
      const res = await api.post(`/projects/${id}/modules/pn_sumario/generate`);
      set('resumo', campos.resumo ? `${campos.resumo}\n\n${res.data.sumario}` : res.data.sumario);
      toast.show({ kind: 'info', text: 'Texto de exemplo inserido no resumo.' });
      setAsking(false);
    } catch {
      toast.show({ kind: 'error', text: 'Não foi possível inserir o texto de exemplo. A conexão caiu; tente de novo.' });
    } finally {
      setBusy(false);
    }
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
      globalActionLabel="Inserir texto de exemplo"
    >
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
        title="Inserir um texto de exemplo no resumo?"
        text="É uma demonstração: o texto é igual para todos os projetos e será acrescentado ao campo “O que o seu negócio faz?”. Você pode apagá-lo depois."
        confirmLabel="Inserir texto de exemplo"
        cancelLabel="Cancelar"
        busy={busy}
        onConfirm={inserirExemplo}
        onCancel={() => setAsking(false)}
      />
    </ModuleLayout>
  );
}
