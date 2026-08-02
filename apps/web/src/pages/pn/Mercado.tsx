import { useParams } from 'react-router-dom';
import { useProjectStore } from '../../store/useProjectStore';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { api } from '../../lib/api';

export function Mercado() {
  const { id } = useParams<{ id: string }>();
  const { modules, updateField } = useProjectStore();

  const moduloId = 'pn_mercado';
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
      moduleName="Análise de Mercado"
      icon="④"
      color="#FF3366"
      framework="TAM / SAM / SOM"
      bannerText="O mercado é o ecossistema onde você opera. Defina o tamanho da oportunidade e analise profundamente os concorrentes e o perfil do cliente ideal."
      basePath="pn"
      prevModule={{ id: 'pn_produtos', name: 'Produtos' }}
      nextModule={{ id: 'pn_marketing', name: 'Marketing' }}
    >
      <Field
        label="Tamanho do Mercado (TAM/SAM/SOM)"
        hint="Qual o mercado total, servível e obtível?"
        value={data['tamanho'] || ''}
        onChange={(val) => handleFieldChange('tamanho', val)}
        onSocraticAi={() => handleSocratic('tamanho')}
      />
      <Field
        label="Perfil do Cliente (Persona)"
        hint="Quem é o cliente ideal? Dados demográficos e comportamentais."
        value={data['persona'] || ''}
        onChange={(val) => handleFieldChange('persona', val)}
        onSocraticAi={() => handleSocratic('persona')}
      />
      <Field
        label="Análise da Concorrência"
        hint="Quem são os concorrentes diretos e indiretos?"
        value={data['concorrentes'] || ''}
        onChange={(val) => handleFieldChange('concorrentes', val)}
        onSocraticAi={() => handleSocratic('concorrentes')}
      />
      <Field
        label="Tendências do Setor"
        hint="O que está mudando neste mercado nos próximos 3 a 5 anos?"
        value={data['tendencias'] || ''}
        onChange={(val) => handleFieldChange('tendencias', val)}
        onSocraticAi={() => handleSocratic('tendencias')}
      />
    </ModuleLayout>
  );
}
