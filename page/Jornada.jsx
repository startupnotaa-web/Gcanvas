const marcosDaJornada = [
  [28, 286, '#ff4c9e'], [257, 279, '#c6f248'], [398, 203, '#35deec'],
  [534, 151, '#c879ff'], [654, 67, '#ffb43b'],
];
const curvaDaJornada = 'M 28 286 C 130 373 182 309 257 279 S 339 231 398 203 S 494 169 534 151 S 624 114 654 67';
const fracaoDeDesenho = .88;

function Jornada({ React, titulo, etapas }) {
  const secao = React.useRef(null);
  const linha = React.useRef(null);
  const recorte = React.useRef(null);
  const cursor = React.useRef(null);
  const rolagem = React.useRef(null);
  const [ativa, definirAtiva] = React.useState(0);

  React.useEffect(() => {
    const elemento = secao.current;
    const caminho = linha.current;
    const modo = window.matchMedia('(width > 56rem) and (min-height: 700px) and (prefers-reduced-motion: no-preference)');
    const comprimento = caminho.getTotalLength();
    // Os marcos usam distância percorrida na curva, e não distância horizontal.
    const progressos = [0, ...marcosDaJornada.slice(1, -1).map(([x]) => {
      let inicio = 0;
      let fim = comprimento;
      for (let passo = 0; passo < 18; passo++) {
        const meio = (inicio + fim) / 2;
        if (caminho.getPointAtLength(meio).x < x) inicio = meio;
        else fim = meio;
      }
      return (inicio + fim) / (2 * comprimento);
    }), 1];
    let frame = 0;

    function atualizar() {
      frame = 0;
      const { top, height } = elemento.getBoundingClientRect();
      const percurso = Math.max(1, (height - window.innerHeight) * fracaoDeDesenho);
      const progresso = Math.max(0, Math.min(1, -top / percurso));
      const ponta = caminho.getPointAtLength(progresso * comprimento);
      recorte.current.setAttribute('width', progresso === 1 ? '760' : String(ponta.x));
      cursor.current.setAttribute('cx', ponta.x);
      cursor.current.setAttribute('cy', ponta.y);
      definirAtiva(progressos.findLastIndex(marco => marco <= progresso + .001));
    }

    function agendar() {
      if (rolagem.current && !frame) frame = window.requestAnimationFrame(atualizar);
    }

    function configurar() {
      window.cancelAnimationFrame(frame);
      frame = 0;
      rolagem.current = modo.matches ? progressos : null;
      elemento.toggleAttribute('data-rolagem', modo.matches);
      if (modo.matches) atualizar();
      else recorte.current.setAttribute('width', '760');
    }

    modo.addEventListener('change', configurar);
    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar);
    configurar();
    return () => {
      window.cancelAnimationFrame(frame);
      modo.removeEventListener('change', configurar);
      window.removeEventListener('scroll', agendar);
      window.removeEventListener('resize', agendar);
    };
  }, []);

  function selecionar(indice) {
    if (!rolagem.current) {
      definirAtiva(indice);
      return;
    }
    const { top, height } = secao.current.getBoundingClientRect();
    const percurso = Math.max(0, (height - window.innerHeight) * fracaoDeDesenho);
    window.scrollTo({ top: window.scrollY + top + Math.ceil(percurso * rolagem.current[indice]), behavior: 'smooth' });
  }

  return (
    <section id="how-it-works" ref={secao} className="jornada" aria-labelledby="steps-title">
      <div className="jornada-conteudo">
        <div className="jornada-painel">
          <header className="jornada-cabecalho">
            <h2 id="steps-title" className="jornada-titulo">{titulo.replace(', ', ',\n').replace(' à ', '\nà ')}</h2>
            <p className="jornada-introducao">Da primeira hipótese a novos mercados.</p>
          </header>
          <div className="jornada-grafico">
            <svg viewBox="0 0 760 350" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="jornada-linha" gradientUnits="userSpaceOnUse" x1="28" x2="654" y1="0" y2="0">
                  {marcosDaJornada.map(([x, , cor]) => (
                    <stop key={x} offset={(x - 28) / 626} stopColor={cor} />
                  ))}
                </linearGradient>
                <linearGradient id="jornada-area" x2="0" y2="100%">
                  <stop offset="0%" stopColor="white" />
                  <stop offset="100%" stopColor="white" stopOpacity="0" />
                </linearGradient>
                <mask id="jornada-area-mascara"><rect width="760" height="350" fill="url(#jornada-area)" /></mask>
                <clipPath id="jornada-recorte-scroll"><rect ref={recorte} width="760" height="350" /></clipPath>
              </defs>
              <g clipPath="url(#jornada-recorte-scroll)">
                <path className="jornada-preenchimento" d={curvaDaJornada + ' V 286 H 28 Z'} />
              </g>
              <path className="jornada-base" d="M 28 300 V 35 M 28 286 H 704 M 24 40 l4-5 4 5 M 699 282 l5 4-5 4" />
              {marcosDaJornada.map(([x, y, cor], indice) => (
                <path key={x} className="jornada-guia" data-ativa={ativa === indice} data-atingida={ativa >= indice}
                  style={{ '--jornada-cor': cor }} d={`M ${x} ${y} V 286`} />
              ))}
              <g clipPath="url(#jornada-recorte-scroll)">
                <path className="jornada-curva-brilho" d={curvaDaJornada} />
                <path ref={linha} className="jornada-curva" d={curvaDaJornada} />
              </g>
              <circle ref={cursor} className="jornada-cursor" cx="28" cy="286" r="3.5" />
            </svg>
            <span className="jornada-eixo jornada-eixo-maturidade" aria-hidden="true">Qualidade da solução</span>
            <span className="jornada-eixo jornada-eixo-evolucao" aria-hidden="true">Evolução do projeto</span>
            {etapas.map(({ nome }, indice) => {
              const [x, y, cor] = marcosDaJornada[indice];
              return (
                <button key={nome} className="jornada-marco" type="button" tabIndex={-1} data-atingida={ativa >= indice}
                  style={{ '--jornada-x': `${x / 7.6}%`, '--jornada-y': `${y / 3.5}%`, '--jornada-cor': cor }}
                  aria-pressed={ativa === indice} onClick={() => selecionar(indice)}>
                  <span>{nome}</span>
                </button>
              );
            })}
          </div>
        </div>
        <ol className="jornada-etapas">
          {etapas.map(({ nome, comentario }, indice) => (
            <li key={nome} style={{ '--jornada-cor': marcosDaJornada[indice][2] }}>
              <button type="button" aria-current={ativa === indice ? 'step' : undefined}
                onClick={() => selecionar(indice)} onFocus={() => { if (!rolagem.current) selecionar(indice); }}>
                {nome}
              </button>
              <p>{comentario}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
