// Controla a abertura do degradê conforme os cards entram na tela.
function useDegradeDaHero(React) {
  const secao = React.useRef(null);
  React.useEffect(() => {
    const elemento = secao.current;
    let frame = 0;

    // A rolagem move só a máscara. O fluido continua rodando no próprio ritmo.
    function atualizar() {
      frame = 0;
      const { top, height } = elemento.getBoundingClientRect();
      const alturaTela = window.innerHeight;
      const alturaVisivel = Math.min(height, alturaTela);
      const entrada = alturaTela - top;
      const progresso = Math.max(0, Math.min(1, entrada / alturaVisivel));
      // Usa a borda inferior da janela como referência enquanto a seção sobe.
      const alcance = (Math.max(0, progresso - .2) / .8) ** 1.6;
      elemento.style.setProperty('--formas-centro', (entrada + alturaTela * (.45 - .8 * alcance)) + 'px');
      elemento.style.setProperty('--formas-largura', (34 + alcance * 130) + '%');
      elemento.style.setProperty('--formas-altura', (alturaTela * (.14 + 1.76 * alcance)) + 'px');
      elemento.toggleAttribute('data-revelado', progresso === 1);
    }

    function agendar() {
      if (!frame) frame = requestAnimationFrame(atualizar);
    }

    atualizar();
    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', agendar);
      window.removeEventListener('resize', agendar);
    };
  }, []);
  return secao;
}

// O HTML inicial corresponde à camada que o componente original hidrata.
function FluidoDaHero({ React, className }) {
  return <div className={className} aria-hidden="true">
    {typeof FundoOriginalDaHero === 'undefined'
      ? <div aria-hidden="true" className="absolute inset-0 bg-stage-base" />
      : <FundoOriginalDaHero link={origemDoFluido} />}
  </div>;
}

// Mesma origem inicial da hero, antes de abrir o notebook.
const origemDoFluido = { originX: -1, originY: -1, progress: 0 };
