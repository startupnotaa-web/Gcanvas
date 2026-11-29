import { PnPage } from './PnPage';
import { GlossarioPropriedadeIndustrial } from '../../components/GlossarioPropriedadeIndustrial';

const SIM_NAO = ['Escolha uma opção', 'Sim', 'Não'];
const CRITERIOS = [
  { key: 'vrio_valioso', label: 'O recurso cria valor real para o cliente?', hint: 'V de valioso (VRIO): ele ajuda a vender mais, cobrar mais ou custar menos?' },
  { key: 'vrio_raro', label: 'Poucos concorrentes têm esse recurso?', hint: 'R de raro: se todos têm, não diferencia.' },
  { key: 'vrio_imitacao', label: 'É difícil ou caro para os concorrentes copiarem?', hint: 'I de inimitável: pense em tempo, custo, patente, relação com clientes ou histórico.' },
  { key: 'vrio_organizacao', label: 'A empresa está organizada para explorar esse recurso?', hint: 'O de organização: processos, pessoas e controles que tiram proveito dele.' },
];

export const Empresa = () => (
  <>
  <PnPage
    moduleId="pn_empresa"
    framework="Matriz estrutural e VRIO"
    banner="Apresente os dados formais e a história da empresa: existência jurídica, licenças e quem são os sócios. Também avalie qual recurso sustenta a sua vantagem."
    fields={[
      { key: 'historico', label: 'Como a empresa surgiu?', hint: 'Cite os principais marcos até hoje.' },
      { key: 'juridico', label: 'Qual é a natureza jurídica da empresa?', hint: 'MEI, Ltda., S/A? Diga também como o capital se divide entre os sócios.' },
      { key: 'localizacao', label: 'Onde a empresa opera?', hint: 'Tem sede ou instalações físicas, ou é 100% remota e digital?' },
      { key: 'licencas', label: 'Que licenças, alvarás ou patentes a empresa tem?' },
      { key: 'vrio_recurso', label: 'Qual recurso ou capacidade você está avaliando?', hint: 'Ex.: base de dados de clientes, equipe técnica, marca, parceria exclusiva.' },
      ...CRITERIOS.map((c) => ({ key: c.key, label: c.label, hint: c.hint, opcoes: SIM_NAO })),
    ]}
    resumo={(campos) => {
      const respondidos = CRITERIOS.filter((c) => campos[c.key]);
      if (respondidos.length === 0) return <p className="muted">Responda os quatro critérios para ver a leitura VRIO.</p>;
      const sim = CRITERIOS.filter((c) => campos[c.key] === 'Sim').length;
      const leitura = sim === CRITERIOS.length
        ? 'Os quatro critérios são atendidos: pelo modelo VRIO, o recurso tem potencial de vantagem competitiva sustentável.'
        : 'Sem os quatro critérios, a vantagem tende a ser temporária ou inexistente. Veja qual critério falta e trabalhe nele.';
      return (
        <p>
          Critérios VRIO atendidos: <span className="num">{sim}</span> de {CRITERIOS.length}. {leitura}
        </p>
      );
    }}
  />
  <GlossarioPropriedadeIndustrial />
  </>
);
