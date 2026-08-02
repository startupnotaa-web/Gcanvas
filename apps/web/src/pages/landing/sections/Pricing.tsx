export function Pricing() {
  return (
    <section id="planos" className="section bg-[var(--su)]">
      <div className="container">
        <div className="reveal">
          <span className="eyebrow block">Planos</span>
          <h2 className="text-[32px] md:text-[40px]">
            Comece a estruturar sua <br /> startup hoje.
          </h2>
        </div>

        <div className="grid-3 items-center mt-12">
          {/* Free */}
          <div className="bg-[var(--bg)] border border-[var(--border-1)] p-8 reveal" style={{ clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)' }}>
            <h3 className="font-mono text-[16px] text-[var(--white)] font-bold mb-2">Grátis</h3>
            <div className="mb-6">
              <span className="text-[40px] font-display font-bold text-[var(--white)]">R$ 0</span>
            </div>
            <ul className="flex flex-col gap-3 mb-8 font-mono text-[12px] text-[var(--text-2)]">
              <li className="flex items-center gap-2"><span className="text-[var(--brand-2)]">✓</span> 1 projeto de startup</li>
              <li className="flex items-center gap-2"><span className="text-[var(--brand-2)]">✓</span> Mentor IA (Socrático)</li>
              <li className="flex items-center gap-2"><span className="text-[var(--brand-2)]">✓</span> 7 Módulos do G-Canvas</li>
              <li className="flex items-center gap-2 opacity-50"><span className="text-[var(--border-3)]">✕</span> Pesquisa de Mercado</li>
              <li className="flex items-center gap-2 opacity-50"><span className="text-[var(--border-3)]">✕</span> Exportação de Pitch Deck</li>
            </ul>
            <a href="/login" className="block text-center w-full btn-ghost" style={{ padding: '12px' }}>Começar Grátis</a>
          </div>

          {/* Pro */}
          <div className="bg-[var(--bg)] border-brand p-8 reveal delay-1 transform md:scale-105 relative z-10">
            <div className="absolute top-0 right-8 -translate-y-1/2 bg-[var(--su)] border border-[var(--brand-2)] text-[var(--brand-2)] text-[9px] uppercase font-mono px-3 py-1 font-bold tracking-widest">
              Recomendado
            </div>
            <h3 className="font-mono text-[16px] text-[var(--white)] font-bold mb-2">Pro</h3>
            <div className="mb-6">
              <span className="text-[40px] font-display font-bold text-[var(--white)]">R$ 49</span>
              <span className="font-mono text-[12px] text-[var(--text-3)]">/mês</span>
            </div>
            <ul className="flex flex-col gap-3 mb-8 font-mono text-[12px] text-[var(--text-1)]">
              <li className="flex items-center gap-2"><span className="text-[var(--brand-2)]">✓</span> Projetos ilimitados</li>
              <li className="flex items-center gap-2"><span className="text-[var(--brand-2)]">✓</span> Todos os modos do Mentor IA</li>
              <li className="flex items-center gap-2"><span className="text-[var(--brand-2)]">✓</span> Plano de Negócios completo</li>
              <li className="flex items-center gap-2"><span className="text-[var(--brand-2)]">✓</span> Pesquisa de Mercado com IA</li>
              <li className="flex items-center gap-2"><span className="text-[var(--brand-2)]">✓</span> Exportação PPTX e PDF</li>
            </ul>
            <a href="/login" className="block text-center w-full btn-primary" style={{ padding: '12px' }}>Assinar Pro</a>
          </div>

          {/* Institucional */}
          <div className="bg-[var(--bg)] border border-[var(--border-1)] p-8 reveal delay-2" style={{ clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)' }}>
            <h3 className="font-mono text-[16px] text-[var(--white)] font-bold mb-2">Institucional</h3>
            <div className="mb-6">
              <span className="text-[24px] font-display font-bold text-[var(--white)]">Sob Consulta</span>
            </div>
            <ul className="flex flex-col gap-3 mb-8 font-mono text-[12px] text-[var(--text-2)]">
              <li className="flex items-center gap-2"><span className="text-[var(--brand-2)]">✓</span> Tudo do plano Pro</li>
              <li className="flex items-center gap-2"><span className="text-[var(--brand-2)]">✓</span> Gestão de turmas e alunos</li>
              <li className="flex items-center gap-2"><span className="text-[var(--brand-2)]">✓</span> Dashboard do professor</li>
              <li className="flex items-center gap-2"><span className="text-[var(--brand-2)]">✓</span> SSO Corporativo</li>
              <li className="flex items-center gap-2"><span className="text-[var(--brand-2)]">✓</span> Suporte dedicado</li>
            </ul>
            <a href="mailto:contato@gcanvas.app" className="block text-center w-full btn-ghost" style={{ padding: '12px' }}>Falar com vendas</a>
          </div>
        </div>

      </div>
    </section>
  );
}
