import { useEffect, useState } from 'react';
import { Check, Send } from 'lucide-react';
import { api } from '../lib/api';
import { Button } from './Button';
import { Drawer } from './Drawer';
import { LatticeLoader } from './LatticeLoader';
import { EmptyState } from './EmptyState';
import { useToast } from './Toast';

interface Comment {
  id: string;
  modulo: string;
  campo: string | null;
  texto: string;
  resolvido: boolean;
  created_at: string;
  autor: { id: string; nome: string; foto_url: string | null };
}

interface CommentsDrawerProps {
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
  /** Módulo em que o comentário será registrado. */
  currentModule: string;
  currentModuleName?: string;
}

/** Comentários do projeto. Cada comentário é registrado no módulo aberto. */
export function CommentsDrawer({ projectId, isOpen, onClose, currentModule, currentModuleName }: CommentsDrawerProps) {
  const toast = useToast();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const loadComments = async () => {
    try {
      setLoading(true);
      setFailed(false);
      const res = await api.get(`projects/${projectId}/comments`);
      setComments(res.data);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && projectId) void loadComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, projectId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      await api.post(`projects/${projectId}/comments`, { modulo: currentModule, texto: newComment });
      setNewComment('');
      toast.show({ kind: 'ok', text: 'Comentário publicado.' });
      void loadComments();
    } catch {
      toast.show({ kind: 'error', text: 'Não foi possível publicar o comentário. A conexão caiu. Seu texto continua aqui; tente de novo.' });
    }
  };

  const handleResolve = async (commentId: string) => {
    try {
      await api.put(`projects/${projectId}/comments/${commentId}/resolve`);
      toast.show({ kind: 'ok', text: 'Comentário resolvido.' });
      void loadComments();
    } catch {
      toast.show({ kind: 'error', text: 'Não foi possível resolver o comentário. A conexão caiu; tente de novo.' });
    }
  };

  return (
    <Drawer
      open={isOpen}
      onClose={onClose}
      title="Comentários"
      footer={
        <form onSubmit={handleSubmit} className="comment-form">
          <label className="sr-only" htmlFor="novo-comentario">Escreva um comentário em {currentModuleName ?? currentModule}</label>
          <input
            id="novo-comentario"
            type="text"
            placeholder={`Comentar em ${currentModuleName ?? currentModule}`}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          />
          <Button type="submit" variant="primary" disabled={!newComment.trim()} aria-label="Publicar comentário">
            <Send size={18} aria-hidden="true" />
          </Button>
        </form>
      }
    >
      {loading && <p><LatticeLoader size={20} label="Carregando comentários…" /> Carregando comentários…</p>}
      {failed && (
        <div className="notice notice--error" role="alert">
          <div className="notice__body">
            <p className="notice__title">Não foi possível carregar os comentários.</p>
            <p>A conexão pode ter caído. Tente de novo.</p>
          </div>
          <Button size="sm" onClick={() => void loadComments()}>Tentar de novo</Button>
        </div>
      )}
      {!loading && !failed && comments.length === 0 && (
        <EmptyState
          title="Nenhum comentário ainda"
          description="Os comentários do projeto aparecem aqui. Escreva o primeiro abaixo e ele fica registrado neste módulo."
        />
      )}
      <ul className="comments">
        {comments.map((c) => (
          <li key={c.id} className={`comment ${c.resolvido ? 'comment--done' : ''}`}>
            <div className="comment__head">
              <strong>{c.autor.nome}</strong>
              <span className="muted">{c.modulo}</span>
              {c.resolvido ? (
                <span className="badge badge--ok"><Check size={12} aria-hidden="true" />Resolvido</span>
              ) : (
                <Button size="sm" variant="ghost" onClick={() => void handleResolve(c.id)}>
                  <Check size={16} aria-hidden="true" /> Resolver
                </Button>
              )}
            </div>
            <p>{c.texto}</p>
            <p className="muted num">{new Date(c.created_at).toLocaleString('pt-BR')}</p>
          </li>
        ))}
      </ul>
    </Drawer>
  );
}
