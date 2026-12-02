import { AlertTriangle, Check } from 'lucide-react';
import { useProjectStore } from '../store/useProjectStore';
import { Button } from './Button';
import { LatticeLoader } from './LatticeLoader';

/** Indicador discreto no topo: "Salvando…", "Salvo" ou "Não salvo: sem conexão" (com "Tentar de novo"). */
export function SaveIndicator() {
  const status = useProjectStore((s) => s.saveStatus);
  const kind = useProjectStore((s) => s.saveErrorKind);
  const retry = useProjectStore((s) => s.retrySave);

  if (status === 'error' && kind) {
    return (
      <div className="save-state save-state--error" role="status">
        <AlertTriangle size={16} aria-hidden="true" />
        <span className="save-state__text">
          {kind === 'network' ? 'Não salvo: sem conexão' : 'Não salvo: o servidor recusou'}
        </span>
        <Button size="sm" onClick={() => void retry()}>Tentar de novo</Button>
      </div>
    );
  }
  if (status === 'saving') {
    return (
      <div className="save-state" role="status">
        <LatticeLoader size={16} label="" />
        <span className="save-state__text">Salvando…</span>
      </div>
    );
  }
  return (
    <div className="save-state" role="status">
      <Check size={16} aria-hidden="true" />
      <span className="save-state__text">Salvo</span>
    </div>
  );
}
