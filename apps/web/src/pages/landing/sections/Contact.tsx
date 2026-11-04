import { useState, type FormEvent } from 'react';

/**
 * TODO(leads): trocar o mailto por POST /api/leads quando o backend tiver o endpoint
 * (e a API de produção estiver de pé; ver ANALISE_PROJETO.md, INF-01). O corpo do e-mail
 * já usa os mesmos cinco campos que o endpoint deve receber:
 * { nome, instituicao, cargo, email, alunos }.
 */
const CONTACT_EMAIL = 'contato@gcanvas.app';

export function Contact() {
  const [sent, setSent] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? '').trim();
    const subject = `G-Canvas para ${v('instituicao')}`;
    const body = [
      'Olá! Quero levar o G-Canvas para a minha instituição.',
      '',
      `Nome: ${v('nome')}`,
      `Instituição: ${v('instituicao')}`,
      `Cargo: ${v('cargo')}`,
      `E-mail: ${v('email')}`,
      `Número de alunos: ${v('alunos')}`,
    ].join('\n');
    setSent(true);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section className="gl-section gl-section--paper2 gl-section--center" id="contato" aria-labelledby="contato-title">
      <div className="gl-container">
        <h2 id="contato-title" className="gl-h2">
          Leve o <span className="gl-nowrap">G-Canvas</span> para a sua instituição
        </h2>
        <p className="gl-lede">
          Preencha os dados abaixo. Ao enviar, abrimos o seu aplicativo de e-mail com a mensagem pronta
          para {CONTACT_EMAIL}.
        </p>

        <form className="gl-form" onSubmit={onSubmit} aria-describedby={sent ? 'contato-status' : undefined}>
          <div className="gl-field">
            <label htmlFor="f-nome">Nome</label>
            <input id="f-nome" name="nome" className="gl-input" type="text" autoComplete="name" required />
          </div>
          <div className="gl-field">
            <label htmlFor="f-cargo">Cargo</label>
            <input id="f-cargo" name="cargo" className="gl-input" type="text" autoComplete="organization-title" required />
          </div>
          <div className="gl-field gl-field--wide">
            <label htmlFor="f-inst">Instituição</label>
            <input id="f-inst" name="instituicao" className="gl-input" type="text" autoComplete="organization" required />
          </div>
          <div className="gl-field">
            <label htmlFor="f-email">E-mail</label>
            <input id="f-email" name="email" className="gl-input" type="email" autoComplete="email" required />
          </div>
          <div className="gl-field">
            <label htmlFor="f-alunos">Número de alunos</label>
            <input id="f-alunos" name="alunos" className="gl-input" type="number" inputMode="numeric" min={1} step={1} required />
          </div>

          <button type="submit" className="gl-btn gl-btn--primary gl-form__submit">
            Enviar por e-mail
          </button>

          <p id="contato-status" className="gl-form__status" role="status" aria-live="polite">
            {sent && (
              <>
                Abrimos o seu aplicativo de e-mail. Se nada abriu, escreva para{' '}
                <a className="gl-link" href={`mailto:${CONTACT_EMAIL}`}>
                  {CONTACT_EMAIL}
                </a>
                .
              </>
            )}
          </p>
        </form>
      </div>
    </section>
  );
}
