import { Outlet, NavLink } from 'react-router-dom';
import { User, Building2, Globe, Shield, Bell, CreditCard, Lock, Sliders } from 'lucide-react';

const MENU_ITEMS = [
  { path: 'perfil', label: 'Perfil', icon: User },
  { path: 'empresa', label: 'Empresa', icon: Building2 },
  { path: 'social', label: 'Redes Sociais', icon: Globe },
  { path: 'seguranca', label: 'Segurança', icon: Shield },
  { path: 'notificacoes', label: 'Notificações', icon: Bell },
  { path: 'plano', label: 'Plano', icon: CreditCard },
  { path: 'privacidade', label: 'Privacidade', icon: Lock },
  { path: 'avancado', label: 'Avançado', icon: Sliders },
];

export function SettingsLayout() {
  return (
    <div style={{ display: 'flex', gap: '32px', padding: '32px', maxWidth: '1200px', margin: '0 auto', height: '100%' }}>
      <aside style={{ width: '250px', flexShrink: 0 }}>
        <h1 style={{ fontSize: '24px', fontWeight: 500, marginBottom: '24px', color: 'var(--text-1)' }}>
          Configurações
        </h1>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {MENU_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 16px',
                borderRadius: '8px',
                textDecoration: 'none',
                fontSize: '14px',
                fontWeight: isActive ? 500 : 400,
                color: isActive ? 'var(--black)' : 'var(--text-2)',
                background: isActive ? 'var(--ac)' : 'transparent',
                transition: 'all 0.2s ease'
              })}
            >
              <item.icon size={16} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      
      <main style={{ 
        flex: 1, 
        background: 'var(--su)', 
        borderRadius: '12px', 
        border: '1px solid var(--border-1)',
        padding: '32px',
        overflowY: 'auto'
      }}>
        <Outlet />
      </main>
    </div>
  );
}
