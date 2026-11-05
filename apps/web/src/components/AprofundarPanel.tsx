import { Badge } from './Badge';
import type { FocusedField } from './moduleFocus';

/**
 * Painel "Aprofundar": a pergunta da IA sobre o campo em foco.
 * HOJE a pergunta da IA não existe no backend (os botões "IA" antigos eram `alert` de exemplo),
 * então o painel diz isso com o selo "em breve" e mostra só a dica do campo, que é fixa.
 * O âmbar (--gold) marca o lugar da IA: faixa no topo e marca-texto no título, nunca texto.
 */
export function AprofundarPanel({ focused, inDrawer }: { focused: FocusedField | null; inDrawer?: boolean }) {
  return (
    <section className={`aprofundar ${inDrawer ? 'aprofundar--bare' : ''}`.trim()} aria-labelledby={inDrawer ? undefined : 'aprofundar-title'}>
      <div className="aprofundar__head">
        {!inDrawer && <h2 className="aprofundar__title" id="aprofundar-title">Aprofundar</h2>}
        <Badge variant="soon">em breve</Badge>
      </div>
      <p>
        Em breve, a IA vai fazer uma pergunta sobre o campo em que você está escrevendo, para você
        aprofundar a resposta. Ainda não está disponível.
      </p>
      {focused ? (
        <div aria-live="polite">
          <p className="aprofundar__field">{focused.label}</p>
          {focused.hint ? (
            <p className="aprofundar__tip">{focused.hint}</p>
          ) : (
            <p className="muted">Este campo não tem dica.</p>
          )}
        </div>
      ) : (
        <p className="muted" aria-live="polite">Clique em um campo para ver a dica dele aqui.</p>
      )}
    </section>
  );
}
