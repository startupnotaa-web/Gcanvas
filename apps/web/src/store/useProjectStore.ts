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
  setProjectId: (id: string) => void;
  loadProject: (id: string) => Promise<void>;
  updateField: (modulo: string, field: string, value: any, totalFields: number) => void;
}

// Map of debounce timers
const debounceTimers: Record<string, ReturnType<typeof setTimeout>> = {};

export const useProjectStore = create<ProjectState>((set, get) => ({
  projectId: null,
  projectName: null,
  modules: {},
  saveStatus: 'idle',

  setProjectId: (id: string) => set({ projectId: id, projectName: null, modules: {}, saveStatus: 'idle' }),

  loadProject: async (id: string) => {
    try {
      const response = await api.get(`/projects/${id}`);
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

      set({ projectId: id, projectName: project.nome, modules: modulesMap, saveStatus: 'idle' });
    } catch (error) {
      console.error('Failed to load project', error);
      set({ saveStatus: 'error' });
    }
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

    debounceTimers[modulo] = setTimeout(async () => {
      try {
        await api.put(`/projects/${projectId}/modules/${modulo}`, newModuleData);
        set({ saveStatus: 'saved' });
        // Clear saved status after a while
        setTimeout(() => set((state) => (state.saveStatus === 'saved' ? { saveStatus: 'idle' } : state)), 2000);
      } catch (error) {
        console.error('Failed to autosave', error);
        set({ saveStatus: 'error' });
        // We could implement rollback here, but for now we'll just indicate error
      }
    }, 800);
  }
}));
