import type { CSSProperties } from 'react';
import './LatticeLoader.css';

// React Bits Lattice Loader's 3×3 orbit, with the centre left dim.
const orbit = [0, 1, 2, 7, null, 3, 6, 5, 4];
const step = 108;
const cycle = step * 8;

export function LatticeLoader({ size = 24, label = 'Carregando…' }: { size?: number; label?: string }) {
  return (
    <span
      className="lattice-loader"
      role={label ? 'status' : undefined}
      aria-hidden={label ? undefined : true}
      style={{ '--lattice-size': `${size}px`, '--lattice-cycle': `${cycle}ms` } as CSSProperties}
    >
      <span className="lattice-loader__grid" aria-hidden="true">
        {orbit.map((phase, index) => (
          <span
            key={index}
            className="lattice-loader__cell"
            data-hole={phase === null ? '' : undefined}
            style={phase === null ? undefined : { animationDelay: `${phase * step - cycle}ms` }}
          />
        ))}
      </span>
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}
