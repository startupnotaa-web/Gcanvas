import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { routes } from '../lib/routes';
import { Logo } from '../components/Logo';
import { MeshBg, CtaBand, HexCluster } from './LandingComponents';

export function Landing() {
  const [compact, setCompact] = useState(window.innerWidth < 760);
  const [annual, setAnnual] = useState(false);
  const [typed, setTyped] = useState(0);
  const [dots, setDots] = useState(false);
  const [done, setDone] = useState<Record<number, boolean>>({});
  const [typing, setTyping] = useState(false);

  const replyFull = [
    '"Mais completo" é uma característica do produto, não um benefício para o cliente. ',
    'Osterwalder',
    ' chamaria isso de descrição de features, não de proposta de valor. Se o seu cliente tivesse que explicar em 10 segundos por que ele te escolheu, o que ele diria?'
  ];
  const replyLen = replyFull.join('').length;

  useEffect(() => {
    const handleResize = () => setCompact(window.innerWidth < 760);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const containerRef = useRef<HTMLDivElement>(null);
  const typingRef = useRef<boolean>(false);

  useEffect(() => {
    if (!containerRef.current) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const node = e.target as HTMLElement;
          if (reduce) node.style.transition = 'none';
          node.style.opacity = '1';
          node.style.transform = 'none';
          
          const row = node.getAttribute('data-hexrow');
          if (row != null) {
            setDone(prev => ({ ...prev, [Number(row)]: true }));
            const cells = node.querySelectorAll<HTMLElement>('[data-hexcell]');
            cells.forEach((c, i) => {
              const t = reduce ? 0 : 90 + i * 110;
              setTimeout(() => { c.style.opacity = '1'; }, t);
            });
          }
          
          if (node.getAttribute('data-mentor') === '1' && !typingRef.current) {
            typingRef.current = true;
            if (reduce) {
              setTyped(replyLen);
              setDots(false);
            } else {
              setDots(true);
              setTimeout(() => {
                setDots(false);
                let currentTyped = 0;
                const step = () => {
                  currentTyped += 2;
                  if (currentTyped >= replyLen) {
                    setTyped(replyLen);
                  } else {
                    setTyped(currentTyped);
                    setTimeout(step, 16);
                  }
                };
                step();
              }, 950);
            }
          }
          io.unobserve(node);
        }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
    
    const reveals = containerRef.current.querySelectorAll('[data-reveal]');
    reveals.forEach(n => io.observe(n));
    
    return () => io.disconnect();
  }, [replyLen]);
  
  useEffect(() => {
    setTyping(typed > 0 && typed < replyLen);
  }, [typed, replyLen]);

  const replyA = replyFull[0].substring(0, typed);
  const replyB = replyFull[1].substring(0, Math.max(0, typed - replyFull[0].length));
  const replyC = replyFull[2].substring(0, Math.max(0, typed - replyFull[0].length - replyFull[1].length));
  const showDots = dots;
  const wideNav = !compact;

  return (
    <div ref={containerRef} style={{ width: '100%', minHeight: '100vh', background: 'var(--bg)', color: 'var(--text-1)' }}>
      

  <header style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px 24px', padding: '20px clamp(16px,4vw,48px)', borderBottom: '1px solid var(--border-1)', position: 'relative', zIndex: '2'}}>
    <a href="#!" style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
      <Logo variant="mark" size={24} color="gradient" />
      <span style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: '17px', letterSpacing: '-0.04em', color: 'var(--white)'}}>gcanvas</span>
    </a>
    { wideNav && (
      <nav style={{display: 'flex', alignItems: 'center', gap: '28px', fontSize: '11px', letterSpacing: '0.04em', color: 'var(--text-2)'}}>
        <a href="#como-funciona" style={{color: 'var(--text-2)'}} >Como funciona</a>
        <a href="#modulos" style={{color: 'var(--text-2)'}} >Módulos</a>
        <a href="#planos" style={{color: 'var(--text-2)'}} >Planos</a>
      </nav>
    )}
    <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
      <a href="#!" style={{fontSize: '11px', letterSpacing: '0.04em', color: 'var(--text-2)'}} ><Link to={routes.login()} style={{fontSize: '11px', letterSpacing: '0.04em', color: 'var(--text-2)'}}>Entrar</Link></a>
      <Link to={routes.registro()}><button style={{fontFamily: "'IBM Plex Mono', monospace", fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--white)', background: 'linear-gradient(135deg,#ED1E5A 0%,#C4267E 50%,#9B2AA0 100%)', border: 'none', padding: '9px 16px', cursor: 'pointer', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)', transition: 'filter .15s'}} >Criar conta</button></Link>
    </div>
  </header>

  <section data-screen-label="Hero" style={{position: 'relative', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'clamp(32px,5vw,72px)', padding: 'clamp(48px,7vw,96px) clamp(16px,4vw,48px) clamp(56px,8vw,112px)', maxWidth: '1440px', margin: '0 auto'}}>

    <div style={{flex: '1 1 380px', minWidth: 'min(100%,320px)', maxWidth: '640px', position: 'relative', zIndex: '1'}}>
      <div data-anim="1" style={{display: 'flex', alignItems: 'center', gap: '10px', fontSize: '10px', letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--gold)', animation: 'gcRise .5s cubic-bezier(.2,.7,.3,1) both', animationDelay: '.05s'}}>
        <span style={{display: 'block', width: '7px', height: '8px', background: 'var(--gold)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)'}}></span>
        Do canvas à captação
      </div>

      <h1 style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', letterSpacing: '-0.045em', lineHeight: '1.02', fontSize: 'clamp(34px,4.4vw,62px)', color: 'var(--white)', margin: '20px 0 0', textWrap: 'balance'}}>
        <span data-anim="1" style={{display: 'block', animation: 'gcRise .5s cubic-bezier(.2,.7,.3,1) both', animationDelay: '.15s'}}>Seu mentor não te dá as respostas.</span>
        <span data-anim="1" style={{display: 'block', background: 'linear-gradient(96deg,#ED1E5A 0%,#C4267E 48%,#9B2AA0 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent', color: 'transparent', animation: 'gcRise .5s cubic-bezier(.2,.7,.3,1) both', animationDelay: '.28s'}}>Te faz as perguntas.</span>
      </h1>

      <p data-anim="1" style={{margin: '26px 0 0', maxWidth: '52ch', fontSize: '13px', lineHeight: '1.85', color: 'var(--text-2)', textWrap: 'pretty', animation: 'gcRise .5s cubic-bezier(.2,.7,.3,1) both', animationDelay: '.4s'}}>
        Modele, planeje, valide e apresente sua startup com uma IA treinada no método socrático. Cada etapa começa com a pergunta que você ainda não se fez — e termina com um documento que investidor lê.
      </p>

      <div data-anim="1" style={{display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '32px', animation: 'gcRise .5s cubic-bezier(.2,.7,.3,1) both', animationDelay: '.52s'}}>
        <Link to={routes.registro()}><button style={{fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--white)', background: 'linear-gradient(135deg,#ED1E5A 0%,#C4267E 50%,#9B2AA0 100%)', border: 'none', padding: '15px 26px', minHeight: '46px', cursor: 'pointer', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)', transition: 'filter .15s'}}  >Criar conta grátis</button></Link>
        <button style={{fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-1)', background: 'transparent', border: '1px solid var(--border-3)', padding: '15px 26px', minHeight: '46px', cursor: 'pointer', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)', transition: 'background-color .2s,border-color .2s'}} >Ver como funciona</button>
      </div>

      <div data-anim="1" style={{display: 'flex', alignItems: 'center', gap: '8px', marginTop: '20px', fontSize: '10px', letterSpacing: '0.06em', color: '#7E848D', animation: 'gcRise .5s cubic-bezier(.2,.7,.3,1) both', animationDelay: '.62s'}}>
        <span style={{color: '#7E848D'}}>◈</span> Grátis para começar. Sem cartão de crédito.
      </div>
    </div>

    <div style={{flex: '1 1 340px', minWidth: 'min(100%,300px)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
      {<MeshBg compact={compact} />}
    </div>

  </section>

  <section id="como-funciona" data-screen-label="Como funciona"  style={{position: 'relative', maxWidth: '1440px', margin: '0 auto', padding: 'clamp(56px,8vw,120px) clamp(16px,4vw,48px)', borderTop: '1px solid var(--border-1)'}}>

    <div data-reveal="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', maxWidth: '640px', marginBottom: 'clamp(40px,6vw,72px)'}}>
      <div style={{fontSize: '10px', letterSpacing: '0.22em', textTransform: 'uppercase', color: '#7E848D'}}>Como funciona</div>
      <h2 style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', letterSpacing: '-0.04em', lineHeight: '1.06', fontSize: 'clamp(28px,3.4vw,44px)', color: 'var(--white)', margin: '16px 0 0'}}>Cinco etapas. Uma pergunta por vez.</h2>
      <p style={{margin: '18px 0 0', maxWidth: '56ch', fontSize: '13px', lineHeight: '1.85', color: 'var(--text-2)', textWrap: 'pretty'}}>Você não escolhe um template e preenche campos. O mentor conduz cada etapa, e ela só fecha quando as respostas se sustentam.</p>
    </div>

    <ol style={{listStyle: 'none', margin: '0', padding: '0', display: 'grid', gap: '0', borderTop: '1px solid var(--border-1)'}}>

      <li data-reveal="1" data-hexrow="0" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', display: 'grid', gridTemplateColumns: 'auto 1fr', alignItems: 'center', gap: 'clamp(20px,4vw,56px)', padding: 'clamp(22px,3vw,34px) 0', borderBottom: '1px solid var(--border-1)'}}>
        <div style={{width: 'clamp(64px,8vw,92px)', flex: 'none'}}>{<HexCluster row={0} filled={2} gradient={false} done={done} />}</div>
        <div style={{display: 'grid', gridTemplateColumns: 'auto 1fr', alignItems: 'baseline', gap: 'clamp(16px,3vw,40px)'}}>
          <div style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(22px,2.6vw,34px)', letterSpacing: '-0.04em', color: '#7E848D'}}>01</div>
          <div>
            <h3 style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(16px,1.7vw,22px)', letterSpacing: '-0.02em', color: 'var(--white)', margin: '0'}}>Ideação</h3>
            <p style={{margin: '8px 0 0', maxWidth: '54ch', fontSize: '12px', lineHeight: '1.8', color: 'var(--text-2)', textWrap: 'pretty'}}>Cenários, oferta de valor e ideário estratégico. Antes de escrever qualquer coisa, o mentor testa se o problema existe fora da sua cabeça.</p>
          </div>
        </div>
      </li>

      <li data-reveal="1" data-hexrow="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', display: 'grid', gridTemplateColumns: 'auto 1fr', alignItems: 'center', gap: 'clamp(20px,4vw,56px)', padding: 'clamp(22px,3vw,34px) 0', borderBottom: '1px solid var(--border-1)'}}>
        <div style={{width: 'clamp(64px,8vw,92px)', flex: 'none'}}>{<HexCluster row={1} filled={3} gradient={false} done={done} />}</div>
        <div style={{display: 'grid', gridTemplateColumns: 'auto 1fr', alignItems: 'baseline', gap: 'clamp(16px,3vw,40px)'}}>
          <div style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(22px,2.6vw,34px)', letterSpacing: '-0.04em', color: '#7E848D'}}>02</div>
          <div>
            <h3 style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(16px,1.7vw,22px)', letterSpacing: '-0.02em', color: 'var(--white)', margin: '0'}}>Modelagem</h3>
            <p style={{margin: '8px 0 0', maxWidth: '54ch', fontSize: '12px', lineHeight: '1.8', color: 'var(--text-2)', textWrap: 'pretty'}}>O G-Canvas com 7 módulos e trilhas de aprendizado. Cada célula preenchida puxa uma checagem de coerência com as anteriores.</p>
          </div>
        </div>
      </li>

      <li data-reveal="1" data-hexrow="2" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', display: 'grid', gridTemplateColumns: 'auto 1fr', alignItems: 'center', gap: 'clamp(20px,4vw,56px)', padding: 'clamp(22px,3vw,34px) 0', borderBottom: '1px solid var(--border-1)'}}>
        <div style={{width: 'clamp(64px,8vw,92px)', flex: 'none'}}>{<HexCluster row={2} filled={4} gradient={false} done={done} />}</div>
        <div style={{display: 'grid', gridTemplateColumns: 'auto 1fr', alignItems: 'baseline', gap: 'clamp(16px,3vw,40px)'}}>
          <div style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(22px,2.6vw,34px)', letterSpacing: '-0.04em', color: '#7E848D'}}>03</div>
          <div>
            <h3 style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(16px,1.7vw,22px)', letterSpacing: '-0.02em', color: 'var(--white)', margin: '0'}}>Planejamento</h3>
            <p style={{margin: '8px 0 0', maxWidth: '54ch', fontSize: '12px', lineHeight: '1.8', color: 'var(--text-2)', textWrap: 'pretty'}}>Plano de negócios completo, com projeção financeira em três cenários. Os números saem do que você modelou, não de um chute otimista.</p>
          </div>
        </div>
      </li>

      <li data-reveal="1" data-hexrow="3" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', display: 'grid', gridTemplateColumns: 'auto 1fr', alignItems: 'center', gap: 'clamp(20px,4vw,56px)', padding: 'clamp(22px,3vw,34px) 0', borderBottom: '1px solid var(--border-1)'}}>
        <div style={{width: 'clamp(64px,8vw,92px)', flex: 'none'}}>{<HexCluster row={3} filled={6} gradient={false} done={done} />}</div>
        <div style={{display: 'grid', gridTemplateColumns: 'auto 1fr', alignItems: 'baseline', gap: 'clamp(16px,3vw,40px)'}}>
          <div style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(22px,2.6vw,34px)', letterSpacing: '-0.04em', color: '#7E848D'}}>04</div>
          <div>
            <h3 style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(16px,1.7vw,22px)', letterSpacing: '-0.02em', color: 'var(--white)', margin: '0'}}>Validação</h3>
            <p style={{margin: '8px 0 0', maxWidth: '54ch', fontSize: '12px', lineHeight: '1.8', color: 'var(--text-2)', textWrap: 'pretty'}}>Teste de Sean Ellis, análise de cohort e NPS. Product-market fit medido, com o número que você tem hoje e o que falta para 40%.</p>
          </div>
        </div>
      </li>

      <li data-reveal="1" data-hexrow="4" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', display: 'grid', gridTemplateColumns: 'auto 1fr', alignItems: 'center', gap: 'clamp(20px,4vw,56px)', padding: 'clamp(22px,3vw,34px) 0', borderBottom: '1px solid var(--border-1)'}}>
        <div style={{width: 'clamp(64px,8vw,92px)', flex: 'none'}}>{<HexCluster row={4} filled={7} gradient={true} done={done} />}</div>
        <div style={{display: 'grid', gridTemplateColumns: 'auto 1fr', alignItems: 'baseline', gap: 'clamp(16px,3vw,40px)'}}>
          <div style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(22px,2.6vw,34px)', letterSpacing: '-0.04em', color: 'var(--gold)'}}>05</div>
          <div>
            <h3 style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(16px,1.7vw,22px)', letterSpacing: '-0.02em', color: 'var(--white)', margin: '0'}}>Captação</h3>
            <p style={{margin: '8px 0 0', maxWidth: '54ch', fontSize: '12px', lineHeight: '1.8', color: 'var(--text-2)', textWrap: 'pretty'}}>Pitch deck em 6 formatos e matching com investidores por tese, estágio e ticket. O modelo completo vira o material que vai para a mesa.</p>
          </div>
        </div>
      </li>

    </ol>
  </section>

  <section id="mentor" data-screen-label="O Mentor"  style={{position: 'relative', maxWidth: '1440px', margin: '0 auto', padding: 'clamp(56px,8vw,120px) clamp(16px,4vw,48px)', borderTop: '1px solid var(--border-1)'}}>

    <div data-reveal="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', maxWidth: '680px'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: '10px', fontSize: '10px', letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--gold)'}}>
        <span style={{display: 'block', width: '7px', height: '8px', background: 'var(--gold)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)'}}></span>
        O diferencial
      </div>
      <h2 style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', letterSpacing: '-0.04em', lineHeight: '1.06', fontSize: 'clamp(28px,3.4vw,44px)', color: 'var(--white)', margin: '16px 0 0', textWrap: 'balance'}}>Um mentor que não te deixa fugir da pergunta difícil</h2>
      <p style={{margin: '18px 0 0', maxWidth: '56ch', fontSize: '13px', lineHeight: '1.85', color: 'var(--text-2)', textWrap: 'pretty'}}>Treinado no método socrático e nos frameworks que fundadores realmente usam. Ele não valida sua ideia — ele testa.</p>
    </div>

    <div data-typing-anchor="1" style={{marginTop: 'clamp(36px,5vw,64px)', maxWidth: '820px', display: 'grid', gap: '14px'}}>

      <div data-reveal="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', display: 'flex', justifyContent: 'flex-end'}}>
        <div style={{maxWidth: 'min(100%,460px)'}}>
          <div style={{fontSize: '9px', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7E848D', textAlign: 'right', marginBottom: '8px'}}>Você</div>
          <div style={{background: 'var(--su2)', border: '1px solid var(--border-1)', color: 'var(--text-1)', fontSize: '12.5px', lineHeight: '1.75', padding: '16px 18px', clipPath: 'polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)'}}>minha proposta de valor é ser o app mais completo do mercado</div>
        </div>
      </div>

      <div data-reveal="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', display: 'flex', justifyContent: 'flex-start'}}>
        <div style={{maxWidth: 'min(100%,620px)', width: '100%'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: '8px', fontSize: '9px', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-2)', marginBottom: '8px'}}>
            <Logo variant="mark" size={14} color="gradient" />
            Mentor
          </div>
          <div style={{background: 'linear-gradient(135deg,#ED1E5A 0%,#C4267E 50%,#9B2AA0 100%)', padding: '1px', clipPath: 'polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)'}}>
            <div style={{background: 'var(--su)', padding: '20px 22px', minHeight: 'clamp(148px,17vw,182px)', clipPath: 'polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)'}}>
              { showDots && (
                <div style={{display: 'flex', alignItems: 'center', gap: '6px', height: '22px'}}>
                  <span style={{display: 'block', width: '5px', height: '5px', background: '#7E848D', animation: 'gcDot 1.1s ease-in-out infinite'}}></span>
                  <span style={{display: 'block', width: '5px', height: '5px', background: '#7E848D', animation: 'gcDot 1.1s ease-in-out .18s infinite'}}></span>
                  <span style={{display: 'block', width: '5px', height: '5px', background: '#7E848D', animation: 'gcDot 1.1s ease-in-out .36s infinite'}}></span>
                </div>
              )}
              <p style={{margin: '0', fontSize: '12.5px', lineHeight: '1.85', color: 'var(--text-1)', textWrap: 'pretty'}}>{replyA}<span style={{color: 'var(--gold)'}}>{replyB}</span>{replyC}{ typing && (<span style={{color: 'var(--gold)', animation: 'gcCaret 1s step-end infinite'}}>▍</span>)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div data-reveal="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', marginTop: 'clamp(32px,4vw,48px)', maxWidth: '820px', display: 'grid', gap: '8px'}}>
      <div style={{background: 'rgba(255,255,255,0.12)', padding: '1px', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)', transition: 'background .2s'}} >
        <div style={{background: 'var(--bg)', padding: '14px 18px', display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '6px 14px', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)'}}>
          <span style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: '13px', letterSpacing: '-0.01em', color: 'var(--white)', minWidth: '104px'}}>Socrático</span>
          <span style={{fontSize: '11.5px', lineHeight: '1.7', color: 'var(--text-2)'}}>só perguntas, nunca respostas prontas</span>
        </div>
      </div>
      <div style={{background: 'rgba(255,255,255,0.12)', padding: '1px', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)', transition: 'background .2s'}} >
        <div style={{background: 'var(--bg)', padding: '14px 18px', display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '6px 14px', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)'}}>
          <span style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: '13px', letterSpacing: '-0.01em', color: 'var(--white)', minWidth: '104px'}}>Construtivista</span>
          <span style={{fontSize: '11.5px', lineHeight: '1.7', color: 'var(--text-2)'}}>constrói sobre o que você já escreveu</span>
        </div>
      </div>
      <div style={{background: 'rgba(255,255,255,0.12)', padding: '1px', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)', transition: 'background .2s'}} >
        <div style={{background: 'var(--bg)', padding: '14px 18px', display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '6px 14px', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)'}}>
          <span style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: '13px', letterSpacing: '-0.01em', color: 'var(--white)', minWidth: '104px'}}>Pesquisa</span>
          <span style={{fontSize: '11.5px', lineHeight: '1.7', color: 'var(--text-2)'}}>busca dados reais de mercado antes de perguntar</span>
        </div>
      </div>
      <div style={{background: 'rgba(255,255,255,0.12)', padding: '1px', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)', transition: 'background .2s'}} >
        <div style={{background: 'var(--bg)', padding: '14px 18px', display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '6px 14px', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)'}}>
          <span style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: '13px', letterSpacing: '-0.01em', color: 'var(--white)', minWidth: '104px'}}>Desafiador</span>
          <span style={{fontSize: '11.5px', lineHeight: '1.7', color: 'var(--text-2)'}}>questiona suas premissas com contra-argumentos</span>
        </div>
      </div>
    </div>

  </section>

  <section id="modulos" data-screen-label="Módulos"  style={{position: 'relative', maxWidth: '1440px', margin: '0 auto', padding: 'clamp(56px,8vw,120px) clamp(16px,4vw,48px)', borderTop: '1px solid var(--border-1)'}}>

    <div data-reveal="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', maxWidth: '680px'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: '10px', fontSize: '10px', letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--gold)'}}>
        <span style={{display: 'block', width: '7px', height: '8px', background: 'var(--gold)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)'}}></span>
        18 módulos
      </div>
      <h2 style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', letterSpacing: '-0.04em', lineHeight: '1.06', fontSize: 'clamp(28px,3.4vw,44px)', color: 'var(--white)', margin: '16px 0 0', textWrap: 'balance'}}>Tudo que um plano de negócios precisa ter</h2>
      <p style={{margin: '18px 0 0', maxWidth: '56ch', fontSize: '13px', lineHeight: '1.85', color: 'var(--text-2)', textWrap: 'pretty'}}>Do primeiro rascunho da ideia à projeção financeira de três anos. Cada módulo com trilha de aprendizado e mentor integrado.</p>
    </div>

    <div data-reveal="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', marginTop: 'clamp(40px,6vw,72px)'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: '12px', fontSize: '9.5px', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7E848D', marginBottom: '20px'}}>
        <span>G-Canvas — modelagem estratégica</span>
        <span style={{flex: '1', height: '1px', background: 'var(--border-1)'}}></span>
        <span style={{color: '#7E848D'}}>07</span>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(104px,1fr))', gap: '12px', maxWidth: '900px'}}>

        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '7px', padding: '0 15%', textAlign: 'center'}}>
            <span style={{fontSize: '15px', lineHeight: '1', color: 'var(--text-1)'}}>✦</span>
            <span style={{fontSize: '9px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Ideação</span>
          </div>
          <div data-tip="1" style={{position: 'absolute', top: 'calc(100% + 6px)', left: '50%', transform: 'translate(-50%,-4px)', width: '158px', background: 'var(--su2)', border: '1px solid var(--border-2)', padding: '8px 10px', fontSize: '9.5px', lineHeight: '1.55', color: 'var(--text-2)', textAlign: 'center', opacity: '0', pointerEvents: 'none', transition: 'opacity .18s ease-out,transform .18s ease-out', zIndex: '6', clipPath: 'polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px)'}}>Cenários e oferta de valor</div>
        </div>

        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '7px', padding: '0 15%', textAlign: 'center'}}>
            <span style={{fontSize: '15px', lineHeight: '1', color: 'var(--text-1)'}}>◇</span>
            <span style={{fontSize: '9px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Ideário Estratégico</span>
          </div>
          <div data-tip="1" style={{position: 'absolute', top: 'calc(100% + 6px)', left: '50%', transform: 'translate(-50%,-4px)', width: '158px', background: 'var(--su2)', border: '1px solid var(--border-2)', padding: '8px 10px', fontSize: '9.5px', lineHeight: '1.55', color: 'var(--text-2)', textAlign: 'center', opacity: '0', pointerEvents: 'none', transition: 'opacity .18s ease-out,transform .18s ease-out', zIndex: '6', clipPath: 'polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px)'}}>Missão, visão, valores e metas</div>
        </div>

        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '7px', padding: '0 15%', textAlign: 'center'}}>
            <span style={{fontSize: '15px', lineHeight: '1', color: 'var(--text-1)'}}>⊕</span>
            <span style={{fontSize: '9px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Avaliação Estratégica</span>
          </div>
          <div data-tip="1" style={{position: 'absolute', top: 'calc(100% + 6px)', left: '50%', transform: 'translate(-50%,-4px)', width: '158px', background: 'var(--su2)', border: '1px solid var(--border-2)', padding: '8px 10px', fontSize: '9.5px', lineHeight: '1.55', color: 'var(--text-2)', textAlign: 'center', opacity: '0', pointerEvents: 'none', transition: 'opacity .18s ease-out,transform .18s ease-out', zIndex: '6', clipPath: 'polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px)'}}>Análise FOFA e matriz TOWS</div>
        </div>

        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '7px', padding: '0 15%', textAlign: 'center'}}>
            <span style={{fontSize: '15px', lineHeight: '1', color: 'var(--text-1)'}}>⟁</span>
            <span style={{fontSize: '9px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Gestão da Inovação</span>
          </div>
          <div data-tip="1" style={{position: 'absolute', top: 'calc(100% + 6px)', left: '50%', transform: 'translate(-50%,-4px)', width: '158px', background: 'var(--su2)', border: '1px solid var(--border-2)', padding: '8px 10px', fontSize: '9.5px', lineHeight: '1.55', color: 'var(--text-2)', textAlign: 'center', opacity: '0', pointerEvents: 'none', transition: 'opacity .18s ease-out,transform .18s ease-out', zIndex: '6', clipPath: 'polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px)'}}>Tipos de inovação e horizontes</div>
        </div>

        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '7px', padding: '0 15%', textAlign: 'center'}}>
            <span style={{fontSize: '15px', lineHeight: '1', color: 'var(--text-1)'}}>⬡</span>
            <span style={{fontSize: '9px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Ações Gerenciais</span>
          </div>
          <div data-tip="1" style={{position: 'absolute', top: 'calc(100% + 6px)', left: '50%', transform: 'translate(-50%,-4px)', width: '158px', background: 'var(--su2)', border: '1px solid var(--border-2)', padding: '8px 10px', fontSize: '9.5px', lineHeight: '1.55', color: 'var(--text-2)', textAlign: 'center', opacity: '0', pointerEvents: 'none', transition: 'opacity .18s ease-out,transform .18s ease-out', zIndex: '6', clipPath: 'polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px)'}}>Os 9 blocos do modelo de negócio</div>
        </div>

        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '7px', padding: '0 15%', textAlign: 'center'}}>
            <span style={{fontSize: '15px', lineHeight: '1', color: 'var(--text-1)'}}>▣</span>
            <span style={{fontSize: '9px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>KPIs</span>
          </div>
          <div data-tip="1" style={{position: 'absolute', top: 'calc(100% + 6px)', left: '50%', transform: 'translate(-50%,-4px)', width: '158px', background: 'var(--su2)', border: '1px solid var(--border-2)', padding: '8px 10px', fontSize: '9.5px', lineHeight: '1.55', color: 'var(--text-2)', textAlign: 'center', opacity: '0', pointerEvents: 'none', transition: 'opacity .18s ease-out,transform .18s ease-out', zIndex: '6', clipPath: 'polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px)'}}>Investimentos, custos e margem</div>
        </div>

        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '7px', padding: '0 15%', textAlign: 'center'}}>
            <span style={{fontSize: '15px', lineHeight: '1', color: 'var(--text-1)'}}>◉</span>
            <span style={{fontSize: '9px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Pitch do Modelo</span>
          </div>
          <div data-tip="1" style={{position: 'absolute', top: 'calc(100% + 6px)', left: '50%', transform: 'translate(-50%,-4px)', width: '158px', background: 'var(--su2)', border: '1px solid var(--border-2)', padding: '8px 10px', fontSize: '9.5px', lineHeight: '1.55', color: 'var(--text-2)', textAlign: 'center', opacity: '0', pointerEvents: 'none', transition: 'opacity .18s ease-out,transform .18s ease-out', zIndex: '6', clipPath: 'polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px)'}}>Síntese integrada dos 6 anteriores</div>
        </div>

      </div>
    </div>

    <div data-reveal="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', marginTop: 'clamp(36px,5vw,64px)'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: '12px', fontSize: '9.5px', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7E848D', marginBottom: '20px'}}>
        <span>Plano de negócios</span>
        <span style={{flex: '1', height: '1px', background: 'var(--border-1)'}}></span>
        <span style={{color: '#7E848D'}}>11</span>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(118px,1fr))', gap: '8px'}}>

        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0 16%', textAlign: 'center'}}>
            <span style={{fontSize: '13px', lineHeight: '1', color: '#7E848D'}}>①</span>
            <span style={{fontSize: '8.5px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Sumário Executivo</span>
          </div>
        </div>
        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0 16%', textAlign: 'center'}}>
            <span style={{fontSize: '13px', lineHeight: '1', color: '#7E848D'}}>②</span>
            <span style={{fontSize: '8.5px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Descrição da Empresa</span>
          </div>
        </div>
        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0 16%', textAlign: 'center'}}>
            <span style={{fontSize: '13px', lineHeight: '1', color: '#7E848D'}}>③</span>
            <span style={{fontSize: '8.5px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Produtos e Serviços</span>
          </div>
        </div>
        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0 16%', textAlign: 'center'}}>
            <span style={{fontSize: '13px', lineHeight: '1', color: '#7E848D'}}>④</span>
            <span style={{fontSize: '8.5px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Análise de Mercado</span>
          </div>
        </div>
        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0 16%', textAlign: 'center'}}>
            <span style={{fontSize: '13px', lineHeight: '1', color: '#7E848D'}}>⑤</span>
            <span style={{fontSize: '8.5px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Plano de Marketing</span>
          </div>
        </div>
        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0 16%', textAlign: 'center'}}>
            <span style={{fontSize: '13px', lineHeight: '1', color: '#7E848D'}}>⑥</span>
            <span style={{fontSize: '8.5px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Plano Operacional</span>
          </div>
        </div>
        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0 16%', textAlign: 'center'}}>
            <span style={{fontSize: '13px', lineHeight: '1', color: '#7E848D'}}>⑦</span>
            <span style={{fontSize: '8.5px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Gestão de Pessoas</span>
          </div>
        </div>
        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0 16%', textAlign: 'center'}}>
            <span style={{fontSize: '13px', lineHeight: '1', color: '#7E848D'}}>⑧</span>
            <span style={{fontSize: '8.5px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Gestão da Tecnologia</span>
          </div>
        </div>
        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0 16%', textAlign: 'center'}}>
            <span style={{fontSize: '13px', lineHeight: '1', color: '#7E848D'}}>⑨</span>
            <span style={{fontSize: '8.5px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Gestão Socioambiental</span>
          </div>
        </div>
        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0 16%', textAlign: 'center'}}>
            <span style={{fontSize: '13px', lineHeight: '1', color: '#7E848D'}}>⑩</span>
            <span style={{fontSize: '8.5px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Plano Financeiro</span>
          </div>
        </div>
        <div data-cell="1" tabIndex={0} style={{position: 'relative', aspectRatio: '1/1.1547', background: 'var(--border-1)', padding: '1px', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', transition: 'background .2s', cursor: 'default'}}  >
          <div style={{height: '100%', background: 'var(--bg)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0 16%', textAlign: 'center'}}>
            <span style={{fontSize: '13px', lineHeight: '1', color: '#7E848D'}}>⑪</span>
            <span style={{fontSize: '8.5px', lineHeight: '1.3', letterSpacing: '0.02em', color: 'var(--text-2)'}}>Análise de Riscos</span>
          </div>
        </div>

      </div>
    </div>

  </section>

  <section id="para-quem" data-screen-label="Para quem"  style={{position: 'relative', maxWidth: '1440px', margin: '0 auto', padding: 'clamp(56px,8vw,120px) clamp(16px,4vw,48px)', borderTop: '1px solid var(--border-1)'}}>

    <div data-reveal="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', maxWidth: '680px'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: '10px', fontSize: '10px', letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--gold)'}}>
        <span style={{display: 'block', width: '7px', height: '8px', background: 'var(--gold)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)'}}></span>
        Para quem
      </div>
      <h2 style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', letterSpacing: '-0.04em', lineHeight: '1.06', fontSize: 'clamp(28px,3.4vw,44px)', color: 'var(--white)', margin: '16px 0 0', textWrap: 'balance'}}>Três formas de usar a mesma plataforma</h2>
    </div>

    <div data-reveal="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', margin: 'clamp(40px,6vw,72px) calc(-1 * clamp(18px,2.4vw,30px)) 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(272px,1fr))', gap: '1px', background: 'var(--border-1)'}}>

      <div style={{background: 'var(--bg)', padding: 'clamp(24px,3vw,34px) clamp(18px,2.4vw,30px)'}}>
        <h3 style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(18px,1.9vw,24px)', letterSpacing: '-0.03em', color: 'var(--white)', margin: '0'}}>Empreendedores</h3>
        <p style={{margin: '14px 0 0', fontSize: '12px', lineHeight: '1.85', color: 'var(--text-2)', textWrap: 'pretty'}}>Você tem a ideia e precisa transformá-la em algo que resista à primeira pergunta difícil de um investidor.</p>
        <ul style={{listStyle: 'none', margin: '22px 0 0', padding: '0', display: 'grid', gap: '12px'}}>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '10px', alignItems: 'start', fontSize: '11.5px', lineHeight: '1.7', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)', lineHeight: '1.7'}}>—</span><span>Modele o negócio do zero, com mentor a cada campo</span></li>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '10px', alignItems: 'start', fontSize: '11.5px', lineHeight: '1.7', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)', lineHeight: '1.7'}}>—</span><span>Descubra se tem PMF antes de gastar capital</span></li>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '10px', alignItems: 'start', fontSize: '11.5px', lineHeight: '1.7', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)', lineHeight: '1.7'}}>—</span><span>Saia com pitch deck e plano de negócios prontos</span></li>
        </ul>
      </div>

      <div style={{background: 'var(--bg)', padding: 'clamp(24px,3vw,34px) clamp(18px,2.4vw,30px)'}}>
        <h3 style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(18px,1.9vw,24px)', letterSpacing: '-0.03em', color: 'var(--white)', margin: '0'}}>Universidades e escolas</h3>
        <p style={{margin: '14px 0 0', fontSize: '12px', lineHeight: '1.85', color: 'var(--text-2)', textWrap: 'pretty'}}>Você coordena disciplinas ou programas de empreendedorismo e precisa acompanhar dezenas de projetos ao mesmo tempo.</p>
        <ul style={{listStyle: 'none', margin: '22px 0 0', padding: '0', display: 'grid', gap: '12px'}}>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '10px', alignItems: 'start', fontSize: '11.5px', lineHeight: '1.7', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)', lineHeight: '1.7'}}>—</span><span>Painel com todas as turmas e o progresso de cada aluno</span></li>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '10px', alignItems: 'start', fontSize: '11.5px', lineHeight: '1.7', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)', lineHeight: '1.7'}}>—</span><span>Alertas de projetos parados antes que seja tarde</span></li>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '10px', alignItems: 'start', fontSize: '11.5px', lineHeight: '1.7', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)', lineHeight: '1.7'}}>—</span><span>Metodologia estruturada, do canvas ao pitch</span></li>
        </ul>
      </div>

      <div style={{background: 'var(--bg)', padding: 'clamp(24px,3vw,34px) clamp(18px,2.4vw,30px)'}}>
        <h3 style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(18px,1.9vw,24px)', letterSpacing: '-0.03em', color: 'var(--white)', margin: '0'}}>Aceleradoras e programas</h3>
        <p style={{margin: '14px 0 0', fontSize: '12px', lineHeight: '1.85', color: 'var(--text-2)', textWrap: 'pretty'}}>Você seleciona e desenvolve startups em lote, e precisa de padrão para comparar.</p>
        <ul style={{listStyle: 'none', margin: '22px 0 0', padding: '0', display: 'grid', gap: '12px'}}>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '10px', alignItems: 'start', fontSize: '11.5px', lineHeight: '1.7', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)', lineHeight: '1.7'}}>—</span><span>Diagnóstico consistente entre todos os projetos</span></li>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '10px', alignItems: 'start', fontSize: '11.5px', lineHeight: '1.7', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)', lineHeight: '1.7'}}>—</span><span>Mentores externos com acesso de comentário, sem edição</span></li>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '10px', alignItems: 'start', fontSize: '11.5px', lineHeight: '1.7', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)', lineHeight: '1.7'}}>—</span><span>Exportação padronizada para comitês de seleção</span></li>
        </ul>
      </div>

    </div>
  </section>

  <section id="planos" data-screen-label="Planos"  style={{position: 'relative', maxWidth: '1440px', margin: '0 auto', padding: 'clamp(56px,8vw,120px) clamp(16px,4vw,48px)', borderTop: '1px solid var(--border-1)'}}>

    <div data-reveal="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', maxWidth: '680px'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: '10px', fontSize: '10px', letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--gold)'}}>
        <span style={{display: 'block', width: '7px', height: '8px', background: 'var(--gold)', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)'}}></span>
        Planos
      </div>
      <h2 style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', letterSpacing: '-0.04em', lineHeight: '1.06', fontSize: 'clamp(28px,3.4vw,44px)', color: 'var(--white)', margin: '16px 0 0', textWrap: 'balance'}}>Comece grátis. Pague quando fizer sentido.</h2>
      <p style={{margin: '18px 0 0', maxWidth: '56ch', fontSize: '13px', lineHeight: '1.85', color: 'var(--text-2)'}}>Sem cartão de crédito para começar. Cancele quando quiser.</p>
    </div>

    <div data-reveal="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', marginTop: 'clamp(32px,4vw,48px)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '14px'}}>
      <div style={{display: 'flex', border: '1px solid var(--border-2)', padding: '2px', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)'}}>
        <button onClick={() => setAnnual(false)} style={{fontFamily: "'IBM Plex Mono', monospace", fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase', border: 'none', cursor: 'pointer', padding: '9px 18px', background: annual ? "transparent" : "var(--su3)", color: annual ? "var(--text-2)" : "var(--white)"}}>Mensal</button>
        <button onClick={() => setAnnual(true)} style={{fontFamily: "'IBM Plex Mono', monospace", fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase', border: 'none', cursor: 'pointer', padding: '9px 18px', background: annual ? "var(--su3)" : "transparent", color: annual ? "var(--white)" : "var(--text-2)"}}>Anual</button>
      </div>
      <span style={{fontSize: '10px', letterSpacing: '0.06em', color: 'var(--gold)'}}>2 meses grátis no anual</span>
    </div>

    <div data-reveal="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', marginTop: 'clamp(28px,3.5vw,40px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(268px,1fr))', gap: '14px', alignItems: 'start'}}>

      <div style={{background: 'var(--su)', border: '1px solid var(--border-1)', padding: 'clamp(24px,2.6vw,30px)', marginTop: 'clamp(0px,1.6vw,18px)', clipPath: 'polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)', display: 'flex', flexDirection: 'column', gap: '22px'}}>
        <div>
          <div style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: '15px', letterSpacing: '-0.02em', color: 'var(--white)'}}>Free</div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '14px'}}>
            <span style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(32px,3.4vw,42px)', letterSpacing: '-0.045em', lineHeight: '1', color: 'var(--white)'}}>R$ 0</span>
            <span style={{fontSize: '10.5px', color: '#7E848D'}}>para sempre</span>
          </div>
        </div>
        <ul style={{listStyle: 'none', margin: '0', padding: '0', display: 'grid', gap: '11px', flex: '1'}}>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-2)'}}><span style={{color: '#7E848D'}}>—</span><span>1 projeto</span></li>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-2)'}}><span style={{color: '#7E848D'}}>—</span><span>G-Canvas completo, 7 módulos</span></li>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-2)'}}><span style={{color: '#7E848D'}}>—</span><span>Mentor IA, 10 perguntas por mês</span></li>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-2)'}}><span style={{color: '#7E848D'}}>—</span><span>5 diagnósticos por mês</span></li>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-2)'}}><span style={{color: '#7E848D'}}>—</span><span>Exportação em JSON e imagem</span></li>
        </ul>
        <Link to={routes.registro()}><button style={{fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-1)', background: 'transparent', border: '1px solid var(--border-3)', padding: '14px 20px', minHeight: '46px', cursor: 'pointer', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)', transition: 'background .2s,border-color .2s'}} >Criar conta grátis</button></Link>
      </div>

      <div style={{background: 'linear-gradient(135deg,#ED1E5A 0%,#C4267E 50%,#9B2AA0 100%)', padding: '1px', clipPath: 'polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)'}}>
        <div style={{background: 'var(--su)', padding: 'clamp(26px,2.8vw,34px)', clipPath: 'polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)', display: 'flex', flexDirection: 'column', gap: '22px'}}>
          <div>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px'}}>
              <span style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: '15px', letterSpacing: '-0.02em', color: 'var(--white)'}}>Pro</span>
              <span style={{fontSize: '9px', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--gold)', border: '1px solid rgba(251,182,20,0.4)', padding: '3px 8px', clipPath: 'polygon(3px 0,100% 0,100% calc(100% - 3px),calc(100% - 3px) 100%,0 100%,0 3px)'}}>recomendado</span>
            </div>
            <div style={{display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '14px'}}>
              <span style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(34px,3.8vw,46px)', letterSpacing: '-0.045em', lineHeight: '1', color: 'var(--white)'}}>{annual ? "R$ 390" : "R$ 39"}</span>
              <span style={{fontSize: '10.5px', color: 'var(--text-2)'}}>{annual ? "/ ano" : "/ mês"}</span>
            </div>
            <div style={{marginTop: '8px', fontSize: '10px', color: '#7E848D'}}>{annual ? "Equivale a R$ 32,50 por mês. Dois meses grátis." : "Cobrança mensal. Cancele quando quiser."}</div>
          </div>
          <ul style={{listStyle: 'none', margin: '0', padding: '0', display: 'grid', gap: '11px', flex: '1'}}>
            <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)'}}>—</span><span>Projetos ilimitados</span></li>
            <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)'}}>—</span><span>Plano de Negócios completo, 11 módulos</span></li>
            <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)'}}>—</span><span>Mentor IA e diagnósticos ilimitados</span></li>
            <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)'}}>—</span><span>Validação de PMF e pitch em 6 formatos</span></li>
            <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)'}}>—</span><span>Pesquisa de mercado com IA</span></li>
            <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)'}}>—</span><span>Exportação em PDF, PPTX e DOCX</span></li>
            <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-1)'}}><span style={{color: 'var(--gold)'}}>—</span><span>Até 3 colaboradores por projeto</span></li>
          </ul>
          <button style={{fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--white)', background: 'linear-gradient(135deg,#ED1E5A 0%,#C4267E 50%,#9B2AA0 100%)', border: 'none', padding: '15px 22px', minHeight: '46px', cursor: 'pointer', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)', transition: 'filter .15s'}}  >Assinar o Pro</button>
        </div>
      </div>

      <div style={{background: 'var(--su)', border: '1px solid var(--border-1)', padding: 'clamp(24px,2.6vw,30px)', marginTop: 'clamp(0px,1.6vw,18px)', clipPath: 'polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)', display: 'flex', flexDirection: 'column', gap: '22px'}}>
        <div>
          <div style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: '15px', letterSpacing: '-0.02em', color: 'var(--white)'}}>Institucional</div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '14px'}}>
            <span style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: 'clamp(26px,2.8vw,34px)', letterSpacing: '-0.04em', lineHeight: '1.2', color: 'var(--white)'}}>Sob consulta</span>
          </div>
        </div>
        <ul style={{listStyle: 'none', margin: '0', padding: '0', display: 'grid', gap: '11px', flex: '1'}}>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-2)'}}><span style={{color: '#7E848D'}}>—</span><span>Tudo do Pro, sem limites</span></li>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-2)'}}><span style={{color: '#7E848D'}}>—</span><span>Painel do professor e gestão de turmas</span></li>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-2)'}}><span style={{color: '#7E848D'}}>—</span><span>Colaboradores ilimitados</span></li>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-2)'}}><span style={{color: '#7E848D'}}>—</span><span>Relatórios institucionais</span></li>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-2)'}}><span style={{color: '#7E848D'}}>—</span><span>Marca própria nos documentos exportados</span></li>
          <li style={{display: 'grid', gridTemplateColumns: '14px 1fr', gap: '9px', fontSize: '11.5px', lineHeight: '1.65', color: 'var(--text-2)'}}><span style={{color: '#7E848D'}}>—</span><span>Suporte dedicado</span></li>
        </ul>
        <button style={{fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-1)', background: 'transparent', border: '1px solid var(--border-3)', padding: '14px 20px', minHeight: '46px', cursor: 'pointer', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)', transition: 'background .2s,border-color .2s'}} >Falar com a equipe</button>
      </div>

    </div>

    <p data-reveal="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', margin: 'clamp(24px,3vw,36px) auto 0', maxWidth: '60ch', textAlign: 'center', fontSize: '10.5px', lineHeight: '1.8', color: '#7E848D'}}>Planos institucionais para universidades, escolas e aceleradoras. Fale com a gente para condições por volume.</p>

  </section>

  <section data-screen-label="CTA final"  style={{position: 'relative', borderTop: '1px solid var(--border-1)', overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: '0', opacity: '0.10', pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{<CtaBand compact={compact} />}</div>
    <div data-reveal="1" style={{opacity: '0', transform: 'translateY(16px)', transition: 'opacity .5s cubic-bezier(.2,.7,.3,1),transform .5s cubic-bezier(.2,.7,.3,1)', position: 'relative', maxWidth: '1440px', margin: '0 auto', padding: 'clamp(88px,12vw,176px) clamp(16px,4vw,48px)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '24px'}}>
      <h2 style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', letterSpacing: '-0.045em', lineHeight: '1.04', fontSize: 'clamp(32px,4.6vw,58px)', color: 'var(--white)', margin: '0', maxWidth: '18ch', textWrap: 'balance'}}>Sua ideia merece as perguntas certas</h2>
      <p style={{margin: '0', maxWidth: '52ch', fontSize: '12.5px', lineHeight: '1.85', color: 'var(--text-2)', textWrap: 'pretty'}}>Comece agora. Leva menos de um minuto para criar o primeiro projeto.</p>
      <Link to={routes.registro()}><button style={{fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--white)', background: 'linear-gradient(135deg,#ED1E5A 0%,#C4267E 50%,#9B2AA0 100%)', border: 'none', padding: '16px 30px', minHeight: '48px', cursor: 'pointer', clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)', transition: 'filter .15s'}}  >Criar conta grátis</button></Link>
      <span style={{fontSize: '10px', letterSpacing: '0.06em', color: '#7E848D'}}>Grátis para sempre no plano inicial · Sem cartão de crédito</span>
    </div>
  </section>

  <footer data-screen-label="Rodapé" style={{borderTop: '1px solid var(--border-1)', padding: 'clamp(40px,5vw,64px) clamp(16px,4vw,48px) clamp(28px,3vw,40px)'}}>
    <div style={{maxWidth: '1440px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(148px,1fr))', gap: 'clamp(28px,4vw,56px)'}}>
      <div style={{gridColumn: '1/-1', maxWidth: '34ch'}}>
        <a href="#!" style={{display: 'inline-flex', alignItems: 'center', gap: '10px'}}>
          <Logo variant="mark" size={26} color="gradient" />
          <span style={{fontFamily: "'Syne', sans-serif", fontWeight: '800', fontSize: '16px', letterSpacing: '-0.04em', color: 'var(--white)'}}>gcanvas</span>
        </a>
        <p style={{margin: '16px 0 0', maxWidth: '34ch', fontSize: '11px', lineHeight: '1.8', color: '#7E848D'}}>Do canvas à captação, com um mentor que faz as perguntas certas.</p>
      </div>
      <nav style={{display: 'grid', gap: '11px', alignContent: 'start'}}>
        <span style={{fontSize: '9px', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7E848D'}}>Produto</span>
        <a href="#como-funciona" style={{fontSize: '11.5px', color: 'var(--text-2)'}} >Como funciona</a>
        <a href="#modulos" style={{fontSize: '11.5px', color: 'var(--text-2)'}} >Módulos</a>
        <a href="#planos" style={{fontSize: '11.5px', color: 'var(--text-2)'}} >Planos</a>
        <a href="#para-quem" style={{fontSize: '11.5px', color: 'var(--text-2)'}} >Para universidades</a>
      </nav>
      <nav style={{display: 'grid', gap: '11px', alignContent: 'start'}}>
        <span style={{fontSize: '9px', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7E848D'}}>Recursos</span>
        <a href="#!" style={{fontSize: '11.5px', color: 'var(--text-2)'}} >Central de ajuda</a>
        <a href="#!" style={{fontSize: '11.5px', color: 'var(--text-2)'}} >Blog</a>
        <a href="#!" style={{fontSize: '11.5px', color: 'var(--text-2)'}} >Guia do empreendedor</a>
      </nav>
      <nav style={{display: 'grid', gap: '11px', alignContent: 'start'}}>
        <span style={{fontSize: '9px', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7E848D'}}>Empresa</span>
        <a href="#!" style={{fontSize: '11.5px', color: 'var(--text-2)'}} >Sobre</a>
        <a href="#!" style={{fontSize: '11.5px', color: 'var(--text-2)'}} >Contato</a>
        <a href="#!" style={{fontSize: '11.5px', color: 'var(--text-2)'}} >Trabalhe conosco</a>
      </nav>
      <nav style={{display: 'grid', gap: '11px', alignContent: 'start'}}>
        <span style={{fontSize: '9px', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7E848D'}}>Legal</span>
        <a href="#!" style={{fontSize: '11.5px', color: 'var(--text-2)'}} >Termos de Uso</a>
        <a href="#!" style={{fontSize: '11.5px', color: 'var(--text-2)'}} >Política de Privacidade</a>
        <a href="#!" style={{fontSize: '11.5px', color: 'var(--text-2)'}} >LGPD</a>
      </nav>
    </div>
    <div style={{maxWidth: '1440px', margin: 'clamp(32px,4vw,52px) auto 0', paddingTop: '20px', borderTop: '1px solid var(--border-1)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px'}}>
      <span style={{fontSize: '10px', lineHeight: '1.8', color: '#7E848D'}}>Hub Gênesis Ltda. · CNPJ 38.028.418/0001-80 · © 2026</span>
      <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
        <a href="#!" aria-label="LinkedIn" style={{display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', border: '1px solid var(--border-2)', color: 'var(--text-2)', clipPath: 'polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px)', transition: 'color .2s,border-color .2s'}} >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4.5 9v10M4.5 5.2v.02M10 19v-5.5a3 3 0 0 1 6 0V19"></path></svg>
        </a>
        <a href="#!" aria-label="Instagram" style={{display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', border: '1px solid var(--border-2)', color: 'var(--text-2)', clipPath: 'polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px)', transition: 'color .2s,border-color .2s'}} >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none"></circle></svg>
        </a>
        <a href="#!" aria-label="GitHub" style={{display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', border: '1px solid var(--border-2)', color: 'var(--text-2)', clipPath: 'polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px)', transition: 'color .2s,border-color .2s'}} >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M9.2 20.4v-2.7c-3 .6-3.8-1.4-3.8-1.4-.5-1.2-1.2-1.6-1.2-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.6 1.2 3.2.9.1-.7.4-1.2.7-1.5-2.4-.3-4.9-1.2-4.9-5.3 0-1.2.4-2.1 1.1-2.9-.1-.3-.5-1.4.1-2.8 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.3 0c2-1.4 2.9-1.1 2.9-1.1.6 1.4.2 2.5.1 2.8.7.8 1.1 1.7 1.1 2.9 0 4.1-2.5 5-4.9 5.3.4.3.7 1 .7 2v3.9"></path></svg>
        </a>
      </div>
    </div>
  </footer>
</div>

  );
}
