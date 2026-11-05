import { useCallback } from 'react';
import { useProjectStore } from '../store/useProjectStore';

const EMPTY: Record<string, any> = {};

/**
 * Campos de um módulo e o setter. `total` é o número de campos do módulo:
 * o backend calcula o % concluído como preenchidos / total, então precisa bater com a tela.
 */
export function useModule(moduloId: string, total: number) {
  const campos = useProjectStore((s) => s.modules[moduloId]?.campos) ?? EMPTY;
  const updateField = useProjectStore((s) => s.updateField);
  const set = useCallback(
    (field: string, value: string) => updateField(moduloId, field, value, total),
    [updateField, moduloId, total],
  );
  return { campos, set };
}
