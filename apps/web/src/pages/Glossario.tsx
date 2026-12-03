import { useState } from 'react';
import { GLOSSARIO_COMPLETO, type TermoComTema } from '@gcanvas/shared';
import { PageLayout } from '../components/PageLayout';

const grupos = new Map<string, TermoComTema[]>();
for (const termo of GLOSSARIO_COMPLETO) {
  const grupo = grupos.get(termo.tema) ?? [];
  grupo.push(termo);
  grupos.set(termo.tema, grupo);
}
for (const grupo of grupos.values()) grupo.sort((a, b) => a.termo.localeCompare(b.termo, 'pt-BR'));

function normalizar(texto: string) {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR');
}

export function Glossario() {
  const [busca, setBusca] = useState('');
  const palavras = normalizar(busca.trim()).split(/\s+/).filter(Boolean);
  const resultados = [...grupos.entries()].map(([title, grupo]) => ({
    title,
    terms: grupo.filter(({ termo, definicao, formula }) => {
      const texto = normalizar([termo, definicao, formula].join(' '));
      return palavras.every((palavra) => texto.includes(palavra));
    }),
  })).filter((grupo) => grupo.terms.length > 0);

  return (
    <div className="glossario">
      <PageLayout
        title="Glossário"
        lede="Termos de propriedade industrial, inovação e tributos, e de captação. Não é aconselhamento jurídico nem contábil: consulte um advogado, um contador ou o NIT da sua instituição antes de decidir."
      >
        <div role="search" className="glossario__search">
          <label htmlFor="glossario-busca" className="sr-only">Buscar termo ou definição</label>
          <input
            id="glossario-busca"
            type="search"
            placeholder="Buscar termo ou definição"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
          />
        </div>

        {resultados.length === 0 && <p role="status" className="muted">Nenhum termo encontrado.</p>}

        {resultados.map(({ title, terms }) => (
          <section className="glossario__section" key={title}>
            <h2>{title}</h2>
            <dl>
              {terms.map(({ termo, definicao, formula, fonte }) => (
                <div className="glossario__entry" key={termo}>
                  <dt>{termo}</dt>
                  <dd>
                    <p>{definicao}</p>
                    {formula && <p>Fórmula: {formula}</p>}
                    {fonte && <p className="glossario__source">Fonte: {fonte}</p>}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </PageLayout>
    </div>
  );
}
