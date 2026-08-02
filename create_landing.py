import re

with open('LandingTemplate.tsx') as f:
    jsx = f.read()

# Replace specific SVGs for icons because of react constraints like 'stroke-width'
jsx = jsx.replace('stroke-width', 'strokeWidth')
jsx = jsx.replace('sc-camel-view-box', 'viewBox')

# Wrap buttons with link
jsx = re.sub(r'(<button[^>]*>Criar conta(?: grátis)?</button>)', r'<Link to={routes.registro()}>\1</Link>', jsx)

# Remove unused vars from logic
logic = """
import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { routes } from '../lib/routes';
import { MeshBg, CtaBand, HexCluster } from './LandingComponents';

export function Landing() {
  const [compact, setCompact] = useState(window.innerWidth < 760);
  const [annual, setAnnual] = useState(false);
  const [typed, setTyped] = useState(0);
  const [dots, setDots] = useState(false);
  const [done, setDone] = useState<Record<number, boolean>>({});
  const [typing, setTyping] = useState(false);

  const replyFull = [
    '"Mais completo" é uma característica do produto, não um benefício para o cliente. ',
    'Osterwalder',
    ' chamaria isso de descrição de features, não de proposta de valor. Se o seu cliente tivesse que explicar em 10 segundos por que ele te escolheu, o que ele diria?'
  ];
  const replyLen = replyFull.join('').length;

  useEffect(() => {
    const handleResize = () => setCompact(window.innerWidth < 760);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const containerRef = useRef<HTMLDivElement>(null);
  const typingRef = useRef<boolean>(false);

  useEffect(() => {
    if (!containerRef.current) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const node = e.target as HTMLElement;
          if (reduce) node.style.transition = 'none';
          node.style.opacity = '1';
          node.style.transform = 'none';
          
          const row = node.getAttribute('data-hexrow');
          if (row != null) {
            setDone(prev => ({ ...prev, [Number(row)]: true }));
            const cells = node.querySelectorAll<HTMLElement>('[data-hexcell]');
            cells.forEach((c, i) => {
              const t = reduce ? 0 : 90 + i * 110;
              setTimeout(() => { c.style.opacity = '1'; }, t);
            });
          }
          
          if (node.getAttribute('data-mentor') === '1' && !typingRef.current) {
            typingRef.current = true;
            if (reduce) {
              setTyped(replyLen);
              setDots(false);
            } else {
              setDots(true);
              setTimeout(() => {
                setDots(false);
                let currentTyped = 0;
                const step = () => {
                  currentTyped += 2;
                  if (currentTyped >= replyLen) {
                    setTyped(replyLen);
                  } else {
                    setTyped(currentTyped);
                    setTimeout(step, 16);
                  }
                };
                step();
              }, 950);
            }
          }
          io.unobserve(node);
        }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
    
    const reveals = containerRef.current.querySelectorAll('[data-reveal]');
    reveals.forEach(n => io.observe(n));
    
    return () => io.disconnect();
  }, [replyLen]);
  
  useEffect(() => {
    setTyping(typed > 0 && typed < replyLen);
  }, [typed, replyLen]);

  const replyA = replyFull[0].substring(0, typed);
  const replyB = replyFull[1].substring(0, Math.max(0, typed - replyFull[0].length));
  const replyC = replyFull[2].substring(0, Math.max(0, typed - replyFull[0].length - replyFull[1].length));
  const showDots = dots;
  const wideNav = !compact;

  return (
    <div ref={containerRef} style={{ width: '100%', minHeight: '100vh', background: 'var(--bg)', color: 'var(--text-1)' }}>
      {jsx_placeholder}
    </div>
  );
}
"""

logic = logic.replace('{jsx_placeholder}', jsx)

# Remove the old wrapping div since I added my own
logic = logic.replace("""<div style={{background: 'var(--bg)', color: 'var(--text-1)', fontFamily: ''IBM Plex Mono',monospace', fontSize: '12px', WebkitFontSmoothing: 'antialiased', minHeight: '100vh', overflowX: 'hidden'}}>""", "")
logic = logic.replace("</div>\n\n\n", "")

with open('apps/web/src/pages/Landing.tsx', 'w') as f:
    f.write(logic)

