import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { useModule } from '../../lib/useModule';

export function Inovacao() {
  const { id } = useParams<{ id: string }>();
  const { campos, set } = useModule('inovacao', 4);

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="inovacao"
      moduleName="Gestão da inovação"
      framework="Manual de Oslo + Três Horizontes (McKinsey)"
      bannerText="O Manual de Oslo classifica a inovação em produto, processo, marketing ou organização. Os três horizontes separam o que sustenta o negócio hoje (H1), o que o faz crescer (H2) e o que o reinventa (H3)."
    >
      <div className="grid-2 fields-aligned">
        <Field
          label="Que tipo de inovação é a sua?"
          hint="De produto, processo, marketing ou organização? E é incremental, adjacente ou disruptiva?"
          rows={3}
          value={campos.tiposInovacao || ''}
          onChange={(v) => set('tiposInovacao', v)}
        />
        <Field
          label="O que mantém o projeto funcionando nos próximos 12 meses?"
          hint="Horizonte 1: sustentar."
          rows={3}
          value={campos.horizonte1 || ''}
          onChange={(v) => set('horizonte1', v)}
        />
        <Field
          label="O que faz o projeto crescer entre 1 e 3 anos?"
          hint="Horizonte 2: crescer."
          rows={3}
          value={campos.horizonte2 || ''}
          onChange={(v) => set('horizonte2', v)}
        />
        <Field
          label="Que aposta de longo prazo você quer fazer, mesmo com risco alto?"
          hint="Horizonte 3: reinventar."
          rows={3}
          value={campos.horizonte3 || ''}
          onChange={(v) => set('horizonte3', v)}
        />
      </div>
    </ModuleLayout>
  );
}
