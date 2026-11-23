import { useEffect, useId, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { PageLayout } from '../../components/PageLayout';
import { Button } from '../../components/Button';
import { Notice } from '../../components/Notice';
import { HexLoader } from '../../components/HexLoader';

type Modo = 'socratico' | 'desafiador';
interface Mensagem { papel: 'aluno' | 'mentor'; texto: string; em?: string }

const MODOS: { id: Modo; nome: string; descricao: string }[] = [
  { id: 'socratico', nome: 'Socrático', descricao: 'Faz perguntas para você chegar à resposta.' },
  { id: 'desafiador', nome: 'Desafiador', descricao: 'Age como uma banca exigente e procura o ponto fraco do plano.' },
];

const LIMITE = 2000;

function mensagemDeErro(err: any): string {
  const status = err?.response?.status;
  const msg = err?.response?.data?.error?.message;
  if (status === 429) return msg || 'Você atingiu o limite de mensagens por agora. Tente de novo mais tarde.';
  return msg || 'Não foi possível falar com o Mentor IA agora. Tente de novo em instantes.';
}

/** Conversa com o Mentor IA sobre o projeto inteiro. O mentor conhece o que já foi preenchido. */
export function MentorIA() {
  const { id = '' } = useParams();
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [limite, setLimite] = useState<number | null>(null);
  const [restantes, setRestantes] = useState<number | null>(null);
  const [modo, setModo] = useState<Modo>('socratico');
  const [texto, setTexto] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const fimRef = useRef<HTMLDivElement>(null);
  const idTexto = useId();

  useEffect(() => {
    let vivo = true;
    api.get(`/projects/${id}/mentor`)
      .then(({ data }) => {
        if (!vivo) return;
        setMensagens(Array.isArray(data?.mensagens) ? data.mensagens : []);
        setLimite(typeof data?.limiteDiario === 'number' ? data.limiteDiario : null);
      })
      .catch((e) => vivo && setErro(mensagemDeErro(e)))
      .finally(() => vivo && setCarregando(false));
    return () => { vivo = false; };
  }, [id]);

  useEffect(() => {
    fimRef.current?.scrollIntoView?.({ block: 'end' });
  }, [mensagens.length, enviando]);

  const enviar = async () => {
    const mensagem = texto.trim();
    if (!mensagem || enviando) return;
    setErro('');
    setEnviando(true);
    setMensagens((m) => [...m, { papel: 'aluno', texto: mensagem }]);
    setTexto('');
    try {
      const { data } = await api.post(`/projects/${id}/mentor`, { mensagem, modo });
      setMensagens((m) => [...m, { papel: 'mentor', texto: String(data?.resposta ?? '') }]);
      if (typeof data?.restantesHoje === 'number') setRestantes(data.restantesHoje);
    } catch (e) {
      setErro(mensagemDeErro(e));
      // Devolve o texto para a pessoa não perder o que escreveu.
      setMensagens((m) => m.slice(0, -1));
      setTexto(mensagem);
    } finally {
      setEnviando(false);
    }
  };

  const recomecar = async () => {
    try {
      await api.delete(`/projects/${id}/mentor`);
      setMensagens([]);
    } catch (e) {
      setErro(mensagemDeErro(e));
    }
  };

  return (
    <PageLayout
      title="Mentor IA"
      lede="Converse sobre o seu projeto. O mentor lê o que você já preencheu, pergunta antes de responder e não decide nada por você."
      actions={mensagens.length > 0 ? <Button variant="ghost" onClick={recomecar}>Começar nova conversa</Button> : undefined}
    >
      <fieldset className="mentor-modos">
        <legend className="ff__label">Como o mentor deve agir</legend>
        <div className="choices">
          {MODOS.map((m) => (
            <label key={m.id} className="choice">
              <input type="radio" name="mentor-modo" checked={modo === m.id} onChange={() => setModo(m.id)} />
              <span className="choice__mark" aria-hidden="true" />
              <span className="choice__body">
                <span className="choice__title">{m.nome}</span>
                <span className="choice__meta">{m.descricao}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mentor-chat" aria-live="polite" aria-busy={enviando}>
        {carregando ? (
          <HexLoader />
        ) : mensagens.length === 0 ? (
          <p className="mentor-vazio">
            Comece contando o que está travando. Ex.: "Meu público são todos os agricultores do Brasil. Está bom assim?"
          </p>
        ) : (
          mensagens.map((m, i) => (
            <div key={i} className={`mentor-msg mentor-msg--${m.papel}`}>
              <p className="mentor-msg__quem">{m.papel === 'aluno' ? 'Você' : 'Mentor IA'}</p>
              <p className="mentor-msg__texto">{m.texto}</p>
            </div>
          ))
        )}
        {enviando && <p className="mentor-msg mentor-msg--mentor mentor-msg--pensando">Mentor IA está pensando…</p>}
        <div ref={fimRef} />
      </div>

      {erro && <Notice kind="error" title="A mensagem não foi enviada">{erro}</Notice>}

      <form
        className="mentor-form"
        onSubmit={(e) => { e.preventDefault(); void enviar(); }}
      >
        <label className="ff__label" htmlFor={idTexto}>Sua mensagem</label>
        <textarea
          id={idTexto}
          rows={3}
          maxLength={LIMITE}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void enviar(); }
          }}
        />
        <div className="mentor-form__rodape">
          <p className="ff__hint">
            Ctrl + Enter envia. Não escreva dados pessoais de clientes ou entrevistados.
            {restantes !== null ? ` Restam ${restantes} mensagens hoje.` : limite !== null ? ` Até ${limite} mensagens por dia.` : ''}
          </p>
          <Button variant="primary" type="submit" disabled={!texto.trim() || enviando}>Enviar</Button>
        </div>
      </form>
    </PageLayout>
  );
}
