import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { useProjectStore } from '../../store/useProjectStore';

export function Ideario() {
  const { id } = useParams<{ id: string }>();
  const store = useProjectStore();
  const moduloId = 'ideario';

  const storeProjectId = store.projectId;
  const loadProject = store.loadProject;
  const loadError = store.loadError;

  useEffect(() => {
    if (id && storeProjectId !== id && !loadError) {
      loadProject(id);
    }
  }, [id, storeProjectId, loadProject, loadError]);

  const campos = store.modules[moduloId]?.campos || {};

  const handleUpdate = (field: string, value: string) => {
    store.updateField(moduloId, field, value, 5); // agora são 5 campos
  };

  const handleSocratic = (field: string) => {
    alert(`Mock Socrática para o campo: ${field}`);
  };

  const isPending = (field: string) => !!campos[`${field}_pendente`];
  
  const handleMarkPending = (field: string) => {
    handleUpdate(`${field}_pendente`, String(!isPending(field)));
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={moduloId}
      moduleName="Ideário Estratégico"
      icon="◇"
      color="#B08FFF"
      framework="Golden Circle (Simon Sinek)"
      bannerText="Comece pelo Porquê. A missão descreve o propósito de existir, não a atividade. A visão precisa ser específica o suficiente para saber se foi alcançada."
      prevModule={{ id: 'ideacao', name: 'Ideação' }}
      nextModule={{ id: 'swot', name: 'Avaliação Estratégica' }}
    >
      <Field
        label="Em uma frase, o que a sua empresa faz?"
        hint="Descreva o seu produto ou serviço principal da forma mais simples possível, como se estivesse explicando para uma criança."
        example="Nós criamos um software que ajuda clínicas médicas a agendar pacientes automaticamente pelo WhatsApp."
        deepen="Sua descrição tem jargões? Tente remover todos os termos técnicos."
        value={campos.oQueFazemos || ''}
        onChange={(val) => handleUpdate('oQueFazemos', val)}
        onSocraticAi={() => handleSocratic('oQueFazemos')}
        isPending={isPending('oQueFazemos')}
        onMarkPending={() => handleMarkPending('oQueFazemos')}
      />
      <Field
        label="Por que a sua empresa existe (além de dar lucro)?"
        hint="Qual é o grande propósito por trás do seu negócio? Qual mudança você quer causar na vida dos seus clientes?"
        example="Dar controle e dignidade financeira para as pessoas, acabando com a burocracia dos bancos."
        deepen="Sua missão foca no produto ou no impacto? Missões fortes focam no impacto."
        value={campos.missao || ''}
        onChange={(val) => handleUpdate('missao', val)}
        onSocraticAi={() => handleSocratic('missao')}
        isPending={isPending('missao')}
        onMarkPending={() => handleMarkPending('missao')}
      />
      <Field
        label="Onde a sua empresa quer chegar daqui a 5 anos?"
        hint="Descreva um futuro inspirador. Se tudo der certo, qual será a posição da sua empresa no mercado?"
        example="Ser a principal plataforma de gestão rural da América Latina, usada por 1 a cada 3 fazendas."
        deepen="Esse destino é mensurável? Como você saberá que chegou lá?"
        value={campos.visao || ''}
        onChange={(val) => handleUpdate('visao', val)}
        onSocraticAi={() => handleSocratic('visao')}
        isPending={isPending('visao')}
        onMarkPending={() => handleMarkPending('visao')}
      />
      <Field
        label="Quais são as regras inegociáveis de comportamento do seu time?"
        hint="Como a sua equipe toma decisões quando você não está olhando? Liste os princípios que guiam as atitudes no dia a dia."
        example="O cliente tem sempre razão até que os dados provem o contrário. Errar rápido, corrigir mais rápido ainda."
        deepen="Você já demitiu (ou demitiria) alguém por não cumprir algum desses valores?"
        value={campos.valores || ''}
        onChange={(val) => handleUpdate('valores', val)}
        onSocraticAi={() => handleSocratic('valores')}
        isPending={isPending('valores')}
        onMarkPending={() => handleMarkPending('valores')}
      />
      <Field
        label="Quais são os seus grandes objetivos para os próximos 12 meses?"
        hint="Defina alvos claros. Para serem úteis, as metas precisam de um número a ser alcançado e um prazo definido."
        example="Alcançar R$ 100.000 em faturamento recorrente mensal (MRR) até dezembro."
        deepen="Se você pudesse escolher apenas uma métrica para acompanhar o sucesso da empresa, qual seria?"
        value={campos.metas || ''}
        onChange={(val) => handleUpdate('metas', val)}
        onSocraticAi={() => handleSocratic('metas')}
        isPending={isPending('metas')}
        onMarkPending={() => handleMarkPending('metas')}
      />
    </ModuleLayout>
  );
}
