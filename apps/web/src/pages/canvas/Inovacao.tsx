import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { useProjectStore } from '../../store/useProjectStore';

export function Inovacao() {
  const { id } = useParams<{ id: string }>();
  const store = useProjectStore();
  const moduloId = 'inovacao';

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
    store.updateField(moduloId, field, value, 4);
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
      moduleName="Gestão da Inovação"
      icon="⟁"
      color="#4DFFEA"
      framework="Manual de Oslo + Três Horizontes (McKinsey)"
      bannerText="Oslo classifica a inovação em produto, processo, marketing ou organizacional. Os Horizontes separam o que sustenta o negócio hoje (H1), o que cresce (H2) e o que reinventa (H3)."
      prevModule={{ id: 'swot', name: 'Avaliação Estratégica' }}
      nextModule={{ id: 'gerenciais', name: 'Ações Gerenciais' }}
    >
      <Field
        label="A sua inovação está no produto, no processo ou na forma de vender?"
        hint="Você criou algo totalmente novo (produto), encontrou uma forma mais barata/rápida de fazer (processo) ou está vendendo de um jeito diferente (marketing)?"
        example="Inovamos no processo: em vez de construir do zero, usamos impressoras 3D para reduzir o tempo de produção em 80%."
        deepen="O cliente realmente percebe essa inovação ou ela só importa para você?"
        value={campos.tiposInovacao || ''}
        onChange={(val) => handleUpdate('tiposInovacao', val)}
        onSocraticAi={() => handleSocratic('tiposInovacao')}
        isPending={isPending('tiposInovacao')}
        onMarkPending={() => handleMarkPending('tiposInovacao')}
      />
      <Field
        label="Inovação Core: Como você melhora o que já faz hoje?"
        hint="O que paga as contas hoje? O que você está fazendo para manter e melhorar o seu produto principal no curto prazo?"
        example="Estamos otimizando nosso site para reduzir o tempo de carregamento e aumentar a conversão."
        deepen="Isso é suficiente para manter a liderança atual ou você está apenas correndo atrás do mercado?"
        value={campos.horizonte1 || ''}
        onChange={(val) => handleUpdate('horizonte1', val)}
        onSocraticAi={() => handleSocratic('horizonte1')}
        isPending={isPending('horizonte1')}
        onMarkPending={() => handleMarkPending('horizonte1')}
      />
      <Field
        label="Inovação Adjacente: Qual é o próximo passo natural?"
        hint="Como você pode pegar o que já faz bem e vender para um público novo? Ou criar um produto novo para quem já é seu cliente?"
        example="Vamos pegar nossa plataforma de RH e adaptá-la para escolas, aproveitando o código existente."
        deepen="Você tem as competências necessárias para entrar nesse novo mercado ou precisará de parceiros?"
        value={campos.horizonte2 || ''}
        onChange={(val) => handleUpdate('horizonte2', val)}
        onSocraticAi={() => handleSocratic('horizonte2')}
        isPending={isPending('horizonte2')}
        onMarkPending={() => handleMarkPending('horizonte2')}
      />
      <Field
        label="Inovação Transformacional: O que vai revolucionar o seu negócio no longo prazo?"
        hint="Se você tivesse muito dinheiro e tempo, qual seria a aposta maluca que poderia criar um mercado totalmente novo ou destruir o seu negócio atual se um concorrente fizesse antes?"
        example="Estamos pesquisando como usar realidade virtual para substituir o treinamento presencial, eliminando a necessidade da nossa plataforma atual."
        deepen="Se der errado, o quanto isso machuca a empresa? Se der certo, muda o jogo?"
        value={campos.horizonte3 || ''}
        onChange={(val) => handleUpdate('horizonte3', val)}
        onSocraticAi={() => handleSocratic('horizonte3')}
        isPending={isPending('horizonte3')}
        onMarkPending={() => handleMarkPending('horizonte3')}
      />
    </ModuleLayout>
  );
}
