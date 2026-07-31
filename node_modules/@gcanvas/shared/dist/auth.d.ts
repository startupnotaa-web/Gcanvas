import { z } from 'zod';
import { UserPerfil } from './enums';
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    senha: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    senha: string;
}, {
    email: string;
    senha: string;
}>;
export declare const registerSchema: z.ZodObject<{
    nome: z.ZodString;
    email: z.ZodString;
    senha: z.ZodString;
    perfil: z.ZodNativeEnum<typeof UserPerfil>;
}, "strip", z.ZodTypeAny, {
    email: string;
    senha: string;
    nome: string;
    perfil: UserPerfil;
}, {
    email: string;
    senha: string;
    nome: string;
    perfil: UserPerfil;
}>;
export declare const refreshSchema: z.ZodObject<{
    refreshToken: z.ZodString;
}, "strip", z.ZodTypeAny, {
    refreshToken: string;
}, {
    refreshToken: string;
}>;
export type LoginRequest = z.infer<typeof loginSchema>;
export type RegisterRequest = z.infer<typeof registerSchema>;
export type RefreshRequest = z.infer<typeof refreshSchema>;
