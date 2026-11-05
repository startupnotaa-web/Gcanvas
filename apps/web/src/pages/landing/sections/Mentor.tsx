import { useState } from 'react';
import type { ModoMentor } from '../../../lib/mentorCore';
import { useInViewOnce } from '../hooks';
import { MentorScreen } from '../screens';

/**
 * Réplica da tela do Mentor (apps/web/src/pages/mentor/Mentor.tsx) com os dois modos funcionando:
 * a mesma frase do aluno, uma resposta por modo. As respostas são exemplos escritos para a página
 * (selo "Demonstração" e "Exemplo ilustrativo" na moldura), não respostas geradas pela IA.
 * Movimento: o sublinhado âmbar se desenha uma vez ao entrar na tela e a cada troca de modo.
 */
export function Mentor() {
  const [ref, seen] = useInViewOnce<HTMLDivElement>(0.45);
  const [modo, setModo] = useState<ModoMentor>('socratico');

  return (
    <section className="gl-section gl-section--ink" id="mentor" aria-labelledby="mentor-title">
      <div className="gl-container gl-mentor">
        <div className="gl-mentor__copy">
          <p className="gl-flags">
            <span className="gl-flag gl-flag--fill">Demonstração</span>
          </p>
          <h2 id="mentor-title" className="gl-h2">
            Uma pergunta no lugar da resposta
          </h2>
          <p className="gl-lede">
            O Mentor conversa com o aluno sobre o projeto inteiro e devolve perguntas que o fazem enxergar
            o que faltou. No modo socrático, aprofunda o raciocínio; no desafiador, questiona as premissas
            como um investidor cético. E, em cada campo, o Aprofundar faz uma pergunta sobre o que o aluno
            escreveu.
          </p>
          <p className="gl-lede">Troque o modo na demonstração e compare as duas respostas para a mesma frase.</p>
        </div>

        <div className="gl-mentor__demo" ref={ref}>
          <MentorScreen modo={modo} onModo={setModo} desenhar={seen} />
        </div>
      </div>
    </section>
  );
}
