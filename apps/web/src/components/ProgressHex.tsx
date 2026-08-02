
export function ProgressHex({ progress, size = 64, color = 'var(--text-1)' }: { progress: number, size?: number, color?: string }) {
  const fillHeight = 90 * (progress / 100);
  const yFill = 95 - fillHeight;

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <clipPath id={`hex-clip-${progress}`}>
          <polygon points="50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5" />
        </clipPath>
      </defs>
      
      {/* Background outline */}
      <polygon points="50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5" stroke="var(--border-1)" strokeWidth="2" fill="var(--su)" />
      
      {/* Fill */}
      <rect x="0" y={yFill} width="100" height={fillHeight} fill={color} opacity="0.15" clipPath={`url(#hex-clip-${progress})`} />
      
      {/* Active outline over the fill */}
      <polygon points="50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5" stroke={color} strokeWidth="1" fill="none" />
      
      {/* Text in the middle */}
      <text x="50" y="55" fill="var(--text-1)" fontSize="20" fontFamily="var(--font-mono)" textAnchor="middle" fontWeight="bold">
        {Math.round(progress)}%
      </text>
    </svg>
  );
}
