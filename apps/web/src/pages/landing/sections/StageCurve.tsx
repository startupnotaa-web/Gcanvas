/** Curva de estágios de uma startup, com o trecho em que o gcanvas atua. */
export function StageCurve() {
  return (
    <section className="gl-section gl-curva" aria-labelledby="curva-title">
      <div className="gl-container">
        <p className="gl-label">O caminho de uma startup</p>
        <h2 id="curva-title" className="gl-h2">O trecho mais perigoso fica entre a ideia e a validação.</h2>
        <p className="gl-lede">
          O gcanvas ajuda você a atravessá-lo com evidências e mostra o que falta para chegar ao próximo estágio.
        </p>
        <div className="gl-curva__scroll">
          <svg
            className="gl-curva__svg"
            viewBox="0 0 1184 460"
            role="img"
            aria-label="Curva de desenvolvimento de uma startup: da ideia, passando pelo vale da morte, até validação, tração, crescimento e escala. O gcanvas atua em ideação e validação."
          >
            <defs>
              <linearGradient id="gl-curva-grad" gradientUnits="userSpaceOnUse" x1="420" y1="0" x2="620" y2="0">
                <stop offset="0" stopColor="#ed1e5a" />
                <stop offset="0.5" stopColor="#c4267e" />
                <stop offset="1" stopColor="#9b2aa0" />
              </linearGradient>
            </defs>
            <rect x="24" y="16" width="596" height="436" fill="#c4267e" fillOpacity="0.06" />
            <text x="40" y="42" fontSize="12" fontWeight="600" letterSpacing="0.06em" fill="#a3215f">ONDE O GCANVAS ATUA</text>
            <g stroke="#d8d0c2" strokeDasharray="4 6">
              <line x1="420" y1="60" x2="420" y2="390" />
              <line x1="620" y1="60" x2="620" y2="390" />
              <line x1="820" y1="60" x2="820" y2="390" />
              <line x1="1000" y1="60" x2="1000" y2="390" />
            </g>
            <line x1="40" y1="250" x2="1164" y2="250" stroke="#14110f" />
            <path d="M1156 245 L1166 250 L1156 255" fill="none" stroke="#14110f" />
            <path d="M40 250 C 100 380, 360 380, 420 250" fill="none" stroke="#14110f" strokeWidth="3" />
            <path d="M420 250 C 470 160, 530 150, 620 140" fill="none" stroke="url(#gl-curva-grad)" strokeWidth="5" />
            <path d="M620 140 L 820 115 L 1000 85 C 1070 75, 1120 50, 1150 14" fill="none" stroke="#14110f" strokeWidth="3" />
            <rect x="34" y="244" width="12" height="12" fill="#14110f" />
            <rect x="414" y="244" width="12" height="12" fill="#14110f" />
            <rect x="614" y="134" width="12" height="12" fill="#9b2aa0" />
            <rect x="994" y="79" width="12" height="12" fill="#14110f" />
            <text x="54" y="238" fontSize="13" fill="#14110f">ideia</text>
            <text x="436" y="276" fontSize="13" fill="#14110f">solução</text>
            <text x="230" y="296" textAnchor="middle" fontSize="14" fontWeight="600" fill="#14110f">vale da morte</text>
            <text x="230" y="314" textAnchor="middle" fontSize="12" fill="#5c554c">pivotar e testar de novo</text>
            <text x="612" y="118" textAnchor="end" fontSize="13" fontWeight="600" fill="#9b2aa0">encaixe problema–solução</text>
            <text x="990" y="66" textAnchor="end" fontSize="13" fontWeight="600" fill="#14110f">encaixe produto–mercado</text>
            <g textAnchor="middle" fontSize="14" fontWeight="600" fill="#14110f">
              <text x="230" y="412">Ideação</text>
              <text x="520" y="412">Validação</text>
              <text x="720" y="412">Tração</text>
              <text x="910" y="412">Crescimento</text>
              <text x="1080" y="412">Escala</text>
            </g>
            <g textAnchor="middle" fontSize="12" fill="#5c554c">
              <text x="230" y="434">recursos próprios</text>
              <text x="520" y="434">editais e subvenção</text>
              <text x="720" y="434">capital semente</text>
              <text x="910" y="434">séries A e B</text>
              <text x="1080" y="434">série C em diante</text>
            </g>
          </svg>
        </div>
        <p className="gl-note">
          Estágios e fontes de recurso de referência do modelo de maturidade da Lean VC, publicado pelo Sebrae
          Startups. Ilustração do gcanvas, fora de escala.
        </p>
      </div>
    </section>
  );
}
