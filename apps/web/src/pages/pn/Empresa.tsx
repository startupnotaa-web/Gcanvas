import { useParams } from 'react-router-dom';
import { useProjectStore } from '../../store/useProjectStore';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { api } from '../../lib/api';

export function Empresa() {
  const { id } = useParams<{ id: string }>();
  const { modules, updateField } = useProjectStore();

  const moduloId = 'pn_empresa';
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
      moduleName="A Empresa"
      icon="②"
      color="#00E5FF"
      framework="Matriz Estrutural"
      bannerText="Apresente os dados formais e o histórico da organização. É importante comprovar a existência jurídica, as licenças necessárias e o organograma societário."
      basePath="pn"
      prevModule={{ id: 'pn_sumario', name: 'Sumário' }}
      nextModule={{ id: 'pn_produtos', name: 'Produtos' }}
    >
      <Field
        label="Histórico e Evolução"
        hint="Como a empresa surgiu e quais os principais marcos até hoje?"
        value={data['historico'] || ''}
        onChange={(val) => handleFieldChange('historico', val)}
        onSocraticAi={() => handleSocratic('historico')}
      />
      <Field
        label="Natureza Jurídica e Estrutura"
        hint="MEI, LTDA, S/A? Como está dividido o quadro societário (Cap Table)?"
        value={data['juridico'] || ''}
        onChange={(val) => handleFieldChange('juridico', val)}
        onSocraticAi={() => handleSocratic('juridico')}
      />
      <Field
        label="Localização e Instalações"
        hint="Onde a empresa opera? Existem plantas físicas ou é 100% remota/digital?"
        value={data['localizacao'] || ''}
        onChange={(val) => handleFieldChange('localizacao', val)}
        onSocraticAi={() => handleSocratic('localizacao')}
      />
      <Field
        label="Licenças e Propriedade Intelectual"
        hint="Quais as licenças, alvarás ou patentes em nome da empresa?"
        value={data['licencas'] || ''}
        onChange={(val) => handleFieldChange('licencas', val)}
        onSocraticAi={() => handleSocratic('licencas')}
      />
    </ModuleLayout>
  );
}
