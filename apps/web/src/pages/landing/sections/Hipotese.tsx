/** Do quadro à evidência: um exemplo de hipótese em teste, com a startup fictícia. */
export function Hipotese() {
  return (
    <section className="gl-section" id="hipotese" aria-labelledby="hipotese-title">
      <div className="gl-container">
        <p className="gl-label">Do quadro à evidência</p>
        <h2 id="hipotese-title" className="gl-h2">Cada suposição do quadro vira uma hipótese para testar.</h2>
        <p className="gl-lede">
          Você define o experimento, registra o que ouviu e decide se a hipótese foi validada. A IA sugere e
          organiza; quem valida é você.
        </p>
        <figure className="gl-hip-figura">
          <div className="gl-hip">
            <div className="gl-hip__head">
              <span>Hipótese · receita</span>
              <span className="gl-hip__status">Em teste</span>
            </div>
            <p className="gl-hip__texto">Cooperativas pagariam uma assinatura mensal para detectar pragas cedo com IA.</p>
            <dl className="gl-hip__dados">
              <div><dt>Experimento</dt><dd>Entrevistas com técnicos de cooperativas</dd></div>
              <div><dt>Critério de sucesso</dt><dd>3 de 5 dizem que pagariam</dd></div>
              <div><dt>Evidências</dt><dd>3 entrevistas anexadas</dd></div>
            </dl>
            <div className="gl-hip__barra" aria-hidden="true"><span style={{ width: '60%' }} /></div>
            <p className="gl-hip__ia">
              <span className="gl-hip__ia-tag">IA</span>
              Dois técnicos citaram perda por praga sem você perguntar. Quanto a cooperativa perdeu na última safra?
            </p>
          </div>
          <figcaption className="gl-hero__caption">Exemplo ilustrativo, com a startup fictícia Vigia do Pomar.</figcaption>
        </figure>
      </div>
    </section>
  );
}
