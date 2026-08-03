import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { useProjectStore } from '../../store/useProjectStore';
import { BmcGrid } from '../../components/BmcGrid';

export function Gerenciais() {
  const { id } = useParams<{ id: string }>();
  const store = useProjectStore();
  const moduloId = 'gerenciais';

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
    store.updateField(moduloId, field, value, 8);
  };

  const handleSocratic = (field: string) => {
    alert(`Mock Socrática para o campo: ${field}`);
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={moduloId}
      moduleName="Ações Gerenciais"
      icon="⬡"
      color="#4D9FFF"
      framework="Business Model Canvas (Osterwalder)"
      bannerText="Os 9 blocos não são uma lista — são um sistema. Mudar um bloco força a revisar os outros. Preencha e depois teste a coerência entre eles."
      prevModule={{ id: 'inovacao', name: 'Gestão da Inovação' }}
      nextModule={{ id: 'kpi', name: 'KPIs' }}
    >
      <BmcGrid>
        <Field
          label="Segmentos de Clientes"
          hint="Quem exatamente? 'Todo mundo' não é segmento."
          rows={3}
          value={campos.segmentacao || ''}
          onChange={(val) => handleUpdate('segmentacao', val)}
          onSocraticAi={() => handleSocratic('segmentacao')}
        />
        <Field
          label="Canais"
          hint="Como o cliente descobre, compra e recebe."
          rows={3}
          value={campos.canais || ''}
          onChange={(val) => handleUpdate('canais', val)}
          onSocraticAi={() => handleSocratic('canais')}
        />
        <Field
          label="Relacionamento"
          hint="Como você adquire, retém e expande a base."
          rows={3}
          value={campos.relacionamento || ''}
          onChange={(val) => handleUpdate('relacionamento', val)}
          onSocraticAi={() => handleSocratic('relacionamento')}
        />
        <Field
          label="Atividades-Chave"
          hint="O que a empresa precisa fazer bem para entregar a oferta."
          rows={3}
          value={campos.atividadesChave || ''}
          onChange={(val) => handleUpdate('atividadesChave', val)}
          onSocraticAi={() => handleSocratic('atividadesChave')}
        />
        <Field
          label="Recursos-Chave"
          hint="Ativos indispensáveis: pessoas, tecnologia, capital, marca."
          rows={3}
          value={campos.recursosChave || ''}
          onChange={(val) => handleUpdate('recursosChave', val)}
          onSocraticAi={() => handleSocratic('recursosChave')}
        />
        <Field
          label="Parcerias-Chave"
          hint="Quem faz o que você escolheu não fazer."
          rows={3}
          value={campos.parceriasChave || ''}
          onChange={(val) => handleUpdate('parceriasChave', val)}
          onSocraticAi={() => handleSocratic('parceriasChave')}
        />
        <Field
          label="Time"
          hint="Quem executa e qual a lacuna crítica de competência hoje."
          rows={3}
          value={campos.time || ''}
          onChange={(val) => handleUpdate('time', val)}
          onSocraticAi={() => handleSocratic('time')}
        />
        <Field
          label="Fontes de Receita"
          hint="Como o dinheiro entra e com que recorrência."
          rows={3}
          value={campos.fontesReceita || ''}
          onChange={(val) => handleUpdate('fontesReceita', val)}
          onSocraticAi={() => handleSocratic('fontesReceita')}
        />
      </BmcGrid>
    </ModuleLayout>
  );
}
