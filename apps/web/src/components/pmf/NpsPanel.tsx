import { NumberField } from '../NumberField';

export interface NpsData {
  promotores: number;
  neutros: number;
  detratores: number;
}

interface Props {
  data: NpsData;
  onChange: (data: NpsData) => void;
}

const pct = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const R = 64;
const CIRC = 2 * Math.PI * R;

/**
 * NPS = % de promotores (notas 9 e 10) − % de detratores (notas 0 a 6). Vai de −100 a 100.
 * O gráfico é só apoio: cada fatia aparece também na tabela, com contagem e porcentagem.
 */
export function NpsPanel({ data, onChange }: Props) {
  const total = data.promotores + data.neutros + data.detratores;
  const p = (n: number) => (total > 0 ? (n / total) * 100 : 0);
  const nps = Math.round(p(data.promotores) - p(data.detratores));
  const acumulado = [data.promotores, data.neutros, data.detratores].map((v) => (total > 0 ? (v / total) * CIRC : 0));
  const set = (field: keyof NpsData) => (val: number) => onChange({ ...data, [field]: val });

  const fatias = [
    { nome: 'Promotores (notas 9 e 10)', valor: data.promotores, cor: 'var(--ink)' },
    { nome: 'Neutros (notas 7 e 8)', valor: data.neutros, cor: 'var(--paper-3)' },
    { nome: 'Detratores (notas 0 a 6)', valor: data.detratores, cor: 'var(--error)' },
  ];

  return (
    <div className="pmf-block">
      <div className="pmf-block__inputs">
        <NumberField label="Quantas pessoas deram nota 9 ou 10?" hint="São os promotores: recomendam o produto." value={data.promotores} onChange={set('promotores')} />
        <NumberField label="Quantas deram nota 7 ou 8?" hint="São os neutros." value={data.neutros} onChange={set('neutros')} />
        <NumberField label="Quantas deram nota de 0 a 6?" hint="São os detratores: falam mal do produto." value={data.detratores} onChange={set('detratores')} />
      </div>

      <div className="pmf-block__result">
        <div className="nps-donut">
          <svg className="nps-donut__chart" viewBox="0 0 160 160" aria-hidden="true" focusable="false">
            <circle cx="80" cy="80" r={R} fill="none" stroke="var(--paper-3)" strokeWidth="24" />
            {total > 0 &&
              fatias.map((f, i) => {
                const len = (f.valor / total) * CIRC;
                const offset = acumulado.slice(0, i).reduce((s, v) => s + v, 0);
                return (
                  <circle
                    key={f.nome}
                    cx="80"
                    cy="80"
                    r={R}
                    fill="none"
                    stroke={f.cor}
                    strokeWidth="24"
                    strokeDasharray={`${Math.max(len - 1.5, 0)} ${CIRC}`}
                    strokeDashoffset={-offset}
                    transform="rotate(-90 80 80)"
                  />
                );
              })}
            <circle cx="80" cy="80" r={R + 12} fill="none" stroke="var(--ink)" strokeWidth="1" />
            <circle cx="80" cy="80" r={R - 12} fill="none" stroke="var(--ink)" strokeWidth="1" />
          </svg>
          <div className="nps-donut__center">
            <span className="muted">NPS</span>
            <span className="nps-donut__value">{total > 0 ? nps : '—'}</span>
          </div>
        </div>

        {total > 0 && (
          <table className="data-table__plain">
            <caption className="sr-only">Respostas por grupo</caption>
            <thead>
              <tr><th scope="col">Grupo</th><th scope="col">Pessoas</th><th scope="col">Parcela</th></tr>
            </thead>
            <tbody>
              {fatias.map((f) => (
                <tr key={f.nome}>
                  <th scope="row">{f.nome}</th>
                  <td className="num">{f.valor}</td>
                  <td className="num">{pct.format(p(f.valor))}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="muted nps-donut__caption">NPS = parcela de promotores menos parcela de detratores.</p>
      </div>
    </div>
  );
}
