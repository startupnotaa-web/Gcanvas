// O seletor destaca uma modalidade. Os dois perfis continuam disponíveis para comparação.
function FormasDeUsar({ React, conteudo }) {
  const secao = useDegradeDaHero(React);
  const [ativo, selecionar] = React.useState(0);
  const painel = React.useRef(null);
  const seletor = React.useRef(null);
  const destinos = ['http://localhost:5173/register', '#privacy'];

  React.useLayoutEffect(() => {
    const grupos = [seletor.current, painel.current];

    function posicionarAberturas() {
      for (const grupo of grupos) {
        const moldura = grupo.getBoundingClientRect();
        const item = grupo.children[ativo].getBoundingClientRect();
        grupo.style.setProperty('--formas-abertura-x', (item.left - moldura.left) + 'px');
        grupo.style.setProperty('--formas-abertura-y', (item.top - moldura.top) + 'px');
        grupo.style.setProperty('--formas-abertura-largura', item.width + 'px');
        grupo.style.setProperty('--formas-abertura-altura', item.height + 'px');
      }
    }

    posicionarAberturas();
    const observador = new ResizeObserver(posicionarAberturas);
    for (const grupo of grupos) {
      observador.observe(grupo);
      Array.from(grupo.children).forEach(item => observador.observe(item));
    }
    return () => observador.disconnect();
  }, [ativo]);

  return (
    <section ref={secao} id="formas-de-usar" className="formas-de-usar" aria-labelledby="formas-titulo">
      <div className="formas-revelacao">
        <FluidoDaHero React={React} className="formas-fluido" />
        <div className="formas-conteudo">
          <header className="formas-cab">
            <h2 id="formas-titulo">{conteudo.titulo}</h2>
            <p>{conteudo.chamada}</p>
          </header>
          <div ref={seletor} className="formas-seletor" role="group" aria-labelledby="formas-titulo">
            {conteudo.opcoes.map((opcao, i) => (
              <button key={opcao.nome} type="button" aria-pressed={ativo === i}
                aria-controls={'forma-' + i} onClick={() => selecionar(i)}>{opcao.rotuloSeletor ?? opcao.nome}</button>
            ))}
          </div>
          <div ref={painel} className="formas-cards">
            {conteudo.opcoes.map((opcao, i) => (
              <article id={'forma-' + i} className="formas-card" data-ativo={ativo === i}
                key={opcao.nome} onClick={() => selecionar(i)}>
                <h3>{opcao.nome}</h3>
                <p className="formas-publico">{opcao.titulo}</p>
                <p className="formas-destaque">{opcao.descricao}</p>
                <div className="formas-acao">
                  <a href={destinos[i]} target={i === 0 ? '_blank' : undefined} rel={i === 0 ? 'noopener' : undefined}>{opcao.botao}</a>
                </div>
                <ul className="formas-topicos">
                  {opcao.topicos.map((topico, pos) => (
                    <li key={topico}><span>{topico}{opcao.emBreve && pos === opcao.topicos.length - 1 &&
                      <small>{opcao.emBreve}</small>}</span></li>
                  ))}
                </ul>
                {opcao.nota && <p className="formas-nota">{opcao.nota}</p>}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
