import { useState } from 'react';
import { Link } from 'react-router-dom';
import { routes } from '../../../lib/routes';

const examples = [
  {
    section: 'Ideação',
    action: 'Organizar a ideia',
    title: 'Qual problema vale resolver?',
    description: 'Defina o problema e para quem ele importa.',
    fields: [
      ['Problema', 'Produtores percebem sinais de pragas tarde demais para evitar perdas.'],
      ['Público inicial', 'Cooperativas que já contam com técnicos de campo.'],
      ['Proposta', 'Ajudar técnicos a registrar sinais e priorizar visitas.'],
    ],
  },
  {
    section: 'Quadro de Hipóteses',
    action: 'Validar hipóteses',
    title: 'O que precisamos descobrir?',
    description: 'Transforme uma suposição em um teste que você consegue fazer.',
    fields: [
      ['Hipótese', 'Técnicos adotariam um registro de campo se levasse menos de um minuto.'],
      ['Experimento', 'Observar cinco técnicos registrando uma visita com um protótipo.'],
      ['Critério de sucesso', 'Quatro de cinco conseguem concluir o registro sem ajuda.'],
    ],
  },
  {
    section: 'Pitch',
    action: 'Preparar o pitch',
    title: 'Como contar a história do projeto?',
    description: 'Organize a apresentação em torno do problema, da proposta e do que você aprendeu.',
    fields: [
      ['Abertura', 'Quando um sinal de praga passa despercebido, a próxima visita pode chegar tarde.'],
      ['Solução', 'Um registro rápido de campo que ajuda a priorizar visitas.'],
      ['Próximo passo', 'Testar o protótipo durante uma semana com uma cooperativa.'],
    ],
  },
] as const;

const steps = [
  ['Crie um projeto', 'Registre sua ideia e escolha por onde começar no Quadro do Projeto.'],
  ['Avance pela jornada', 'Use os módulos para modelar o negócio, planejar e testar suas hipóteses.'],
  ['Prepare a apresentação', 'Reúna suas decisões e evidências para montar o pitch.'],
] as const;

const questions = [
  ['Preciso ter uma startup pronta?', 'Você pode começar com uma ideia ou um problema que quer investigar. A jornada ajuda a detalhar o projeto em etapas.'],
  ['O que o Mentor IA faz?', 'Ele conversa sobre o seu projeto e faz perguntas para ajudar você a revisar premissas e decidir o que investigar.'],
  ['Posso usar em uma turma ou incubadora?', 'O Modo Incubação tem uma turma de demonstração. Entre em contato para conversar sobre o uso na sua instituição.'],
  ['Como começo meu primeiro projeto?', 'Crie sua conta e abra um novo projeto. O quadro mostra os módulos e indica o próximo passo.'],
] as const;

export function LandingV3Content() {
  const [active, setActive] = useState(0);
  const example = examples[active];

  return (
    <>
      <section className="landing-v3__section landing-v3__product" id="v3-produto" aria-labelledby="v3-product-title">
        <div className="landing-v3__product-copy">
          <h2 id="v3-product-title">Uma ideia. Três formas de avançar.</h2>
          <div className="landing-v3__choices" role="group" aria-label="Etapas da demonstração">
            {examples.map((item, index) => (
              <button key={item.section} type="button" aria-pressed={active === index} onClick={() => setActive(index)}>
                <strong>{item.action}</strong>
                <span>{item.description}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="landing-v3__demo" aria-live="polite" aria-atomic="true">
          <p>Projeto Aurora · Exemplo fictício</p>
          <p className="landing-v3__demo-section">{example.section}</p>
          <h3>{example.title}</h3>
          <dl>
            {example.fields.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="landing-v3__section landing-v3__steps" aria-labelledby="v3-steps-title">
        <h2 id="v3-steps-title">Como funciona</h2>
        <ol>
          {steps.map(([title, description]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="landing-v3__section landing-v3__institution" aria-labelledby="v3-institution-title">
        <div>
          <h2 id="v3-institution-title">Para universidades e incubadoras</h2>
          <p>Conheça o Modo Incubação, com uma turma de demonstração organizada pelos cinco eixos do modelo CERNE.</p>
        </div>
        <a href="mailto:contato@gcanvas.app?subject=G-Canvas%20para%20institui%C3%A7%C3%B5es">Conversar com a equipe</a>
      </section>

      <section className="landing-v3__section landing-v3__faq" aria-labelledby="v3-faq-title">
        <h2 id="v3-faq-title">Perguntas frequentes</h2>
        <div>
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="landing-v3__start" aria-labelledby="v3-start-title">
        <h2 id="v3-start-title">Qual ideia você quer tirar do papel?</h2>
        <Link to={routes.registro()} target="_blank" rel="noopener" className="landing-v3__start-link">Criar meu projeto</Link>
      </section>
    </>
  );
}
