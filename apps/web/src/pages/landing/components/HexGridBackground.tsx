import { useEffect, useState, useMemo } from 'react';
import './HexGrid.css';

interface HexGridProps {
  animateG?: boolean;
}

export function HexGridBackground({ animateG = false }: HexGridProps) {
  const [loaded, setLoaded] = useState(false);
  
  // Dimensions and grid setup
  const cols = 30; // Mobile will hide overflow
  const rows = 16;
  
  // Map of coordinates that form a "G"
  // Just approximate coordinates for a blocky G
  const gCoords = useMemo(() => {
    const coords = new Set<string>();
    const startC = 12; // Start column approx center-left
    const startR = 4;
    
    // Top bar
    for(let c = startC; c < startC + 6; c++) coords.add(`${startR},${c}`);
    // Top left curve
    coords.add(`${startR+1},${startC-1}`);
    // Left bar
    for(let r = startR+2; r < startR+7; r++) coords.add(`${r},${startC-2}`);
    // Bottom left curve
    coords.add(`${startR+7},${startC-1}`);
    // Bottom bar
    for(let c = startC; c < startC + 5; c++) coords.add(`${startR+8},${c}`);
    // Bottom right curve
    coords.add(`${startR+7},${startC+5}`);
    // Middle right bar
    coords.add(`${startR+6},${startC+5}`);
    // Middle inward bar
    for(let c = startC+2; c <= startC+5; c++) coords.add(`${startR+5},${c}`);
    
    return coords;
  }, []);

  useEffect(() => {
    if (animateG) {
      setTimeout(() => setLoaded(true), 100); // Trigger animation shortly after mount
    }
  }, [animateG]);

  const hexes = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isG = gCoords.has(`${r},${c}`);
      // Give each 'G' hex a slight delay based on position to simulate drawing from left to right
      // The distance from start determines the delay
      const delay = isG ? (c - 10) * 0.15 + (r - 4) * 0.1 : 0;
      
      // Pointy-top hex math
      const w = 44;
      const h = 50.8;
      const x = c * w + (r % 2 === 1 ? w / 2 : 0);
      const y = r * (h * 0.75);

      hexes.push(
        <div 
          key={`${r}-${c}`} 
          className={`hex-cell ${isG && loaded ? 'is-g' : ''}`}
          style={{
            left: `${x}px`,
            top: `${y}px`,
            ...(isG ? { animationDelay: `${Math.max(0, delay)}s` } : {})
          }}
        >
          <div className="hex-inner"></div>
        </div>
      );
    }
  }

  return (
    <div className="hex-grid-wrapper">
      <div className="hex-grid-container">
        {hexes}
      </div>
    </div>
  );
}
