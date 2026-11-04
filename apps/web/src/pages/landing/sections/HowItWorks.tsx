import type { ReactNode } from 'react';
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
    text: 'O aluno descreve o problema e a promessa que faz ao cliente. Cada pergunta traz uma dica, um exemplo e uma pergunta para aprofundar a resposta.',
    screen: <ModuleScreen data={ideacaoModule} />,
    caption: 'Módulo Ideação',
  },
  {
    title: 'Modelagem',
    text: 'O quadro G-Canvas organiza o negócio em módulos: ideário estratégico, avaliação estratégica (FOFA), gestão da inovação, ações gerenciais e indicadores-chave. Cada módulo tem uma trilha de apoio com conceito, caso real, reflexão, checklist e leituras.',
    screen: <ModuleScreen data={avaliacaoModule} />,
    caption: 'Módulo Avaliação Estratégica',
  },
  {
    title: 'Planejamento',
    text: 'O plano de negócios tem 11 módulos: empresa, produtos, mercado, marketing, operacional, pessoas, tecnologia, socioambiental, financeiro, riscos e sumário.',
    screen: <ModuleScreen data={mercadoModule} />,
    caption: 'Módulo Análise de Mercado, do plano de negócios',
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

function Shot({ children, caption, reduced }: { children: ReactNode; caption: string; reduced: boolean }) {
  const [ref, seen] = useInViewOnce<HTMLDivElement>(0.2);
  return (
    <figure className="gl-shot" ref={ref} data-in={reduced || seen ? 'true' : 'false'}>
      <div className="gl-shot__crop">{children}</div>
      <figcaption>Recorte de tela: {caption}. Conteúdo de exemplo.</figcaption>
    </figure>
  );
}

export function HowItWorks() {
  const reduced = usePrefersReducedMotion();
  return (
    <section className="gl-section gl-section--paper2" id="como-funciona" aria-labelledby="como-title">
      <div className="gl-container">
        <h2 id="como-title" className="gl-h2">
          Cinco passos, da ideia ao pitch
        </h2>
        <p className="gl-lede">
          O aluno avança por uma sequência guiada. As telas abaixo são recortes do aplicativo com um
          projeto de exemplo.
        </p>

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
