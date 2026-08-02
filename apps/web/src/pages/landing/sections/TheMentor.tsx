import { useEffect, useState, useRef } from 'react';

export function TheMentor() {
  const [typedText, setTypedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const fullText = '"Mais completo" é uma característica do produto, não um benefício para o cliente. Osterwalder chamaria isso de descrição de features, não de proposta de valor. Se o seu cliente tivesse que explicar em 10 segundos por que ele te escolheu, o que ele diria?';

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isTyping && typedText.length === 0) {
          setIsTyping(true);
        }
      },
      { threshold: 0.5 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [isTyping, typedText]);

  useEffect(() => {
    if (isTyping && typedText.length < fullText.length) {
      const timeout = setTimeout(() => {
        setTypedText(fullText.slice(0, typedText.length + 1));
      }, 15); // Fast typing speed
      return () => clearTimeout(timeout);
    } else if (typedText.length === fullText.length) {
      setIsTyping(false);
    }
  }, [isTyping, typedText, fullText]);

  const modes = [
    { name: 'Socrático', desc: 'Responde com perguntas para forçar sua reflexão.' },
    { name: 'Construtivista', desc: 'Ajuda a preencher lacunas do modelo em conjunto.' },
    { name: 'Pesquisa', desc: 'Busca dados e métricas reais de mercado (Grounding).' },
    { name: 'Desafiador', desc: 'Atua como investidor anjo buscando falhas lógicas.' },
  ];

  return (
    <section className="section bg-[var(--bg)]" ref={containerRef}>
      <div className="container">
        <div className="reveal">
          <span className="eyebrow block">O Diferencial</span>
          <h2 className="text-[32px] md:text-[40px]">
            Não preenchemos formulários. <br />
            <span className="gradient-text">Nós pensamos com você.</span>
          </h2>
        </div>

        {/* Chat encenado */}
        <div className="bg-[var(--su)] border border-[var(--border-1)] rounded-lg p-6 md:p-10 mb-16 mt-12 max-w-3xl reveal delay-1" style={{ clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)' }}>
          <div className="flex flex-col gap-6">
            
            {/* User message */}
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded bg-[var(--su3)] flex-shrink-0 flex items-center justify-center font-bold text-[10px] text-[var(--white)]">
                VC
              </div>
              <div className="pt-1">
                <p className="font-mono text-[14px] text-[var(--text-1)]">
                  minha proposta de valor é ser o app mais completo do mercado
                </p>
              </div>
            </div>

            {/* Mentor message */}
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded bg-gradient-to-br from-[var(--brand-1)] to-[var(--brand-3)] flex-shrink-0 flex items-center justify-center font-bold text-[10px] text-[var(--white)]">
                IA
              </div>
              <div className="pt-1">
                <p className="font-mono text-[14px] text-[var(--text-1)]">
                  {typedText}
                  {isTyping && <span className="inline-block w-2 h-4 bg-[var(--brand-1)] ml-1 animate-pulse align-middle"></span>}
                </p>
              </div>
            </div>
            
          </div>
        </div>

        {/* Modes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {modes.map((mode, i) => (
            <div key={mode.name} className={`bg-[var(--su)] border border-[var(--border-1)] p-6 reveal delay-${(i % 4) + 1}`} style={{ clipPath: 'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)' }}>
              <h4 className="font-mono text-[12px] text-[var(--white)] font-bold uppercase tracking-wide mb-2">
                {mode.name}
              </h4>
              <p className="font-mono text-[12px] text-[var(--text-2)]">
                {mode.desc}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
