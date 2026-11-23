import { useEffect, useId, useState, type ReactNode } from 'react';
import { Plus, Trash2 } from 'lucide-react';

export const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const dec = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const pct1 = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 });

export const fmtBrl = (v: number | null | undefined) => (v === null || v === undefined || !Number.isFinite(v) ? '—' : brl.format(v));
export const fmtPct = (v: number | null | undefined) => (v === null || v === undefined || !Number.isFinite(v) ? '—' : pct1.format(v));
export const fmtNum = (v: number | null | undefined, casas = 1) =>
  v === null || v === undefined || !Number.isFinite(v)
    ? '—'
    : new Intl.NumberFormat('pt-BR', { maximumFractionDigits: casas }).format(v);

/** Lê um número digitado em pt-BR ("1.234,5" ou "1234.5"). Vazio ou inválido vira 0. */
export function lerNumero(s: string): number {
  const t = s.trim();
  if (!t) return 0;
  const normal = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t;
  const n = parseFloat(normal.replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

interface NumProps {
  value: number;
  onChange: (v: number) => void;
  /** Rótulo acessível (em tabelas o rótulo visível está no cabeçalho). */
  label: string;
  prefix?: string;
  suffix?: string;
  inteiro?: boolean;
}

/** Campo numérico compacto: aceita vírgula, formata em pt-BR ao sair, grava só quando o valor muda. */
export function Num({ value, onChange, label, prefix, suffix, inteiro }: NumProps) {
  const [texto, setTexto] = useState(value ? dec.format(value) : '');
  const [foco, setFoco] = useState(false);
  useEffect(() => {
    if (!foco) setTexto(value ? dec.format(value) : '');
  }, [value, foco]);
  return (
    <span className="fin-num">
      {prefix && <span className="fin-num__affix" aria-hidden="true">{prefix}</span>}
      <input
        className="num"
        inputMode="decimal"
        aria-label={label}
        value={texto}
        onFocus={() => setFoco(true)}
        onChange={(e) => setTexto(e.target.value)}
        onBlur={() => {
          setFoco(false);
          let v = lerNumero(texto);
          if (inteiro) v = Math.round(v);
          if (v !== value) onChange(v);
          setTexto(v ? dec.format(v) : '');
        }}
      />
      {suffix && <span className="fin-num__affix" aria-hidden="true">{suffix}</span>}
    </span>
  );
}

export function Txt({ value, onChange, label, placeholder }: { value: string; onChange: (v: string) => void; label: string; placeholder?: string }) {
  const [texto, setTexto] = useState(value);
  useEffect(() => setTexto(value), [value]);
  return (
    <input
      className="fin-txt"
      aria-label={label}
      placeholder={placeholder}
      value={texto}
      onChange={(e) => setTexto(e.target.value)}
      onBlur={() => texto !== value && onChange(texto)}
    />
  );
}

/** Linha de formulário com rótulo visível e dica opcional. */
export function Linha({ label, hint, children }: { label: string; hint?: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="fin-linha">
      <label className="fin-linha__label" htmlFor={id}>
        {label}
        {hint && <span className="fin-linha__hint">{hint}</span>}
      </label>
      <div className="fin-linha__control">{children(id)}</div>
    </div>
  );
}

/** Campo numérico com rótulo visível (fora de tabela). */
export function CampoNum(props: Omit<NumProps, 'label'> & { label: string; hint?: string }) {
  const { hint, ...rest } = props;
  return <Linha label={props.label} hint={hint}>{() => <Num {...rest} />}</Linha>;
}

export interface Coluna<T> {
  titulo: string;
  render: (item: T, atualizar: (parcial: Partial<T>) => void) => ReactNode;
  largura?: string;
}

/** Tabela editável de itens (produtos, custos, equipe...). Cada linha tem botão de remover. */
export function TabelaEditavel<T extends { id: string }>({
  titulo, descricao, itens, colunas, onChange, novo, rotuloNovo, nomeItem,
}: {
  titulo: string;
  descricao?: string;
  itens: T[];
  colunas: Coluna<T>[];
  onChange: (itens: T[]) => void;
  novo: () => T;
  rotuloNovo: string;
  nomeItem: (item: T) => string;
}) {
  const id = useId();
  return (
    <section className="module__section" aria-labelledby={id}>
      <div className="module__section-head">
        <h2 id={id}>{titulo}</h2>
      </div>
      {descricao && <p className="muted">{descricao}</p>}
      {itens.length > 0 && (
        <div className="fin-table-wrap">
          <table className="fin-table">
            <thead>
              <tr>
                {colunas.map((c) => <th key={c.titulo} scope="col" style={c.largura ? { width: c.largura } : undefined}>{c.titulo}</th>)}
                <th scope="col"><span className="sr-only">Remover</span></th>
              </tr>
            </thead>
            <tbody>
              {itens.map((item, i) => {
                const atualizar = (parcial: Partial<T>) => onChange(itens.map((x, j) => (j === i ? { ...x, ...parcial } : x)));
                return (
                  <tr key={item.id}>
                    {colunas.map((c) => <td key={c.titulo}>{c.render(item, atualizar)}</td>)}
                    <td>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Remover ${nomeItem(item) || 'item'}`}
                        onClick={() => onChange(itens.filter((_, j) => j !== i))}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => onChange([...itens, novo()])}>
          <Plus size={16} aria-hidden="true" /> {rotuloNovo}
        </button>
      </div>
    </section>
  );
}

export const novoId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
