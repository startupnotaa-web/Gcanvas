import { forwardRef, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { api } from '../../lib/api';
import { findItem } from '../../lib/journey';
import {
  AVISO_RESTANTES,
  HISTORICO_MAXIMO,
  LIMITE_MENSAGEM,
  MODOS,
  PRAZO_HISTORICO_MS,
  PRAZO_RESPOSTA_MS,
  SUGESTOES,
  comPrazo,
  erroDoMentor,
  paragrafos,
  respostaJaSalva,
  restantesTexto,
  separarPergunta,
  type ErroMentor,
  type MensagemMentor,
  type ModoMentor,
} from '../../lib/mentorCore';
import { Button } from '../../components/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { EmptyState } from '../../components/EmptyState';
import { FormField } from '../../components/FormField';
import { LatticeLoader } from '../../components/LatticeLoader';
import { Notice } from '../../components/Notice';
import { PageLayout } from '../../components/PageLayout';
import { useToast } from '../../components/Toast';

const CHAVE_MODO = 'gcanvas-mentor-modo';

function lerModo(): ModoMentor {
  try {
    return localStorage.getItem(CHAVE_MODO) === 'desafiador' ? 'desafiador' : 'socratico';
  } catch {
    return 'socratico';
  }
}

function salvarModo(modo: ModoMentor) {
  try {
    localStorage.setItem(CHAVE_MODO, modo);
  } catch {
    // Navegação privada ou armazenamento bloqueado: a escolha vale só nesta visita.
  }
}

const listaDe = (data: { mensagens?: MensagemMentor[] } | null): MensagemMentor[] =>
  Array.isArray(data?.mensagens)
    ? data.mensagens.filter((m) =>
        (m?.papel === 'aluno' || m?.papel === 'mentor') &&
        typeof m.texto === 'string' && typeof m.em === 'string')
    : [];
const movimento = (): ScrollBehavior =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
const noFimDaPagina = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 96;
const atalho = () => {
  if (typeof window === 'undefined' || window.matchMedia?.('(pointer: coarse)').matches) return undefined;
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  return `Enter quebra a linha; ${mac ? 'Cmd' : 'Ctrl'} + Enter envia.`;
};

/** Uma troca de projeto recomeça a tela do zero (histórico, erro e campo são por projeto). */
export function Mentor() {
  const { id = '' } = useParams<{ id: string }>();
  return <MentorTela key={id} projectId={id} />;
}

/**
 * Mentor IA: conversa sobre o projeto inteiro (POST/GET/DELETE /projects/:id/mentor).
 * O texto do Mentor é sempre texto puro em parágrafos; nada de HTML vindo da IA.
 * Sem repetição automática: retry e troca de modelo já acontecem na API.
 */
function MentorTela({ projectId }: { projectId: string }) {
  const toast = useToast();
  const ids = useId();
  const [params, setParams] = useSearchParams();
  const modulo = findItem(params.get('modulo') ?? '');

  const [carga, setCarga] = useState<'carregando' | 'pronta' | 'erro'>('carregando');
  const [mensagens, setMensagens] = useState<MensagemMentor[]>([]);
  const [restantes, setRestantes] = useState<number | null>(null);
  const [modo, setModo] = useState<ModoMentor>(lerModo);
  const [texto, setTexto] = useState('');
  const [avisoCampo, setAvisoCampo] = useState<string | undefined>();
  /** Mensagem enviada aguardando resposta; `em` vira a chave da mensagem quando ela chega. */
  const [pendente, setPendente] = useState<{ texto: string; em: string } | null>(null);
  const [erro, setErro] = useState<ErroMentor | null>(null);
  const [confirmarApagar, setConfirmarApagar] = useState(false);
  const [apagando, setApagando] = useState(false);
  const [respostaAbaixo, setRespostaAbaixo] = useState(false);

  const campoRef = useRef<HTMLTextAreaElement>(null);
  const composerRef = useRef<HTMLFormElement>(null);
  const ultimaRef = useRef<HTMLLIElement>(null);
  /** Aborta as chamadas em andamento ao sair da tela. */
  const saida = useRef<AbortController | null>(null);
  /** Envio que falhou sem certeza (prazo, rede, 5xx): a API pode ter salvo a resposta mesmo assim. */
  const falhaIncerta = useRef<{ texto: string; emConhecido: string | null } | null>(null);
  const noFim = useRef(true);
  const rolar = useRef<'inicio' | 'fim' | 'resposta' | null>(null);
  const focarCampo = useRef(false);

  useEffect(() => {
    const c = new AbortController();
    saida.current = c;
    return () => c.abort();
  }, []);

  const buscarHistorico = useCallback(
    () =>
      comPrazo((signal) => api.get(`/projects/${projectId}/mentor`, { signal }), PRAZO_HISTORICO_MS, saida.current?.signal).then(
        (r) => listaDe(r.data),
      ),
    [projectId],
  );

  const carregar = useCallback(async () => {
    setCarga('carregando');
    try {
      const lista = await buscarHistorico();
      setMensagens(lista);
      if (lista.length) rolar.current = 'inicio';
      setCarga('pronta');
    } catch (err) {
      if (erroDoMentor(err).tipo !== 'cancelado') setCarga('erro');
    }
  }, [buscarHistorico]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Rolagem automática só quando o aluno já está no fim da conversa.
  useEffect(() => {
    const medir = () => {
      noFim.current = noFimDaPagina();
      if (noFim.current) setRespostaAbaixo(false);
    };
    medir();
    window.addEventListener('scroll', medir, { passive: true });
    window.addEventListener('resize', medir);
    return () => {
      window.removeEventListener('scroll', medir);
      window.removeEventListener('resize', medir);
    };
  }, []);

  useLayoutEffect(() => {
    if (focarCampo.current) {
      focarCampo.current = false;
      campoRef.current?.focus();
    }
    const alvo = rolar.current;
    if (!alvo) return;
    rolar.current = null;
    const fim = document.documentElement.scrollHeight;
    if (alvo === 'inicio' || alvo === 'fim') {
      window.scrollTo({ top: fim, behavior: alvo === 'inicio' ? 'auto' : movimento() });
      return;
    }
    // Resposta maior que o espaço visível: mostra o começo dela; senão, vai até o fim.
    const el = ultimaRef.current;
    const visivel = window.innerHeight - (composerRef.current?.offsetHeight ?? 0) - 72;
    if (el && el.offsetHeight > visivel) el.scrollIntoView({ block: 'start', behavior: movimento() });
    else window.scrollTo({ top: fim, behavior: movimento() });
  });

  const chegouResposta = (proxima: (atual: MensagemMentor[]) => MensagemMentor[]) => {
    setMensagens((atual) => proxima(atual).slice(-HISTORICO_MAXIMO));
    if (noFim.current) rolar.current = 'resposta';
    else setRespostaAbaixo(true);
  };

  /** Quem clicou em "Enviar pergunta" perde o foco quando o botão desabilita: devolve ao campo (só com teclado e mouse). */
  const devolverFoco = () => {
    const perdido = !document.activeElement || document.activeElement === document.body;
    if (perdido && !window.matchMedia?.('(pointer: coarse)').matches) campoRef.current?.focus({ preventScroll: true });
  };

  const enviar = async () => {
    if (pendente) return;
    const mensagem = texto.trim();
    if (!mensagem) {
      setAvisoCampo('Escreva uma pergunta antes de enviar.');
      campoRef.current?.focus();
      return;
    }
    if (mensagem.length > LIMITE_MENSAGEM) {
      setAvisoCampo(`Encurte a mensagem para até ${LIMITE_MENSAGEM} caracteres.`);
      campoRef.current?.focus();
      return;
    }
    const emConhecido = mensagens.length ? mensagens[mensagens.length - 1].em : null;
    const em = new Date().toISOString();
    setAvisoCampo(undefined);
    setErro(null);
    setRespostaAbaixo(false);
    setPendente({ texto: mensagem, em });
    setTexto('');
    rolar.current = 'fim';
    try {
      // Depois de uma falha incerta, confere o histórico antes de gastar outra mensagem do dia.
      const incerta = falhaIncerta.current;
      falhaIncerta.current = null;
      if (incerta && incerta.texto === mensagem) {
        const lista = await buscarHistorico();
        if (respostaJaSalva(lista, mensagem, incerta.emConhecido)) return chegouResposta(() => lista);
      }
      const { data } = await comPrazo(
        (signal) =>
          api.post(`/projects/${projectId}/mentor`, { mensagem, modo, ...(modulo ? { modulo: modulo.id } : {}) }, { signal }),
        PRAZO_RESPOSTA_MS,
        saida.current?.signal,
      );
      const resposta = data?.resposta;
      if (typeof resposta !== 'string' || !resposta.trim()) {
        throw new Error('Resposta inválida do Mentor IA');
      }
      chegouResposta((atual) => [
        ...atual,
        { papel: 'aluno', texto: mensagem, em },
        { papel: 'mentor', texto: resposta, em },
      ]);
      if (typeof data?.restantesHoje === 'number') setRestantes(data.restantesHoje);
    } catch (err) {
      const e = erroDoMentor(err);
      if (e.tipo === 'cancelado') return;
      if (e.incerto) falhaIncerta.current = { texto: mensagem, emConhecido };
      if (e.tipo === 'limite-diario') setRestantes(0);
      setErro(e);
      if (noFim.current) rolar.current = 'fim';
      // O texto enviado volta para o campo; se o aluno já começou outro, o enviado vem antes.
      setTexto((atual) => (atual.trim() ? `${mensagem}\n\n${atual}` : mensagem));
    } finally {
      setPendente(null);
      devolverFoco();
    }
  };

  const aoEnviar = (e: FormEvent) => {
    e.preventDefault();
    enviar();
  };

  const aoTeclar = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      enviar();
    }
  };

  const usarSugestao = (s: string) => {
    setTexto(s);
    setAvisoCampo(undefined);
    const el = campoRef.current;
    if (el) {
      el.focus();
      requestAnimationFrame(() => el.setSelectionRange(s.length, s.length));
    }
  };

  const escolherModo = (m: ModoMentor) => {
    setModo(m);
    salvarModo(m);
  };

  const tirarModulo = () => {
    setParams(
      (p) => {
        p.delete('modulo');
        return p;
      },
      { replace: true },
    );
    focarCampo.current = true;
  };

  const verResposta = () => {
    setRespostaAbaixo(false);
    ultimaRef.current?.scrollIntoView({ block: 'start', behavior: movimento() });
  };

  const apagarConversa = async () => {
    setApagando(true);
    try {
      await comPrazo((signal) => api.delete(`/projects/${projectId}/mentor`, { signal }), PRAZO_HISTORICO_MS, saida.current?.signal);
      setMensagens([]);
      setErro(null);
      falhaIncerta.current = null;
      setConfirmarApagar(false);
      // O botão "Apagar conversa" some com as mensagens: o foco vai para o campo.
      focarCampo.current = true;
      toast.show({ kind: 'removed', text: 'Conversa apagada.' });
    } catch (err) {
      const e = erroDoMentor(err);
      if (e.tipo === 'cancelado') return;
      setConfirmarApagar(false);
      toast.show({
        kind: 'error',
        text:
          e.tipo === 'sem-conexao' || e.tipo === 'demorou'
            ? 'Sem conexão. A conversa não foi apagada; tente de novo.'
            : 'A conversa não foi apagada. Tente de novo.',
      });
    } finally {
      setApagando(false);
    }
  };

  const atual = MODOS.find((m) => m.id === modo)!;
  const ultimaDoMentor = mensagens.map((m) => m.papel).lastIndexOf('mentor');
  const semMensagensHoje = restantes === 0;
  const contadorId = `${ids}-contador`;
  const diaId = `${ids}-dia`;
  const passou = texto.trim().length > LIMITE_MENSAGEM;
  // Com o aviso do limite diário na tela, a linha do contador só repetiria o mesmo texto.
  const mostrarDia = restantes !== null && erro?.tipo !== 'limite-diario';

  return (
    <div className="mentor-pagina">
    <PageLayout
      title="Mentor"
      lede="Uma IA que conversa sobre o seu projeto e responde com perguntas, não com respostas prontas."
      meta={
        <div className="mentor-modo">
          <div className="mentor-modo__linha">
            <div className="segmented" role="group" aria-label="Modo do Mentor">
              {MODOS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="segmented__btn"
                  aria-pressed={modo === m.id}
                  aria-describedby={`${ids}-modo-${m.id}`}
                  onClick={() => escolherModo(m.id)}
                >
                  {m.nome}
                </button>
              ))}
            </div>
            {mensagens.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setConfirmarApagar(true)} disabled={!!pendente}>
                <Trash2 size={16} aria-hidden="true" /> Apagar conversa
              </Button>
            )}
          </div>
          {/* Leitores de tela ouvem a descrição de cada botão; esta linha repete a do modo escolhido. */}
          <p className="mentor-modo__desc" aria-hidden="true">
            <strong>{atual.nome}:</strong> {atual.descricao}
          </p>
          {MODOS.map((m) => (
            <span key={m.id} id={`${ids}-modo-${m.id}`} hidden>
              {m.descricao}
            </span>
          ))}
        </div>
      }
    >
      <div className="mentor">
        {carga === 'carregando' && (
          <p className="muted" role="status">
            <LatticeLoader size={20} label="Carregando a conversa…" /> Carregando a conversa…
          </p>
        )}
        {carga === 'erro' && (
          <Notice
            kind="error"
            title="Não foi possível carregar a conversa."
            action={<Button size="sm" onClick={carregar}>Tentar de novo</Button>}
          >
            Verifique a conexão e tente de novo. Você pode enviar uma pergunta mesmo assim.
          </Notice>
        )}
        {carga === 'pronta' && mensagens.length === 0 && !pendente && (
          <EmptyState
            title="Nenhuma conversa ainda"
            description="O Mentor lê o que você preencheu nos módulos e pergunta sobre o projeto. Só você vê a conversa, guardada por 7 dias desde a última mensagem. Escreva abaixo ou escolha uma sugestão para editar e enviar:"
            action={
              <ul className="mentor__sugestoes">
                {SUGESTOES.map((s) => (
                  <li key={s}>
                    <Button type="button" size="sm" className="mentor__sugestao" onClick={() => usarSugestao(s)}>
                      {s}
                    </Button>
                  </li>
                ))}
              </ul>
            }
          />
        )}

        <div className="mentor__log" role="log" aria-label="Conversa com o Mentor">
          {mensagens.length >= HISTORICO_MAXIMO && (
            <p className="muted">A conversa guarda as {HISTORICO_MAXIMO} mensagens mais recentes; as mais antigas saem.</p>
          )}
          <ol className="mentor__lista">
            {mensagens.map((m, i) =>
              m.papel === 'aluno' ? (
                <li key={`aluno-${m.em}`} className="msg msg--aluno">
                  <span className="sr-only">Você: </span>
                  {m.texto}
                </li>
              ) : (
                <RespostaDoMentor key={`mentor-${m.em}`} texto={m.texto} ultima={i === ultimaDoMentor} ref={i === mensagens.length - 1 ? ultimaRef : undefined} />
              ),
            )}
            {/* Mesma chave da mensagem que vai substituí-la: o leitor de tela não repete o texto. */}
            {pendente && (
              <li key={`aluno-${pendente.em}`} className="msg msg--aluno">
                <span className="sr-only">Você: </span>
                {pendente.texto}
              </li>
            )}
          </ol>
          {pendente && (
            <div className="msg msg--mentor msg--pensando" aria-live="polite">
              <span aria-hidden="true">
                <LatticeLoader size={20} />
              </span>
              <p>Pensando… pode levar até 30 segundos.</p>
            </div>
          )}
        </div>

        {erro && (
          <Notice
            kind={erro.tipo === 'limite-diario' ? 'warn' : 'error'}
            title={erro.titulo}
            action={
              erro.repetir ? (
                <Button size="sm" onClick={enviar} disabled={!!pendente || !texto.trim()}>
                  Tentar de novo
                </Button>
              ) : erro.tipo === 'nao-encontrado' ? (
                <Button size="sm" onClick={() => window.location.reload()}>
                  Recarregar a página
                </Button>
              ) : undefined
            }
          >
            {erro.texto}
          </Notice>
        )}

        <form ref={composerRef} className="mentor__composer" onSubmit={aoEnviar} noValidate>
          {modulo && (
            <div className="mentor__assunto">
              <p>
                Sobre o módulo: <strong>{modulo.name}</strong>
              </p>
              <Button type="button" variant="ghost" size="sm" onClick={tirarModulo}>
                <X size={16} aria-hidden="true" /> Conversar sobre o projeto todo
              </Button>
            </div>
          )}
          <FormField label="Sua pergunta para o Mentor" hint={atalho()} error={avisoCampo}>
            {(a) => (
              <textarea
                {...a}
                ref={campoRef}
                className="mentor__campo"
                rows={3}
                value={texto}
                onChange={(e) => {
                  setTexto(e.target.value);
                  if (avisoCampo) setAvisoCampo(undefined);
                }}
                onKeyDown={aoTeclar}
                aria-describedby={[a['aria-describedby'], contadorId, mostrarDia ? diaId : ''].filter(Boolean).join(' ')}
              />
            )}
          </FormField>
          <div className="mentor__envio">
            <p className="mentor__meta">
              <span id={contadorId} className={passou ? 'text-error' : undefined}>
                <span className="num">{texto.length}</span> de <span className="num">{LIMITE_MENSAGEM}</span>
              </span>
              {mostrarDia && restantes !== null && (
                <span id={diaId} className={restantes <= AVISO_RESTANTES ? 'mentor__dia mentor__dia--aviso' : 'mentor__dia'}>
                  {restantes <= AVISO_RESTANTES && <AlertTriangle size={16} aria-hidden="true" />}
                  <span>
                    <ComNumero texto={restantesTexto(restantes)} n={restantes} />
                  </span>
                </span>
              )}
            </p>
            <div className="mentor__botoes">
              {respostaAbaixo && (
                <Button type="button" variant="ghost" size="sm" onClick={verResposta}>
                  Ver a resposta
                </Button>
              )}
              {/* Enquanto o histórico carrega, um envio poderia ser sobrescrito por ele. */}
              <Button type="submit" variant="primary" disabled={!!pendente || semMensagensHoje || carga === 'carregando'}>
                Enviar pergunta
              </Button>
            </div>
          </div>
        </form>
      </div>

      <ConfirmDialog
        open={confirmarApagar}
        title="Apagar a conversa com o Mentor?"
        text="As mensagens deste projeto serão apagadas. Seu projeto não muda."
        confirmLabel="Apagar conversa"
        cancelLabel="Manter"
        danger
        busy={apagando}
        onConfirm={apagarConversa}
        onCancel={() => setConfirmarApagar(false)}
      />
    </PageLayout>
    </div>
  );
}

interface RespostaProps {
  texto: string;
  /** A última resposta do Mentor: a pergunta final fica sublinhada e leva o aviso de IA. */
  ultima: boolean;
}

/** Resposta do Mentor como texto puro em parágrafos. Nunca HTML. */
const RespostaDoMentor = forwardRef<HTMLLIElement, RespostaProps>(function RespostaDoMentor({ texto, ultima }, ref) {
  const ps = paragrafos(texto);
  const fim = ultima && ps.length ? separarPergunta(ps[ps.length - 1]) : null;
  return (
    <li ref={ref} className="msg msg--mentor">
      <span className="sr-only">Mentor: </span>
      {ps.map((p, i) =>
        i === ps.length - 1 && fim ? (
          <p key={i}>
            {fim.antes}
            <span className="msg__pergunta">{fim.pergunta}</span>
          </p>
        ) : (
          <p key={i}>{p}</p>
        ),
      )}
      {ultima && <p className="msg__nota">Gerada por IA. Confira antes de usar.</p>}
    </li>
  );
});

/** Número de uma frase em Plex Mono ("Restam 12 mensagens hoje"). */
function ComNumero({ texto, n }: { texto: string; n: number }) {
  const s = String(n);
  const i = texto.indexOf(s);
  if (i < 0) return <>{texto}</>;
  return (
    <>
      {texto.slice(0, i)}
      <span className="num">{s}</span>
      {texto.slice(i + s.length)}
    </>
  );
}
