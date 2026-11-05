import { createContext, useContext } from 'react';

/** Campo em foco, para o painel Aprofundar acompanhar o que o aluno está escrevendo. */
export interface FocusedField {
  id: string;
  label: string;
  hint?: string;
  /** Texto atual do campo, para a pergunta da IA. Atualizado a cada tecla. */
  value: string;
}

export interface FieldInfo {
  label: string;
  filled: boolean;
}

/** Ações estáveis: o Field usa só isto, então não re-renderiza quando o painel muda. */
export interface ModuleFocusActions {
  focusField: (field: FocusedField) => void;
  registerField: (id: string, info: FieldInfo) => void;
  unregisterField: (id: string) => void;
}

export const ModuleFocusContext = createContext<ModuleFocusActions | null>(null);

export function useModuleFocus() {
  return useContext(ModuleFocusContext);
}
