import React from 'react';

/** Campos da avaliação estratégica (FOFA) em duas colunas (uma no celular). */
export function SwotGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid-2 swot-grid fields-aligned">{children}</div>;
}
