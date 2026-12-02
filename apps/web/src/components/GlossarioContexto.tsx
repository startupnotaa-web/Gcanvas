import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { GLOSSARIO_COMPLETO, GLOSSARIO_MODULOS } from '@gcanvas/shared';
import { Drawer } from './Drawer';

interface GlossarioAcoes {
  abrir: (nome: string) => void;
}

const GlossarioCtx = createContext<GlossarioAcoes | null>(null);

/** Uma gaveta de termo única para o app inteiro. Os links de termo abrem a gaveta com a definição da fonte única. */
export function GlossarioProvider({ children }: { children: ReactNode }) {
  const [nome, setNome] = useState<string | null>(null);
  const abrir = useCallback((n: string) => setNome(n), []);
  const fechar = useCallback(() => setNome(null), []);
  const termo = nome ? GLOSSARIO_COMPLETO.find((t) => t.termo === nome) ?? null : null;
  const acoes = useMemo(() => ({ abrir }), [abrir]);

  return (
    <GlossarioCtx.Provider value={acoes}>
      {children}
      <Drawer open={termo !== null} onClose={fechar} title={termo?.termo ?? 'Termo'} side="right">
        {termo && (
          <>
            <p className="muted">{termo.tema}</p>
            <p>{termo.definicao}</p>
            {termo.formula && <p><strong>Fórmula:</strong> {termo.formula}</p>}
            {termo.fonte && <p className="muted">Fonte: {termo.fonte}</p>}
            <p><Link to="/app/glossario" onClick={fechar}>Ver o glossário completo</Link></p>
          </>
        )}
      </Drawer>
    </GlossarioCtx.Provider>
  );
}

/** Termo clicável. Fora do provider, mostra só o texto. */
export function TermoLink({ nome, children }: { nome: string; children?: ReactNode }) {
  const ctx = useContext(GlossarioCtx);
  if (!ctx) return <>{children ?? nome}</>;
  return (
    <button type="button" className="glossario-termo" onClick={() => ctx.abrir(nome)}>
      {children ?? nome}
    </button>
  );
}

function escapar(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Troca, no texto, os termos do módulo por links de termo. Só casa palavras inteiras, com a mesma grafia. */
export function TextoComTermos({ texto, moduleId }: { texto: string; moduleId: string }) {
  const nomes = [...(GLOSSARIO_MODULOS[moduleId] ?? [])].sort((a, b) => b.length - a.length);
  if (nomes.length === 0) return <>{texto}</>;
  const padrao = new RegExp(`(?<!\\p{L})(${nomes.map(escapar).join('|')})(?!\\p{L})`, 'u');
  return (
    <>
      {texto.split(padrao).map((parte, i) =>
        nomes.includes(parte) ? <TermoLink key={i} nome={parte} /> : <span key={i}>{parte}</span>,
      )}
    </>
  );
}
