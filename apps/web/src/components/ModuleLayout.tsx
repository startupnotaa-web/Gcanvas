import React, { useState } from 'react';
import { Button } from './Button';
import { ModuleNav } from './ModuleNav';
import { TrailPanel } from './TrailPanel';
import { useProjectStore } from '../store/useProjectStore';
import { ProgressHex } from './ProgressHex';
import { MessageSquare } from 'lucide-react';
import { CommentsDrawer } from './CommentsDrawer';

interface ModuleLayoutProps {
  projectId: string;
  moduleId: string;
  moduleName: string;
  icon: string;
  color: string;
  framework: string;
  bannerText: string;
  onSocraticGlobal?: () => void;
  prevModule?: { id: string; name: string };
  nextModule?: { id: string; name: string };
  basePath?: string;
  children: React.ReactNode;
}

export function ModuleLayout({
  projectId,
  moduleId,
  moduleName,
  icon,
  color,
  framework,
  bannerText,
  onSocraticGlobal,
  prevModule,
  nextModule,
  basePath = 'canvas',
  children
}: ModuleLayoutProps) {
  const [trailOpen, setTrailOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const store = useProjectStore();
  const saveStatus = store.saveStatus;
  const pctCompleto = store.modules[moduleId]?.pct_completo || 0;

  const storeProjectId = store.projectId;
  const loadProject = store.loadProject;
  const loadError = store.loadError;

  React.useEffect(() => {
    if (projectId && storeProjectId !== projectId && !loadError) {
      loadProject(projectId);
    }
  }, [projectId, storeProjectId, loadProject, loadError]);

  if (loadError) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px', gap: '16px' }}>
        <div className="text-error" style={{ fontSize: '18px', fontWeight: 'bold' }}>{loadError}</div>
        <Button onClick={() => loadProject(projectId)} variant="primary">
          Tentar novamente
        </Button>
      </div>
    );
  }

  if (projectId && storeProjectId !== projectId) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '64px' }}><div className="text-3">Sincronizando módulo...</div></div>;
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Cabeçalho */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ 
            width: '40px', height: '40px', 
            backgroundColor: 'var(--su)', border: `1px solid ${color}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color, fontSize: '18px',
            clipPath: 'polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)'
          }}>
            {icon}
          </div>
          <div>
            <h1 style={{ fontSize: '24px', margin: 0 }}>{moduleName}</h1>
            <div style={{ fontSize: '10px', color: 'var(--text-3)', marginTop: '4px' }}>
              {saveStatus === 'saving' ? 'Salvando...' : saveStatus === 'saved' ? 'Salvo' : ''}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '16px', fontWeight: 'bold', color }}>{pctCompleto}%</div>
            <div style={{ fontSize: '10px', color: 'var(--text-3)', textTransform: 'uppercase' }}>Completo</div>
          </div>
          <ProgressHex progress={pctCompleto} color={color} size={40} />
        </div>
      </div>

      {/* Banner */}
      <div style={{ 
        backgroundColor: 'rgba(255,255,255,0.03)', 
        borderLeft: `3px solid ${color}`,
        padding: '16px', 
        marginBottom: '32px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '10px', color, textTransform: 'uppercase', letterSpacing: '1px' }}>
            Framework: {framework}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button variant="ghost" style={{ borderColor: 'var(--border-2)', color: 'var(--text-2)' }} onClick={() => setCommentsOpen(true)}>
              <MessageSquare size={16} style={{ marginRight: '6px' }} />
              Comentários
            </Button>
            {onSocraticGlobal && (
              <Button variant="ghost" style={{ borderColor: color, color }} onClick={onSocraticGlobal}>
                ◈ Socrática
              </Button>
            )}
          </div>
        </div>
        <div style={{ fontSize: '12px', lineHeight: '1.5', color: 'var(--text-1)' }}>
          {bannerText}
        </div>
      </div>

      {/* Campos */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {children}
      </div>

      {/* Navegação */}
      <ModuleNav 
        projectId={projectId} 
        prevModule={prevModule} 
        nextModule={nextModule} 
        onOpenTrail={() => setTrailOpen(true)}
        basePath={basePath}
      />

      <TrailPanel 
        moduloId={moduleId} 
        isOpen={trailOpen} 
        onClose={() => setTrailOpen(false)} 
      />

      <CommentsDrawer
        projectId={projectId}
        isOpen={commentsOpen}
        onClose={() => setCommentsOpen(false)}
        currentModule={moduleId}
      />
    </div>
  );
}
