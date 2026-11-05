import { useInViewOnce, usePrefersReducedMotion, useTypewriter } from '../hooks';

const QUESTION = 'Nossa proposta de valor é ter a marmita mais completa e saudável do mercado.';
const REPLY =
  '“Mais completa” descreve o produto, não o benefício para quem compra. No Value Proposition Design, de Osterwalder, a proposta de valor começa pela dor do cliente. Se a Cozinha Coletiva sumisse amanhã, quem sentiria mais falta e por quê?';
const FRAMEWORK = 'Value Proposition Design (Osterwalder)';

/**
 * Conversa encenada. O mentor conversacional ainda não existe no produto: hoje cada campo
 * mostra uma pergunta de aprofundamento fixa. A seção diz isso com todas as letras.
 */
export function Mentor() {
  const reduced = usePrefersReducedMotion();
  const [ref, seen] = useInViewOnce<HTMLDivElement>(0.45);
  const { shown, done } = useTypewriter(REPLY, seen, reduced, 20);

  return (
    <section className="gl-section gl-section--ink" id="mentor" aria-labelledby="mentor-title">
      <div className="gl-container gl-mentor">
        <div className="gl-mentor__copy">
          <p className="gl-flags">
            <span className="gl-flag gl-flag--fill">Demonstração</span>
            <span className="gl-flag">Mentor socrático: em breve</span>
          </p>
          <h2 id="mentor-title" className="gl-h2">
            Uma pergunta no lugar da resposta
          </h2>
          <p className="gl-lede">
            A ideia do mentor é devolver ao aluno uma pergunta que o faça enxergar o que faltou, citando
            o framework por trás dela. Hoje, cada campo do projeto já tem o Aprofundar, uma pergunta da IA
            para aprofundar a resposta. A conversa com o mentor é a próxima etapa.
          </p>
        </div>

        <div className="gl-chat" ref={ref}>
          <div className="gl-msg gl-msg--student">
            <p className="gl-msg__who">Aluno</p>
            <p>{QUESTION}</p>
          </div>

          <div className="gl-msg gl-msg--mentor">
            <p className="gl-msg__who">Mentor</p>
            {/* Leitores de tela recebem o texto completo uma vez; a digitação é só visual. */}
            <p className="gl-sr">{REPLY}</p>
            {/* A cópia invisível reserva a altura final, e a página não pula durante a digitação. */}
            <div className="gl-msg__stack" aria-hidden="true">
              <p className="gl-msg__ghost">{REPLY}</p>
              <p className="gl-msg__typed" data-typing={seen && !done ? 'true' : 'false'}>
                {seen ? shown : ''}
                <i className="gl-caret" />
              </p>
            </div>
            <p className="gl-msg__fw" data-show={done ? 'true' : 'false'}>
              Framework citado: {FRAMEWORK}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
