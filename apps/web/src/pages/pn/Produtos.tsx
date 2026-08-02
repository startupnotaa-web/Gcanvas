import { useParams } from 'react-router-dom';
import { useProjectStore } from '../../store/useProjectStore';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { api } from '../../lib/api';

export function Produtos() {
  const { id } = useParams<{ id: string }>();
  const { modules, updateField } = useProjectStore();

  const moduloId = 'pn_produtos';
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
      moduleName="Produtos e Serviços"
      icon="③"
      color="#B200FF"
      framework="Portfólio & Ciclo de Vida"
      bannerText="Descreva o que exatamente você vende. Foque nos benefícios para o cliente, no diferencial tecnológico e no estágio de maturidade de cada produto."
      basePath="pn"
      prevModule={{ id: 'pn_empresa', name: 'Empresa' }}
      nextModule={{ id: 'pn_mercado', name: 'Mercado' }}
    >
      <Field
        label="Portfólio de Produtos/Serviços"
        hint="Quais são os itens que compõem sua oferta?"
        value={data['portfolio'] || ''}
        onChange={(val) => handleFieldChange('portfolio', val)}
        onSocraticAi={() => handleSocratic('portfolio')}
      />
      <Field
        label="Diferenciais Tecnológicos"
        hint="O que torna a sua solução única em termos técnicos ou de qualidade?"
        value={data['diferenciais'] || ''}
        onChange={(val) => handleFieldChange('diferenciais', val)}
        onSocraticAi={() => handleSocratic('diferenciais')}
      />
      <Field
        label="Ciclo de Vida (Maturidade)"
        hint="Em que estágio está o produto? (MVP, tração, maturidade, declínio)"
        value={data['ciclo'] || ''}
        onChange={(val) => handleFieldChange('ciclo', val)}
        onSocraticAi={() => handleSocratic('ciclo')}
      />
      <Field
        label="Pesquisa e Desenvolvimento (P&D)"
        hint="Quais são as próximas inovações planejadas no roadmap?"
        value={data['roadmap'] || ''}
        onChange={(val) => handleFieldChange('roadmap', val)}
        onSocraticAi={() => handleSocratic('roadmap')}
      />
    </ModuleLayout>
  );
}
