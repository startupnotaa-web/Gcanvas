import { useEffect, useRef, useState, type RefObject } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

/** true quando a pessoa pediu menos movimento. Reage a mudanças. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(QUERY).matches,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(QUERY);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/** Vira true na primeira vez que o elemento entra na tela. Nunca volta a false (sequências rodam uma vez). */
export function useInViewOnce<T extends Element>(threshold = 0.35): [RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || seen) return;
    if (typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [seen, threshold]);
  return [ref, seen];
}

/**
 * Progresso de rolagem (0 a 1) escrito na variável CSS --p do elemento, sem re-render.
 * Filhos com data-at="0.35" recebem data-reached quando o progresso passa desse valor.
 */
export function useScrollProgress<T extends HTMLElement>(reduced: boolean): RefObject<T> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = (p: number) => {
      el.style.setProperty('--p', p.toFixed(3));
      el.querySelectorAll<HTMLElement>('[data-at]').forEach((n) => {
        n.toggleAttribute('data-reached', p >= Number(n.dataset.at));
      });
    };
    if (reduced) {
      apply(1);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const range = Math.max(r.height, vh * 0.4);
      apply(Math.min(1, Math.max(0, (vh * 0.85 - r.top) / range)));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);
  return ref;
}

/** Digita `text` quando `active` vira true. Com movimento reduzido, mostra tudo de uma vez. */
export function useTypewriter(text: string, active: boolean, reduced: boolean, msPerChar = 18) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    if (reduced) {
      setN(text.length);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const next = Math.min(text.length, Math.floor((now - t0) / msPerChar) + 1);
      setN(next);
      if (next < text.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced, text, msPerChar]);
  return { shown: text.slice(0, n), done: n >= text.length && active };
}
