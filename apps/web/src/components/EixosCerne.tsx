import { progressoCerne } from '@gcanvas/shared';
import { useProjectStore } from '../store/useProjectStore';
import { findItem } from '../lib/journey';
import { ProgressBar } from './ProgressHex';

/**
 * Preenchimento do projeto em cada eixo do CERNE. É só o quanto dos módulos ligados a cada eixo já foi
 * preenchido: a maturidade vem das notas dos mentores (Modo Incubação), e a plataforma não dá nota.
 */
export function EixosCerne() {
  const modules = useProjectStore((s) => s.modules);
  const pcts = Object.fromEntries(Object.entries(modules).map(([k, v]) => [k, v.pct_completo]));
  const eixos = progressoCerne(pcts);

  return (
    <section className="eixos-cerne" aria-labelledby="eixos-cerne-titulo">
      <h2 id="eixos-cerne-titulo">Eixos CERNE</h2>
      <p className="muted">
        Quanto do projeto já está preenchido em cada eixo do modelo CERNE. Não é maturidade: ela só aparece com as notas dos mentores.
      </p>
      <ul className="eixos-cerne__lista">
        {eixos.map((e) => (
          <li key={e.eixo} className="eixos-cerne__item">
            <div className="eixos-cerne__linha">
              <span className="eixos-cerne__nome">{e.nome}</span>
              <span className="nav__pct">{e.pct}%</span>
            </div>
            <ProgressBar value={e.pct} label={`${e.nome}: ${e.pct}% preenchido`} />
            <p className="eixos-cerne__modulos">
              {e.modulos.map((m) => findItem(m)?.name ?? m).join(' · ')}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
