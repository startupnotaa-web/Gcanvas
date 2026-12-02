import { useId } from 'react';
import { ESTAGIOS_STARTUP } from '@gcanvas/shared';
import './jornada-gcanvas.css';

/** Mensagem orientadora: o propósito da metodologia em uma frase. */
export const MENSAGEM_GCANVAS =
  'O gcanvas acompanha a evolução do seu negócio, ajudando você a transformar ideias em soluções, testar hipóteses, reunir evidências e identificar o que falta para alcançar o próximo estágio de maturidade.';

/** O que caracteriza cada estágio e o que o gcanvas oferece nele. Mesma ordem de ESTAGIOS_STARTUP. */
const DETALHE: { marco: string; descricao: string; gcanvas: string }[] = [
  { marco: 'Problema e oportunidade', descricao: 'Identificação de oportunidades e problemas.', gcanvas: 'Quadro gcanvas: problema, público, propósito e modelo em uma síntese.' },
  { marco: 'Encaixe problema–solução', descricao: 'O problema existe e a solução resolve.', gcanvas: 'Quadro de Hipóteses, entrevistas e evidências que comprovam ou derrubam cada suposição.' },
  { marco: 'Encaixe produto–mercado', descricao: 'Clientes compram e voltam.', gcanvas: 'Métrica principal, teste de ajuste ao mercado e plano de negócio.' },
  { marco: 'Modelo repetível', descricao: 'Expansão e consolidação do negócio.', gcanvas: 'Indicadores, plano financeiro e critérios para o próximo estágio.' },
  { marco: 'Operação em escala', descricao: 'Ampliação das operações e expansão do mercado.', gcanvas: 'Acompanhamento do estágio, pitch e conexão com investidores.' },
];

/** Fontes de recursos de referência. Ideação e validação compartilham as mesmas fontes. */
const RECURSOS: { estagios: string; texto: string; span: number }[] = [
  { estagios: 'Ideação e validação', texto: 'Recursos próprios, editais e subvenção econômica', span: 2 },
  { estagios: 'Tração', texto: 'Capital semente (seed)', span: 1 },
  { estagios: 'Crescimento', texto: 'Séries A e B', span: 1 },
  { estagios: 'Escala', texto: 'Série C em diante', span: 1 },
];

const MOVIMENTOS = [
  { id: 'avancar', nome: 'Avançar', texto: 'quando as evidências mostram que o negócio está pronto para o próximo estágio.' },
  { id: 'pivotar', nome: 'Pivotar', texto: 'quando os testes indicam que é preciso mudar a proposta, o público ou a solução.' },
  { id: 'testar', nome: 'Testar novamente', texto: 'quando são necessários novos experimentos para fortalecer as hipóteses.' },
] as const;

interface Props {
  /** Índice do estágio atual do projeto (dentro da plataforma). Sem ele, a jornada é só conceitual. */
  atual?: number;
  /** Mostra título e mensagem orientadora (a página inicial já tem os seus). */
  comCabecalho?: boolean;
  /**
   * Versão enxuta (página inicial): estágios com o laço de aprendizagem, a seta do pivô e as fontes de
   * recursos. Sem a faixa "o que o gcanvas oferece" e sem o quadro do ciclo.
   */
  compacto?: boolean;
}

/** Laço dentro de cada estágio: avança-se por ciclos de teste, não em linha reta. */
function Laco() {
  return (
    <span className="jg__laco">
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M20 12a8 8 0 1 1-2.34-5.66" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M20 4v5h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      testar · aprender · decidir
    </span>
  );
}

/**
 * Onde o gcanvas atua: a jornada de maturidade do negócio (Ideação → Escala), o que o gcanvas oferece
 * em cada estágio e o ciclo de aprendizagem (avançar, pivotar, testar novamente), que não é linear.
 * Estágios e fontes de recursos: referência do modelo de maturidade da Lean VC, publicado pelo Sebrae Startups.
 */
export function JornadaGcanvas({ atual, comCabecalho = true, compacto = false }: Props) {
  const uid = useId();
  return (
    <div className="jg">
      {comCabecalho && (
        <div className="jg__cabecalho">
          <p className="jg__rotulo">Onde o gcanvas atua</p>
          <p className="jg__mensagem">{MENSAGEM_GCANVAS}</p>
        </div>
      )}

      <div className="jg__grade" role="group" aria-label="Jornada de evolução e maturidade dos negócios">
        <div className="jg__pivo" aria-hidden="true">
          <span className="jg__pivo-arco" />
          <span className="jg__pivo-texto"><strong>Pivô:</strong> mudar a proposta, o público ou a solução pode levar o negócio de volta a um estágio anterior</span>
        </div>
        <ol className="jg__estagios">
          {ESTAGIOS_STARTUP.map((e, i) => (
            <li
              key={e.id}
              className={`jg__estagio${atual === i ? ' is-atual' : ''}${atual !== undefined && i < atual ? ' is-feito' : ''}`}
              aria-current={atual === i ? 'step' : undefined}
            >
              <span className="jg__num" aria-hidden="true">{i + 1}</span>
              <span className="jg__nome">{e.nome}</span>
              {atual === i && <span className="jg__voce">Seu negócio está aqui</span>}
              <span className="jg__marco">{DETALHE[i].marco}</span>
              <span className="jg__desc">{DETALHE[i].descricao}</span>
              <Laco />
            </li>
          ))}
        </ol>

        <p className="sr-only">
          Os estágios seguem em sequência, mas em cada um o negócio avança por ciclos de teste, aprendizagem e
          decisão. Um pivô (mudar a proposta, o público ou a solução) pode levar o negócio de volta a um estágio anterior.
        </p>

        {!compacto && (<>
        <p className="jg__faixa-titulo">O que o gcanvas oferece em cada estágio</p>
        <ul className="jg__faixa">
          {DETALHE.map((d, i) => (
            <li key={i}>
              <span className="jg__qual">{ESTAGIOS_STARTUP[i].nome}: </span>
              {d.gcanvas}
            </li>
          ))}
        </ul>
        </>)}

        <p className="jg__faixa-titulo jg__faixa-titulo--recursos">Fontes de recursos associadas</p>
        <ul className="jg__recursos">
          {RECURSOS.map((r) => (
            <li key={r.texto} style={{ gridColumn: `span ${r.span}` }}>
              <span className="jg__qual">{r.estagios}: </span>
              {r.texto}
            </li>
          ))}
        </ul>
      </div>

      {!compacto && (
      <div className="jg__ciclo">
        <svg className="jg__ciclo-svg" viewBox="0 0 330 220" role="img" aria-labelledby={`${uid}-ciclo`}>
          <title id={`${uid}-ciclo`}>Ciclo de aprendizagem: testar, aprender e decidir entre avançar, pivotar ou testar novamente</title>
          <defs>
            <marker id={`${uid}-seta`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="var(--jg-ciclo-tinta, #14110f)" />
            </marker>
            <marker id={`${uid}-seta-cor`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="var(--jg-ciclo-acento, #c4267e)" />
            </marker>
          </defs>
          {/* ciclo no sentido horário: hipótese → teste → evidência → decisão; o arco tracejado volta à hipótese */}
          <circle cx="120" cy="120" r="78" fill="none" stroke="var(--jg-ciclo-linha, #eee8dd)" strokeWidth="2" />
          <path d="M120 198 A78 78 0 0 1 42 120" fill="none" stroke="var(--jg-ciclo-tinta, #14110f)" strokeWidth="2" markerEnd={`url(#${uid}-seta)`} />
          <path d="M42 120 A78 78 0 0 1 120 42" fill="none" stroke="var(--jg-ciclo-tinta, #14110f)" strokeWidth="2" markerEnd={`url(#${uid}-seta)`} />
          <path d="M120 42 A78 78 0 0 1 198 120" fill="none" stroke="var(--jg-ciclo-tinta, #14110f)" strokeWidth="2" markerEnd={`url(#${uid}-seta)`} />
          <path d="M198 120 A78 78 0 0 1 120 198" fill="none" stroke="var(--jg-ciclo-tinta, #14110f)" strokeWidth="2" strokeDasharray="5 5" markerEnd={`url(#${uid}-seta)`} />
          <g fontSize="12" fontWeight="600" fill="var(--jg-ciclo-tinta, #14110f)" textAnchor="middle">
            <rect rx="3" x="76" y="186" width="88" height="24" fill="var(--jg-ciclo-no, #fff)" stroke="var(--jg-ciclo-tinta, #14110f)" />
            <text x="120" y="202">hipótese</text>
            <rect rx="3" x="8" y="108" width="68" height="24" fill="var(--jg-ciclo-no, #fff)" stroke="var(--jg-ciclo-tinta, #14110f)" />
            <text x="42" y="124">teste</text>
            <rect rx="3" x="76" y="30" width="88" height="24" fill="var(--jg-ciclo-no, #fff)" stroke="var(--jg-ciclo-tinta, #14110f)" />
            <text x="120" y="46">evidência</text>
            <rect rx="3" x="162" y="108" width="72" height="24" fill="var(--jg-ciclo-tinta, #14110f)" />
            <text x="198" y="124" fill="var(--jg-ciclo-no, #fff)">decisão</text>
          </g>
          <text x="178" y="198" fontSize="11" fontWeight="600" fill="var(--jg-ciclo-texto, #5c554c)">testar</text>
          <text x="178" y="211" fontSize="11" fontWeight="600" fill="var(--jg-ciclo-texto, #5c554c)">novamente</text>
          <text x="120" y="116" textAnchor="middle" fontSize="10" fill="var(--jg-ciclo-texto, #5c554c)">ciclo de</text>
          <text x="120" y="129" textAnchor="middle" fontSize="10" fill="var(--jg-ciclo-texto, #5c554c)">aprendizagem</text>
          {/* saídas da decisão */}
          <path d="M236 112 C 258 104, 276 86, 300 66" fill="none" stroke="var(--jg-ciclo-acento, #c4267e)" strokeWidth="3" markerEnd={`url(#${uid}-seta-cor)`} />
          <text x="282" y="52" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--jg-ciclo-acento, #9b2aa0)">avançar</text>
          <path d="M236 128 C 258 136, 276 154, 300 174" fill="none" stroke="var(--jg-ciclo-tinta, #14110f)" strokeWidth="2" strokeDasharray="4 4" markerEnd={`url(#${uid}-seta)`} />
          <text x="282" y="196" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--jg-ciclo-tinta, #14110f)">pivotar</text>
        </svg>
        <div className="jg__movimentos">
          <p className="jg__faixa-titulo">O caminho não é linear</p>
          <p className="jg__ciclo-texto">
            Em cada estágio, o negócio passa pelo mesmo ciclo: formular hipóteses, testar, reunir evidências e decidir.
            Três movimentos são possíveis:
          </p>
          <dl>
            {MOVIMENTOS.map((m) => (
              <div key={m.id} className={`jg__mov jg__mov--${m.id}`}>
                <dt>{m.nome}</dt>
                <dd>{m.texto}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      )}

      <p className="jg__nota">
        Representação ilustrativa e não linear. Os estágios e as fontes de recursos são referências do modelo de
        maturidade da Lean VC, publicado pelo Sebrae Startups. As fontes de financiamento não são exclusivas de cada estágio.
      </p>
    </div>
  );
}
