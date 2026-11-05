import { PnPage } from './PnPage';

export const Empresa = () => (
  <PnPage
    moduleId="pn_empresa"
    framework="Matriz estrutural"
    banner="Apresente os dados formais e a história da empresa: existência jurídica, licenças e quem são os sócios."
    fields={[
      { key: 'historico', label: 'Como a empresa surgiu?', hint: 'Cite os principais marcos até hoje.' },
      { key: 'juridico', label: 'Qual é a natureza jurídica da empresa?', hint: 'MEI, Ltda., S/A? Diga também como o capital se divide entre os sócios.' },
      { key: 'localizacao', label: 'Onde a empresa opera?', hint: 'Tem sede ou instalações físicas, ou é 100% remota e digital?' },
      { key: 'licencas', label: 'Que licenças, alvarás ou patentes a empresa tem?' },
    ]}
  />
);
