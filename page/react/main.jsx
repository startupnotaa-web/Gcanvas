// Ponto de entrada: monta o cabeçalho, a hero e a demonstração na página.
import React from 'react';
import { createRoot } from 'react-dom/client';
import conteudo from '../conteudo.json';
import logo from '../lotransp1.png';
import { Hero } from './Hero.jsx';
import { CardIdeacao } from './CardIdeacao.jsx';
import './landing.css';

function Landing() {
  return (
    <>
      <header className="site-header">
        <a href="#inicio" aria-label={conteudo.nomeAtrasDoNotebook}>
          <img src={logo} width="138" height="46" alt="" />
        </a>
      </header>
      <main id="inicio">
        <Hero conteudo={conteudo} />
        <section id="produto" className="demonstracao" aria-labelledby="demonstracao-titulo">
          <div>
            <h2 id="demonstracao-titulo">{conteudo.tituloDemonstracao}</h2>
            <p>{conteudo.etapasDemonstracao[0]}</p>
          </div>
          <CardIdeacao textos={conteudo.cardIdeacao} />
        </section>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<Landing />);
