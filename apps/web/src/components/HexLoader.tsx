
export function HexLoader({ size = 24 }: { size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        animation: 'hexSpin 2s infinite linear',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <polygon
          points="50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5"
          stroke="var(--text-1)"
          strokeWidth="6"
          strokeLinecap="square"
          fill="none"
        />
      </svg>
    </div>
  );
}
