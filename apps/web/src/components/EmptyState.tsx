import React from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  cover?: React.ReactNode;
  action?: React.ReactNode;
}

/** Estado vazio = o que é + por que está vazio + como começar (a ação). */
export function EmptyState({ title, description, icon, cover, action }: EmptyStateProps) {
  return (
    <div className="empty">
      {cover}
      {icon && <div className="empty__icon" aria-hidden="true">{icon}</div>}
      <h2 className="empty__title">{title}</h2>
      <p className="empty__text">{description}</p>
      {action && <div className="empty__action">{action}</div>}
    </div>
  );
}
