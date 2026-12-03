// Desenha o mapa de ferramentas ao redor do símbolo do GCanvas.
// Os textos ficam no bloco mapaProjeto do conteudo.json.
const nosDoMapa = [
  [18.5, 9, 'ideacao'], [34, 29, 'hipoteses'], [3, 50, 'canvas'], [34, 71, 'validacao'], [18.5, 91, 'mercado'],
  [66, 29, 'mentor'], [81.5, 9, 'diagnostico'], [97, 50, 'pitch'], [66, 71, 'planejamento'], [81.5, 91, 'financeiro'],
  [18.5, 50, 'modelagem'], [81.5, 50, 'indicadores'],
];

const ramificacoes = [
  { origem: [50, 43], pontos: [1, 0] },
  { origem: [50, 50], pontos: [10, 2] },
  { origem: [50, 57], pontos: [3, 4] },
  { origem: [50, 43], pontos: [5, 6] },
  { origem: [50, 50], pontos: [11, 7] },
  { origem: [50, 57], pontos: [8, 9] },
];

function MapaProjeto({ React, conteudo }) {
  const secao = React.useRef(null);
  const fios = React.useRef(null);
  const arraste = React.useRef(null);
  const redesenhar = React.useRef(null);
  const [posicoes, definirPosicoes] = React.useState({});
  const [arrastado, definirArrastado] = React.useState(null);
  const [selecionada, selecionar] = React.useState(null);
  const [visivel, mostrar] = React.useState(false);

  React.useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observador = new IntersectionObserver(([entrada]) => {
      mostrar(entrada.isIntersecting);
    }, { threshold: .15 });
    observador.observe(secao.current);
    return () => observador.disconnect();
  }, []);

  React.useEffect(() => {
    const canvas = fios.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const movimento = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const inicio = performance.now();
    const botoes = [...canvas.parentElement.querySelectorAll('.mapa-no')];
    const centro = canvas.parentElement.querySelector('.mapa-centro');
    let frame = 0;

    function desenhar(agora) {
      const { left, top, width, height } = canvas.getBoundingClientRect();
      if (width === 0 || height === 0) return;
      const escala = Math.min(window.devicePixelRatio || 1, 2);
      const pixelsX = Math.round(width * escala);
      const pixelsY = Math.round(height * escala);
      if (canvas.width !== pixelsX || canvas.height !== pixelsY) {
        canvas.width = pixelsX;
        canvas.height = pixelsY;
      }
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const x = (valor) => width * valor / 100;
      const y = (valor) => height * valor / 100;
      const centroRect = centro.getBoundingClientRect();
      const meiaCaixa = centroRect.width / 2;
      const centroX = (centroRect.left + meiaCaixa - left) * 100 / width;
      const centroY = (centroRect.top + centroRect.height / 2 - top) * 100 / height;
      const destinos = botoes.map(botao => {
        const caixa = botao.getBoundingClientRect();
        return [
          (caixa.left + caixa.width / 2 - left) * 100 / width,
          (caixa.top + caixa.height / 2 - top) * 100 / height,
        ];
      });
      const animar = visivel && movimento.matches;
      const iluminados = new Set();

      ramificacoes.forEach(({ origem, pontos }, ramo) => {
        const fase = (agora - inicio + ramo * 740) % 4700;
        let [anteriorX, anteriorY] = origem;
        anteriorX += centroX - 50 + (ramo < 3 ? -1 : 1) * meiaCaixa * 100 / width;
        anteriorY += centroY - 50;
        const conectorX = x(anteriorX);
        const conectorY = y(anteriorY);
        pontos.forEach((indice, trecho) => {
          const [destinoX, destinoY] = destinos[indice];
          const meioX = x((anteriorX + destinoX) / 2);
          const iluminado = pontos.indexOf(selecionada) >= trecho;
          ctx.beginPath();
          ctx.moveTo(x(anteriorX), y(anteriorY));
          ctx.bezierCurveTo(meioX, y(anteriorY), meioX, y(destinoY), x(destinoX), y(destinoY));
          ctx.lineWidth = iluminado ? 1.8 : 1.2;
          ctx.strokeStyle = iluminado ? '#64edbd' : '#275c49';
          ctx.stroke();
          // O ponto usa a mesma curva de Bézier que o fio. A luz do cartão
          // fica acesa por um instante depois que o pulso chega.
          const pulso = (fase - trecho * 520) / 520;
          if (animar && pulso >= 1 && pulso < 1.6) iluminados.add(indice);
          if (animar && pulso >= 0 && pulso < 1) {
            const restante = 1 - pulso;
            const px = restante ** 3 * x(anteriorX) + 3 * restante * pulso * meioX + pulso ** 3 * x(destinoX);
            const py = (restante ** 3 + 3 * restante ** 2 * pulso) * y(anteriorY) +
              (3 * restante * pulso ** 2 + pulso ** 3) * y(destinoY);
            ctx.save();
            ctx.fillStyle = '#c5ffea';
            ctx.shadowColor = '#50e7b6';
            ctx.shadowBlur = 13;
            ctx.beginPath();
            ctx.arc(px, py, 2.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          [anteriorX, anteriorY] = [destinoX, destinoY];
        });
        ctx.beginPath();
        ctx.arc(conectorX, conectorY, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = pontos.includes(selecionada) ? '#7affd0' : '#4aae8c';
        ctx.fill();
      });

      botoes.forEach((botao, indice) => botao.toggleAttribute('data-pulso', iluminados.has(indice)));
      if (animar) frame = window.requestAnimationFrame(desenhar);
    }

    const ajustar = () => {
      window.cancelAnimationFrame(frame);
      desenhar(performance.now());
    };
    const tamanho = new ResizeObserver(ajustar);
    redesenhar.current = ajustar;
    tamanho.observe(canvas);
    movimento.addEventListener('change', ajustar);
    ajustar();
    return () => {
      redesenhar.current = null;
      tamanho.disconnect();
      movimento.removeEventListener('change', ajustar);
      window.cancelAnimationFrame(frame);
      botoes.forEach((botao) => botao.removeAttribute('data-pulso'));
    };
  }, [selecionada, visivel]);

  React.useLayoutEffect(() => {
    redesenhar.current?.();
  }, [posicoes]);

  function interacaoDoNo(indice) {
    const posicao = posicoes[indice];
    return {
      'data-arrastado': arrastado === indice || undefined,
      style: {
        '--mapa-dx': (posicao?.x ?? 0) + 'px',
        '--mapa-dy': (posicao?.y ?? 0) + 'px',
      },
      onPointerDown(evento) {
        if (!evento.isPrimary || evento.button !== 0 || arraste.current) return;
        const alvo = evento.currentTarget;
        const caixa = alvo.getBoundingClientRect();
        arraste.current = {
          id: evento.pointerId, indice, caixa,
          x: evento.clientX, y: evento.clientY,
          dx: posicao?.x ?? 0, dy: posicao?.y ?? 0,
        };
        alvo.setPointerCapture(evento.pointerId);
      },
      onPointerMove(evento) {
        const inicio = arraste.current;
        if (inicio?.id !== evento.pointerId || inicio.indice !== indice) return;
        const dx = evento.clientX - inicio.x;
        const dy = evento.clientY - inicio.y;
        if (!inicio.movendo && Math.hypot(dx, dy) < 4) return;
        inicio.movendo = true;
        definirArrastado(indice);
        const rede = evento.currentTarget.parentElement.getBoundingClientRect();
        const limitar = (valor, min, max) => Math.max(min, Math.min(max, valor));
        definirPosicoes(anteriores => ({
          ...anteriores,
          [indice]: {
            x: inicio.dx + limitar(dx, rede.left - inicio.caixa.left, rede.right - inicio.caixa.right),
            y: inicio.dy + limitar(dy, rede.top - inicio.caixa.top, rede.bottom - inicio.caixa.bottom),
          },
        }));
      },
      onLostPointerCapture(evento) {
        if (arraste.current?.id !== evento.pointerId) return;
        arraste.current = null;
        definirArrastado(null);
      },
    };
  }


  return (
    <section ref={secao} className="mapa-projeto" aria-labelledby="mapa-titulo">
      <header className="mapa-cabecalho">
        <h2 id="mapa-titulo">{conteudo.titulo}</h2>
        <p>{conteudo.descricao}</p>
      </header>
      <div className="mapa-rede">
        <canvas ref={fios} className="mapa-fios" aria-hidden="true" />
 nick
        <div className="mapa-centro" data-visivel={visivel || undefined} {...interacaoDoNo('centro')}>
          <span className="mapa-atomo" aria-hidden="true">
            <span><span className="mapa-atomo-feixe" /></span>
            <span><span className="mapa-atomo-feixe" /></span>
          </span>

        <div className="mapa-centro" {...interacaoDoNo('centro')}>
 main
          <img src="/img/simbbran.png" alt={conteudo.centro} width={1305} height={1206} loading="lazy" />
        </div>
        {conteudo.ferramentas.map(({ nome }, indice) => {
          const [x, y, simbolo] = nosDoMapa[indice];
          const { style, ...interacao } = interacaoDoNo(indice);
          return (
            <button
              key={indice}
              className="mapa-no"
              {...interacao}
              style={{ ...style, '--mapa-x': x + '%', '--mapa-y': y + '%' }}
              type="button"
              aria-pressed={selecionada === indice}
              onPointerEnter={(evento) => { if (evento.pointerType === 'mouse') selecionar(indice); }}
              onFocus={() => selecionar(indice)}
              onClick={() => selecionar(indice)}
            >
              <span className="mapa-simbolo" aria-hidden="true"><img src={`/img/mapa/${simbolo}.svg`} alt="" width={32} height={32} /></span>
              <span className="mapa-rotulo">{nome}</span>
            </button>
          );
        })}
      </div>
      <footer className="mapa-rodape">
        <a className="mapa-cta" href="#demonstracao-mentor">{conteudo.botao}<span aria-hidden="true">→</span></a>
      </footer>
    </section>
  );
}

function JornadaComMapa({ React, titulo, etapas, mapa, mentor, formas }) {
  return <>
    <Jornada React={React} titulo={titulo} etapas={etapas} />
    <MapaProjeto React={React} conteudo={mapa} />
 nick
    <MentorDemonstracao React={React} conteudo={mentor} />

    <MentorSafraLink React={React} conteudo={mentor} />
 main
    <FormasDeUsar React={React} conteudo={formas} />
  </>;
}
