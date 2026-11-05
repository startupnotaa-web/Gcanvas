import { PnPage } from './PnPage';

export const Socioambiental = () => (
  <PnPage
    moduleId="pn_socioamb"
    framework="Critérios ESG / ODS"
    banner="As práticas ambientais, sociais e de governança (ESG) pesam na decisão de quem investe. Mostre como você reduz impactos e gera valor para a sociedade."
    fields={[
      { key: 'ambiental', label: 'Como você reduz o impacto ambiental?', hint: 'Pense em lixo, consumo de recursos e emissões.' },
      { key: 'social', label: 'Como você contribui com a comunidade e com a equipe?' },
      { key: 'governanca', label: 'Que políticas de ética e transparência a empresa segue?', hint: 'É a governança e o cumprimento de regras (compliance).' },
    ]}
  />
);
