import { PnPage } from './PnPage';

const ESTRATEGIAS = ['Escolha uma opção', 'Liderança em custos', 'Diferenciação', 'Foco em nicho'];

export const Marketing = () => (
  <PnPage
    moduleId="pn_marketing"
    framework="Pirate Metrics (AARRR) e estratégia genérica"
    banner="O plano de marketing explica como você atrai, mantém e monetiza clientes: canais, preço e funil de aquisição. Também define qual vantagem você persegue."
    fields={[
      { key: 'posicionamento', label: 'Como você quer que o mercado enxergue a sua empresa?', hint: 'É o seu posicionamento e a sua marca.' },
      { key: 'estrategia_generica', label: 'Qual estratégia genérica você segue?', hint: 'Porter: competir pelo menor custo do setor, por um diferencial que o cliente percebe e paga, ou atender bem um segmento específico.', opcoes: ESTRATEGIAS },
      { key: 'estrategia_justificativa', label: 'Por que essa estratégia e não as outras?', hint: 'Explique com o que você sabe sobre o cliente e os concorrentes. Estratégia sem escolha clara tende a ficar no meio do caminho.' },
      { key: 'pricing', label: 'Como você cobra pelo que vende?', hint: 'Por unidade, por hora, por projeto, assinatura, gratuito com plano pago, comissão?' },
      { key: 'canais', label: 'Por onde o cliente compra ou recebe o que você oferece?', hint: 'Loja, site, aplicativo, atendimento presencial, indicação...' },
      { key: 'aquisicao', label: 'Como você atrai desconhecidos e os transforma em clientes?', hint: 'É o seu funil de aquisição.' },
    ]}
  />
);
