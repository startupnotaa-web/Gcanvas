export function Authorship() {
  return (
    <section className="gl-section" id="autoria" aria-labelledby="autoria-title">
      <div className="gl-container gl-author-grid">
        <div>
          <h2 id="autoria-title" className="gl-h2">
            A metodologia nasceu no livro
          </h2>
          <p className="gl-lede">
            O G-Canvas foi criado por <span className="gl-mark">Jó Santos da Silva</span>, Mestre em
            Administração, como um quadro de modelagem de negócios em livro impresso: papel branco,
            blocos pretos, sete áreas de preenchimento.
          </p>
          <p className="gl-lede">
            O aplicativo leva o mesmo quadro, as mesmas etapas e a mesma linguagem para a sala de aula.
          </p>
        </div>

        <figure className="gl-cover">
          <img
            src="/autoria-quadro.jpg"
            alt="Primeira página do livro G-Canvas: o logotipo hexagonal, o nome de Jó Santos da Silva, Mestre em Administração, e o quadro de modelagem com Ideação, Descrição do Negócio, Ideário Estratégico, Avaliação Estratégica, Gestão da Inovação, Ações Gerenciais e Indicadores-Chave de Performance."
            width="1180"
            height="1380"
            loading="lazy"
            decoding="async"
          />
          <figcaption>Primeira página do livro, com o quadro original.</figcaption>
        </figure>
      </div>
    </section>
  );
}
