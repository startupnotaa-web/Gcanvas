import { z } from 'zod';
export declare const createProjectSchema: z.ZodObject<{
    nome: z.ZodString;
    setor: z.ZodString;
    estagio: z.ZodString;
    objetivo: z.ZodString;
}, "strip", z.ZodTypeAny, {
    nome: string;
    setor: string;
    estagio: string;
    objetivo: string;
}, {
    nome: string;
    setor: string;
    estagio: string;
    objetivo: string;
}>;
export declare const updateProjectSchema: z.ZodObject<{
    nome: z.ZodOptional<z.ZodString>;
    setor: z.ZodOptional<z.ZodString>;
    estagio: z.ZodOptional<z.ZodString>;
    objetivo: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    nome?: string | undefined;
    setor?: string | undefined;
    estagio?: string | undefined;
    objetivo?: string | undefined;
}, {
    nome?: string | undefined;
    setor?: string | undefined;
    estagio?: string | undefined;
    objetivo?: string | undefined;
}>;
export declare const updateModuleDataSchema: z.ZodObject<{
    campos: z.ZodRecord<z.ZodString, z.ZodAny>;
    pct_completo: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    campos: Record<string, any>;
    pct_completo?: number | undefined;
}, {
    campos: Record<string, any>;
    pct_completo?: number | undefined;
}>;
export type CreateProjectRequest = z.infer<typeof createProjectSchema>;
export type UpdateProjectRequest = z.infer<typeof updateProjectSchema>;
export type UpdateModuleDataRequest = z.infer<typeof updateModuleDataSchema>;
