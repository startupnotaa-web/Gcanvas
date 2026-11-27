// Reutiliza a perspectiva, os desenhos e a abertura em profundidade
// da jornada anterior. Os cinco nomes e textos vêm do conteudo.json.
const pontosDaValidacao = [[18, 22], [46, 58], [70, 30], [84, 66], [30, 74]];
const linhasDoCard = ['h-3 w-2/5 bg-accent/75', 'h-2.5 w-full bg-foreground/10',
  'h-2.5 w-11/12 bg-foreground/10', 'h-2.5 w-4/5 bg-foreground/10',
  'h-2.5 w-full bg-foreground/10', 'h-2.5 w-3/5 bg-foreground/10'];

function desenhoDoCard(React, indice) {
  if (indice === 0) {
    return <div className="grid grid-cols-4 gap-2.5">
      {Array.from({ length: 8 }, (_, bloco) => (
        <span key={bloco} className={'h-12 rounded-xl sm:h-14 ' + ([1, 6].includes(bloco) ? 'bg-accent/30' : 'bg-foreground/[0.07]')} />
      ))}
    </div>;
  }

  // Validação (2º card) e Crescimento (4º) compartilham a grade de pontos.
  if (indice === 1 || indice === 3) {
    return <div className="relative h-[62%]">
      <div className="absolute inset-0 bg-[radial-gradient(circle,var(--color-foreground)_1px,transparent_1.6px)] bg-size-[20px_20px] opacity-25" />
      {pontosDaValidacao.map(([x, y]) => (
        <span key={x} className="absolute size-2 rounded-full bg-accent shadow-[0_0_14px_2px_var(--accent)]" style={{ left: x + '%', top: y + '%' }} />
      ))}
    </div>;
  }

  return <div className="flex flex-col gap-3">
    {linhasDoCard.map((classe, linha) => <span key={linha} className={'rounded-full ' + classe} />)}
  </div>;
}

function Jornada({ React, titulo, etapas }) {
  const secao = React.useRef(null);
  const pilha = React.useRef(null);
  const [ativa, setAtiva] = React.useState(0);
  // A primeira vírgula marca a quebra. O texto inteiro continua no JSON.
  const virgula = titulo.indexOf(',');
  const linhasTitulo = virgula === -1
    ? [titulo]
    : [titulo.slice(0, virgula + 1), titulo.slice(virgula + 1).trim()];

  React.useEffect(() => {
    const modoAnimado = window.matchMedia('(min-width: 1024px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    const elemento = secao.current;
    const camada = pilha.current;

    function atualizar() {
      frame = 0;
      if (!modoAnimado.matches) {
        camada.style.setProperty('--lift', '1');
        camada.style.setProperty('--turn', '0.5');
        return;
      }

      const { top, height } = elemento.getBoundingClientRect();
      const percurso = Math.max(1, height - window.innerHeight);
      const progresso = Math.min(1, Math.max(0, -top / percurso));

      // A curva suaviza a abertura da pilha no começo da rolagem.
      const abertura = Math.min(1, progresso / .55);
      camada.style.setProperty('--lift', String(abertura * abertura * (3 - 2 * abertura)));
      camada.style.setProperty('--turn', String(progresso));
      setAtiva(Math.min(etapas.length - 1, Math.floor(progresso * etapas.length)));
    }

    function agendar() {
      if (!frame) frame = window.requestAnimationFrame(atualizar);
    }

    atualizar();
    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar);
    modoAnimado.addEventListener('change', agendar);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', agendar);
      window.removeEventListener('resize', agendar);
      modoAnimado.removeEventListener('change', agendar);
    };
  }, [etapas.length]);

  function selecionar(indice) {
    if (!window.matchMedia('(min-width: 1024px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)').matches) {
      setAtiva(indice);
      return;
    }
    const { top, height } = secao.current.getBoundingClientRect();
    const percurso = Math.max(0, height - window.innerHeight);
    window.scrollTo({ top: window.scrollY + top + percurso * (indice + .5) / etapas.length });
  }

  return (
    <section id="how-it-works" ref={secao} className="jornada" aria-labelledby="steps-title">
      <div className="jornada-painel">
        <div className="jornada-pilha relative h-[430px] w-full [perspective:2000px] sm:h-[520px] lg:h-[580px]" aria-hidden="true">
          <div
            ref={pilha}
            className="jornada-planos absolute left-1/2 h-[230px] w-[300px] [transform-style:preserve-3d] sm:h-[290px] sm:w-[400px]"
            style={{ '--lift': 1, transform: 'translate(-50%, -50%) rotateX(58deg) rotateZ(calc(-42deg + var(--turn, 0.5) * 14deg))' }}
          >
            {etapas.map(({ nome }, indice) => (
              <div
                key={nome}
                className={'jornada-card absolute inset-0 rounded-[30px] border bg-card/90 p-5 transition-[border-color,box-shadow] duration-700 sm:p-6 ' +
                  (ativa === indice ? 'border-accent/55 shadow-[0_0_70px_-18px_var(--accent)]' : 'border-foreground/10')}
                data-ativa={ativa === indice ? 'sim' : undefined}
                style={{ '--nivel': indice }}
              >
                {desenhoDoCard(React, indice)}
                <span className="absolute bottom-4 left-5 text-sm font-medium sm:bottom-5 sm:left-6">{nome}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="jornada-textos">
          <h2 id="steps-title" className="jornada-titulo text-[clamp(2.125rem,4.2vw,3.75rem)] leading-[1.06] font-normal tracking-[-0.04em]">
            {linhasTitulo[0]}
            {linhasTitulo[1] && <><br />{linhasTitulo[1]}</>}
          </h2>
          <ol className="jornada-etapas">
            {etapas.map(({ nome, comentario }, indice) => (
              <li key={nome} aria-current={ativa === indice ? 'step' : undefined}>
                <button type="button" onClick={() => selecionar(indice)}>
                  <span className="jornada-numero" aria-hidden="true">{indice + 1}</span>
                  <span>{nome}</span>
                </button>
                <p>{comentario}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
