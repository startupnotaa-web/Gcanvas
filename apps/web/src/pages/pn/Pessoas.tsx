import { useParams } from 'react-router-dom';
import { useProjectStore } from '../../store/useProjectStore';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { api } from '../../lib/api';

export function Pessoas() {
  const { id } = useParams<{ id: string }>();
  const { modules, updateField } = useProjectStore();

  const moduloId = 'pn_pessoas';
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
      moduleName="Gestão de Pessoas"
      icon="⑦"
      color="#00FFAA"
      framework="Design Organizacional"
      bannerText="Times excepcionais constroem empresas excepcionais. Como você estrutura o organograma, retém talentos e cultiva a cultura corporativa?"
      basePath="pn"
      prevModule={{ id: 'pn_operacional', name: 'Operacional' }}
      nextModule={{ id: 'pn_tecnologia', name: 'Tecnologia' }}
    >
      <Field
        label="Estrutura e Organograma"
        hint="Como os times estão divididos? Quais os cargos chave hoje e no futuro?"
        value={data['estrutura'] || ''}
        onChange={(val) => handleFieldChange('estrutura', val)}
        onSocraticAi={() => handleSocratic('estrutura')}
      />
      <Field
        label="Perfil dos Fundadores (Key Personnel)"
        hint="Qual a experiência dos líderes e por que são as pessoas certas?"
        value={data['fundadores'] || ''}
        onChange={(val) => handleFieldChange('fundadores', val)}
        onSocraticAi={() => handleSocratic('fundadores')}
      />
      <Field
        label="Recrutamento e Retenção"
        hint="Como você atrai os melhores e impede que saiam?"
        value={data['retencao'] || ''}
        onChange={(val) => handleFieldChange('retencao', val)}
        onSocraticAi={() => handleSocratic('retencao')}
      />
      <Field
        label="Cultura Organizacional"
        hint="Quais são os valores inegociáveis vividos na prática?"
        value={data['cultura'] || ''}
        onChange={(val) => handleFieldChange('cultura', val)}
        onSocraticAi={() => handleSocratic('cultura')}
      />
    </ModuleLayout>
  );
}
