export function Modules() {
  // We need 18 modules (7 G-Canvas + 11 Plano de Negócios)
  const modules = [
    { icon: '🎯', title: 'Problema' },
    { icon: '💡', title: 'Solução' },
    { icon: '👥', title: 'Público Alvo' },
    { icon: '🏆', title: 'Proposta de Valor' },
    { icon: '📈', title: 'Canais' },
    { icon: '💰', title: 'Receitas' },
    { icon: '⚙️', title: 'Custos' },
    // Plan
    { icon: '📊', title: 'Mercado' },
    { icon: '⚔️', title: 'Concorrentes' },
    { icon: '🧩', title: 'Posicionamento' },
    { icon: '🚀', title: 'Go-to-Market' },
    { icon: '🛒', title: 'Vendas' },
    { icon: '📣', title: 'Marketing' },
    { icon: '📅', title: 'Roadmap' },
    { icon: '🛡️', title: 'Riscos' },
    { icon: '💼', title: 'Equipe' },
    { icon: '📉', title: 'Finanças' },
    { icon: '🤝', title: 'Captação' },
  ];

  return (
    <section className="section bg-[var(--su)] border-y border-[var(--border-1)]">
      <div className="container">
        <span className="eyebrow block reveal">Módulos</span>
        <h2 className="text-[32px] md:text-[40px] reveal delay-1">
          Tudo o que você precisa modelar.
        </h2>

        <div className="flex flex-wrap gap-4 mt-12 reveal delay-2">
          {modules.map((mod, i) => (
            <div 
              key={i}
              className="group relative flex flex-col items-center justify-center cursor-default"
              style={{ width: '80px', height: '92px' }}
            >
              {/* The outline hexagon */}
              <div 
                className="absolute inset-0 bg-[var(--border-1)] group-hover:bg-[var(--brand-2)] transition-colors duration-300"
                style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}
              >
                <div 
                  className="absolute bg-[var(--su)] top-[1px] left-[1px] right-[1px] bottom-[1px] flex items-center justify-center transition-colors duration-300"
                  style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}
                >
                  <span className="text-2xl group-hover:scale-110 transition-transform duration-300">{mod.icon}</span>
                </div>
              </div>

              {/* Tooltip */}
              <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap bg-[var(--su3)] text-[var(--white)] text-[10px] font-mono px-3 py-1 rounded border border-[var(--border-2)] z-10">
                {mod.title}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
