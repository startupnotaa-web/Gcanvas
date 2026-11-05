import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { useProjectStore } from '../../store/useProjectStore';

export function Gerenciais() {
  const { id } = useParams<{ id: string }>();
  const store = useProjectStore();
  const moduloId = 'gerenciais';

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
    store.updateField(moduloId, field, value, 8);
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
      moduleName="Ações Gerenciais"
      icon="⬡"
      color="#4D9FFF"
      framework="Execução e Governança"
      bannerText="A estratégia só é útil quando vira rotina. Sem execução clara e monitoramento constante, o plano morre."
      prevModule={{ id: 'inovacao', name: 'Gestão da Inovação' }}
      nextModule={{ id: 'kpi', name: 'KPIs' }}
    >
      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ marginBottom: '16px', color: 'var(--text-1)', fontSize: '18px' }}>Execução (Processos e Pessoas)</h3>
        <Field
          label="Quais são as tarefas que a sua empresa não pode terceirizar de jeito nenhum?"
          hint="No dia a dia, quais são as 2 ou 3 atividades essenciais que fazem a sua empresa funcionar e gerar valor?"
          example="Para nosso app de delivery funcionar, precisamos cadastrar bons restaurantes e gerenciar os motoboys."
          deepen="Se você focar 100% nessas atividades e terceirizar o resto, a qualidade aumenta ou cai?"
          value={campos.atividadesChave || ''}
          onChange={(val) => handleUpdate('atividadesChave', val)}
          onSocraticAi={() => handleSocratic('atividadesChave')}
          isPending={isPending('atividadesChave')}
          onMarkPending={() => handleMarkPending('atividadesChave')}
        />
        <Field
          label="Do que você precisa fisicamente, intelectualmente ou financeiramente para o negócio rodar?"
          hint="Liste os ativos sem os quais o negócio para. Pode ser um software, máquinas, capital de giro ou uma marca forte."
          example="Precisamos da nossa patente (intelectual) e de R$ 500 mil de capital para os primeiros meses."
          deepen="Quais desses recursos você ainda não tem e como pretende consegui-los?"
          value={campos.recursosChave || ''}
          onChange={(val) => handleUpdate('recursosChave', val)}
          onSocraticAi={() => handleSocratic('recursosChave')}
          isPending={isPending('recursosChave')}
          onMarkPending={() => handleMarkPending('recursosChave')}
        />
        <Field
          label="Quais são as habilidades que as pessoas da sua equipe precisam ter?"
          hint="Não pense apenas em cargos, pense em competências. Você precisa de alguém muito bom em programação, vendas ou marketing?"
          example="Precisamos de alguém focado 100% em tráfego pago e de um programador sênior."
          deepen="Alguém no time fundador tem experiência no mercado em que vocês estão entrando?"
          value={campos.time || ''}
          onChange={(val) => handleUpdate('time', val)}
          onSocraticAi={() => handleSocratic('time')}
          isPending={isPending('time')}
          onMarkPending={() => handleMarkPending('time')}
        />
        <Field
          label="Quem são os parceiros essenciais para que a sua empresa funcione?"
          hint="Fornecedores estratégicos ou empresas que ajudam você a vender, fabricar ou entregar, assumindo riscos com você."
          example="A AWS (Amazon) para infraestrutura e escritórios de contabilidade que nos indicam clientes."
          deepen="Se o seu principal parceiro rescindir o contrato hoje, a sua empresa sobrevive?"
          value={campos.parceriasChave || ''}
          onChange={(val) => handleUpdate('parceriasChave', val)}
          onSocraticAi={() => handleSocratic('parceriasChave')}
          isPending={isPending('parceriasChave')}
          onMarkPending={() => handleMarkPending('parceriasChave')}
        />
      </div>

      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ marginBottom: '16px', color: 'var(--text-1)', fontSize: '18px' }}>Gestão (Monitoramento e Governança)</h3>
        <Field
          label="Quem é exatamente o seu cliente ideal?"
          hint="'Todo mundo' não é um público-alvo. Descreva quem compra de você hoje. Qual a idade, classe, dores e onde moram?"
          example="Mulheres de 25 a 35 anos, mães de primeira viagem, que moram em capitais e não têm tempo para cozinhar."
          deepen="Qual é o traço em comum mais forte entre as pessoas que mais amam o seu produto?"
          value={campos.segmentacao || ''}
          onChange={(val) => handleUpdate('segmentacao', val)}
          onSocraticAi={() => handleSocratic('segmentacao')}
          isPending={isPending('segmentacao')}
          onMarkPending={() => handleMarkPending('segmentacao')}
        />
        <Field
          label="Como você vai chegar até os seus clientes e entregar o produto?"
          hint="Por onde os clientes descobrem que você existe, por onde eles compram e como recebem o que compraram?"
          example="Eles nos descobrem via TikTok, compram pelo app e entregamos usando parceiros locais."
          deepen="Esses canais são onde o cliente já está ou onde você acha mais fácil tentar vender?"
          value={campos.canais || ''}
          onChange={(val) => handleUpdate('canais', val)}
          onSocraticAi={() => handleSocratic('canais')}
          isPending={isPending('canais')}
          onMarkPending={() => handleMarkPending('canais')}
        />
        <Field
          label="Como você vai se relacionar com o cliente antes, durante e depois da venda?"
          hint="Seu atendimento é 100% automatizado, humano e pessoal, ou construído através de uma comunidade de fãs?"
          example="Criamos uma comunidade no Discord onde os próprios clientes se ajudam, com suporte para casos críticos."
          deepen="É muito caro ou demorado manter esse nível de relacionamento à medida que você cresce?"
          value={campos.relacionamento || ''}
          onChange={(val) => handleUpdate('relacionamento', val)}
          onSocraticAi={() => handleSocratic('relacionamento')}
          isPending={isPending('relacionamento')}
          onMarkPending={() => handleMarkPending('relacionamento')}
        />
        <Field
          label="Como o dinheiro vai entrar na sua empresa?"
          hint="Você vai cobrar uma mensalidade (assinatura), vender um produto uma única vez, cobrar por uso ou anúncios?"
          example="Vendemos uma assinatura (SaaS) de R$ 99 e cobramos 2% de taxa sobre cada transação no app."
          deepen="Se você tivesse que dobrar o preço amanhã, o que precisaria entregar a mais para o cliente pagar?"
          value={campos.fontesReceita || ''}
          onChange={(val) => handleUpdate('fontesReceita', val)}
          onSocraticAi={() => handleSocratic('fontesReceita')}
          isPending={isPending('fontesReceita')}
          onMarkPending={() => handleMarkPending('fontesReceita')}
        />
      </div>
    </ModuleLayout>
  );
}
