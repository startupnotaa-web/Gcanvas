import { PnPage } from './PnPage';

export const Mercado = () => (
  <PnPage
    moduleId="pn_mercado"
    framework="TAM / SAM / SOM"
    banner="O mercado é o ambiente em que você opera. Defina o tamanho da oportunidade e conheça os concorrentes e o cliente ideal."
    fields={[
      { key: 'tamanho', label: 'Qual é o tamanho do seu mercado?', hint: 'Diga o mercado total (TAM), o que você alcança (SAM) e o que consegue conquistar (SOM).' },
      { key: 'persona', label: 'Quem é o cliente ideal?', hint: 'Dados demográficos e de comportamento.' },
      { key: 'concorrentes', label: 'Quem são os concorrentes?', hint: 'Diretos e indiretos.' },
      { key: 'tendencias', label: 'O que está mudando no seu setor?', hint: 'Olhe para os próximos 3 a 5 anos.' },
    ]}
  />
);
