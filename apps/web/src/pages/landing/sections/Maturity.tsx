import { usePrefersReducedMotion, useScrollProgress } from '../hooks';

/** Etapas do livro G-Canvas. Conteúdo da metodologia, não de funcionalidades do app. */
const stages = [
  { name: 'Pré-incubação', period: '1º ao 4º semestre', topics: ['Sensibilização', 'Ideação', 'Colaboração'], at: 0.01 },
  { name: 'Incubação', period: '5º ao 8º semestre', topics: ['Desenvolvimento', 'Inovação'], at: 0.35 },
  { name: 'Aceleração', period: '9º, 10º e pós', topics: ['Investimento', 'Consolidação'], at: 0.68 },
];

export function Maturity() {
  const reduced = usePrefersReducedMotion();
  const trail = useScrollProgress<HTMLOListElement>(reduced);

  return (
    <section className="gl-section" id="ecossistema" aria-labelledby="ecossistema-title">
      <div className="gl-container">
        <h2 id="ecossistema-title" className="gl-h2">
          Do primeiro semestre à aceleração
        </h2>
        <p className="gl-lede">
          O livro G-Canvas organiza a maturidade de um projeto em três etapas. A linha acompanha a
          trajetória do aluno na graduação e depois dela.
        </p>

        <ol className="gl-trail" ref={trail}>
          {stages.map((s) => (
            <li className="gl-stage" key={s.name} data-at={s.at}>
              <span className="gl-node" aria-hidden="true" />
              <p className="gl-stage__period">{s.period}</p>
              <h3 className="gl-h3">{s.name}</h3>
              <ul className="gl-stage__topics">
                {s.topics.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
