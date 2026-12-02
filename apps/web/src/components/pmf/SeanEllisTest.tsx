import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { NumberField } from '../NumberField';
import { ProgressHex } from '../ProgressHex';
import { Notice } from '../Notice';

export interface SeanEllisData {
  muito: number;
  pouco: number;
  nada: number;
}

interface Props {
  data: SeanEllisData;
  onChange: (data: SeanEllisData) => void;
}

const REFERENCIA = 40;
const AMOSTRA_MINIMA = 40;

/** Teste de Sean Ellis: % de quem ficaria "muito desapontado" se o produto sumisse. Referência do teste: 40%. */
export function SeanEllisTest({ data, onChange }: Props) {
  const total = data.muito + data.pouco + data.nada;
  const score = total > 0 ? (data.muito / total) * 100 : 0;
  const set = (field: keyof SeanEllisData) => (val: number) => onChange({ ...data, [field]: val });

  return (
    <div className="pmf-block">
      <div className="pmf-block__inputs">
        <NumberField label="Quantas pessoas ficariam muito desapontadas?" hint="Se não pudessem mais usar o produto." value={data.muito} onChange={set('muito')} />
        <NumberField label="Quantas ficariam um pouco desapontadas?" value={data.pouco} onChange={set('pouco')} />
        <NumberField label="Quantas não ficariam desapontadas?" value={data.nada} onChange={set('nada')} />
      </div>
      <div className="pmf-block__result pmf-block__result--sean-ellis">
        <ProgressHex progress={score} size={96} />
        <p className="pmf-block__caption">
          {total === 0 ? (
            'Preencha as respostas para ver o resultado.'
          ) : score >= REFERENCIA ? (
            <><CheckCircle2 size={16} aria-hidden="true" /> <span className="num">{Math.round(score)}%</span> disseram “muito desapontado”: na referência de {REFERENCIA}% ou acima.</>
          ) : (
            <><AlertTriangle size={16} aria-hidden="true" /> <span className="num">{Math.round(score)}%</span> disseram “muito desapontado”: abaixo da referência de {REFERENCIA}%.</>
          )}
        </p>
        {total > 0 && total < AMOSTRA_MINIMA && (
          <Notice kind="warn" title={`Amostra pequena: ${total} respostas.`}>
            O ideal são pelo menos {AMOSTRA_MINIMA} respostas de pessoas que usam o produto.
          </Notice>
        )}
      </div>
    </div>
  );
}
