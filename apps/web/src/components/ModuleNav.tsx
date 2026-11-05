import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { routes } from '../lib/routes';
import { buttonClass } from './Button';
import type { JourneyItem } from '../lib/journey';

interface ModuleNavProps {
  projectId: string;
  prev?: JourneyItem;
  next?: JourneyItem;
}

/** Rodapé do módulo: "Anterior" e "Salvar e continuar". O salvamento é automático; o botão leva ao próximo passo da jornada. */
export function ModuleNav({ projectId, prev, next }: ModuleNavProps) {
  const navigate = useNavigate();

  // Atalho de teclado: Alt + ← / →
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      if (e.key === 'ArrowLeft' && prev) navigate(prev.to(projectId));
      if (e.key === 'ArrowRight' && next) navigate(next.to(projectId));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [projectId, prev, next, navigate]);

  return (
    <nav className="module__foot" aria-label="Passos do módulo">
      {prev ? (
        <Link to={prev.to(projectId)} className={buttonClass('secondary')} aria-label={`Anterior: ${prev.name}`}>
          <ArrowLeft size={18} aria-hidden="true" /> Anterior
        </Link>
      ) : (
        <Link to={routes.projeto(projectId)} className={buttonClass('secondary')}>
          <ArrowLeft size={18} aria-hidden="true" /> Voltar ao quadro
        </Link>
      )}
      {next && (
        <Link to={next.to(projectId)} className={buttonClass('primary')} aria-label={`Salvar e continuar para ${next.name}`}>
          Salvar e continuar <ArrowRight size={18} aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}
