function IconeAcaoMentor({ React, children }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

function MentorDemonstracao({ React, conteudo }) {
  const [ativo, selecionar] = React.useState(0);
  const [animarTitulo, definirAnimacaoTitulo] = React.useState(false);
  const cabecalho = React.useRef(null);
  const destaque = React.useRef(null);
  const conversa = React.useRef(null);
  const [visivel, mostrar] = React.useState(false);
  const [etapa, definirEtapa] = React.useState(2);
  const [repeticao, repetir] = React.useState(0);
  const [aviso, avisar] = React.useState('');
  const [avaliacoes, avaliar] = React.useState({});
  const [lendo, definirLeitura] = React.useState(false);
  const [rascunho, editarRascunho] = React.useState('');
  const [mensagem, mostrarMensagem] = React.useState('');
  const leitura = React.useRef(null);
  const modoAtual = conteudo.modos[ativo];
  const textoResposta = `${modoAtual.resposta}\n\n${modoAtual.pergunta}`;
  const linhasDoTitulo = conteudo.titulo.split('\n');
  const ultimaLinha = linhasDoTitulo.pop();

  React.useLayoutEffect(() => {
    const header = cabecalho.current;
    const modo = destaque.current;
    function posicionarRecorte() {
      const base = header.getBoundingClientRect();
      const caixa = modo.getBoundingClientRect();
      header.style.setProperty('--mentor-recorte', `${caixa.top - base.top}px auto auto ${caixa.left - base.left}px`);
      header.style.setProperty('--mentor-recorte-largura', `${caixa.width}px`);
      header.style.setProperty('--mentor-recorte-altura', `${caixa.height}px`);
    }
    posicionarRecorte();
    const tamanho = new ResizeObserver(posicionarRecorte);
    tamanho.observe(header);
    tamanho.observe(modo);
    return () => tamanho.disconnect();
  }, [ativo]);

  React.useEffect(() => {
    const observador = new IntersectionObserver(([entrada]) => {
      if (entrada.isIntersecting) {
        mostrar(true);
        observador.disconnect();
      }
    }, { threshold: .2 });
    observador.observe(conversa.current);
    return () => observador.disconnect();
  }, []);

  React.useEffect(() => {
    if (!visivel) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      definirEtapa(2);
      return;
    }
    definirEtapa(0);
    const contexto = window.setTimeout(() => definirEtapa(1), 450);
    const resposta = window.setTimeout(() => definirEtapa(2), 1100);
    return () => {
      window.clearTimeout(contexto);
      window.clearTimeout(resposta);
    };
  }, [ativo, visivel, repeticao]);

  async function copiarResposta() {
    try {
      await navigator.clipboard.writeText(textoResposta);
      avisar('Resposta copiada.');
    } catch {
      avisar('Não foi possível copiar a resposta.');
    }
  }

  function pararLeitura() {
    if (!leitura.current) return;
    leitura.current = null;
    window.speechSynthesis.cancel();
    definirLeitura(false);
  }

  function trocarModo(indice) {
    pararLeitura();
    avisar('');
    if (indice !== ativo) definirAnimacaoTitulo(true);
    selecionar(indice);
  }

  function enviarExemplo(evento) {
    evento.preventDefault();
    const texto = rascunho.trim();
    if (!texto) return;
    mostrarMensagem(texto);
    editarRascunho('');
  }

  function lerResposta() {
    if (leitura.current) {
      pararLeitura();
      return;
    }
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      avisar('Leitura em voz alta indisponível neste navegador.');
      return;
    }
    const narracao = new window.SpeechSynthesisUtterance(textoResposta);
    narracao.lang = 'pt-BR';
    narracao.onend = narracao.onerror = () => {
      if (leitura.current !== narracao) return;
      leitura.current = null;
      definirLeitura(false);
    };
    leitura.current = narracao;
    definirLeitura(true);
    window.speechSynthesis.speak(narracao);
  }

  async function compartilharResposta() {
    try {
      const url = window.location.href.split('#')[0] + '#demonstracao-mentor';
      if (navigator.share) {
        await navigator.share({ title: `Mentor IA · ${conteudo.projeto}`, text: textoResposta, url });
      } else {
        await navigator.clipboard.writeText(`${textoResposta}\n\n${url}`);
        avisar('Resposta e link copiados.');
      }
    } catch (erro) {
      if (erro.name !== 'AbortError') avisar('Não foi possível compartilhar a resposta.');
    }
  }

  return (
    <section id="demonstracao-mentor" className="mentor-demo" aria-labelledby="mentor-demo-titulo">
      <div className="mentor-demo-controles">
        <header ref={cabecalho} className="mentor-demo-cabecalho">
          <FluidoDaHero React={React} className="mentor-demo-titulo-fluido" />
          <h2 id="mentor-demo-titulo">
            {linhasDoTitulo.length > 0 && (
              <><span className="mentor-demo-titulo-texto">{linhasDoTitulo.join('\n')}</span><br /></>
            )}
            <span className="mentor-demo-titulo-linha">
              {ultimaLinha}{' '}
              <span className="mentor-demo-titulo-modo" ref={destaque}>
                <span className="sr-only">{modoAtual.nome}</span>
                <span className={animarTitulo ? 'mentor-demo-titulo-digitando' : undefined} key={modoAtual.nome} aria-hidden="true">
                  {Array.from(modoAtual.nome).map((letra, indice) => (
                    <span key={indice} style={{ '--mentor-atraso-letra': `${indice * 42}ms` }}>{letra}</span>
                  ))}
                </span>
              </span>.
            </span>
          </h2>
          <p className="mentor-demo-introducao">{conteudo.introducao}</p>
        </header>
        <div className="mentor-demo-modos" data-modo={ativo} role="group" aria-label="Modos do Mentor IA">
          <div className="mentor-demo-modo-trilho" aria-hidden="true">
            <FluidoDaHero React={React} className="mentor-demo-modo-fluido" />
          </div>
          {conteudo.modos.map((modo, indice) => (
              <button key={modo.nome} type="button" aria-pressed={ativo === indice}
                aria-controls="mentor-demo-respostas" onClick={() => trocarModo(indice)}>
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
                  {indice === 0
                    ? <path d="m2 9 10-5 10 5-10 5-10-5zm4 2v5c3 3 9 3 12 0v-5m4-2v7" />
                    : <path d="m13 2-9 12h7l-1 8 10-13h-7l1-7z" />}
                </svg>
                {modo.nome}
              </button>
          ))}
        </div>
      </div>
      <div className="mentor-demo-conversa" ref={conversa}>
        <blockquote className="mentor-demo-proposta">
          <span className="mentor-demo-contexto">{conteudo.projeto}</span>{' '}{conteudo.proposta}
        </blockquote>
        <div className="mentor-demo-andamento" aria-hidden="true">
          <p>{etapa === 2 ? 'Exemplo ilustrativo' : 'Preparando exemplo…'}</p>
          <p className="mentor-demo-etapa" data-visivel={etapa > 0}>
            <span>{modoAtual.descricao}</span>
            <span>{etapa === 2 ? '✓' : '…'}</span>
          </p>
        </div>
        <div id="mentor-demo-respostas" className="mentor-demo-respostas" aria-live="polite" aria-atomic="true">
          {conteudo.modos.map((modo, indice) => (
            <div className="mentor-demo-resposta" key={modo.nome} aria-hidden={ativo !== indice || etapa !== 2}>
              <p>{modo.resposta}</p>
              <p className="mentor-demo-pergunta">{modo.pergunta}</p>
            </div>
          ))}
        </div>
        <div className="mentor-demo-acoes" role="group" aria-label="Ações da resposta">
          <button type="button" aria-label="Copiar resposta" title="Copiar resposta" disabled={etapa !== 2} onClick={copiarResposta}>
            <IconeAcaoMentor React={React}>
              <path d="M8 9V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-1" />
              <rect x="4" y="9" width="12" height="12" rx="3" />
            </IconeAcaoMentor>
          </button>
          <button type="button" aria-label="Rever demonstração" title="Rever demonstração"
            onClick={() => { pararLeitura(); avisar(''); mostrar(true); repetir(valor => valor + 1); }}>
            <IconeAcaoMentor React={React}>
              <path d="M4 10a8 8 0 0 1 13.5-4L20 8m0-4v4h-4m4 6a8 8 0 0 1-13.5 4L4 16m0 4v-4h4" />
            </IconeAcaoMentor>
          </button>
          <details className="mentor-demo-mais">
            <summary aria-label="Mais ações da resposta" title="Mais ações da resposta">
              <IconeAcaoMentor React={React}>
                <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3" />
              </IconeAcaoMentor>
            </summary>
            <div className="mentor-demo-mais-opcoes">
              <button type="button" aria-label={lendo ? 'Parar leitura' : 'Ler em voz alta'}
                title={lendo ? 'Parar leitura' : 'Ler em voz alta'} aria-pressed={lendo}
                disabled={etapa !== 2} onClick={lerResposta}>
                <IconeAcaoMentor React={React}>
                  <path d="M11 5 6 9H3v6h3l5 4zM15 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13" />
                </IconeAcaoMentor>
              </button>
              {[true, false].map((positiva) => (
                <button key={String(positiva)} type="button" aria-label={positiva ? 'Resposta útil' : 'Resposta não útil'}
                  title={positiva ? 'Resposta útil' : 'Resposta não útil'} aria-pressed={avaliacoes[ativo] === positiva}
                  disabled={etapa !== 2} onClick={() => {
                    avaliar(atual => ({ ...atual, [ativo]: atual[ativo] === positiva ? undefined : positiva }));
                    avisar('');
                  }}>
                  <IconeAcaoMentor React={React}>
                    {positiva
                      ? <path d="M7 10v11m0-11 4-6a2 2 0 0 1 4 1l-1 5h5a2 2 0 0 1 2 2.5l-1.5 7a2 2 0 0 1-2 1.5H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z" />
                      : <path d="M7 14V3m0 11 4 6a2 2 0 0 0 4-1l-1-5h5a2 2 0 0 0 2-2.5l-1.5-7a2 2 0 0 0-2-1.5H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2z" />}
                  </IconeAcaoMentor>
                </button>
              ))}
              <button type="button" aria-label="Compartilhar resposta" title="Compartilhar resposta"
                disabled={etapa !== 2} onClick={compartilharResposta}>
                <IconeAcaoMentor React={React}>
                  <path d="M12 16V3m-4 4 4-4 4 4M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" />
                </IconeAcaoMentor>
              </button>
            </div>
          </details>
          <span role="status">{aviso}</span>
        </div>
        <div className="mentor-demo-mensagem-teste" aria-live="polite">
          {mensagem && <>
            <blockquote className="mentor-demo-proposta">{mensagem}</blockquote>
            <p>Para receber uma resposta do Mentor, <a href="http://localhost:5173/register" target="_blank" rel="noopener">crie sua conta</a>.</p>
          </>}
        </div>
        <form className="mentor-demo-continuar" onSubmit={enviarExemplo}>
          <textarea aria-label="Escreva uma pergunta de teste" placeholder={`Pergunte sobre a ${conteudo.projeto}…`}
            rows={1} value={rascunho} onChange={evento => editarRascunho(evento.target.value)} />
          <div className="mentor-demo-continuar-rodape">
            <button className="mentor-demo-continuar-seta" type="submit" aria-label="Enviar pergunta de teste" disabled={!rascunho.trim()}>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5m-5 5 5-5 5 5" />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
