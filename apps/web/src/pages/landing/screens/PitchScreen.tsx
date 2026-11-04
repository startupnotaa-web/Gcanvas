import { PROJECT_NAME, pitchData as p } from './exampleData';
import { ScreenFrame } from './ScreenFrame';

/** Perímetro do hexágono de 36×40 usado no medidor, para o traço de progresso. */
const HEX = 'M20 2 L37 11 L37 29 L20 38 L3 29 L3 11 Z';

/** Gerador de pitch: formato, pitch score, elevator pitch, dimensões, críticas e slides gerados. */
export function PitchScreen({ className }: { className?: string }) {
  return (
    <ScreenFrame
      className={className}
      project={PROJECT_NAME}
      path="Gerador de Pitch Deck"
      label={`Tela do gerador de pitch deck no formato ${p.formato}, com pitch score, elevator pitch, dimensões avaliadas e os primeiros slides.`}
    >
      <div className="sc-head">
        <div>
          <h4 className="sc-title">Gerador de Pitch Deck</h4>
          <p className="sc-meta">
            Formato: {p.formato} · {p.slidesCount} slides
          </p>
        </div>
      </div>

      <div className="sc-score">
        <div className="sc-hex" aria-hidden="true">
          <svg viewBox="0 0 40 40" width="76" height="76">
            <defs>
              <linearGradient id="sc-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ED1E5A" />
                <stop offset="0.5" stopColor="#C4267E" />
                <stop offset="1" stopColor="#9B2AA0" />
              </linearGradient>
            </defs>
            <path d={HEX} className="sc-hex__track" pathLength={100} />
            <path d={HEX} className="sc-hex__fill" pathLength={100} strokeDasharray={`${p.score} 100`} />
          </svg>
          <b>{p.score}</b>
        </div>
        <div className="sc-score__text">
          <p className="sc-kicker">Pitch score</p>
          <p className="sc-quote">“{p.elevatorPitch}”</p>
        </div>
      </div>

      <ul className="sc-dims">
        {p.dimensoes.map((d) => (
          <li key={d.nome}>
            <span>{d.nome}</span>
            <span>{d.valor}%</span>
            <div className="sc-track">
              <div className="sc-fill sc-fill--ink" style={{ width: `${d.valor}%` }} />
            </div>
          </li>
        ))}
      </ul>

      <div className="sc-gap">
        <p className="sc-kicker">Críticas da IA</p>
        <p>{p.gaps[0]}</p>
      </div>

      <div className="sc-slides">
        {p.slides.map((s) => (
          <article className="sc-slide" key={s.numero}>
            <p className="sc-kicker">Slide {s.numero}</p>
            <h5>{s.titulo}</h5>
            <ul>
              {s.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <p className="sc-notes">
              <strong>Notas do apresentador:</strong> {s.notas}
            </p>
          </article>
        ))}
      </div>
    </ScreenFrame>
  );
}
