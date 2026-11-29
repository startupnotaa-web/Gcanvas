import { useMemo, useState } from 'react';
import { GLOSSARIO_COMPLETO, type TermoComTema } from '@gcanvas/shared';

/** Glossário completo, com busca e agrupamento por tema. Cada termo em ordem alfabética dentro do seu tema. */
export function GlossarioPagina() {
  const [busca, setBusca] = useState('');

  const grupos = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const filtrados = GLOSSARIO_COMPLETO.filter(
      (t) => q === '' || `${t.termo} ${t.definicao}`.toLowerCase().includes(q),
    );
    const porTema = new Map<string, TermoComTema[]>();
    for (const t of filtrados) {
      porTema.set(t.tema, [...(porTema.get(t.tema) ?? []), t]);
    }
    return [...porTema.entries()].map(([tema, termos]) => ({
      tema,
      termos: termos.sort((a, b) => a.termo.localeCompare(b.termo, 'pt-BR')),
    }));
  }, [busca]);

  return (
    <div className="glossario-pagina">
      <h1>Glossário</h1>
      <p className="muted">
        Termos de propriedade industrial, inovação e tributos, e de captação. Não é aconselhamento jurídico nem contábil:
        consulte um advogado, um contador ou o NIT da sua instituição antes de decidir.
      </p>
      <label className="glossario-pagina__busca">
        <span className="sr-only">Buscar termo</span>
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar termo ou definição"
        />
      </label>

      {grupos.length === 0 && <p className="muted">Nenhum termo encontrado para essa busca.</p>}

      {grupos.map((g) => (
        <section key={g.tema} className="glossario-investidor" aria-labelledby={`glossario-tema-${g.tema}`}>
          <h2 id={`glossario-tema-${g.tema}`}>{g.tema}</h2>
          <dl className="glossario-investidor__lista">
            {g.termos.map((t) => (
              <div key={t.termo} className="glossario-investidor__item">
                <dt>{t.termo}</dt>
                <dd>
                  {t.definicao}
                  {t.formula && <span className="glossario-investidor__formula"> Fórmula: {t.formula}.</span>}
                  {t.fonte && <span className="glossario-investidor__fonte"> Fonte: {t.fonte}.</span>}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
