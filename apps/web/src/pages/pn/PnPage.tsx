import type { ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { TextoComTermos } from '../../components/GlossarioContexto';
import { findItem } from '../../lib/journey';
import { useModule } from '../../lib/useModule';

export interface PnFieldDef {
  /** Chave salva no backend. Não renomear: os dados já salvos dependem dela. */
  key: string;
  /** A pergunta, em linguagem simples. */
  label: string;
  hint?: string;
  rows?: number;
  /** Com opções, o campo é uma escolha (lista), não um texto. A primeira opção vazia é o "Escolha". */
  opcoes?: string[];
}

interface PnPageProps {
  moduleId: string;
  framework: string;
  banner: string;
  fields: PnFieldDef[];
  /** Leitura calculada só com as respostas do próprio aluno (nada de nota da IA). */
  resumo?: (campos: Record<string, any>) => ReactNode;
}

/** Escolha entre opções fixas, com o mesmo cabeçalho de pergunta e dica dos campos de texto. */
function CampoEscolha({ id, label, hint, hintNode, opcoes, value, onChange }: { id: string; label: string; hint?: string; hintNode?: ReactNode; opcoes: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <div className="field__head">
        <label className="field__label" htmlFor={id}>{label}</label>
      </div>
      {hint && <p className="field__hint" id={`${id}-hint`}>{hintNode ?? hint}</p>}
      <div className="field__control">
        <select id={id} value={value} aria-describedby={hint ? `${id}-hint` : undefined} onChange={(e) => onChange(e.target.value)}>
          {opcoes.map((o) => (
            <option key={o} value={o === 'Escolha uma opção' ? '' : o}>{o}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

/**
 * Módulo de texto do plano de negócios: uma pergunta por campo. O total passado ao backend é o
 * número de campos desenhados aqui, para o módulo poder chegar a 100% (antes várias páginas
 * passavam 5 com 3 ou 4 campos e travavam em 60% ou 80%).
 */
export function PnPage({ moduleId, framework, banner, fields, resumo }: PnPageProps) {
  const { id } = useParams<{ id: string }>();
  const { campos, set } = useModule(moduleId, fields.length);

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={moduleId}
      moduleName={findItem(moduleId)?.name ?? moduleId}
      framework={framework}
      bannerText={<TextoComTermos texto={banner} moduleId={moduleId} />}
      basePath="pn"
    >
      {fields.map((f) =>
        f.opcoes ? (
          <CampoEscolha
            key={f.key}
            id={`pn-${moduleId}-${f.key}`}
            label={f.label}
            hint={f.hint}
            hintNode={f.hint && <TextoComTermos texto={f.hint} moduleId={moduleId} />}
            opcoes={f.opcoes}
            value={campos[f.key] || ''}
            onChange={(v) => set(f.key, v)}
          />
        ) : (
          <Field
            key={f.key}
            label={f.label}
            hint={f.hint}
            hintNode={f.hint && <TextoComTermos texto={f.hint} moduleId={moduleId} />}
            rows={f.rows ?? 4}
            value={campos[f.key] || ''}
            onChange={(v) => set(f.key, v)}
          />
        ),
      )}
      {resumo && <section className="pn-resumo" aria-live="polite">{resumo(campos)}</section>}
    </ModuleLayout>
  );
}
