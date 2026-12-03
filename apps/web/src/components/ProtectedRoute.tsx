import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LatticeLoader } from './LatticeLoader';

export function ProtectedRoute() {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const [isHydrating, setIsHydrating] = useState(() => !useAuthStore.persist.hasHydrated());

  useEffect(() => {
    setIsHydrating(!useAuthStore.persist.hasHydrated());
    const unsub = useAuthStore.persist.onFinishHydration(() => setIsHydrating(false));
    return () => {
      unsub();
    };
  }, []);

  if (isHydrating) {
    return (
      <div className="app route-loading">
        <LatticeLoader size={30} label="Carregando sua sessão…" />
      </div>
    );
  }

  if (!user || !accessToken) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
