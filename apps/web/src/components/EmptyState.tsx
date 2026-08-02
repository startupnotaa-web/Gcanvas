import React from 'react';
import { Logo } from './Logo';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 32px', textAlign: 'center', position: 'relative', minHeight: '300px' }}>
      <div style={{ position: 'absolute', opacity: 0.03, pointerEvents: 'none', zIndex: 0, top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
        <Logo variant="mark" size={300} color="var(--text-1)" />
      </div>
      <div style={{ zIndex: 1, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h2 style={{ marginBottom: '12px', color: 'var(--text-1)' }}>{title}</h2>
        <p style={{ color: 'var(--text-3)', marginBottom: '32px', maxWidth: 400, fontSize: '12px' }}>{description}</p>
        {action}
      </div>
    </div>
  );
}
