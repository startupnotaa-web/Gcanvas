import { useParams } from 'react-router-dom';
import { useProjectStore } from '../../store/useProjectStore';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { api } from '../../lib/api';

export function Sumario() {
  const { id } = useParams<{ id: string }>();
  const { modules, updateField } = useProjectStore();

  const moduloId = 'pn_sumario';
  const data = modules[moduloId]?.campos || {};

  const handleFieldChange = (field: string, value: string) => {
    updateField(moduloId, field, value, 5);
  };

  const handleSocratic = async (field: string) => {
    const res = await api.post(`/projects/${id}/modules/socratic`, { modulo: moduloId, field });
    handleFieldChange(field, data[field] ? `${data[field]}\n\n${res.data.suggestion}` : res.data.suggestion);
  };

  const handleGenerateSummary = async () => {
    const res = await api.post(`/projects/${id}/modules/pn_sumario/generate`);
    handleFieldChange('resumo', data['resumo'] ? `${data['resumo']}\n\n${res.data.sumario}` : res.data.sumario);
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={moduloId}
      moduleName="Sumário Executivo"
      icon="①"
      color="#00FFB2"
      framework="Estrutura Sintética"
      bannerText="O Sumário Executivo é o cartão de visitas do seu negócio. Ele deve ser escrito por último, resumindo os principais pontos de todos os outros módulos de forma clara e atrativa para investidores."
      basePath="pn"
      onSocraticGlobal={handleGenerateSummary}
      nextModule={{ id: 'pn_empresa', name: 'Empresa' }}
    >
      <Field
        label="Resumo do Negócio"
        hint="O que a empresa faz? Qual a sua proposta de valor única?"
        value={data['resumo'] || ''}
        onChange={(val) => handleFieldChange('resumo', val)}
        onSocraticAi={() => handleSocratic('resumo')}
        rows={6}
      />
      <Field
        label="Missão e Visão"
        hint="Por que a empresa existe e onde quer chegar?"
        value={data['missao'] || ''}
        onChange={(val) => handleFieldChange('missao', val)}
        onSocraticAi={() => handleSocratic('missao')}
      />
      <Field
        label="Oportunidade e Mercado"
        hint="Qual problema está resolvendo e o tamanho do mercado?"
        value={data['oportunidade'] || ''}
        onChange={(val) => handleFieldChange('oportunidade', val)}
        onSocraticAi={() => handleSocratic('oportunidade')}
      />
      <Field
        label="Vantagem Competitiva"
        hint="O que torna a sua solução melhor que as alternativas?"
        value={data['vantagem'] || ''}
        onChange={(val) => handleFieldChange('vantagem', val)}
        onSocraticAi={() => handleSocratic('vantagem')}
      />
      <Field
        label="Necessidade de Capital"
        hint="Se estiver buscando investimento, de quanto precisa e para quê?"
        value={data['capital'] || ''}
        onChange={(val) => handleFieldChange('capital', val)}
        onSocraticAi={() => handleSocratic('capital')}
      />
    </ModuleLayout>
  );
}
