import { Logo } from '../../../components/Logo';

export function Footer() {
  return (
    <footer className="section section--tight bg-[var(--bg)] border-t border-[var(--border-1)]">
      <div className="container">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        
        <div className="flex flex-col items-center md:items-start gap-4">
          <div className="scale-75 origin-left">
            <Logo />
          </div>
          <p className="font-mono text-[10px] text-[var(--text-3)] uppercase tracking-wider">
            Hub Gênesis Ltda. · CNPJ 38.028.418/0001-80 · © 2026
          </p>
        </div>

        <div className="flex gap-6">
          <a href="#" onClick={(e) => { e.preventDefault(); alert('Página em construção'); }} className="font-mono text-[10px] text-[var(--text-2)] hover:text-[var(--white)] uppercase tracking-widest transition-colors">
            Termos de Uso
          </a>
          <a href="#" onClick={(e) => { e.preventDefault(); alert('Página em construção'); }} className="font-mono text-[10px] text-[var(--text-2)] hover:text-[var(--white)] uppercase tracking-widest transition-colors">
            Política de Privacidade
          </a>
        </div>

        </div>
      </div>
    </footer>
  );
}
