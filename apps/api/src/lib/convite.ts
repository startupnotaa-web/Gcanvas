import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Token do link de convite de um projeto. É um HMAC do id do convite com um segredo do servidor:
 * não precisa de coluna nova no banco, não se adivinha e deixa de valer quando o convite é aceito
 * ou removido (a rota confere o estado do convite).
 */
export function tokenConvite(memberId: string, segredo: string): string {
  return createHmac('sha256', segredo).update(`convite:${memberId}`).digest('base64url');
}

export function tokenValido(memberId: string, token: unknown, segredo: string): boolean {
  if (typeof token !== 'string' || !token) return false;
  const esperado = Buffer.from(tokenConvite(memberId, segredo));
  const recebido = Buffer.from(token);
  return esperado.length === recebido.length && timingSafeEqual(esperado, recebido);
}

/** Papéis que o dono pode dar num convite. Dono não se transfere por convite. */
export const PAPEIS_CONVITE = ['MENTOR', 'VIEWER', 'EDITOR'] as const;
export type PapelConvite = (typeof PAPEIS_CONVITE)[number];
