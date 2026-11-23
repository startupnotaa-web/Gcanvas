const PASSOS = [
  { n: 1, titulo: 'Escreva', texto: 'Responda uma pergunta por vez, em linguagem simples. Nada de formulário acadêmico.' },
  { n: 2, titulo: 'Teste', texto: 'Converse com clientes, rode um teste e registre o que encontrou. O roteiro de entrevista sai pronto.' },
  { n: 3, titulo: 'Comprove', texto: 'Validada, descartada ou revista: a decisão é sua. Na hora do pitch, você sabe o que tem prova.' },
];

/** Da suposição à evidência. */
export function Evidence() {
  return (
    <section className="gl-section" id="como" aria-labelledby="como-title">
      <div className="gl-container">
        <p className="gl-label">Da suposição à evidência</p>
        <h2 id="como-title" className="gl-h2">Todo canvas é cheio de palpites. O gcanvas ajuda você a testá-los.</h2>
        <p className="gl-lede">
          O que você escreve vira hipótese. Você decide como testar, registra o que ouviu e marca o resultado.
          A IA sugere e organiza; quem valida é você.
        </p>
        <ol className="gl-tres">
          {PASSOS.map((p) => (
            <li key={p.n} className="gl-tres__item">
              <span className="gl-tres__n" aria-hidden="true">{p.n}</span>
              <h3 className="gl-h3">{p.titulo}</h3>
              <p>{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
