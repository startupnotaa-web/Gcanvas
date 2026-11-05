import { Link } from 'react-router-dom';
import { routes } from '../lib/routes';
import { buttonClass } from './Button';
import { PageLayout } from './PageLayout';

/** 404: o que aconteceu + como seguir. Funciona dentro e fora do painel. */
export function NotFound() {
  return (
    <div className="app">
      <div className="shell__content">
        <PageLayout title="Página não encontrada" lede="O endereço não existe ou foi movido. Volte para a lista de projetos e continue por lá.">
          <Link to={routes.projetos()} className={buttonClass('primary')}>Ir para Projetos</Link>
        </PageLayout>
      </div>
    </div>
  );
}
