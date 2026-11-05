import { PnPage } from './PnPage';

export const Marketing = () => (
  <PnPage
    moduleId="pn_marketing"
    framework="Pirate Metrics (AARRR)"
    banner="O plano de marketing explica como você atrai, mantém e monetiza clientes: canais, preço e funil de aquisição."
    fields={[
      { key: 'posicionamento', label: 'Como você quer que o mercado enxergue a sua empresa?', hint: 'É o seu posicionamento e a sua marca.' },
      { key: 'pricing', label: 'Como você cobra pelo que vende?', hint: 'Assinatura, gratuito com plano pago, taxa única?' },
      { key: 'canais', label: 'Por onde o cliente compra ou consome o seu produto?' },
      { key: 'aquisicao', label: 'Como você atrai desconhecidos e os transforma em clientes?', hint: 'É o seu funil de aquisição.' },
    ]}
  />
);
