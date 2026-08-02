import { HexGridBackground } from '../components/HexGridBackground';

export function FinalCTA() {
  return (
    <section className="section section--hero relative flex items-center justify-center overflow-hidden border-t border-[var(--border-1)]">
      
      {/* Background that looks like a subtle mesh of hexes filled with gradient */}
      <div className="absolute inset-0 z-0 opacity-20">
        <div style={{ backgroundColor: 'var(--void)', width: '100%', height: '100%', position: 'absolute' }}></div>
        <HexGridBackground animateG={false} />
        <div className="absolute inset-0 bg-[var(--gradient-brand)] mix-blend-overlay"></div>
      </div>

      <div className="container relative z-10 text-center flex flex-col items-center">
        <h2 className="text-[40px] md:text-[64px] mb-8 reveal">
          Pronto para tirar do papel?
        </h2>
        <div className="reveal delay-1">
          <a href="/login" className="btn-primary" style={{ padding: '16px 32px', fontSize: '12px' }}>
            Criar conta grátis
          </a>
        </div>
      </div>
    </section>
  );
}
