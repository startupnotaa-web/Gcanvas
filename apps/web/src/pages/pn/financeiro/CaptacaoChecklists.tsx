import { useId } from 'react';
import {
  DATA_ROOM, PACTO_TEMAS, STATUS_DOCUMENTO, STATUS_DOCUMENTO_LABEL, resumoDataRoom, resumoPacto,
  type ModeloFinanceiro, type StatusDocumento,
} from '@gcanvas/shared';

interface Props {
  modelo: ModeloFinanceiro;
  mudar: (parcial: Partial<ModeloFinanceiro>) => void;
}

/** Checklists de preparação para captação. Só registram o que o aluno marca; não avaliam documentos nem geram texto jurídico. */
export function CaptacaoChecklists({ modelo, mudar }: Props) {
  const id = useId();
  const checklists = modelo.checklists ?? { dataRoom: {}, pacto: {} };
  const setStatus = (itemId: string, status: StatusDocumento) =>
    mudar({ checklists: { ...checklists, dataRoom: { ...checklists.dataRoom, [itemId]: status } } });
  const setTema = (temaId: string, marcado: boolean) =>
    mudar({ checklists: { ...checklists, pacto: { ...checklists.pacto, [temaId]: marcado } } });

  const resumo = resumoDataRoom(checklists.dataRoom);
  const resumoP = resumoPacto(checklists.pacto);

  return (
    <section className="module__section" aria-labelledby={id}>
      <h2 id={id}>Preparação para captação</h2>
      <p className="muted">
        Organize os documentos que o investidor vai pedir na due diligence. Marque o status de cada item. A plataforma não avalia
        os documentos: só mostra o que está pronto, pendente ou não se aplica.
      </p>

      <h3 className="fin-h3">Data room</h3>
      <p className="muted">
        {resumo.aplicaveis > 0
          ? `${resumo.prontos} de ${resumo.aplicaveis} itens aplicáveis prontos (${Math.round(resumo.percentualProntos ?? 0)}%).`
          : 'Nenhum item aplicável marcado.'}
      </p>
      {DATA_ROOM.map((cat) => (
        <fieldset key={cat.id} className="fin-checklist">
          <legend>{cat.titulo}</legend>
          {cat.itens.map((item) => {
            const selectId = `${id}-${item.id}`;
            return (
              <div key={item.id} className="fin-checklist__item">
                <label htmlFor={selectId}>{item.nome}</label>
                <select
                  id={selectId}
                  value={checklists.dataRoom[item.id] ?? 'pendente'}
                  onChange={(e) => setStatus(item.id, e.target.value as StatusDocumento)}
                >
                  {STATUS_DOCUMENTO.map((s) => (
                    <option key={s} value={s}>{STATUS_DOCUMENTO_LABEL[s]}</option>
                  ))}
                </select>
              </div>
            );
          })}
        </fieldset>
      ))}

      <h3 className="fin-h3">Pacto de sócios: temas para levar ao advogado</h3>
      <p className="muted">
        Acordos entre sócios são tema jurídico. Esta lista serve só para você chegar à conversa com as perguntas certas.
        Não é aconselhamento jurídico e não substitui um advogado. {resumoP.discutidos} de {resumoP.total} temas discutidos.
      </p>
      <ul className="fin-checklist fin-checklist--pacto">
        {PACTO_TEMAS.map((t) => {
          const checkId = `${id}-pacto-${t.id}`;
          return (
            <li key={t.id} className="fin-checklist__item">
              <input
                id={checkId}
                type="checkbox"
                checked={checklists.pacto[t.id] === true}
                onChange={(e) => setTema(t.id, e.target.checked)}
              />
              <label htmlFor={checkId}>
                <strong>{t.tema}:</strong> {t.pergunta}
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
