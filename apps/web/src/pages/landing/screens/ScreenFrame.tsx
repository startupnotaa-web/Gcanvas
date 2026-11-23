import type { ReactNode } from 'react';

type Props = {
  /** Último trecho do caminho exibido na barra: "gcanvas / {projeto} / {path}". */
  path: string;
  project: string;
  /** Descrição para leitores de tela (o conteúdo interno é decorativo). */
  label: string;
  children: ReactNode;
  className?: string;
  /** A réplica tem controles de verdade (ex.: os modos do Mentor): vira um grupo, não uma imagem. */
  interactive?: boolean;
};

/**
 * Moldura comum das réplicas de tela do app. É uma imagem para leitores de
 * tela (role="img"), e o conteúdo interno é HTML de verdade para o vídeo e a
 * landing reaproveitarem sem screenshots. Com `interactive`, é um grupo: o
 * conteúdo e os botões ficam acessíveis.
 */
export function ScreenFrame({ path, project, label, children, className = '', interactive = false }: Props) {
  return (
    <div className={`sc ${className}`.trim()} role={interactive ? 'group' : 'img'} aria-label={label}>
      <div className="sc-inner">
        <div className="sc-bar">
          <span className="sc-crumb">
            gcanvas / {project} / {path}
          </span>
          <span className="sc-tag">Exemplo ilustrativo</span>
        </div>
        <div className="sc-body">{children}</div>
      </div>
    </div>
  );
}
