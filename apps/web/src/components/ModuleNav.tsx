import { useEffect } from 'react';
import { Button } from './Button';
import { useNavigate } from 'react-router-dom';
import { routes } from '../lib/routes';

interface ModuleNavProps {
  projectId: string;
  prevModule?: { id: string; name: string };
  nextModule?: { id: string; name: string };
  onOpenTrail: () => void;
  basePath?: string;
}

export function ModuleNav({ projectId, prevModule, nextModule, onOpenTrail, basePath = 'canvas' }: ModuleNavProps) {
  const navigate = useNavigate();

  const getRoute = (moduleId: string) => basePath === 'pn' ? routes.pn(projectId, moduleId) : routes.canvas(projectId, moduleId);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key === 'ArrowLeft' && prevModule) {
        navigate(getRoute(prevModule.id));
      }
      if (e.altKey && e.key === 'ArrowRight' && nextModule) {
        navigate(getRoute(nextModule.id));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [projectId, prevModule, nextModule, navigate, basePath]);

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: '32px',
      paddingTop: '24px',
      borderTop: '1px solid var(--border-1)'
    }}>
      <div>
        {prevModule && (
          <Button 
            variant="ghost" 
            onClick={() => navigate(getRoute(prevModule.id))}
          >
            ← {prevModule.name}
          </Button>
        )}
      </div>

      <Button variant="primary" onClick={onOpenTrail}>
        ◈ Trilha
      </Button>

      <div>
        {nextModule && (
          <Button 
            variant="ghost" 
            onClick={() => navigate(getRoute(nextModule.id))}
          >
            {nextModule.name} →
          </Button>
        )}
      </div>
    </div>
  );
}
