import { HexGridBackground } from '../components/HexGridBackground';

export function Hero() {
  return (
    <section className="section section--hero relative flex items-center justify-center">
      <div className="absolute inset-0 z-0">
        {/* We set a solid absolute dark background behind the hexes */}
        <div style={{ backgroundColor: 'var(--void)', width: '100%', height: '100%', position: 'absolute' }}></div>
        <HexGridBackground animateG={true} />
        {/* Gradient fade at the bottom to blend with next section */}
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-[#050608] to-transparent pointer-events-none"></div>
      </div>

      <div className="container relative z-10 text-center flex flex-col items-center">
        <span className="eyebrow reveal">Do canvas à captação</span>
        
        <h1 className="text-[40px] md:text-[72px]">
          <div className="reveal delay-1">Seu mentor não te dá</div>
          <div className="reveal delay-1">as respostas.</div>
          <div className="reveal delay-2 gradient-text">Te faz as perguntas.</div>
        </h1>
        
        <p className="subtitle text-[14px] md:text-[18px] reveal delay-3">
          Modele, planeje, valide e apresente sua startup com uma IA treinada no método socrático. Da primeira ideia ao pitch deck.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-8 reveal delay-4">
          <a href="/login" className="btn-primary" style={{ padding: '16px 32px', fontSize: '12px' }}>
            Começar agora →
          </a>
          <a href="#how-it-works" className="btn-ghost" style={{ padding: '16px 32px', fontSize: '12px' }}>
            Ver como funciona
          </a>
        </div>
        
        <p className="text-[10px] md:text-[12px] text-[var(--text-3)] reveal delay-4 uppercase tracking-[0.1em]">
          Grátis para começar · Sem cartão de crédito
        </p>
      </div>
    </section>
  );
}
