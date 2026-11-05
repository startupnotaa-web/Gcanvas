import { useState, useEffect, useId } from 'react';
import { Plus, Sparkles, X } from 'lucide-react';
import { Button } from './Button';
import { Badge } from './Badge';

export interface RiscoGut {
  id: string;
  risco: string;
  g: number;
  u: number;
  t: number;
}

interface GutMatrixProps {
  value: string; // JSON de RiscoGut[]
  onChange: (val: string) => void;
  /** Identificação automática de riscos. Hoje devolve texto fixo (demonstração). */
  onAutoIdentify?: () => void;
}

/** Nota GUT = G × U × T (1 a 125). A faixa vem com texto, não só com cor. */
function band(score: number) {
  if (score >= 80) return { cls: 'gut__score--high', label: 'Alto' };
  if (score >= 40) return { cls: 'gut__score--mid', label: 'Médio' };
  return { cls: 'gut__score--low', label: 'Baixo' };
}

const LEVELS = [1, 2, 3, 4, 5];

function Level({ label, name, value, onChange }: { label: string; name: string; value: number; onChange: (n: number) => void }) {
  const id = useId();
  return (
    <div className="ff">
      <label className="ff__hint" htmlFor={id} title={name}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={name}>
        {LEVELS.map((n) => <option key={n} value={n}>{n}</option>)}
      </select>
    </div>
  );
}

export function GutMatrix({ value, onChange, onAutoIdentify }: GutMatrixProps) {
  const [riscos, setRiscos] = useState<RiscoGut[]>([]);

  useEffect(() => {
    try {
      setRiscos(value ? JSON.parse(value) : []);
    } catch {
      setRiscos([]);
    }
  }, [value]);

  const updateRisco = (id: string, field: keyof RiscoGut, newVal: string | number) =>
    onChange(JSON.stringify(riscos.map((r) => (r.id === id ? { ...r, [field]: newVal } : r))));

  const addRisco = () =>
    onChange(JSON.stringify([...riscos, { id: Math.random().toString(36).substring(7), risco: '', g: 3, u: 3, t: 3 }]));

  const removeRisco = (id: string) => onChange(JSON.stringify(riscos.filter((r) => r.id !== id)));

  return (
    <section className="gut" aria-labelledby="gut-title">
      <div className="gut__head">
        <div>
          <h2 id="gut-title">Matriz de riscos (GUT)</h2>
          <p className="muted">
            Dê uma nota de 1 a 5 para a gravidade (G), a urgência (U) e a tendência de piorar (T). A nota do risco é G × U × T.
          </p>
        </div>
        <div className="cluster">
          {onAutoIdentify && (
            <>
              <Button onClick={onAutoIdentify}>
                <Sparkles size={16} aria-hidden="true" /> Adicionar riscos de exemplo
              </Button>
              <Badge variant="demo" title="Os riscos devolvidos são um exemplo fixo, iguais para todos os projetos.">Demonstração</Badge>
            </>
          )}
          <Button onClick={addRisco}>
            <Plus size={16} aria-hidden="true" /> Adicionar risco
          </Button>
        </div>
      </div>

      {riscos.length === 0 ? (
        <div className="empty">
          <p className="empty__title">Nenhum risco ainda</p>
          <p className="empty__text">Liste o que pode dar errado e dê notas para saber por onde começar. Clique em “Adicionar risco”.</p>
        </div>
      ) : (
        <ul className="gut__rows">
          {[...riscos]
            .sort((a, b) => b.g * b.u * b.t - a.g * a.u * a.t)
            .map((r) => {
              const score = r.g * r.u * r.t;
              const b = band(score);
              return (
                <li key={r.id} className="gut__row">
                  <div className="ff">
                    <label className="ff__hint" htmlFor={`risco-${r.id}`}>Qual é o risco?</label>
                    <input id={`risco-${r.id}`} value={r.risco} onChange={(e) => updateRisco(r.id, 'risco', e.target.value)} />
                  </div>
                  <Level label="G" name="Gravidade" value={r.g} onChange={(n) => updateRisco(r.id, 'g', n)} />
                  <Level label="U" name="Urgência" value={r.u} onChange={(n) => updateRisco(r.id, 'u', n)} />
                  <Level label="T" name="Tendência" value={r.t} onChange={(n) => updateRisco(r.id, 't', n)} />
                  <div className={`gut__score ${b.cls}`}>
                    <span className="num">{score}</span>
                    <small>{b.label}</small>
                  </div>
                  <button type="button" className="icon-btn" onClick={() => removeRisco(r.id)} aria-label={`Remover o risco: ${r.risco || 'sem descrição'}`}>
                    <X size={18} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
        </ul>
      )}
    </section>
  );
}
