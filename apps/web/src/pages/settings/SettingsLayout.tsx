import { Outlet, NavLink } from 'react-router-dom';
import { Badge } from '../../components/Badge';
import { PageLayout } from '../../components/PageLayout';

/** `pronto`: a seção funciona. As demais aparecem com "em breve". */
const MENU_ITEMS = [
  { path: 'perfil', label: 'Perfil', pronto: true },
  { path: 'empresa', label: 'Empresa' },
  { path: 'social', label: 'Redes sociais' },
  { path: 'seguranca', label: 'Segurança' },
  { path: 'notificacoes', label: 'Notificações' },
  { path: 'plano', label: 'Plano' },
  { path: 'privacidade', label: 'Privacidade' },
  { path: 'avancado', label: 'Avançado' },
];

export function SettingsLayout() {
  return (
    <PageLayout title="Ajustes" lede="Dados da sua conta.">
      <div className="settings">
        <nav className="settings__nav" aria-label="Seções dos ajustes">
          <ul>
            {MENU_ITEMS.map((item) => (
              <li key={item.path}>
                <NavLink to={item.path} className="settings__link">
                  <span>{item.label}</span>
                  {!item.pronto && <Badge variant="soon">em breve</Badge>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="settings__content">
          <Outlet />
        </div>
      </div>
    </PageLayout>
  );
}
