import { PnPage } from './PnPage';

export const Pessoas = () => (
  <PnPage
    moduleId="pn_pessoas"
    framework="Design organizacional"
    banner="Times fortes constroem empresas fortes. Mostre como você organiza as pessoas, retém talentos e cuida da cultura."
    fields={[
      { key: 'estrutura', label: 'Como os times estão divididos?', hint: 'Cite os cargos-chave de hoje e os que vão surgir.' },
      { key: 'fundadores', label: 'Quem são os fundadores e por que são as pessoas certas?', hint: 'Fale da experiência de cada um.' },
      { key: 'retencao', label: 'Como você atrai e mantém bons profissionais?' },
      { key: 'cultura', label: 'Quais valores você vive na prática, sem negociar?' },
    ]}
  />
);
