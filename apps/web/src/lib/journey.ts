import { useEffect, useState } from 'react';
import { api } from './api';
import { useProjectStore } from '../store/useProjectStore';
import { buildSteps, type StepProgress } from './journeyCore';

export * from './journeyCore';

// Cache simples por projeto: o menu e a página do projeto compartilham a mesma contagem.
const pitchCache = new Map<string, number>();

/** Quantos pitches o projeto tem. null enquanto carrega ou se a chamada falhar. */
function usePitchCount(projectId: string | undefined) {
  const [count, setCount] = useState<number | null>(projectId ? pitchCache.get(projectId) ?? null : null);
  useEffect(() => {
    if (!projectId) return;
    let alive = true;
    api
      .get(`/projects/${projectId}/pitch`)
      .then((res) => {
        const n = Array.isArray(res.data) ? res.data.length : 0;
        pitchCache.set(projectId, n);
        if (alive) setCount(n);
      })
      .catch(() => {
        if (alive) setCount(pitchCache.get(projectId) ?? null);
      });
    return () => {
      alive = false;
    };
  }, [projectId]);
  return count;
}


// ── Módulo concluído nesta sessão: dispara o preenchimento animado do quadro ──
const KEY = (projectId: string) => `gc:concluidos:${projectId}`;

export function markCompleted(projectId: string, moduleId: string) {
  try {
    const list = new Set<string>(JSON.parse(sessionStorage.getItem(KEY(projectId)) || '[]'));
    list.add(moduleId);
    sessionStorage.setItem(KEY(projectId), JSON.stringify([...list]));
  } catch {
    /* sessionStorage pode estar bloqueado: a animação só deixa de tocar. */
  }
}

/** Lê e limpa os módulos concluídos nesta sessão. */
export function consumeCompleted(projectId: string): string[] {
  try {
    const list = JSON.parse(sessionStorage.getItem(KEY(projectId)) || '[]') as string[];
    sessionStorage.removeItem(KEY(projectId));
    return list;
  } catch {
    return [];
  }
}

/** Progresso de cada etapa e item do projeto, a partir do que já está no store. */
export function useJourney(projectId: string | undefined): StepProgress[] {
  const modules = useProjectStore((s) => s.modules);
  const pitchCount = usePitchCount(projectId);
  return buildSteps(modules, pitchCount);
}
