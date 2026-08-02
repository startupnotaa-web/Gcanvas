import { useParams } from 'react-router-dom';
import { useProjectStore } from '../../store/useProjectStore';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { api } from '../../lib/api';

export function Tecnologia() {
  const { id } = useParams<{ id: string }>();
  const { modules, updateField } = useProjectStore();

  const moduloId = 'pn_tecnologia';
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
      moduleName="Gestão da Tecnologia"
      icon="⑧"
      color="#0066FF"
      framework="Arquitetura & Segurança"
      bannerText="A infraestrutura de TI suporta o crescimento do negócio. Mapeie a arquitetura técnica, as políticas de segurança e a adequação legal aos dados dos clientes."
      basePath="pn"
      prevModule={{ id: 'pn_pessoas', name: 'Pessoas' }}
      nextModule={{ id: 'pn_socioamb', name: 'Socioambiental' }}
    >
      <Field
        label="Arquitetura de Sistemas"
        hint="Quais as ferramentas e plataformas essenciais para a operação?"
        value={data['sistemas'] || ''}
        onChange={(val) => handleFieldChange('sistemas', val)}
        onSocraticAi={() => handleSocratic('sistemas')}
      />
      <Field
        label="Segurança da Informação"
        hint="Como você protege os dados da empresa contra ataques ou vazamentos?"
        value={data['seguranca'] || ''}
        onChange={(val) => handleFieldChange('seguranca', val)}
        onSocraticAi={() => handleSocratic('seguranca')}
      />
      <Field
        label="Conformidade de Dados (LGPD)"
        hint="Como você coleta, trata e protege os dados dos seus usuários?"
        value={data['lgpd'] || ''}
        onChange={(val) => handleFieldChange('lgpd', val)}
        onSocraticAi={() => handleSocratic('lgpd')}
      />
    </ModuleLayout>
  );
}
