// Alterna entre as duas formas de usar o GCanvas.
// Edite os textos no bloco modalidades do conteudo.json.
function Modalidades({ React, conteudo }) {
  const secao = React.useRef(null);
  const [ativa, selecionar] = React.useState(0);
  const [visivel, mostrar] = React.useState(false);
  const [pausada, pausar] = React.useState(false);
  const [ciclo, reiniciar] = React.useState(0);
  const opcao = conteudo.opcoes[ativa];
  const destinos = ['http://localhost:5173/register', '#privacy'];
  const ilustracoes = ['/img/modalidades/para-voce.svg', '/img/modalidades/incubacao.svg'];

  React.useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      mostrar(true);
      return;
    }
    const observador = new IntersectionObserver(([entrada]) => mostrar(entrada.isIntersecting), { threshold: .35 });
    observador.observe(secao.current);
    return () => observador.disconnect();
  }, []);

  function abrir(indice) {
    selecionar(indice);
    reiniciar((valor) => valor + 1);
  }

  return (
    <section
      id="modalidades"
      className="modalidades"
      aria-labelledby="modalidades-titulo"
      data-reproduzindo={visivel && !pausada ? 'sim' : undefined}
      data-visivel={visivel ? 'sim' : undefined}
    >
      <header className="modalidades-cabecalho">
        <h2 id="modalidades-titulo">{conteudo.titulo}</h2>
        <p>{conteudo.descricao}</p>
      </header>
      <div className="modalidades-corpo" ref={secao}>
        <div id="modalidades-texto" className="modalidades-textos">
          {/* As duas opções ocupam a mesma célula para manter a altura estável. */}
          {conteudo.opcoes.map(({ texto }, indice) => {
            const atual = ativa === indice;
            const palavras = texto.split(/\s+/);
            return (
              <p key={indice} className="modalidades-texto" aria-hidden={atual ? undefined : true}>
                {atual ? (
                  <React.Fragment key={ciclo}>
                    <span className="sr-only">{texto}</span>
                    <span className="modalidades-chegada" aria-hidden="true">{palavras.map((palavra, ordem) => (
                      <span key={ordem} className="modalidades-palavra" style={{ animationDelay: `${ordem * 4200 / palavras.length}ms` }}>
                        {palavra}{ordem < palavras.length - 1 ? ' ' : ''}
                      </span>
                    ))}</span>
                  </React.Fragment>
                ) : texto}
              </p>
            );
          })}
        </div>
        <div className="modalidades-controles">
          {conteudo.opcoes.map(({ nome, publico }, indice) => (
            <button
              type="button"
              key={indice}
              className="modalidades-opcao"
              aria-pressed={ativa === indice}
              aria-controls="modalidades-texto"
              onClick={() => abrir(indice)}
            >
              <span className="modalidades-marcador" aria-hidden="true">
                <img src={ilustracoes[indice]} width={24} height={24} alt="" />
                {ativa === indice && (
                  <span key={ciclo} className="modalidades-tempo" onAnimationEnd={() => abrir((ativa + 1) % conteudo.opcoes.length)} />
                )}
              </span>
              <span className="modalidades-rotulo"><strong>{nome}</strong><span>{publico}</span></span>
            </button>
          ))}
          <button type="button" className="modalidades-pausa" onClick={() => pausar(!pausada)}>
            {pausada ? conteudo.retomar : conteudo.pausar}
          </button>
        </div>
      </div>
      <div className="modalidades-rodape">
        <a href={destinos[ativa]}>{opcao.botao}<span aria-hidden="true">→</span></a>
      </div>
    </section>
  );
}
