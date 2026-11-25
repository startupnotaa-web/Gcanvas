import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { guardarDestino } from '../lib/destino';
import { useAuthStore } from '../store/authStore';
import { HexLoader } from './HexLoader';

export function ProtectedRoute() {
  const { user, accessToken } = useAuthStore();
  const location = useLocation();
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    setIsHydrating(!useAuthStore.persist.hasHydrated());
    const unsub = useAuthStore.persist.onFinishHydration(() => setIsHydrating(false));
    return () => {
      unsub();
    };
  }, []);

  if (isHydrating) {
    return (
      <div className="app auth auth__center">
        <HexLoader size={40} label="Carregando sua sessão…" />
      </div>
    );
  }

  if (!user || !accessToken) {
    // Só links de convite voltam depois do login; o resto segue para o painel como antes.
    if (location.pathname.startsWith('/convite/')) guardarDestino(location.pathname + location.search);
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
