/** Para onde voltar depois do login (ex.: um link de convite aberto sem sessão). */
const CHAVE = 'gcanvas-depois-do-login';

export function guardarDestino(caminho: string) {
  try {
    if (caminho.startsWith('/') && !caminho.startsWith('//')) sessionStorage.setItem(CHAVE, caminho);
  } catch {
    /* sem armazenamento: depois do login a pessoa cai no painel */
  }
}

/** Devolve e apaga o destino guardado, se houver. */
export function tomarDestino(): string | null {
  try {
    const v = sessionStorage.getItem(CHAVE);
    sessionStorage.removeItem(CHAVE);
    return v && v.startsWith('/') && !v.startsWith('//') ? v : null;
  } catch {
    return null;
  }
}

/** Olha o destino guardado sem apagar. */
export function verDestino(): string | null {
  try {
    const v = sessionStorage.getItem(CHAVE);
    return v && v.startsWith('/') && !v.startsWith('//') ? v : null;
  } catch {
    return null;
  }
}
