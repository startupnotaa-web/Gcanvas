import { PnPage } from './PnPage';

export const Produtos = () => (
  <PnPage
    moduleId="pn_produtos"
    framework="Portfólio e ciclo de vida"
    banner="Descreva o que você vende, produtos ou serviços, com foco no benefício para o cliente, no diferencial e na maturidade de cada um."
    fields={[
      { key: 'portfolio', label: 'O que você vende?', hint: 'Liste os produtos e serviços da sua oferta.' },
      { key: 'diferenciais', label: 'O que torna a sua solução única?', hint: 'Pode ser um diferencial técnico ou de qualidade.' },
      { key: 'ciclo', label: 'Em que estágio está a sua oferta?', hint: 'Protótipo ou piloto (MVP), com clientes pagando, madura ou em declínio? Um serviço também tem estágio: em teste com os primeiros clientes ou já padronizado.' },
      { key: 'roadmap', label: 'Que novidades estão planejadas?', hint: 'Descreva o que o roadmap prevê para os próximos meses.' },
    ]}
  />
);
