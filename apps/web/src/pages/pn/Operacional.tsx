import { PnPage } from './PnPage';

export const Operacional = () => (
  <PnPage
    moduleId="pn_operacional"
    framework="Cadeia de valor"
    banner="O plano operacional mostra os bastidores: como a entrega acontece, onde estão os gargalos e quem são os fornecedores essenciais."
    fields={[
      { key: 'processo', label: 'Qual é o passo a passo do pedido até a entrega?', hint: 'Do momento em que o cliente pede até o produto chegar a ele.' },
      { key: 'capacidade', label: 'Quantos clientes ou produtos você atende hoje?', hint: 'Com a estrutura que você tem agora.' },
      { key: 'fornecedores', label: 'Quem são os fornecedores críticos?', hint: 'Diga também qual é o plano B se um deles falhar.' },
      { key: 'qualidade', label: 'Como você garante que o produto saia sem defeitos?' },
    ]}
  />
);
