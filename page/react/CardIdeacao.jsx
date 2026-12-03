// Mostra o card ReVeste e troca a resposta quando você escolhe um tom.
// Pergunta, assunto, rótulos e respostas ficam em cardIdeacao no conteudo.json.
import React, { useEffect, useState } from 'react';

const tons = [
  { id: 'convencional', rotulo: 'rotuloConvencional' },
  { id: 'direto', rotulo: 'rotuloDireto' },
  { id: 'formal', rotulo: 'rotuloFormal' },
];

function RespostaDigitada({ texto }) {
  const [letras, setLetras] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLetras(texto.length);
      return;
    }

    // Ao trocar de tom, o React desmonta a resposta anterior e limpa o timer.
    let indice = 0;
    const timer = window.setInterval(() => {
      indice = Math.min(indice + 3, texto.length);
      setLetras(indice);
      if (indice === texto.length) window.clearInterval(timer);
    }, 24);
    return () => window.clearInterval(timer);
  }, [texto]);

  return (
    <p className="resposta-texto" aria-live="polite">
      <span className="somente-leitor">{texto}</span>
      <span className="resposta-espaco" aria-hidden="true">{texto}</span>
      <span className="resposta-visivel" aria-hidden="true">{texto.slice(0, letras)}</span>
    </p>
  );
}

export function CardIdeacao({ textos }) {
  const [tom, escolherTom] = useState('convencional');

  return (
    <article className="card-ideacao" aria-labelledby="ideacao-assunto">
      <p className="ideacao-pergunta">{textos.pergunta}</p>
      <div className="ideacao-resposta">
        <h3 id="ideacao-assunto">{textos.assunto}</h3>
        <RespostaDigitada key={tom} texto={textos[tom]} />
      </div>
      <div className="ideacao-tons" role="group" aria-label="Tom">
        {tons.map(({ id, rotulo }) => (
          <button key={id} type="button" aria-pressed={tom === id} onClick={() => escolherTom(id)}>
            {textos[rotulo]}
          </button>
        ))}
      </div>
    </article>
  );
}
