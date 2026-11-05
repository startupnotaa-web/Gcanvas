import { Link } from 'react-router-dom';
import { Badge } from '../../components/Badge';
import { buttonClass } from '../../components/Button';
import { routes } from '../../lib/routes';

/** Seção de Ajustes que ainda não existe. Diz isso, sem prometer data e sem deixar campos que não salvam. */
export function SoonPage({ title }: { title: string }) {
  return (
    <section className="stack" aria-labelledby="ajuste-titulo">
      <div className="cluster">
        <h2 id="ajuste-titulo">{title}</h2>
        <Badge variant="soon">em breve</Badge>
      </div>
      <p className="empty__text">
        Esta seção ainda não existe, então não há nada para configurar aqui. Seus projetos e sua conta não são afetados.
      </p>
      <div>
        <Link to={routes.configuracoes('perfil')} className={buttonClass('secondary')}>Voltar ao perfil</Link>
      </div>
    </section>
  );
}
