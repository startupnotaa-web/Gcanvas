import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { useProjectStore } from '../../store/useProjectStore';

export function Ideario() {
  const { id } = useParams<{ id: string }>();
  const store = useProjectStore();
  const moduloId = 'ideario';

  const storeProjectId = store.projectId;
  const loadProject = store.loadProject;
  const loadError = store.loadError;

  useEffect(() => {
    if (id && storeProjectId !== id && !loadError) {
      loadProject(id);
    }
  }, [id, storeProjectId, loadProject, loadError]);

  const campos = store.modules[moduloId]?.campos || {};

  const handleUpdate = (field: string, value: string) => {
    store.updateField(moduloId, field, value, 4);
  };

  const handleSocratic = (field: string) => {
    alert(`Mock Socrática para o campo: ${field}`);
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={moduloId}
      moduleName="Ideário Estratégico"
      icon="◇"
      color="#B08FFF"
      framework="Golden Circle (Simon Sinek)"
      bannerText="Comece pelo Porquê. A missão descreve o propósito de existir, não a atividade. A visão precisa ser específica o suficiente para saber se foi alcançada."
      prevModule={{ id: 'ideacao', name: 'Ideação' }}
      nextModule={{ id: 'swot', name: 'Avaliação Estratégica' }}
    >
      <Field
        label="Missão"
        hint="Por que a empresa existe? Uma frase que sobreviveria a uma mudança completa de produto."
        rows={3}
        value={campos.missao || ''}
        onChange={(val) => handleUpdate('missao', val)}
        onSocraticAi={() => handleSocratic('missao')}
      />
      <Field
        label="Visão"
        hint="Onde a empresa quer chegar e até quando? Precisa ser verificável."
        rows={3}
        value={campos.visao || ''}
        onChange={(val) => handleUpdate('visao', val)}
        onSocraticAi={() => handleSocratic('visao')}
      />
      <Field
        label="Valores"
        hint="Princípios que a empresa mantém mesmo quando custam dinheiro. Se não custa nada, não é valor."
        rows={3}
        value={campos.valores || ''}
        onChange={(val) => handleUpdate('valores', val)}
        onSocraticAi={() => handleSocratic('valores')}
      />
      <Field
        label="Metas Estratégicas"
        hint="3 a 5 metas com número e prazo. Formato OKR quando possível."
        rows={3}
        value={campos.metas || ''}
        onChange={(val) => handleUpdate('metas', val)}
        onSocraticAi={() => handleSocratic('metas')}
      />
    </ModuleLayout>
  );
}
