import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { MentorModo } from '@gcanvas/shared';

interface ChatMessage {
  id?: string;
  role: 'user' | 'model';
  content: string;
  timestamp?: string;
  sources?: Array<{ title: string; url: string }>;
}

interface ProjectDetail {
  id: string;
  nome: string;
  setor: string;
  estagio: string;
  modules: Array<{
    id: string;
    modulo: string;
    pct_completo: number;
  }>;
}

const MODES: Array<{ id: MentorModo; name: string; desc: string; icon: string }> = [
  { id: 'socratico', name: 'Socrático', desc: 'Apenas perguntas reflexivas', icon: '🧠' },
  { id: 'construtivista', name: 'Construtivista', desc: 'Conecta os módulos preenchidos', icon: '🛠️' },
  { id: 'pesquisa', name: 'Pesquisa', desc: 'Dados reais com Google Search', icon: '🌐' },
  { id: 'desafiador', name: 'Desafiador', desc: 'Questiona premissas e riscos', icon: '⚔️' },
];

const QUICK_QUESTIONS = [
  'Como formular uma Proposta de Valor irrecusável?',
  'Qual método usar para testar minha hipótese de preço?',
  'Como estimar o Tamanho de Mercado (TAM, SAM, SOM)?',
  'Quais métricas de retenção devo acompanhar primeiro?',
  'Como abordar os primeiros 10 clientes sem vender antecipadamente?'
];

export const Mentor: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const accessToken = useAuthStore((state) => state.accessToken);

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [modo, setModo] = useState<MentorModo>('socratico');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMsg, setInputMsg] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isStreaming]);

  // Carrega dados do projeto e histórico do chat
  useEffect(() => {
    if (!projectId) return;

    api.get(`/projects/${projectId}`).then((res) => {
      setProject(res.data);
    }).catch(() => {});

    api.get(`/mentor/history/${projectId}`).then((res) => {
      if (Array.isArray(res.data) && res.data.length > 0) {
        setMessages(res.data);
      } else {
        // Mensagem inicial de boas-vindas
        setMessages([
          {
            role: 'model',
            content: 'Olá! Sou o seu **Mentor IA Socrático**. Em que aspecto do seu projeto você gostaria de se aprofundar hoje?',
          }
        ]);
      }
    }).catch(() => {});
  }, [projectId]);

  const handleClearHistory = async () => {
    if (!projectId) return;
    if (confirm('Tem certeza que deseja limpar o histórico de conversas deste projeto?')) {
      await api.delete(`/mentor/history/${projectId}`);
      setMessages([
        {
          role: 'model',
          content: 'Histórico limpo. Como posso ajudar com o projeto hoje?',
        }
      ]);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMsg;
    if (!text.trim() || isStreaming || !projectId) return;

    const userMessage: ChatMessage = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInputMsg('');
    setIsStreaming(true);

    // Cria mensagem placeholder do modelo para receber o stream
    setMessages((prev) => [...prev, { role: 'model', content: '' }]);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3333/api'}/mentor/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          project_id: projectId,
          modo,
          mensagem: text,
        })
      });

      if (!response.body) {
        throw new Error('Sem resposta de stream do servidor');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let streamContent = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunkText = decoder.decode(value);
        const lines = chunkText.split('\n');

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].trim();
          if (line.startsWith('event: token')) {
            const nextLine = lines[i + 1]?.trim();
            if (nextLine && nextLine.startsWith('data: ')) {
              const dataStr = nextLine.replace('data: ', '');
              try {
                const data = JSON.parse(dataStr);
                if (data.token) {
                  streamContent += data.token;
                  setMessages((prev) => {
                    const newArr = [...prev];
                    newArr[newArr.length - 1] = {
                      ...newArr[newArr.length - 1],
                      content: streamContent
                    };
                    return newArr;
                  });
                }
              } catch {}
            }
          } else if (line.startsWith('event: sources')) {
            const nextLine = lines[i + 1]?.trim();
            if (nextLine && nextLine.startsWith('data: ')) {
              const dataStr = nextLine.replace('data: ', '');
              try {
                const data = JSON.parse(dataStr);
                if (data.sources) {
                  setMessages((prev) => {
                    const newArr = [...prev];
                    newArr[newArr.length - 1] = {
                      ...newArr[newArr.length - 1],
                      sources: data.sources
                    };
                    return newArr;
                  });
                }
              } catch {}
            }
          }
        }
      }
    } catch (err: any) {
      setMessages((prev) => {
        const newArr = [...prev];
        newArr[newArr.length - 1] = {
          role: 'model',
          content: 'Desculpe, ocorreu uma falha na conexão com o Mentor IA. Tente novamente.'
        };
        return newArr;
      });
    } finally {
      setIsStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Helper para renderizar negrito simples (**texto**)
  const renderMarkdownText = (txt: string) => {
    const parts = txt.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} style={{ color: 'var(--ac)', fontWeight: 700 }}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div style={{ display: 'flex', gap: 24, height: 'calc(100vh - 100px)' }}>
      {/* Coluna Esquerda: Chat Principal */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Seletor de Modos */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setModo(m.id)}
              className={modo === m.id ? 'primary' : ''}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 12px',
                borderRadius: 6,
                fontSize: 11,
              }}
            >
              <span>{m.icon}</span>
              <span>{m.name}</span>
            </button>
          ))}
        </div>

        {/* Header com Descrição do Modo Atual */}
        <div className="card" style={{ marginBottom: 12, padding: '10px 14px', background: 'var(--su2)' }}>
          <span style={{ fontSize: 10, color: 'var(--ac)', fontWeight: 700 }}>
            MODO ATIVO: {MODES.find(m => m.id === modo)?.name.toUpperCase()}
          </span>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
            {MODES.find(m => m.id === modo)?.desc}
          </p>
        </div>

        {/* Mensagens com Auto-Scroll */}
        <div
          className="card"
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            marginBottom: 16,
          }}
        >
          {messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={index}
                style={{
                  alignSelf: isUser ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  padding: '12px 16px',
                  borderRadius: 10,
                  backgroundColor: isUser ? 'rgba(77, 159, 255, 0.08)' : 'rgba(0, 255, 178, 0.04)',
                  border: `1px solid ${isUser ? 'rgba(77, 159, 255, 0.25)' : 'rgba(0, 255, 178, 0.2)'}`,
                  color: isUser ? '#f1f5f9' : '#e2e8f0',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                }}
              >
                <div style={{ fontSize: 9, color: isUser ? 'var(--ac3)' : 'var(--ac)', fontWeight: 700, marginBottom: 4 }}>
                  {isUser ? 'VOCÊ' : 'MENTOR SOCRÁTICO ◈'}
                </div>

                <div>{renderMarkdownText(msg.content)}</div>

                {/* Fontes de Pesquisa (se houver) */}
                {msg.sources && msg.sources.length > 0 && (
                  <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid var(--bo)' }}>
                    <span style={{ fontSize: 9, color: 'var(--y)', fontWeight: 700, display: 'block', marginBottom: 4 }}>
                      🌐 FONTES CONSULTADAS NA WEB:
                    </span>
                    <ul style={{ paddingLeft: 14, margin: 0, fontSize: 10 }}>
                      {msg.sources.map((s, idx) => (
                        <li key={idx}>
                          <a href={s.url} target="_blank" rel="noreferrer" style={{ color: 'var(--ac3)' }}>
                            {s.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}

          {/* Indicador de Digitação com 3 pontos */}
          {isStreaming && messages[messages.length - 1]?.content === '' && (
            <div
              style={{
                alignSelf: 'flex-start',
                padding: '10px 16px',
                borderRadius: 10,
                backgroundColor: 'rgba(0, 255, 178, 0.04)',
                border: '1px solid rgba(0, 255, 178, 0.2)',
                color: 'var(--ac)',
                fontSize: 12,
              }}
            >
              Mentor pensando<span className="typing-dots">...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input de Envio */}
        <div style={{ display: 'flex', gap: 10 }}>
          <textarea
            rows={2}
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Pergunte ao Mentor... (Enter para enviar, Shift+Enter pula linha)"
            style={{ flex: 1, resize: 'none' }}
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={isStreaming || !inputMsg.trim()}
            className="primary"
            style={{ padding: '0 20px', minWidth: 90 }}
          >
            {isStreaming ? '...' : 'ENVIAR ➔'}
          </button>
        </div>
      </div>

      {/* Coluna Direita (300px): Perguntas Rápidas e Progresso */}
      <div style={{ width: 300, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Painel do Projeto */}
        <div className="card">
          <div className="terminal-header">PROJETO ATIVO</div>
          <h3 style={{ fontSize: 16, marginBottom: 4 }}>{project?.nome || 'Carregando...'}</h3>
          <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{project?.setor} • {project?.estagio}</p>

          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between' }}>
            <Link to={`/app/projeto/${projectId}/diagnostico`}>
              <button style={{ fontSize: 9 }}>⚡ Diagnóstico</button>
            </Link>
            <button onClick={handleClearHistory} style={{ fontSize: 9, borderColor: 'var(--ac2)', color: 'var(--ac2)' }}>
              🗑️ Limpar Chat
            </button>
          </div>
        </div>

        {/* Progresso dos Módulos */}
        <div className="card">
          <div className="terminal-header">PROGRESSO DOS MÓDULOS</div>
          {project?.modules && project.modules.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {project.modules.map((m) => (
                <div key={m.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 2 }}>
                    <span>{m.modulo}</span>
                    <span style={{ color: 'var(--ac)' }}>{m.pct_completo}%</span>
                  </div>
                  <div style={{ height: 4, background: 'var(--su2)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ width: `${m.pct_completo}%`, height: '100%', background: 'var(--ac)' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Nenhum módulo preenchido ainda.</p>
          )}
        </div>

        {/* Perguntas Rápidas */}
        <div className="card" style={{ flex: 1, overflowY: 'auto' }}>
          <div className="terminal-header">PERGUNTAS RÁPIDAS</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {QUICK_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q)}
                disabled={isStreaming}
                style={{
                  textAlign: 'left',
                  textTransform: 'none',
                  fontSize: 10,
                  padding: '8px 10px',
                  lineHeight: 1.4,
                }}
              >
                ◈ {q}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
