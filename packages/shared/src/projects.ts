import { z } from 'zod';

export const PROJECT_SECTORS = ['SaaS', 'E-commerce', 'Healthtech', 'Fintech', 'Edtech', 'Agtech', 'Hardware', 'Serviços', 'Outro'] as const;
export const PROJECT_STAGES = ['Ideacao', 'Validacao', 'Tracao', 'Crescimento', 'Escala'] as const;

export const createProjectSchema = z.object({
  nome: z.string().min(2, 'O nome do projeto deve ter pelo menos 2 caracteres'),
  setor: z.string().min(2, 'O setor é obrigatório'),
  estagio: z.string().min(2, 'O estágio é obrigatório'),
  objetivo: z.string().min(2, 'O objetivo é obrigatório'),
});

export const updateProjectSchema = createProjectSchema.partial();

export const updateModuleDataSchema = z.object({
  campos: z.record(z.any()),
  pct_completo: z.number().min(0).max(100).optional(),
});

export type CreateProjectRequest = z.infer<typeof createProjectSchema>;
export type UpdateProjectRequest = z.infer<typeof updateProjectSchema>;
export type UpdateModuleDataRequest = z.infer<typeof updateModuleDataSchema>;
