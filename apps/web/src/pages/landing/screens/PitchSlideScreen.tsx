import { pitchData } from './exampleData';

/**
 * Modo apresentação do pitch (tela cheia no app): bloco preto, título grande,
 * tópicos e a dica de teclado do próprio app. Proporção 16:9.
 */
export function PitchSlideScreen({ className = '' }: { className?: string }) {
  const s = pitchData.apresentacao;
  return (
    <div
      className={`sc-present ${className}`.trim()}
      role="img"
      aria-label={`Slide ${s.numero} de ${s.total} no modo apresentação: ${s.titulo}.`}
    >
      <div className="sc-present__top">
        <span>G-CANVAS</span>
        <span>
          Slide {s.numero} de {s.total}
        </span>
      </div>
      <div className="sc-present__main">
        <h4>{s.titulo}</h4>
        <ul>
          {s.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </div>
      <p className="sc-present__hint">Use as setas para navegar. Aperte “N” para mostrar notas. ESC para sair.</p>
    </div>
  );
}
