// Monta a abertura da landing com título, subtítulo e botão de cadastro.
// Edite os textos no conteudo.json.
import React from 'react';

export function Hero({ conteudo }) {
  return (
    <section className="hero" aria-labelledby="hero-titulo">
      <div className="hero-conteudo">
        <h1 id="hero-titulo">{conteudo.titulo}</h1>
        <p>{conteudo.descricao}</p>
      <a className="hero-botao" href="http://localhost:5173/register" target="_blank" rel="noopener">{conteudo.botaoPrincipal}</a>
      </div>
    </section>
  );
}
