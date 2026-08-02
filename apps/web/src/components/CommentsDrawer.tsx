import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { MessageSquare, X, Send, Check } from 'lucide-react';

interface Comment {
  id: string;
  modulo: string;
  campo: string | null;
  texto: string;
  resolvido: boolean;
  created_at: string;
  autor: {
    id: string;
    nome: string;
    foto_url: string | null;
  };
}

interface CommentsDrawerProps {
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
  currentModule: string; // The active module context
}

export function CommentsDrawer({ projectId, isOpen, onClose, currentModule }: CommentsDrawerProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && projectId) {
      loadComments();
    }
  }, [isOpen, projectId]);

  const loadComments = async () => {
    try {
      setLoading(true);
      const res = await api.get(`projects/${projectId}/comments`);
      setComments(res.data);
    } catch (err) {
      console.error('Error loading comments', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      await api.post(`projects/${projectId}/comments`, {
        modulo: currentModule,
        texto: newComment
      });
      setNewComment('');
      loadComments();
    } catch (err) {
      console.error('Error adding comment', err);
    }
  };

  const handleResolve = async (commentId: string) => {
    try {
      await api.put(`projects/${projectId}/comments/${commentId}/resolve`);
      loadComments();
    } catch (err) {
      console.error('Error resolving comment', err);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div 
        style={{ 
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 999 
        }} 
        onClick={onClose}
      />
      <div style={{
        position: 'fixed', right: 0, top: 0, bottom: 0, width: '400px',
        background: 'var(--bg-1)', borderLeft: '1px solid var(--border-1)',
        zIndex: 1000, display: 'flex', flexDirection: 'column',
        boxShadow: '-4px 0 24px rgba(0,0,0,0.2)'
      }}>
        {/* Header */}
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-1)' }}>
            <MessageSquare size={18} /> Comentários
          </h3>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-3)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', color: 'var(--text-3)' }}>Carregando...</div>
          ) : comments.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-3)', marginTop: '40px' }}>
              Nenhum comentário neste projeto.
            </div>
          ) : (
            comments.map(c => (
              <div key={c.id} style={{ 
                background: 'var(--bg-2)', 
                border: `1px solid ${c.resolvido ? 'var(--border-1)' : 'var(--border-2)'}`, 
                borderRadius: '8px', padding: '16px',
                opacity: c.resolvido ? 0.6 : 1
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--bg-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold' }}>
                      {c.autor.nome.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-1)' }}>
                      {c.autor.nome}
                    </div>
                    <div style={{ fontSize: '10px', color: 'var(--text-3)', background: 'var(--bg-1)', padding: '2px 6px', borderRadius: '4px' }}>
                      {c.modulo}
                    </div>
                  </div>
                  {!c.resolvido && (
                    <button 
                      onClick={() => handleResolve(c.id)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--su)', cursor: 'pointer', padding: '2px' }}
                      title="Marcar como resolvido"
                    >
                      <Check size={16} />
                    </button>
                  )}
                </div>
                <div style={{ fontSize: '14px', color: 'var(--text-1)', lineHeight: '1.5' }}>
                  {c.texto}
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-3)', marginTop: '8px', textAlign: 'right' }}>
                  {new Date(c.created_at).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input */}
        <div style={{ padding: '20px', borderTop: '1px solid var(--border-1)', background: 'var(--bg-2)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '12px' }}>
            <input 
              type="text" 
              placeholder={`Comentar em ${currentModule}...`}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              style={{
                flex: 1, background: 'var(--bg-1)', border: '1px solid var(--border-2)',
                color: 'var(--text-1)', padding: '12px', borderRadius: '8px', outline: 'none'
              }}
            />
            <button 
              type="submit"
              disabled={!newComment.trim()}
              style={{
                background: 'var(--primary)', border: 'none', width: '42px',
                borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#000', cursor: newComment.trim() ? 'pointer' : 'not-allowed',
                opacity: newComment.trim() ? 1 : 0.5
              }}
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
