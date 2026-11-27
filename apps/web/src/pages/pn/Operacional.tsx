import { PnPage } from './PnPage';

export const Operacional = () => (
  <PnPage
    moduleId="pn_operacional"
    framework="Cadeia de valor"
    banner="O plano operacional mostra os bastidores: como a entrega acontece, onde estão os gargalos e de quem você depende. Vale para produto e para serviço."
    fields={[
      { key: 'processo', label: 'Qual é o passo a passo do pedido até a entrega?', hint: 'Do momento em que o cliente pede até receber o que comprou. Num serviço: do agendamento ao atendimento concluído; num produto: da compra à chegada.' },
      { key: 'capacidade', label: 'Quanto você consegue entregar hoje?', hint: 'Com a estrutura que você tem agora. Ex.: quantas unidades por mês, ou quantos atendimentos ou horas por mês a equipe dá conta.' },
      { key: 'fornecedores', label: 'De quem você depende para entregar?', hint: 'Fornecedores, parceiros, plataformas ou profissionais sem os quais a entrega para. Diga também qual é o plano B se um deles falhar.' },
      { key: 'qualidade', label: 'Como você garante a qualidade do que entrega?', hint: 'Num produto: testes e inspeção. Num serviço: padrão de atendimento, prazos e avaliação do cliente.' },
      {
        key: 'atividades_primarias',
        label: 'Quais atividades criam e entregam o seu valor?',
        hint: 'Cadeia de Porter: recebimento e estoque, operação, expedição e entrega, marketing e vendas, pós-venda.',
      },
      {
        key: 'atividades_apoio',
        label: 'Quais atividades sustentam essas atividades?',
        hint: 'Cadeia de Porter: infraestrutura, gestão de pessoas, tecnologia e compras.',
      },
      {
        key: 'vantagem_cadeia',
        label: 'Em qual atividade você faz melhor ou mais barato que os concorrentes?',
        hint: 'E por quê. Essa é a origem da vantagem competitiva na cadeia de valor.',
      },
    ]}
  />
);
