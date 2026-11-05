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
    // O painel Aprofundar ainda não tem IA (em breve); nada é chamado daqui.
    void field;
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={moduloId}
      moduleName="Ideação"
      icon="✦"
      color="#FFD166"
      framework="Value Proposition Design (Osterwalder)"
      bannerText="A oferta de valor não é o que você vende: é a dor que você alivia ou o ganho que você cria. Descreva pelo olhar do cliente, não do produto."
      nextModule={{ id: 'ideario', name: 'Ideário Estratégico' }}
    >
      <Field
        label="O que mudou no mundo que abre espaço para o seu projeto?"
        hint="Pode ser uma mudança no mercado, no comportamento das pessoas ou na tecnologia. Cite o que você viu ou leu, não só o que acha."
        rows={4}
        value={campos.cenarios || ''}
        onChange={(val) => handleUpdate('cenarios', val)}
        onSocraticAi={() => handleSocratic('cenarios')}
      />
      <Field
        label="Que dor você alivia ou que ganho você cria para o cliente?"
        hint="Escreva do ponto de vista do cliente. Se ele explicasse em 10 segundos, o que diria?"
        rows={4}
        value={campos.ofertaValor || ''}
        onChange={(val) => handleUpdate('ofertaValor', val)}
        onSocraticAi={() => handleSocratic('ofertaValor')}
      />
    </ModuleLayout>
  );
}
