import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';

interface AuthShellProps {
  title: string;
  lede?: string;
  center?: boolean;
  children: ReactNode;
}

/** Casca das telas de entrada: logotipo, título de página e o conteúdo. */
export function AuthShell({ title, lede, center, children }: AuthShellProps) {
  return (
    <div className="app auth">
      <main className={`auth__box ${center ? 'auth__center' : ''}`}>
        <Link to="/" className="auth__brand" aria-label="G-Canvas, voltar ao início">
          <Logo variant="full" size={26} color="gradient" />
        </Link>
        <div className="stack stack--sm">
          <h1 className="auth__title">{title}</h1>
          {lede && <p className="auth__lede">{lede}</p>}
        </div>
        {children}
      </main>
    </div>
  );
}
