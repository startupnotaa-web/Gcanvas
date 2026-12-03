import { useId } from 'react';
import { compararInstrumentos, type ModeloFinanceiro } from '@gcanvas/shared';
import { CampoNum, fmtBrl, fmtPct } from './campos';

interface Props {
  modelo: ModeloFinanceiro;
  mudar: (parcial: Partial<ModeloFinanceiro>) => void;
}

const NOMES = { equity: 'Equity (ações)', safe: 'SAFE', divida: 'Dívida conversível', edital: 'Edital ou subvenção' } as const;

/** Compara o efeito de cada instrumento sobre a participação. Cálculo simplificado: não substitui o contrato nem a assessoria. */
export function InstrumentosCaptacao({ modelo, mudar }: Props) {
  const id = useId();
  const ins = modelo.instrumentos ?? { tetoSafe: 0, tetoDivida: 0, jurosDividaAno: 0, prazoDividaMeses: 0 };
  const setIns = (parcial: Partial<typeof ins>) => mudar({ instrumentos: { ...ins, ...parcial } });
  const resultados = compararInstrumentos({
    valor: modelo.rodada.valorCaptado,
    preMoney: modelo.rodada.valuationPreMoney,
    tetoSafe: ins.tetoSafe,
    tetoDivida: ins.tetoDivida,
    jurosDividaAno: ins.jurosDividaAno,
    prazoDividaMeses: ins.prazoDividaMeses,
  });

  return (
    <section className="module__section" aria-labelledby={id}>
      <h2 id={id}>Comparar instrumentos de captação</h2>
      <p className="muted">
        Veja como cada instrumento dilui os sócios, usando o valor captado e o pré-money da rodada. Os cálculos são simplificados:
        não consideram rodadas futuras, pool de opções nem as cláusulas de cada contrato.
      </p>
      <CampoNum label="Teto de valuation do SAFE" prefix="R$" value={ins.tetoSafe} onChange={(tetoSafe) => setIns({ tetoSafe })} />
      <CampoNum label="Teto de valuation da dívida conversível" prefix="R$" value={ins.tetoDivida} onChange={(tetoDivida) => setIns({ tetoDivida })} />
      <CampoNum label="Juros da dívida ao ano" suffix="%" value={ins.jurosDividaAno} onChange={(jurosDividaAno) => setIns({ jurosDividaAno })} />
      <CampoNum label="Prazo até a conversão da dívida" suffix="meses" inteiro value={ins.prazoDividaMeses} onChange={(prazoDividaMeses) => setIns({ prazoDividaMeses })} />

      <div className="fin-table-wrap">
        <table className="fin-table fin-table--report">
          <thead>
            <tr><th scope="col">Instrumento</th><th scope="col">Participação do investidor</th><th scope="col">Valor que converte</th></tr>
          </thead>
          <tbody>
            {resultados.map((r) => (
              <tr key={r.instrumento}>
                <th scope="row">{NOMES[r.instrumento]}</th>
                <td>{r.instrumento === 'edital' ? 'Não diluí' : r.participacaoPct === null ? '—' : fmtPct(r.participacaoPct)}</td>
                <td>{r.valorConvertido === null ? '—' : fmtBrl(r.valorConvertido)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="muted">
        {resultados.map((r) => (
          <li key={r.instrumento}><strong>{NOMES[r.instrumento]}:</strong> {r.observacao}</li>
        ))}
      </ul>
    </section>
  );
}
