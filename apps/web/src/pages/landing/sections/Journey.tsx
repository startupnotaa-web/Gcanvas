const ETAPAS = [
  { n: '01', nome: 'Ideação', texto: 'O problema, para quem ele existe e por que agora.' },
  { n: '02', nome: 'Modelagem', texto: 'Canvas do negócio, avaliação estratégica e indicadores.' },
  { n: '03', nome: 'Planejamento', texto: 'Plano de negócios por partes, com finanças calculadas.' },
  { n: '04', nome: 'Validação', texto: 'Hipóteses testadas, diagnóstico e ajuste ao mercado.' },
  { n: '05', nome: 'Pitch', texto: 'Deck no formato que o investidor espera.' },
];

export function Journey() {
  return (
    <section className="gl-section gl-section--paper2" aria-labelledby="jornada-title">
      <div className="gl-container">
        <p className="gl-label">A jornada</p>
        <h2 id="jornada-title" className="gl-h2">Cinco etapas, do rascunho à apresentação.</h2>
        <ol className="gl-etapas">
          {ETAPAS.map((e) => (
            <li key={e.n} className="gl-etapa">
              <span className="gl-etapa__n">{e.n}</span>
              <h3 className="gl-h3">{e.nome}</h3>
              <p>{e.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
