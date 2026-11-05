import React from 'react';

/** Campos do modelo de negócio em duas colunas (uma no celular). */
export function BmcGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid-2">{children}</div>;
}
