import { Component, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';

type RouteErrorBoundaryProps = { children: ReactNode; locationKey: string };

export class RouteErrorBoundary extends Component<RouteErrorBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous: RouteErrorBoundaryProps) {
    if (this.state.failed && previous.locationKey !== this.props.locationKey) {
      this.setState({ failed: false });
    }
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main className="app route-loading">
        <div className="route-error" role="alert">
          <AlertCircle size={24} aria-hidden="true" />
          <h1>Não foi possível abrir esta tela</h1>
          <p>Tente carregar a página novamente ou volte à lista de projetos.</p>
          <div className="route-error__actions">
            <button type="button" onClick={() => window.location.reload()}>Recarregar página</button>
            <Link to="/app/projetos" replace>Voltar para Projetos</Link>
          </div>
        </div>
      </main>
    );
  }
}
