import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useInViewOnce, usePrefersReducedMotion } from '../hooks';
import {
  DiagnosticScreen,
  ModuleScreen,
  PitchScreen,
  avaliacaoModule,
  ideacaoModule,
  mercadoModule,
} from '../screens';

/**
 * Cada passo descreve só o que existe no código hoje (módulos do canvas e do plano,
 * trilhas, diagnóstico, validação de PMF e gerador de pitch).
 */
const steps: { title: string; text: string; screen: ReactNode; caption: string }[] = [
  {
    title: 'Ideação',
    text: 'O aluno descreve o problema e a promessa que faz ao cliente. Em cada campo, o Aprofundar faz uma pergunta da IA para ir além da primeira resposta.',
    screen: <ModuleScreen data={ideacaoModule} />,
    caption: 'Módulo Ideação',
  },
  {
    title: 'Modelagem',
    text: 'O quadro do projeto organiza o negócio em módulos: ideário estratégico, avaliação estratégica (FOFA), gestão da inovação, ações gerenciais e indicadores-chave. Cada módulo tem uma trilha de apoio.',
    screen: <ModuleScreen data={avaliacaoModule} />,
    caption: 'Módulo Avaliação Estratégica',
  },
  {
    title: 'Planejamento',
    text: 'O plano de negócios tem 11 módulos: empresa, produtos, mercado, marketing, operacional, pessoas, tecnologia, socioambiental, financeiro, riscos e sumário.',
    screen: <ModuleScreen data={mercadoModule} />,
    caption: 'Módulo Análise de Mercado',
  },
  {
    title: 'Validação',
    text: 'A IA lê o projeto e devolve alertas de risco, pontos fortes e recomendações. Para medir o ajuste ao mercado, o aluno usa o teste de Sean Ellis, a análise de cohort e o NPS.',
    screen: <DiagnosticScreen />,
    caption: 'Diagnóstico por IA',
  },
  {
    title: 'Pitch',
    text: 'A IA monta o pitch deck em um de 6 formatos, com pitch score, elevator pitch, críticas e notas do apresentador. O modo apresentação roda no navegador.',
    screen: <PitchScreen />,
    caption: 'Gerador de pitch deck',
  },
];

const WIDE = '(min-width: 960px)';

function useWide(): boolean {
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(WIDE).matches);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(WIDE);
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return wide;
}

function Heading() {
  return (
    <>
      <h2 id="como-title" className="gl-h2">
        Cinco passos, da ideia ao pitch
      </h2>
      <p className="gl-lede">O aluno avança por uma sequência guiada. As telas são recortes do aplicativo com um projeto de exemplo.</p>
    </>
  );
}

/* ── Celular, tablet e movimento reduzido: lista simples ── */

function Shot({ children, caption, reduced }: { children: ReactNode; caption: string; reduced: boolean }) {
  const [ref, seen] = useInViewOnce<HTMLDivElement>(0.2);
  return (
    <figure className="gl-shot" ref={ref} data-in={reduced || seen ? 'true' : 'false'}>
      <div className="gl-shot__crop">{children}</div>
      <figcaption>Recorte de tela: {caption}. Conteúdo de exemplo.</figcaption>
    </figure>
  );
}

function Stacked({ reduced }: { reduced: boolean }) {
  return (
    <section className="gl-section gl-section--paper2" id="como-funciona" aria-labelledby="como-title">
      <div className="gl-container">
        <Heading />
        <ol className="gl-steps">
          {steps.map((s, i) => (
            <li className="gl-step" key={s.title}>
              <div className="gl-step__text">
                <span className="gl-num" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="gl-h3">{s.title}</h3>
                <p>{s.text}</p>
              </div>
              <Shot caption={s.caption} reduced={reduced}>
                {s.screen}
              </Shot>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ── Desktop: seção fixa que avança com a rolagem ── */

function Pinned() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const p = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0;
      const pos = p * steps.length;
      const i = Math.min(steps.length - 1, Math.floor(pos));
      // --p: progresso total (trilho); --lp: progresso dentro do passo (deriva suave da tela).
      el.style.setProperty('--p', p.toFixed(4));
      el.style.setProperty('--lp', Math.min(1, pos - i).toFixed(4));
      setActive((prev) => (prev === i ? prev : i));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  /** Leva a rolagem até o meio do trecho do passo i (também serve para teclado). */
  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const travel = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.5) / steps.length) * travel, behavior: 'smooth' });
  };

  return (
    <section
      ref={ref}
      className="gl-pin gl-section--paper2"
      id="como-funciona"
      aria-labelledby="como-title"
      style={{ ['--steps' as string]: steps.length }}
    >
      <div className="gl-pin__sticky">
        <div className="gl-container gl-pin__grid">
          <div className="gl-pin__copy">
            <Heading />
            <div className="gl-pin__track">
            <span className="gl-pin__rail" aria-hidden="true" />
            <ol className="gl-pin__steps">
              {steps.map((s, i) => (
                <li key={s.title} className="gl-pin__step" data-state={i < active ? 'past' : i === active ? 'active' : 'next'}>
                  <button
                    type="button"
                    className="gl-pin__trigger"
                    onClick={() => goTo(i)}
                    aria-current={i === active ? 'step' : undefined}
                  >
                    <span className="gl-pin__num" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="gl-pin__title">{s.title}</span>
                  </button>
                  <div className="gl-pin__body">
                    <p>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            </div>
          </div>

          <div className="gl-pin__stage">
            {steps.map((s, i) => (
              <figure
                key={s.title}
                className="gl-pin__shot"
                data-state={i < active ? 'past' : i === active ? 'active' : 'next'}
                aria-hidden={i === active ? undefined : true}
              >
                <div className="gl-pin__frame">{s.screen}</div>
                <figcaption>Recorte de tela: {s.caption}. Conteúdo de exemplo.</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const reduced = usePrefersReducedMotion();
  const wide = useWide();
  return wide && !reduced ? <Pinned /> : <Stacked reduced={reduced} />;
}
