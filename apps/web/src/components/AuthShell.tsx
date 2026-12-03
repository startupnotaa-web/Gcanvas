import type { ReactNode } from 'react';
import { AuthBackground } from './AuthBackground';
import '../styles/auth.css';

const landingHref = import.meta.env.DEV ? 'http://localhost:5180/' : '/';

interface AuthShellProps {
  title: string;
  lede?: string;
  step?: 1 | 2;
  accountLink?: ReactNode;
  center?: boolean;
  children: ReactNode;
}

/** Casca das telas de entrada: logotipo, título de página e o conteúdo. */
export function AuthShell({ title, lede, step, accountLink, center, children }: AuthShellProps) {
  return (
    <div className="app auth">
      <AuthBackground />
      <header className="auth__bar">
        <a href={landingHref} className="auth__brand" aria-label="gcanvas, voltar ao início">
          <img src="/img/lotransp1.png" alt="" width={2172} height={724} />
        </a>
        {accountLink && <p className="auth__foot">{accountLink}</p>}
      </header>
      <main className={`auth__box ${center ? 'auth__center' : ''}`}>
        <div className="auth__intro">
          {step && (
            <div className="auth__progress">
              <div className="auth__dots" data-step={step} aria-hidden="true">
                <span className="auth__dot" />
                <span className="auth__dot" />
                <span className="auth__dot auth__dot--active"><AuthBackground detail /></span>
              </div>
              <p className="auth__steps">Passo {step} de 2</p>
            </div>
          )}
          {!step && <h1 className="auth__title">{title}</h1>}
          {!step && lede && <p className="auth__lede">{lede}</p>}
        </div>
        {step ? (
          <div className="auth__step-stage">
            <div className="auth__intro">
              <h1 className="auth__title" tabIndex={-1}>{title}</h1>
              {lede && <p className="auth__lede">{lede}</p>}
            </div>
            {children}
          </div>
        ) : children}
        {accountLink && <p className="auth__foot auth__foot--bottom">{accountLink}</p>}
      </main>
    </div>
  );
}
