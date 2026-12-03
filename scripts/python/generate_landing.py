import re

with open('react_converted.jsx') as f:
    html = f.read()

# Fix common issues
html = html.replace('href="#"', 'href="#!"')
html = html.replace('{{ mesh }}', '{<MeshBg compact={compact} />}')
html = html.replace('{{ hex1 }}', '{<HexCluster row={0} filled={2} gradient={false} done={done} />}')
html = html.replace('{{ hex2 }}', '{<HexCluster row={1} filled={3} gradient={false} done={done} />}')
html = html.replace('{{ hex3 }}', '{<HexCluster row={2} filled={4} gradient={false} done={done} />}')
html = html.replace('{{ hex4 }}', '{<HexCluster row={3} filled={6} gradient={false} done={done} />}')
html = html.replace('{{ hex5 }}', '{<HexCluster row={4} filled={7} gradient={true} done={done} />}')
html = html.replace('{{ ctaMesh }}', '{<CtaBand compact={compact} />}')

# States
html = html.replace('{{ monthlyBg }}', '{annual ? "transparent" : "var(--su3)"}')
html = html.replace('{{ monthlyFg }}', '{annual ? "var(--text-2)" : "var(--white)"}')
html = html.replace('{{ annualBg }}', '{annual ? "var(--su3)" : "transparent"}')
html = html.replace('{{ annualFg }}', '{annual ? "var(--white)" : "var(--text-2)"}')
html = html.replace('{{ proPrice }}', '{annual ? "R$ 390" : "R$ 39"}')
html = html.replace('{{ proPeriod }}', '{annual ? "/ ano" : "/ mês"}')
html = html.replace('{{ proNote }}', '{annual ? "Equivale a R$ 32,50 por mês. Dois meses grátis." : "Cobrança mensal. Cancele quando quiser."}')

html = html.replace('setMonthly', '() => setAnnual(false)')
html = html.replace('setAnnual', '() => setAnnual(true)')

# Mentor typed responses
html = html.replace('{{ showDots && (', '{showDots && (')
html = html.replace('{{ typing && (', '{typing && (')

html = html.replace('{{ replyA }}', '{replyA}')
html = html.replace('{{ replyB }}', '{replyB}')
html = html.replace('{{ replyC }}', '{replyC}')

# Routing
html = html.replace("Entrar", "<Link to={routes.login()} style={{fontSize: '11px', letterSpacing: '0.04em', color: 'var(--text-2)'}}>Entrar</Link>")
# The "Criar conta" button needs to be wrapped in <Link> or we replace the button entirely.
# Let's replace button tags containing 'Criar' with a button that onClick navigates or a <Link> styled as button.
# For simplicity, I'll output the JSX and manually fix up the links and refs in an editor script.

with open('LandingTemplate.tsx', 'w') as f:
    f.write(html)
