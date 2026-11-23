import { PROJECT_NAME, diagnosticData as d } from './exampleData';
import { ScreenFrame } from './ScreenFrame';

/**
 * Diagnóstico por IA. No app real a resposta tem três listas
 * (alertas, pontosFortes, recomendacoes) e não tem nota. O radar de
 * "Maturidade por Dimensão" do app é um gráfico de exemplo, por isso não aparece aqui.
 */
export function DiagnosticScreen({ className }: { className?: string }) {
  return (
    <ScreenFrame
      className={className}
      project={PROJECT_NAME}
      path="Diagnóstico"
      label="Tela de diagnóstico por IA com três listas: alertas de risco, pontos fortes e recomendações estratégicas."
    >
      <div className="sc-head">
        <div>
          <p className="sc-kicker">Diagnóstico</p>
          <h4 className="sc-title">{d.title}</h4>
        </div>
      </div>

      <div className="sc-cols">
        <section className="sc-list" data-tone="risk">
          <h5>Alertas de risco</h5>
          <ul>
            {d.alertas.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
        <section className="sc-list" data-tone="strength">
          <h5>Pontos fortes</h5>
          <ul>
            {d.pontosFortes.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
        <section className="sc-list sc-list--wide" data-tone="next">
          <h5>Recomendações estratégicas</h5>
          <ul>
            {d.recomendacoes.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      </div>
    </ScreenFrame>
  );
}
