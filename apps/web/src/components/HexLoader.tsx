/** Indicador de carregamento. Com prefers-reduced-motion fica parado; o texto continua dizendo o que acontece. */
export function HexLoader({ size = 24, label = 'Carregando…' }: { size?: number; label?: string }) {
  return (
    <span className="hex-loader" role="status" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <polygon points="50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5" stroke="currentColor" strokeWidth="6" strokeLinecap="square" />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}
