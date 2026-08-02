import { useParams } from 'react-router-dom';
import { useProjectStore } from '../../store/useProjectStore';
import { ModuleLayout } from '../../components/ModuleLayout';
import { GutMatrix } from '../../components/GutMatrix';
import { api } from '../../lib/api';
import { Field } from '../../components/Field';

export function Riscos() {
  const { id } = useParams<{ id: string }>();
  const { modules, updateField } = useProjectStore();

  const moduloId = 'pn_risco';
  const data = modules[moduloId]?.campos || {};

  const handleFieldChange = (field: string, value: string) => {
    updateField(moduloId, field, value, 5);
  };

  const handleSocratic = async (field: string) => {
    const res = await api.post(`/projects/${id}/modules/socratic`, { modulo: moduloId, field });
    handleFieldChange(field, data[field] ? `${data[field]}\n\n${res.data.suggestion}` : res.data.suggestion);
  };

  const handleAutoIdentify = async () => {
    const res = await api.post(`/projects/${id}/modules/pn_risco/identify`);
    
    let existingRisks = [];
    try {
      if (data['riscos_gut']) existingRisks = JSON.parse(data['riscos_gut']);
    } catch(e) {}

    // Adds unique IDs to identified risks
    const newRisks = res.data.riscos.map((r: any) => ({
      ...r,
      id: Math.random().toString(36).substring(7)
    }));

    handleFieldChange('riscos_gut', JSON.stringify([...existingRisks, ...newRisks]));
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={moduloId}
      moduleName="Análise de Riscos"
      icon="⑪"
      color="#FF0055"
      framework="Matriz GUT"
      bannerText="A gestão de riscos é o que separa um plano realista de uma ilusão otimista. Mapeie o que pode dar errado e priorize pela Gravidade, Urgência e Tendência (Matriz GUT)."
      basePath="pn"
      prevModule={{ id: 'pn_financeiro', name: 'Financeiro' }}
    >
      <GutMatrix
        value={data['riscos_gut'] || ''}
        onChange={(val) => handleFieldChange('riscos_gut', val)}
        onAutoIdentify={handleAutoIdentify}
      />

      <Field
        label="Planos de Mitigação (Prevenção)"
        hint="Quais são as ações para evitar que os principais riscos da matriz acima aconteçam?"
        value={data['mitigacao'] || ''}
        onChange={(val) => handleFieldChange('mitigacao', val)}
        onSocraticAi={() => handleSocratic('mitigacao')}
      />
      <Field
        label="Planos de Contingência (Plano B)"
        hint="Se o risco se concretizar, qual é a ação imediata para reduzir o dano?"
        value={data['contingencia'] || ''}
        onChange={(val) => handleFieldChange('contingencia', val)}
        onSocraticAi={() => handleSocratic('contingencia')}
      />
    </ModuleLayout>
  );
}
