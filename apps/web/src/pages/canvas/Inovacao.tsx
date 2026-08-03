import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { useProjectStore } from '../../store/useProjectStore';

export function Inovacao() {
  const { id } = useParams<{ id: string }>();
  const store = useProjectStore();
  const moduloId = 'inovacao';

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
      moduleName="Gestão da Inovação"
      icon="⟁"
      color="#4DFFEA"
      framework="Manual de Oslo + Três Horizontes (McKinsey)"
      bannerText="Oslo classifica a inovação em produto, processo, marketing ou organizacional. Os Horizontes separam o que sustenta o negócio hoje (H1), o que cresce (H2) e o que reinventa (H3)."
      prevModule={{ id: 'swot', name: 'Avaliação Estratégica' }}
      nextModule={{ id: 'gerenciais', name: 'Ações Gerenciais' }}
    >
      <Field
        label="Tipos de Inovação"
        hint="Sua inovação é de produto, processo, marketing ou organizacional? Incremental, adjacente ou disruptiva?"
        rows={4}
        value={campos.tiposInovacao || ''}
        onChange={(val) => handleUpdate('tiposInovacao', val)}
        onSocraticAi={() => handleSocratic('tiposInovacao')}
      />
      <Field
        label="H1 — Sustentar"
        hint="O que mantém o negócio funcionando nos próximos 12 meses."
        rows={3}
        value={campos.horizonte1 || ''}
        onChange={(val) => handleUpdate('horizonte1', val)}
        onSocraticAi={() => handleSocratic('horizonte1')}
      />
      <Field
        label="H2 — Crescer"
        hint="O que expande o negócio em 1 a 3 anos."
        rows={3}
        value={campos.horizonte2 || ''}
        onChange={(val) => handleUpdate('horizonte2', val)}
        onSocraticAi={() => handleSocratic('horizonte2')}
      />
      <Field
        label="H3 — Reinventar"
        hint="Apostas de longo prazo com alto risco e alto retorno."
        rows={3}
        value={campos.horizonte3 || ''}
        onChange={(val) => handleUpdate('horizonte3', val)}
        onSocraticAi={() => handleSocratic('horizonte3')}
      />
    </ModuleLayout>
  );
}
