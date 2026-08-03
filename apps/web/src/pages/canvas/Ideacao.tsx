import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { useProjectStore } from '../../store/useProjectStore';

export function Ideacao() {
  const { id } = useParams<{ id: string }>();
  const store = useProjectStore();
  const moduloId = 'ideacao';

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
    store.updateField(moduloId, field, value, 2);
  };

  const handleSocratic = (field: string) => {
    alert(`Mock Socrática para o campo: ${field}`);
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={moduloId}
      moduleName="Ideação"
      icon="✦"
      color="#FFD166"
      framework="Value Proposition Design (Osterwalder)"
      bannerText="A oferta de valor não é o que você vende — é a dor que você alivia ou o ganho que você cria. Descreva pela ótica do cliente, nunca pela do produto."
      nextModule={{ id: 'ideario', name: 'Ideário Estratégico' }}
    >
      <Field
        label="Cenários e Tendências"
        hint="Que mudanças de mercado, comportamento ou tecnologia abriram esta janela? Cite dados ou observações concretas, não intuições."
        rows={4}
        value={campos.cenarios || ''}
        onChange={(val) => handleUpdate('cenarios', val)}
        onSocraticAi={() => handleSocratic('cenarios')}
      />
      <Field
        label="Oferta de Valor"
        hint="Qual dor específica você alivia e qual ganho você cria? Se o cliente explicasse em 10 segundos, o que ele diria?"
        rows={4}
        value={campos.ofertaValor || ''}
        onChange={(val) => handleUpdate('ofertaValor', val)}
        onSocraticAi={() => handleSocratic('ofertaValor')}
      />
    </ModuleLayout>
  );
}
