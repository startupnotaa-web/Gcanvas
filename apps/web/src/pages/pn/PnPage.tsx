import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { findItem } from '../../lib/journey';
import { useModule } from '../../lib/useModule';

export interface PnFieldDef {
  /** Chave salva no backend. Não renomear: os dados já salvos dependem dela. */
  key: string;
  /** A pergunta, em linguagem simples. */
  label: string;
  hint?: string;
  rows?: number;
}

interface PnPageProps {
  moduleId: string;
  framework: string;
  banner: string;
  fields: PnFieldDef[];
}

/**
 * Módulo de texto do plano de negócios: uma pergunta por campo. O total passado ao backend é o
 * número de campos desenhados aqui, para o módulo poder chegar a 100% (antes várias páginas
 * passavam 5 com 3 ou 4 campos e travavam em 60% ou 80%).
 */
export function PnPage({ moduleId, framework, banner, fields }: PnPageProps) {
  const { id } = useParams<{ id: string }>();
  const { campos, set } = useModule(moduleId, fields.length);

  return (
    <ModuleLayout
      projectId={id!}
      moduleId={moduleId}
      moduleName={findItem(moduleId)?.name ?? moduleId}
      framework={framework}
      bannerText={banner}
      basePath="pn"
    >
      {fields.map((f) => (
        <Field
          key={f.key}
          label={f.label}
          hint={f.hint}
          rows={f.rows ?? 4}
          value={campos[f.key] || ''}
          onChange={(v) => set(f.key, v)}
        />
      ))}
    </ModuleLayout>
  );
}
