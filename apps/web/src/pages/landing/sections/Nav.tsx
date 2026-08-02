import { useState, useEffect } from 'react';
import { Logo } from '../../../components/Logo';

export function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 80) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header 
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled ? 'py-3 bg-[#050608]/80 backdrop-blur-md border-b border-[var(--border-1)]' : 'py-6 bg-transparent border-b border-transparent'
      }`}
    >
      <div className="container flex items-center justify-between">
        
        <div className="flex-shrink-0 scale-75 md:scale-100 origin-left">
          <Logo />
        </div>

        <nav className="hidden md:flex gap-8">
          <a href="#how-it-works" className="font-mono text-[11px] text-[var(--text-2)] hover:text-[var(--white)] uppercase tracking-widest transition-colors">
            Como funciona
          </a>
          <a href="#mentor" className="font-mono text-[11px] text-[var(--text-2)] hover:text-[var(--white)] uppercase tracking-widest transition-colors">
            Mentor
          </a>
          <a href="#planos" className="font-mono text-[11px] text-[var(--text-2)] hover:text-[var(--white)] uppercase tracking-widest transition-colors">
            Planos
          </a>
        </nav>

        <div className="flex gap-4 items-center">
          <a href="/login" className="btn-ghost hidden sm:inline-block">Entrar</a>
          <a href="/login" className="btn-primary">Criar conta</a>
        </div>

      </div>
    </header>
  );
}
