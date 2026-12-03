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
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
  loadError: string | null;
  /** Por que o último salvamento falhou: sem conexão (rede) ou recusado pelo servidor. */
  saveErrorKind: 'network' | 'server' | null;
  /** Repete o último salvamento que falhou. O texto digitado continua no campo. */
  retrySave: () => Promise<void>;
  setProjectId: (id: string) => void;
  loadProject: (id: string) => Promise<void>;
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

let activeLoad: { id: string; controller: AbortController; promise: Promise<void> } | null = null;

export const useProjectStore = create<ProjectState>((set, get) => ({
  projectId: null,
  projectName: null,
  modules: {},
  saveStatus: 'idle',
  loadError: null,
  saveErrorKind: null,

  retrySave: async () => {
    if (!failedSave) return;
    const { projectId, modulo, data } = failedSave;
    set({ saveStatus: 'saving', saveErrorKind: null });
    await putModule(set, projectId, modulo, data);
  },

  setProjectId: (id: string) => set({ projectId: id, projectName: null, modules: {}, saveStatus: 'idle', loadError: null, saveErrorKind: null }),

  loadProject: (id: string) => {
    if (activeLoad?.id === id) return activeLoad.promise;
    activeLoad?.controller.abort();
    const controller = new AbortController();

    const promise = (async () => {
      for (let attempt = 1; attempt <= 2 && !controller.signal.aborted; attempt += 1) {
        try {
          const { data: project } = await api.get(`/projects/${id}`, { signal: controller.signal });
          if (controller.signal.aborted) return;

          const modules: Record<string, ModuleData> = {};
          if (Array.isArray(project.modules)) {
            for (const mod of project.modules) {
              modules[mod.modulo] = { campos: mod.campos || {}, pct_completo: mod.pct_completo || 0 };
            }
          }

          set({ projectId: id, projectName: project.nome, modules, saveStatus: 'idle', loadError: null });
          return;
        } catch (error) {
          if (controller.signal.aborted) return;
          console.error(`Failed to load project (attempt ${attempt})`, error);
          if (attempt === 1) await new Promise((resolve) => setTimeout(resolve, 2000));
        }
      }
      if (!controller.signal.aborted) {
        set({ saveStatus: 'error', loadError: 'Não foi possível carregar o projeto. Ocorreu um erro.' });
      }
    })().finally(() => {
      if (activeLoad?.controller === controller) activeLoad = null;
    });

    activeLoad = { id, controller, promise };
    set({ loadError: null });
    return promise;
  },

  updateFields: (modulo: string, campos: Record<string, any>, pctCompleto: number) => {
    const { projectId, modules } = get();
    if (!projectId) return;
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
    const { projectId, modules } = get();
    if (!projectId) return;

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
