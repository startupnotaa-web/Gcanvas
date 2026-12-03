// Monta o card ReVeste usado na landing da porta 5180.
// Edite os textos no bloco cardIdeacao do conteudo.json.
// A prévia passa o React e os efeitos que já usa, mantendo a mesma animação.
function CardIdeacao({ React, observarVisibilidade, TextoDigitado, IconeEnvio, classes, textos }) {
  const cardRef = React.useRef(null);
  const visivel = observarVisibilidade(cardRef, { once: true, amount: 0.5 });
  const [tom, selecionarTom] = React.useState('convencional');
  const resposta = textos[tom];
  const opcoes = [
    ['convencional', textos.rotuloConvencional],
    ['direto', textos.rotuloDireto],
    ['formal', textos.rotuloFormal],
  ];

  return (
    <div ref={cardRef} className="flex h-full flex-col p-4 sm:p-5">
      <div className="flex h-11 shrink-0 items-center gap-3 rounded-full bg-muted pr-1.5 pl-4 text-sm">
        <span className="truncate text-muted-foreground">{textos.pergunta}</span>
        <span className="ml-auto flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <IconeEnvio className="size-4" strokeWidth={2} aria-hidden={true} />
        </span>
      </div>

      <div className="mt-3 flex min-h-0 flex-1 flex-col rounded-2xl bg-muted/70 p-4 sm:p-5">
        <p className="text-[15px] leading-snug font-medium">{textos.assunto}</p>
        <p aria-live="polite" className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          <span className="sr-only">{resposta}</span>
          {/* A chave reinicia a digitação ao escolher outro tom. */}
          <TextoDigitado key={tom} text={resposta} play={visivel} />
        </p>
      </div>

      <div role="group" aria-label="Tom" className="mt-3 flex shrink-0 items-center gap-1.5">
        {opcoes.map(([id, rotulo]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tom === id}
            onClick={() => selecionarTom(id)}
            className={classes(
              'h-8 cursor-pointer rounded-full px-3.5 text-[13px] leading-none font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              tom === id ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:text-foreground',
            )}
          >
            {rotulo}
          </button>
        ))}
      </div>
    </div>
  );
}
