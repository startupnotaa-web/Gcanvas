

// Geometric "G": ring band with a gap upper-right + horizontal bar.
function inG(x: number, y: number) {
  const r = Math.sqrt(x * x + y * y);
  const bar = Math.abs(y) <= 0.14 && x >= 0.30 && x <= 1.02;
  if (bar) return true;
  if (r < 0.60 || r > 1.02) return false;
  let a = (Math.atan2(-y, x) * 180) / Math.PI;
  if (a < 0) a += 360;
  if (a > 4 && a < 46) return false; // opening
  return true;
}

export function MeshBg({ compact }: { compact: boolean }) {
  const R = compact ? 15 : 21; // circumradius, pointy-top
  const cols = compact ? 9 : 13;
  const rows = compact ? 11 : 14;
  const colStep = Math.sqrt(3) * R;
  const rowStep = 1.5 * R;
  const dur = 2.5;
  const meshOpacity = 1;

  const W = colStep * (cols + 0.5) + 4;
  const H = rowStep * (rows - 1) + 2 * R + 4;
  const gcx = W / 2, gcy = H / 2;
  const sx = colStep * (compact ? 4.1 : 4.4);
  const sy = rowStep * (compact ? 4.3 : 4.6);

  const pts = (cx: number, cy: number) => {
    let p = '';
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI / 180) * (60 * i - 90);
      p += (cx + R * Math.cos(ang)).toFixed(1) + ',' + (cy + R * Math.sin(ang)).toFixed(1) + ' ';
    }
    return p.trim();
  };

  const bg: { cx: number; cy: number }[] = [];
  const on: { cx: number; cy: number; key: number }[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = 2 + colStep * (c + (r % 2 ? 0.5 : 0)) + colStep / 2;
      const cy = 2 + R + rowStep * r;
      const nx = (cx - gcx) / sx, ny = (cy - gcy) / sy;
      if (inG(nx, ny)) {
        let a = (Math.atan2(-ny, nx) * 180) / Math.PI;
        if (a < 0) a += 360;
        const isBar = Math.abs(ny) <= 0.14 && nx >= 0.30 && Math.sqrt(nx * nx + ny * ny) < 0.62;
        const key = isBar ? 400 + nx * 10 : (a - 46 + 360) % 360;
        on.push({ cx, cy, key });
      } else {
        bg.push({ cx, cy });
      }
    }
  }
  on.sort((a, b) => a.key - b.key);

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        opacity: meshOpacity,
        WebkitMaskImage: 'radial-gradient(ellipse at 50% 50%, #000 58%, transparent 100%)',
        maskImage: 'radial-gradient(ellipse at 50% 50%, #000 58%, transparent 100%)',
      }}
    >
      <svg
        viewBox={`0 0 ${W.toFixed(0)} ${H.toFixed(0)}`}
        width="100%"
        style={{ display: 'block', maxWidth: compact ? '340px' : '540px', overflow: 'visible' }}
        role="img"
        aria-label="Malha hexagonal preenchendo-se até formar a letra G"
      >
        <defs>
          <linearGradient id="gcGrad" x1="0" y1="0" x2={W} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--brand-1, #ED1E5A)" />
            <stop offset="50%" stopColor="var(--brand-2, #C4267E)" />
            <stop offset="100%" stopColor="var(--brand-3, #9B2AA0)" />
          </linearGradient>
        </defs>
        <g>
          {bg.map((p, i) => (
            <polygon key={'b' + i} points={pts(p.cx, p.cy)} fill="none" stroke="var(--border-1, rgba(255,255,255,0.07))" strokeWidth="1" />
          ))}
        </g>
        <g>
          {on.map((p, i) => (
            <polygon key={'o' + i} points={pts(p.cx, p.cy)} fill="none" stroke="var(--border-1, rgba(255,255,255,0.07))" strokeWidth="1" />
          ))}
        </g>
        <g>
          {on.map((p, i) => (
            <polygon
              key={'g' + i}
              points={pts(p.cx, p.cy)}
              fill="url(#gcGrad)"
              stroke="var(--border-2, rgba(255,255,255,0.10))"
              strokeWidth="1"
              style={{
                opacity: 0,
                animation: `gcCellFill .42s ease-out ${(0.35 + (i / Math.max(1, on.length - 1)) * dur).toFixed(3)}s forwards`,
              }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

export function HexCluster({ row, filled, gradient, done }: { row: number, filled: number, gradient: boolean, done: Record<number, boolean> }) {
  const R = 13;
  const s = Math.sqrt(3) * R;
  const centers = [
    [0, 0], [0, -1.5], [0.87, -0.75], [0.87, 0.75], [0, 1.5], [-0.87, 0.75], [-0.87, -0.75]
  ];
  const W = s * 3.2;
  const H = R * 5.4;
  const cx0 = W / 2;
  const cy0 = H / 2;
  const pts = (cx: number, cy: number) => {
    let p = '';
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 180) * (60 * i - 90);
      p += (cx + R * Math.cos(a)).toFixed(1) + ',' + (cy + R * Math.sin(a)).toFixed(1) + ' ';
    }
    return p.trim();
  };
  const already = !!done[row];
  return (
    <svg viewBox={`0 0 ${W.toFixed(0)} ${H.toFixed(0)}`} width="100%" style={{ display: 'block' }} aria-hidden="true">
      <defs>
        <linearGradient id={`gcGrad2-${row}`} x1="0" y1="0" x2={W} y2={H} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--brand-1, #ED1E5A)" />
          <stop offset="50%" stopColor="var(--brand-2, #C4267E)" />
          <stop offset="100%" stopColor="var(--brand-3, #9B2AA0)" />
        </linearGradient>
      </defs>
      <g>
        {centers.map((c, i) => {
          const cx = cx0 + c[0] * s;
          const cy = cy0 + c[1] * R;
          const isOn = i < filled;
          return (
            <polygon
              key={i}
              points={pts(cx, cy)}
              fill={isOn ? (gradient ? `url(#gcGrad2-${row})` : 'var(--border-2, rgba(255,255,255,0.13))') : 'none'}
              stroke={isOn ? (gradient ? 'var(--border-3, rgba(255,255,255,0.18))' : 'var(--border-4, rgba(255,255,255,0.26))') : 'var(--border-1, rgba(255,255,255,0.10))'}
              strokeWidth="1"
              data-hexcell={isOn ? '1' : undefined}
              style={isOn ? { opacity: already ? 1 : 0, transition: 'opacity .45s ease-out' } : undefined}
            />
          );
        })}
      </g>
    </svg>
  );
}

export function CtaBand({ compact }: { compact: boolean }) {
  const R = 18, cols = compact ? 8 : 12;
  const colStep = Math.sqrt(3) * R;
  const W = colStep * (cols + 0.5) + 4;
  const H = 2 * R + 4;
  const pts = (cx: number, cy: number) => {
    let p = '';
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI / 180) * (60 * i - 90);
      p += (cx + R * Math.cos(ang)).toFixed(1) + ',' + (cy + R * Math.sin(ang)).toFixed(1) + ' ';
    }
    return p.trim();
  };
  const cells = [];
  for (let c = 0; c < cols; c++) {
    const cx = 2 + colStep * c + colStep / 2;
    const cy = 2 + R;
    cells.push(<polygon key={c} points={pts(cx, cy)} fill="none" stroke="var(--border-1, rgba(255,255,255,0.06))" strokeWidth="1" />);
  }
  return (
    <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
      <svg viewBox={`0 0 ${W.toFixed(0)} ${H.toFixed(0)}`} width="100%" style={{ display: 'block', maxWidth: compact ? '280px' : '420px', overflow: 'visible' }} aria-hidden="true">
        <g>{cells}</g>
      </svg>
    </div>
  );
}
