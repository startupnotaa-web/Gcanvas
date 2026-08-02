import { useParams } from 'react-router-dom';
import { useProjectStore } from '../../store/useProjectStore';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { api } from '../../lib/api';

export function Operacional() {
  const { id } = useParams<{ id: string }>();
  const { modules, updateField } = useProjectStore();

  const moduloId = 'pn_operacional';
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
      moduleName="Plano Operacional"
      icon="⑥"
      color="#FFCC00"
      framework="Cadeia de Valor"
      bannerText="O plano operacional detalha o 'chão de fábrica'. Como a entrega do seu produto ou serviço acontece nos bastidores? Quais são os gargalos e fornecedores essenciais?"
      basePath="pn"
      prevModule={{ id: 'pn_marketing', name: 'Marketing' }}
      nextModule={{ id: 'pn_pessoas', name: 'Pessoas' }}
    >
      <Field
        label="Processo Produtivo/Entrega"
        hint="Qual é o passo a passo desde o pedido do cliente até a entrega final?"
        value={data['processo'] || ''}
        onChange={(val) => handleFieldChange('processo', val)}
        onSocraticAi={() => handleSocratic('processo')}
      />
      <Field
        label="Capacidade Instalada"
        hint="Quantos clientes/produtos você consegue atender hoje com a estrutura atual?"
        value={data['capacidade'] || ''}
        onChange={(val) => handleFieldChange('capacidade', val)}
        onSocraticAi={() => handleSocratic('capacidade')}
      />
      <Field
        label="Gestão de Fornecedores"
        hint="Quem são os parceiros críticos e qual o plano B se eles falharem?"
        value={data['fornecedores'] || ''}
        onChange={(val) => handleFieldChange('fornecedores', val)}
        onSocraticAi={() => handleSocratic('fornecedores')}
      />
      <Field
        label="Controle de Qualidade"
        hint="Como você garante que o produto saia sem defeitos?"
        value={data['qualidade'] || ''}
        onChange={(val) => handleFieldChange('qualidade', val)}
        onSocraticAi={() => handleSocratic('qualidade')}
      />
    </ModuleLayout>
  );
}
