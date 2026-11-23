import type { ReactNode } from 'react';

interface PageLayoutProps {
  /** Título da página (Syne 800). */
  title: string;
  lede?: ReactNode;
  actions?: ReactNode;
  /** Controles que fazem parte do cabeçalho, abaixo da frase de contexto (ex.: o modo do Mentor). */
  meta?: ReactNode;
  /** Número da etapa da jornada (1 a 5): pinta o cabeçalho com o tom da etapa. */
  stage?: number;
  children: ReactNode;
}

/** Cabeçalho padrão das páginas fora de módulo: título, uma frase de contexto e as ações. */
export function PageLayout({ title, lede, actions, meta, stage, children }: PageLayoutProps) {
  return (
    <>
      <div className="page-head" data-stage={stage}>
        <div className="page-head__text">
          <h1>{title}</h1>
          {lede && <p className="page-head__lede">{lede}</p>}
          {meta}
        </div>
        {actions && <div className="cluster">{actions}</div>}
      </div>
      {children}
    </>
  );
}
