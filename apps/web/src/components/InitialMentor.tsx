import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { ArrowUp, MessageCircle, X } from 'lucide-react';
import type { CreateProjectRequest } from '@gcanvas/shared';
import { api } from '../lib/api';
import { routes } from '../lib/routes';
import { Button, buttonClass } from './Button';
import { LatticeLoader } from './LatticeLoader';
import { Notice } from './Notice';

type Message = { papel: 'aluno' | 'mentor'; texto: string };
type MentorResponse = {
  resposta: string;
  rascunho?: Partial<CreateProjectRequest>;
};

export function InitialMentor({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [draft, setDraft] = useState<Partial<CreateProjectRequest>>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const conversation = useRef<HTMLDivElement>(null);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const modal = dialog.current;
    if (!open || !modal || modal.open) return;
    modal.showModal();
    composer.current?.focus();
  }, [open]);
  useEffect(() => {
    const log = conversation.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [open, messages, loading]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const mensagem = input.trim();
    if (!mensagem || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post<MentorResponse>(
        '/projects/mentor/inicial',
        { mensagem, historico: messages.slice(-10) },
        { signal: controller.signal, timeout: 60000 },
      );
      if (controller.signal.aborted) return;
      if (typeof data?.resposta !== 'string' || !data.resposta.trim()) {
        setError('O Mentor IA não retornou uma resposta válida. Tente novamente.');
        return;
      }
      setMessages((items) => [...items, { papel: 'aluno', texto: mensagem }, { papel: 'mentor', texto: data.resposta }]);
      if (data.rascunho) setDraft(data.rascunho);
      setInput('');
    } catch (cause) {
      if (controller.signal.aborted) return;
      const code = isAxiosError(cause) ? cause.response?.data?.error?.code : undefined;
      setError(code === 'MENTOR_LIMITE_DIARIO'
        ? 'Você atingiu o limite diário do Mentor IA.'
        : 'Não foi possível receber uma resposta do Mentor IA. Tente novamente.');
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  if (!open) return null;

  function close() {
    dialog.current?.close();
    onClose();
  }

  return (
    <dialog id="mentor-inicial" ref={dialog} className="mentor-inicial" aria-labelledby="mentor-inicial-title"
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) close();
      }}>
      <header className="mentor-inicial__head">
        <h2 id="mentor-inicial-title"><MessageCircle size={18} aria-hidden="true" /> Mentor IA</h2>
        <button type="button" className="icon-btn" aria-label="Fechar conversa" onClick={close}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>
      <div ref={conversation} className="mentor-inicial__log" role="log" aria-label="Conversa com o Mentor IA">
        <div className="mentor-inicial__message mentor-inicial__message--mentor">
          <p>O que você quer desenvolver?</p>
        </div>
        {messages.map(({ papel, texto }, index) => (
          <div key={index} className={`mentor-inicial__message mentor-inicial__message--${papel}`}>
            <span className="sr-only">{papel === 'aluno' ? 'Você' : 'Mentor IA'}</span>
            <p>{texto}</p>
          </div>
        ))}
        {loading && (
          <>
            <div className="mentor-inicial__message mentor-inicial__message--aluno"><p>{input.trim()}</p></div>
            <p role="status" className="dashboard-status"><LatticeLoader size={16} label="" /> Preparando resposta…</p>
          </>
        )}
      </div>
      <form className="mentor-inicial__form" onSubmit={send}>
        {error && <Notice title={error} />}
        {draft && <Link className={buttonClass('secondary')} to={routes.novoProjeto()} state={{ mentorDraft: draft }}>Revisar e criar projeto</Link>}
        <div className="mentor-inicial__composer">
        <label className="sr-only" htmlFor="mentor-inicial-mensagem">Mensagem para o Mentor IA</label>
        <textarea id="mentor-inicial-mensagem" ref={composer} rows={2} maxLength={2000}
          placeholder="Descreva sua ideia ou faça uma pergunta." value={input} readOnly={loading}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }} />
          <Button type="submit" variant="primary" aria-label="Enviar mensagem" disabled={loading || !input.trim()}>
            <ArrowUp size={20} aria-hidden="true" />
          </Button>
        </div>
      </form>
    </dialog>
  );
}
