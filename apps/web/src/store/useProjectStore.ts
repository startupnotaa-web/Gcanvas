import { create } from 'zustand';
import { api } from '../lib/api';

export interface ModuleData {
  campos: Record<string, any>;
  pct_completo: number;
}

interface ProjectState {
  projectId: string | null;
  projectName: string | null;
  modules: Record<string, ModuleData>;
  /** Papel de quem abriu o projeto. MENTOR e VIEWER só leem: nada é alterado nem salvo. */
  meuPapel: 'OWNER' | 'EDITOR' | 'VIEWER' | 'MENTOR' | null;
  somenteLeitura: boolean;
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
  loadError: string | null;
  /** Por que o último salvamento falhou: sem conexão (rede) ou recusado pelo servidor. */
  saveErrorKind: 'network' | 'server' | null;
  /** Repete o último salvamento que falhou. O texto digitado continua no campo. */
  retrySave: () => Promise<void>;
  setProjectId: (id: string) => void;
  loadProject: (id: string, attempt?: number) => Promise<void>;
  updateField: (modulo: string, field: string, value: any, totalFields: number) => void;
  /** Grava vários campos de uma vez, com o % concluído calculado pela tela (módulos com estrutura própria). */
  updateFields: (modulo: string, campos: Record<string, any>, pctCompleto: number) => void;
}

// Map of debounce timers
const debounceTimers: Record<string, ReturnType<typeof setTimeout>> = {};

// Último salvamento que falhou, para "Tentar de novo".
let failedSave: { projectId: string; modulo: string; data: ModuleData } | null = null;

async function putModule(
  set: (partial: Partial<ProjectState> | ((s: ProjectState) => Partial<ProjectState> | ProjectState)) => void,
  projectId: string,
  modulo: string,
  data: ModuleData,
) {
  try {
    await api.put(`/projects/${projectId}/modules/${modulo}`, data);
    failedSave = null;
    set({ saveStatus: 'saved', saveErrorKind: null });
    // Clear saved status after a while
    setTimeout(() => set((state) => (state.saveStatus === 'saved' ? { saveStatus: 'idle' } : state)), 2000);
  } catch (error: any) {
    console.error('Failed to autosave', error);
    failedSave = { projectId, modulo, data };
    set({ saveStatus: 'error', saveErrorKind: error?.response ? 'server' : 'network' });
  }
}

// Abort controller para chamadas de loadProject
let currentAbortController: AbortController | null = null;

export const useProjectStore = create<ProjectState>((set, get) => ({
  projectId: null,
  projectName: null,
  modules: {},
  meuPapel: null,
  somenteLeitura: false,
  saveStatus: 'idle',
  loadError: null,
  saveErrorKind: null,

  retrySave: async () => {
    if (!failedSave) return;
    const { projectId, modulo, data } = failedSave;
    set({ saveStatus: 'saving', saveErrorKind: null });
    await putModule(set, projectId, modulo, data);
  },

  setProjectId: (id: string) => set({ projectId: id, projectName: null, modules: {}, meuPapel: null, somenteLeitura: false, saveStatus: 'idle', loadError: null, saveErrorKind: null }),

  loadProject: async (id: string, attempt = 1) => {
    try {
      if (attempt === 1) {
        if (currentAbortController) {
          currentAbortController.abort();
        }
        currentAbortController = new AbortController();
        set({ loadError: null });
      }
      
      const response = await api.get(`/projects/${id}`, {
        signal: currentAbortController?.signal
      });
      const project = response.data;
      
      const modulesMap: Record<string, ModuleData> = {};
      if (project.modules && Array.isArray(project.modules)) {
        project.modules.forEach((mod: any) => {
          modulesMap[mod.modulo] = {
            campos: mod.campos || {},
            pct_completo: mod.pct_completo || 0,
          };
        });
      }

      const meuPapel = project.meu_papel ?? null;
      set({
        projectId: id, projectName: project.nome, modules: modulesMap, saveStatus: 'idle', loadError: null,
        meuPapel, somenteLeitura: meuPapel === 'MENTOR' || meuPapel === 'VIEWER',
      });
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.message === 'canceled') {
        return; // Ignora erros de cancelamento (requisição abortada)
      }
      console.error(`Failed to load project (attempt ${attempt})`, error);
      if (attempt < 2) {
        setTimeout(() => get().loadProject(id, attempt + 1), 2000);
      } else {
        set({ saveStatus: 'error', loadError: 'Não foi possível carregar o projeto. Ocorreu um erro.' });
      }
    }
  },

  updateFields: (modulo: string, campos: Record<string, any>, pctCompleto: number) => {
    const { projectId, modules, somenteLeitura } = get();
    if (!projectId || somenteLeitura) return;
    const currentModule = modules[modulo] || { campos: {}, pct_completo: 0 };
    const newModuleData = {
      campos: { ...currentModule.campos, ...campos },
      pct_completo: Math.max(0, Math.min(100, Math.round(pctCompleto))),
    };
    set((state) => ({ modules: { ...state.modules, [modulo]: newModuleData }, saveStatus: 'saving' }));
    if (debounceTimers[modulo]) clearTimeout(debounceTimers[modulo]);
    debounceTimers[modulo] = setTimeout(() => {
      void putModule(set, projectId, modulo, newModuleData);
    }, 800);
  },

  updateField: (modulo: string, field: string, value: any, totalFields: number) => {
    const { projectId, modules, somenteLeitura } = get();
    if (!projectId || somenteLeitura) return;

    const currentModule = modules[modulo] || { campos: {}, pct_completo: 0 };
    const newCampos = { ...currentModule.campos, [field]: value };
    
    // Calculate new pct_completo
    const filledFields = Object.keys(newCampos).filter(k => {
      const val = newCampos[k];
      if (typeof val === 'string') return val.trim().length > 0;
      if (Array.isArray(val)) return val.length > 0;
      return val !== null && val !== undefined;
    }).length;
    
    const newPct = totalFields > 0 ? Math.round((filledFields / totalFields) * 100) : 0;

    const newModuleData = { campos: newCampos, pct_completo: Math.min(100, newPct) };

    // Optimistic update
    set((state) => ({
      modules: {
        ...state.modules,
        [modulo]: newModuleData
      },
      saveStatus: 'saving'
    }));

    // Debounced API call (800ms)
    if (debounceTimers[modulo]) {
      clearTimeout(debounceTimers[modulo]);
    }

    debounceTimers[modulo] = setTimeout(() => {
      void putModule(set, projectId, modulo, newModuleData);
    }, 800);
  }
}));
