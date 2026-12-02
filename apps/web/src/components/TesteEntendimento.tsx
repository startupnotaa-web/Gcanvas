import { useEffect, useId, useRef, useState } from 'react';
import { LETRAS, formatarReferencia, referenciasDaQuestao, type Letra, type Questao } from '@gcanvas/shared';
import { Button } from './Button';

interface TesteEntendimentoProps {
  moduloId: string;
  questoes: Questao[];
}

type Respostas = Record<string, Letra>;

const chave = (moduloId: string) => `gcanvas-teste-${moduloId}`;

function lerRespostas(moduloId: string): Respostas {
  try {
    const bruto = localStorage.getItem(chave(moduloId));
    return bruto ? (JSON.parse(bruto) as Respostas) : {};
  } catch {
    return {};
  }
}

function salvarRespostas(moduloId: string, respostas: Respostas) {
  try {
    localStorage.setItem(chave(moduloId), JSON.stringify(respostas));
  } catch {
    /* navegador sem armazenamento: as respostas valem só nesta visita */
  }
}

/**
 * Questões no estilo ENADE ao fim da trilha. Servem para o aluno conferir o próprio
 * entendimento: não valem nota, não geram ranking e não vão para o servidor (ficam só neste
 * navegador).
 */
export function TesteEntendimento({ moduloId, questoes }: TesteEntendimentoProps) {
  const [atual, setAtual] = useState(0);
  const [respostas, setRespostas] = useState<Respostas>(() => lerRespostas(moduloId));
  const [escolha, setEscolha] = useState<Letra | null>(null);
  const nome = useId();
  const topo = useRef<HTMLDivElement>(null);
  const primeira = useRef(true);

  const q = questoes[atual];
  const conferida = q ? respostas[q.id] : undefined;

  useEffect(() => {
    setEscolha(q ? respostas[q.id] ?? null : null);
    if (primeira.current) primeira.current = false;
    else topo.current?.scrollIntoView({ block: 'start' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atual]);

  if (!q) return null;

  const conferir = () => {
    if (!escolha) return;
    const novas = { ...respostas, [q.id]: escolha };
    setRespostas(novas);
    salvarRespostas(moduloId, novas);
  };

  const refazer = () => {
    setRespostas({});
    salvarRespostas(moduloId, {});
    setAtual(0);
    setEscolha(null);
  };

  const acertos = questoes.filter((x) => respostas[x.id] === x.correta).length;
  const todasRespondidas = questoes.every((x) => respostas[x.id]);

  return (
    <div className="teste" ref={topo}>
      <p className="teste__intro">
        Questões no estilo do ENADE para você conferir o que entendeu. Não valem nota e ficam só neste navegador.
      </p>
      <p className="muted teste__pos">
        Questão <span className="num">{atual + 1}</span> de <span className="num">{questoes.length}</span>
      </p>
      {!q.revisada && <p className="teste__selo">Versão preliminar — em revisão pela equipe do programa</p>}

      <p className="teste__contexto">{q.contexto}</p>
      {q.tipo === 'afirmativas' && (
        <ol className="teste__itens" type="I">
          {q.itens!.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
      )}
      {q.tipo === 'assercao' && (
        <div className="teste__itens">
          <p>I. {q.itens![0]}</p>
          <p className="teste__porque">PORQUE</p>
          <p>II. {q.itens![1]}</p>
        </div>
      )}

      <fieldset className="teste__alternativas" disabled={!!conferida}>
        <legend>{q.enunciado}</legend>
        {q.alternativas.map((alt, i) => {
          const letra = LETRAS[i];
          const estado = conferida
            ? letra === q.correta
              ? 'certa'
              : letra === conferida
                ? 'errada'
                : undefined
            : undefined;
          return (
            <label key={letra} className="teste__alt" data-estado={estado}>
              <input
                type="radio"
                name={nome}
                value={letra}
                checked={escolha === letra}
                onChange={() => setEscolha(letra)}
              />
              <span className="teste__letra">{letra})</span>
              <span>{alt}</span>
            </label>
          );
        })}
      </fieldset>

      {conferida ? (
        <div className="teste__resultado" role="status">
          <p className="teste__veredito">
            {conferida === q.correta ? 'Resposta correta.' : `Resposta esperada: ${q.correta}.`}
          </p>
          <p>{q.comentario}</p>
          <p className="muted">
            Para aprofundar: {referenciasDaQuestao(q).map(formatarReferencia).join(' ')}
          </p>
        </div>
      ) : (
        <Button size="sm" variant="primary" onClick={conferir} disabled={!escolha}>
          Conferir resposta
        </Button>
      )}

      <div className="teste__nav">
        {atual > 0 && (
          <Button size="sm" onClick={() => setAtual((n) => n - 1)}>
            Questão anterior
          </Button>
        )}
        <Button
          size="sm"
          onClick={() => setAtual((n) => Math.min(questoes.length - 1, n + 1))}
          disabled={atual === questoes.length - 1}
        >
          Próxima questão
        </Button>
      </div>

      {todasRespondidas && (
        <p className="teste__resumo">
          Você acertou <span className="num">{acertos}</span> de <span className="num">{questoes.length}</span>.{' '}
          {acertos < questoes.length && 'Releia as explicações das que errou e as obras indicadas. '}
          <button type="button" className="link-button" onClick={refazer}>
            Refazer o teste
          </button>
        </p>
      )}
    </div>
  );
}
