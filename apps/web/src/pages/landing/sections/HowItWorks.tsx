export function HowItWorks() {
  const steps = [
    {
      num: '01',
      title: 'IDEAÇÃO',
      desc: 'Cenários, oferta de valor, ideário estratégico.'
    },
    {
      num: '02',
      title: 'MODELAGEM',
      desc: 'G-Canvas com 7 módulos e trilhas de aprendizado.'
    },
    {
      num: '03',
      title: 'PLANEJAMENTO',
      desc: 'Plano de negócios completo, com projeção financeira.'
    },
    {
      num: '04',
      title: 'VALIDAÇÃO',
      desc: 'Teste de Sean Ellis, cohort, NPS — PMF medido, não intuído.'
    },
    {
      num: '05',
      title: 'CAPTAÇÃO',
      desc: 'Pitch deck em 6 formatos e matching com investidores.'
    }
  ];

  return (
    <section id="how-it-works" className="section bg-[var(--su)]">
      <div className="container">
        <div className="grid-2 items-center">
          
          <div className="reveal">
            <span className="eyebrow block">A Jornada</span>
            <h2 className="text-[32px] md:text-[40px]">
              Menos achismo. <br/>
              Mais método.
            </h2>
            
            <div className="flex flex-col gap-8 mt-12">
              {steps.map((step, i) => (
                <div key={i} className={`flex gap-4 reveal delay-${(i % 4) + 1}`}>
                  <div className="w-8 h-8 rounded-full border border-[var(--border-2)] flex items-center justify-center font-mono text-[10px] text-[var(--gold)] flex-shrink-0 mt-1">
                    0{i+1}
                  </div>
                  <div>
                    <h3 className="text-[16px]">{step.title}</h3>
                    <p className="text-[14px]">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center">
            {/* We'll use a static grid of hexes here as a visual representation */}
            <div className="relative w-full h-[400px] flex items-center justify-center opacity-50 reveal delay-2">
              <div style={{ position: 'relative', width: '250px', height: '250px' }}>
                <HexDecor r={0} c={1} />
                <HexDecor r={1} c={1} isBrand />
                <HexDecor r={2} c={1} />
                <HexDecor r={1} c={2} />
                <HexDecor r={2} c={2} isBrand />
                <HexDecor r={3} c={2} />
                <HexDecor r={0} c={2} />
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

function HexDecor({ r, c, isBrand = false }: { r: number, c: number, isBrand?: boolean }) {
  const w = 44;
  const h = 50.8;
  const x = c * w + (r % 2 === 1 ? w / 2 : 0);
  const y = r * (h * 0.75);

  return (
    <div 
      className="absolute" 
      style={{
        width: '44px',
        height: '50.8px',
        clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
        left: `${x}px`,
        top: `${y}px`,
        backgroundColor: 'rgba(255,255,255,0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <div 
        style={{
          width: '42px',
          height: '48.5px',
          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
          background: isBrand ? 'var(--gradient-brand)' : 'var(--su)'
        }}
      ></div>
    </div>
  );
}
