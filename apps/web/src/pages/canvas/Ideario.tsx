import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { useModule } from '../../lib/useModule';

export function Ideario() {
  const { id } = useParams<{ id: string }>();
  const { campos, set } = useModule('ideario', 4);

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="ideario"
      moduleName="Ideário estratégico"
      framework="Golden Circle (Simon Sinek)"
      bannerText="Comece pelo porquê. A missão diz por que o projeto existe, não o que ele faz. A visão precisa ser específica o bastante para você saber se foi alcançada."
    >
      <Field
        label="Por que o seu projeto existe?"
        hint="Uma frase que continuaria valendo mesmo se o produto mudasse por completo."
        rows={3}
        value={campos.missao || ''}
        onChange={(v) => set('missao', v)}
      />
      <Field
        label="Onde você quer chegar e até quando?"
        hint="Escreva de um jeito que dê para conferir depois se aconteceu."
        rows={3}
        value={campos.visao || ''}
        onChange={(v) => set('visao', v)}
      />
      <Field
        label="Que princípios você mantém mesmo quando custam dinheiro?"
        hint="Se manter o princípio não custa nada, ele ainda não é um valor."
        rows={3}
        value={campos.valores || ''}
        onChange={(v) => set('valores', v)}
      />
      <Field
        label="Quais metas você quer atingir?"
        hint="De 3 a 5 metas, cada uma com número e prazo."
        rows={3}
        value={campos.metas || ''}
        onChange={(v) => set('metas', v)}
      />
    </ModuleLayout>
  );
}
