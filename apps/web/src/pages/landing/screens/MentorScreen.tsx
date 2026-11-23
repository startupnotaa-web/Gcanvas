import { MODOS, paragrafos, separarPergunta, type ModoMentor } from '../../../lib/mentorCore';
import { PROJECT_NAME, mentorExample as ex } from './exampleData';
import { ScreenFrame } from './ScreenFrame';

type Props = {
  modo: ModoMentor;
  /** Com onModo, os modos são botões de verdade e a réplica vira um grupo acessível. */
  onModo?: (m: ModoMentor) => void;
  /** Desenha o sublinhado âmbar sob a pergunta final (redesenha a cada troca de modo). */
  desenhar?: boolean;
  className?: string;
};

/** Resposta como na tela real: texto puro em parágrafos, pergunta final destacada. */
function Resposta({ texto, desenhar }: { texto: string; desenhar?: boolean }) {
  const ps = paragrafos(texto);
  const fim = separarPergunta(ps[ps.length - 1] ?? '');
  return (
    <>
      {ps.map((p, i) =>
        i === ps.length - 1 && fim ? (
          <p key={i}>
            {fim.antes}
            <span className="sc-pergunta" data-drawn={desenhar ? 'true' : undefined}>
              {fim.pergunta}
            </span>
          </p>
        ) : (
          <p key={i}>{p}</p>
        ),
      )}
    </>
  );
}

/**
 * Tela do Mentor (apps/web/src/pages/mentor/Mentor.tsx): os dois modos, a mensagem do aluno à
 * direita e a resposta com o filete âmbar. A mesma frase do aluno tem uma resposta por modo.
 */
export function MentorScreen({ modo, onModo, desenhar = true, className }: Props) {
  const atual = MODOS.find((m) => m.id === modo) ?? MODOS[0];
  return (
    <ScreenFrame
      className={className}
      project={PROJECT_NAME}
      path="Mentor"
      interactive={Boolean(onModo)}
      label={
        onModo
          ? 'Demonstração do Mentor: uma frase do aluno e a resposta em cada modo.'
          : `Tela do Mentor no modo ${atual.nome.toLowerCase()}: a frase do aluno e a resposta, que termina em uma pergunta.`
      }
    >
      <div className="sc-modos">
        {onModo ? (
          <div className="sc-seg" role="group" aria-label="Modo do Mentor">
            {MODOS.map((m) => (
              <button key={m.id} type="button" className="sc-seg__btn" aria-pressed={m.id === modo} onClick={() => onModo(m.id)}>
                {m.nome}
              </button>
            ))}
          </div>
        ) : (
          <div className="sc-seg">
            {MODOS.map((m) => (
              <span key={m.id} className="sc-seg__btn" data-on={m.id === modo ? 'true' : undefined}>
                {m.nome}
              </span>
            ))}
          </div>
        )}
        <p className="sc-meta">
          <strong>{atual.nome}:</strong> {atual.descricao}
        </p>
      </div>

      <p className="sc-msg sc-msg--aluno">
        <span className="sc-sr">Aluno: </span>
        {ex.aluno}
      </p>

      {/* As duas respostas ficam empilhadas e invisíveis: a caixa tem a altura da maior e não pula na troca. */}
      <div className="sc-resposta" aria-live="polite">
        {MODOS.map((m) => (
          <div key={m.id} className="sc-msg sc-msg--mentor sc-ghost" aria-hidden="true">
            <Resposta texto={ex.respostas[m.id]} />
          </div>
        ))}
        <div key={modo} className="sc-msg sc-msg--mentor sc-ativa">
          <span className="sc-sr">Mentor, modo {atual.nome.toLowerCase()}: </span>
          <Resposta texto={ex.respostas[modo]} desenhar={desenhar} />
        </div>
      </div>
    </ScreenFrame>
  );
}
