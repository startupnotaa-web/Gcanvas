import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Destaca o card (contorno em tinta). Antes "isFocused". */
  isFocused?: boolean;
  plain?: boolean;
}

/** Superfície com cantos retos, separada por --rule e --paper-2. Sem sombra. */
export function Card({ children, className = '', isFocused, plain, ...props }: CardProps) {
  const cls = ['card', plain ? 'card--plain' : '', isFocused ? 'card--selected' : '', className]
    .filter(Boolean)
    .join(' ');
  return (
    <div className={cls} {...props}>
      {children}
    </div>
  );
}
