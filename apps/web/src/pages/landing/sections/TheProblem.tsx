export function TheProblem() {
  return (
    <section className="section border-t border-[var(--border-1)] bg-[var(--bg)]">
      <div className="container">
        <div className="grid-3">
          
          <div className="flex flex-col reveal">
            <span className="text-[64px] font-display font-bold text-[var(--brand-1)] leading-none mb-4">90%</span>
            <p className="text-[14px]">
              das startups falham — e a maioria por construir algo que ninguém queria.
            </p>
          </div>
          
          <div className="flex flex-col reveal delay-1">
            <span className="text-[64px] font-display font-bold text-[var(--brand-2)] leading-none mb-4">R$ 12k</span>
            <p className="text-[14px]">
              o que custa um consultor para estruturar um plano de negócios do zero.
            </p>
          </div>
          
          <div className="flex flex-col reveal delay-2">
            <span className="text-[64px] font-display font-bold text-[var(--brand-3)] leading-none mb-4">3 meses</span>
            <p className="text-[14px]">
              o tempo médio até descobrir que a premissa central estava errada.
            </p>
          </div>
          
        </div>
      </div>
    </section>
  );
}
