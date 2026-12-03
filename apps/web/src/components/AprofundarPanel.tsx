import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Button } from './Button';
import { LatticeLoader } from './LatticeLoader';
import { Notice } from './Notice';
import type { FocusedField } from './moduleFocus';

type Estado =
  | { tipo: 'vazio' }
  | { tipo: 'carregando' }
  | { tipo: 'pergunta'; pergunta: string; motivo: string }
  | { tipo: 'erro'; mensagem: string };

interface Props {
  projectId: string;
  moduleId: string;
  focused: FocusedField | null;
  inDrawer?: boolean;
}

/** Mensagem para o aluno a partir do erro da API. Nunca mostra detalhes técnicos. */
export function mensagemDeErro(err: any): string {
  const status = err?.response?.status;
  const code = err?.response?.data?.error?.code;
  if (code === 'AI_UNAVAILABLE') return 'A IA está ocupada no momento. Seu texto continua aqui; tente de novo em 1 minuto.';
  if (status === 429) return 'Você fez muitas perguntas seguidas. Espere 1 minuto e tente de novo.';
  if (status === 404) return 'Não encontramos o projeto. Recarregue a página.';
  if (!err?.response) return 'Sem conexão com o servidor. Seu texto continua aqui; tente de novo quando a conexão voltar.';
  return 'Não foi possível gerar a pergunta agora. Seu texto continua aqui; tente de novo.';
}

/**
 * Painel "Aprofundar": uma pergunta socrática da IA sobre o campo em foco.
 * A pergunta só é gerada quando o aluno pede (botão), para não gastar a cota do Gemini à toa.
 * Ao trocar de campo, a pergunta anterior some.
 */
export function AprofundarPanel({ projectId, moduleId, focused, inDrawer }: Props) {
  const [estado, setEstado] = useState<Estado>({ tipo: 'vazio' });
  const fieldId = focused?.id ?? null;

  // Pergunta de outro campo não vale para este.
  useEffect(() => {
    setEstado({ tipo: 'vazio' });
  }, [fieldId]);

  const pedir = async () => {
    if (!focused) return;
    setEstado({ tipo: 'carregando' });
    try {
      const { data } = await api.post(`/projects/${projectId}/aprofundar`, {
        modulo: moduleId,
        campo: focused.id,
        rotulo: focused.label,
        texto: focused.value,
      });
      setEstado({ tipo: 'pergunta', pergunta: data.pergunta, motivo: data.motivo });
    } catch (err) {
      setEstado({ tipo: 'erro', mensagem: mensagemDeErro(err) });
    }
  };

  return (
    <section className={`aprofundar ${inDrawer ? 'aprofundar--bare' : ''}`.trim()} aria-labelledby={inDrawer ? undefined : 'aprofundar-title'}>
      {!inDrawer && <h2 className="aprofundar__title" id="aprofundar-title">Aprofundar</h2>}

      {!focused ? (
        <p className="muted" aria-live="polite">Clique em um campo para receber uma pergunta sobre ele.</p>
      ) : (
        <div className="aprofundar__conteudo" aria-live="polite">
          <div className="aprofundar__contexto">
            <p className="aprofundar__field">{focused.label}</p>
            {focused.hint && <p className="aprofundar__tip">{focused.hint}</p>}
          </div>

          {estado.tipo === 'pergunta' && (
            <div className="aprofundar__resposta">
              <p className="aprofundar__pergunta">{estado.pergunta}</p>
              {estado.motivo && <p className="muted">{estado.motivo}</p>}
            </div>
          )}

          {estado.tipo === 'erro' && (
            <Notice kind="error" title="Não foi possível gerar a pergunta.">{estado.mensagem}</Notice>
          )}

          {estado.tipo === 'carregando' && (
            <p className="muted aprofundar__carregando">
              <LatticeLoader size={16} label="" /> Preparando a pergunta…
            </p>
          )}

          <div className="aprofundar__rodape">
            <Button
              variant="primary"
              size="sm"
              onClick={pedir}
              disabled={estado.tipo === 'carregando'}
            >
              {estado.tipo === 'pergunta' ? 'Nova pergunta' : estado.tipo === 'erro' ? 'Tentar de novo' : 'Aprofundar este campo'}
            </Button>
            <p className="aprofundar__nota">Gerada pela IA a partir do que você escreveu. Confira antes de usar.</p>
          </div>
        </div>
      )}
    </section>
  );
}
