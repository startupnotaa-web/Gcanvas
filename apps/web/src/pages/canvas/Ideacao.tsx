import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { useProjectStore } from '../../store/useProjectStore';

export function Ideacao() {
  const { id } = useParams<{ id: string }>();
  const store = useProjectStore();
  const moduloId = 'ideacao';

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
    store.updateField(moduloId, field, value, 2);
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
      moduleName="Ideação"
      icon="✦"
      color="#FFD166"
      framework="Value Proposition Design (Osterwalder)"
      bannerText="A oferta de valor não é o que você vende — é a dor que você alivia ou o ganho que você cria. Descreva pela ótica do cliente, nunca pela do produto."
      nextModule={{ id: 'ideario', name: 'Ideário Estratégico' }}
    >
      <Field
        label="O que motivou a criação do seu negócio agora?"
        hint="Que problema no mundo real, mudança de comportamento ou tecnologia nova abriu espaço para a sua empresa?"
        example="Com a IA, o custo de geração de conteúdo caiu, mas a qualidade também. As empresas precisam de curadoria confiável."
        deepen="Esse problema é uma dor urgente ou apenas um incômodo para o cliente?"
        value={campos.cenarios || ''}
        onChange={(val) => handleUpdate('cenarios', val)}
        onSocraticAi={() => handleSocratic('cenarios')}
        isPending={isPending('cenarios')}
        onMarkPending={() => handleMarkPending('cenarios')}
      />
      <Field
        label="Qual é a promessa principal que a sua empresa faz ao cliente?"
        hint="Se um cliente fosse explicar o que você faz em 10 segundos, o que ele diria? Foque no benefício real, não nas funcionalidades do produto."
        example="Nós economizamos 10 horas semanais do gestor financeiro ao automatizar a conciliação bancária."
        deepen="Se o seu produto sumisse amanhã, quem sentiria mais falta e por quê?"
        value={campos.ofertaValor || ''}
        onChange={(val) => handleUpdate('ofertaValor', val)}
        onSocraticAi={() => handleSocratic('ofertaValor')}
        isPending={isPending('ofertaValor')}
        onMarkPending={() => handleMarkPending('ofertaValor')}
      />
    </ModuleLayout>
  );
}
