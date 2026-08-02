import { useParams } from 'react-router-dom';
import { useProjectStore } from '../../store/useProjectStore';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { api } from '../../lib/api';

export function Marketing() {
  const { id } = useParams<{ id: string }>();
  const { modules, updateField } = useProjectStore();

  const moduloId = 'pn_marketing';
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
      moduleName="Plano de Marketing"
      icon="⑤"
      color="#FF8A00"
      framework="Pirate Metrics (AARRR)"
      bannerText="O plano de marketing explica como você atrai, retém e monetiza clientes. Descreva sua estratégia de canais, política de preços e o funil de aquisição."
      basePath="pn"
      prevModule={{ id: 'pn_mercado', name: 'Mercado' }}
      nextModule={{ id: 'pn_operacional', name: 'Operacional' }}
    >
      <Field
        label="Posicionamento e Marca"
        hint="Como você quer que o mercado enxergue a sua empresa?"
        value={data['posicionamento'] || ''}
        onChange={(val) => handleFieldChange('posicionamento', val)}
        onSocraticAi={() => handleSocratic('posicionamento')}
      />
      <Field
        label="Política de Preços (Pricing)"
        hint="Como você cobra? (Assinatura, freemium, taxa única, etc.)"
        value={data['pricing'] || ''}
        onChange={(val) => handleFieldChange('pricing', val)}
        onSocraticAi={() => handleSocratic('pricing')}
      />
      <Field
        label="Canais de Vendas e Distribuição"
        hint="Por onde o cliente compra ou consome o seu produto?"
        value={data['canais'] || ''}
        onChange={(val) => handleFieldChange('canais', val)}
        onSocraticAi={() => handleSocratic('canais')}
      />
      <Field
        label="Estratégia de Aquisição (Funil)"
        hint="Como você atrai desconhecidos e os transforma em clientes?"
        value={data['aquisicao'] || ''}
        onChange={(val) => handleFieldChange('aquisicao', val)}
        onSocraticAi={() => handleSocratic('aquisicao')}
      />
    </ModuleLayout>
  );
}
