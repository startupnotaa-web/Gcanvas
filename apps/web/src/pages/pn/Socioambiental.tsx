import { useParams } from 'react-router-dom';
import { useProjectStore } from '../../store/useProjectStore';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { api } from '../../lib/api';

export function Socioambiental() {
  const { id } = useParams<{ id: string }>();
  const { modules, updateField } = useProjectStore();

  const moduloId = 'pn_socioamb';
  const data = modules[moduloId]?.campos || {};

  const handleFieldChange = (field: string, value: string) => {
    updateField(moduloId, field, value, 5);
  };

  const handleSocratic = async (field: string) => {
    const res = await api.post(`/projects/${id}/modules/socratic`, { modulo: moduloId, field });
    handleFieldChange(field, data[field] ? `${data[field]}\n\n${res.data.suggestion}` : res.data.suggestion);
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={moduloId}
      moduleName="Gestão Socioambiental"
      icon="⑨"
      color="#00FF00"
      framework="Critérios ESG / ODS"
      bannerText="As práticas ESG (Ambiental, Social e Governança) são essenciais hoje. Detalhe como sua empresa reduz impactos negativos e gera externalidades positivas."
      basePath="pn"
      prevModule={{ id: 'pn_tecnologia', name: 'Tecnologia' }}
      nextModule={{ id: 'pn_financeiro', name: 'Financeiro' }}
    >
      <Field
        label="Impacto Ambiental"
        hint="Como você reduz o lixo, consumo de recursos e emissão de carbono?"
        value={data['ambiental'] || ''}
        onChange={(val) => handleFieldChange('ambiental', val)}
        onSocraticAi={() => handleSocratic('ambiental')}
      />
      <Field
        label="Responsabilidade Social"
        hint="Como você contribui para a comunidade no seu entorno e para seus funcionários?"
        value={data['social'] || ''}
        onChange={(val) => handleFieldChange('social', val)}
        onSocraticAi={() => handleSocratic('social')}
      />
      <Field
        label="Governança Corporativa"
        hint="Quais são as políticas de ética, transparência e compliance da empresa?"
        value={data['governanca'] || ''}
        onChange={(val) => handleFieldChange('governanca', val)}
        onSocraticAi={() => handleSocratic('governanca')}
      />
    </ModuleLayout>
  );
}
