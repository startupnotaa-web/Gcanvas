const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let cover;
let timer;

function resetTransition() {
  clearTimeout(timer);
  cover?.remove();
  cover = undefined;
  document.documentElement.classList.remove('auth-departing');
}

window.addEventListener('pageshow', resetTransition);
document.addEventListener('click', (event) => {
  const link = event.target instanceof Element && event.target.closest('a[href]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
      event.ctrlKey || event.shiftKey || event.altKey || link.hasAttribute('download')) return;

  const destination = new URL(link.href);
  const loopback = ['localhost', '127.0.0.1'];
  const localApp = loopback.includes(location.hostname) && loopback.includes(destination.hostname) &&
    destination.protocol === 'http:' && destination.port === '5173';
  if ((!localApp && destination.origin !== location.origin) ||
      !/^\/(login|register)\/?$/.test(destination.pathname)) return;

  event.preventDefault();
  if (cover) return;
  if (reducedMotion.matches) {
    window.open(destination.href, '_blank', 'noopener');
    return;
  }

  destination.searchParams.set('entrada', 'home');
  cover = document.createElement('div');
  cover.className = 'auth-transition-cover';
  const bounds = link.getBoundingClientRect();
  cover.style.setProperty('--auth-origin-x', (bounds.left + bounds.width / 2) + 'px');
  cover.style.setProperty('--auth-origin-y', (bounds.top + bounds.height / 2) + 'px');
  document.documentElement.classList.add('auth-departing');
  document.body.append(cover);
  cover.addEventListener('animationend', () => {
    const access = window.open('', '_blank');
    if (access) {
      access.opener = null;
      access.location.replace(destination.href);
      access.focus();
      timer = setTimeout(resetTransition, 350);
      return;
    }

    // Navegadores que restringem a abertura após uma animação exigem um clique direto.
    const continueLink = document.createElement('a');
    continueLink.href = destination.href;
    continueLink.target = '_blank';
    continueLink.rel = 'noopener';
    continueLink.textContent = destination.pathname.startsWith('/login') ? 'Abrir login' : 'Abrir cadastro';
    continueLink.addEventListener('click', (click) => {
      click.stopPropagation();
      timer = setTimeout(resetTransition, 350);
    });
    cover.append(continueLink);
    continueLink.focus();
  }, { once: true });
});
