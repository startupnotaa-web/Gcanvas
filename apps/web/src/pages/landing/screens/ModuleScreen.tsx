import { PROJECT_NAME, type ModuleScreenData } from './exampleData';
import { ScreenFrame } from './ScreenFrame';

/** Módulo de modelagem ou do plano de negócios: título, framework, campos com dica e pergunta de aprofundamento. */
export function ModuleScreen({ data, className }: { data: ModuleScreenData; className?: string }) {
  return (
    <ScreenFrame
      className={className}
      project={PROJECT_NAME}
      path={data.path}
      label={`Tela do módulo ${data.name}, com ${data.fields.length} campos preenchidos para o projeto exemplo ${PROJECT_NAME}.`}
    >
      <div className="sc-head">
        <div>
          <h4 className="sc-title">{data.name}</h4>
          <p className="sc-meta">Framework: {data.framework}</p>
        </div>
        <div className="sc-pct">
          <span>{data.pct}%</span>
          <div className="sc-track">
            <div className="sc-fill" style={{ width: `${data.pct}%` }} />
          </div>
        </div>
      </div>

      <p className="sc-banner">{data.banner}</p>

      {data.fields.map((f) => (
        <div className="sc-field" key={f.label}>
          <p className="sc-label">{f.label}</p>
          <p className="sc-hint">{f.hint}</p>
          <p className="sc-value">{f.value}</p>
          {f.deepen && (
            <p className="sc-deepen">
              <strong>Aprofundar:</strong> {f.deepen}
            </p>
          )}
        </div>
      ))}
    </ScreenFrame>
  );
}
