</x-dc>
<script type="text/x-dc" data-dc-script="" data-props="{&quot;fillDuration&quot;:{&quot;editor&quot;:&quot;range&quot;,&quot;default&quot;:2.5,&quot;min&quot;:1,&quot;max&quot;:5,&quot;step&quot;:0.1,&quot;unit&quot;:&quot;s&quot;,&quot;tsType&quot;:&quot;number&quot;,&quot;section&quot;:&quot;Malha hexagonal&quot;},&quot;meshOpacity&quot;:{&quot;editor&quot;:&quot;range&quot;,&quot;default&quot;:1,&quot;min&quot;:0.2,&quot;max&quot;:1,&quot;step&quot;:0.05,&quot;tsType&quot;:&quot;number&quot;,&quot;section&quot;:&quot;Malha hexagonal&quot;}}">
class Component extends DCLogic {
  state = { compact: typeof window !== 'undefined' && window.innerWidth < 760, typed: 0, dots: false };

  _done = {};

  setSecRef = (el) => {
    if (!el || this._sec === el) return;
    this._sec = el;
    this.attachReveals(el);
  };

  setMentorRef = (el) => {
    if (!el || this._mentor === el) return;
    this._mentor = el;
    this.attachReveals(el);
    const anchor = el.querySelector('[data-typing-anchor]') || el;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { io.disconnect(); this.startTyping(); } });
    }, { threshold: 0.35 });
    io.observe(anchor);
  };

  setCtaRef = (el) => {
    if (!el || this._cta === el) return;
    this._cta = el;
    this.attachReveals(el);
  };

  ctaBand() {
    const h = React.createElement;
    const compact = this.state.compact;
    const R = compact ? 16 : 22, s = Math.sqrt(3) * R, rs = 1.5 * R;
    const cols = compact ? 9 : 22, rows = compact ? 7 : 9;
    const W = s * (cols + 0.5), H = rs * (rows - 1) + 2 * R;
    const pts = (cx, cy) => {
      let p = '';
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 180 * (60 * i - 90);
        p += (cx + R * Math.cos(a)).toFixed(1) + ',' + (cy + R * Math.sin(a)).toFixed(1) + ' ';
      }
      return p.trim();
    };
    const cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const cx = s * (c + (r % 2 ? 0.5 : 0)) + s / 2, cy = R + rs * r;
      cells.push(h('polygon', {
        key: r + '-' + c, points: pts(cx, cy),
        fill: 'url(#gcCtaGrad)', stroke: 'rgba(255,255,255,0.10)', strokeWidth: 1
      }));
    }
    return h('svg', {
      viewBox: `0 0 ${W.toFixed(0)} ${H.toFixed(0)}`, width: '100%', height: '100%',
      preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true',
      style: { display: 'block' }
    }, [
      h('defs', { key: 'd' },
        h('linearGradient', { id: 'gcCtaGrad', x1: '0', y1: '0', x2: W, y2: H, gradientUnits: 'userSpaceOnUse' }, [
          h('stop', { key: 0, offset: '0%', stopColor: '#ED1E5A' }),
          h('stop', { key: 1, offset: '50%', stopColor: '#C4267E' }),
          h('stop', { key: 2, offset: '100%', stopColor: '#9B2AA0' })
        ])
      ),
      h('g', { key: 'g' }, cells)
    ]);
  }

  setPlansRef = (el) => {
    if (!el || this._plans === el) return;
    this._plans = el;
    this.attachReveals(el);
  };

  setAudienceRef = (el) => {
    if (!el || this._aud === el) return;
    this._aud = el;
    this.attachReveals(el);
  };

  setModulesRef = (el) => {
    if (!el || this._mods === el) return;
    this._mods = el;
    this.attachReveals(el);
    el.querySelectorAll('[data-cell]').forEach((cell) => {
      const tip = cell.querySelector('[data-tip]');
      if (!tip) return;
      const on = () => { tip.style.opacity = '1'; tip.style.transform = 'translate(-50%,0)'; };
      const off = () => { tip.style.opacity = '0'; tip.style.transform = 'translate(-50%,-4px)'; };
      cell.addEventListener('mouseenter', on);
      cell.addEventListener('mouseleave', off);
      cell.addEventListener('focus', on);
      cell.addEventListener('blur', off);
    });
  };

  startTyping() {
    if (this._typedStarted) return;
    this._typedStarted = true;
    const full = this.replyLen();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.setState({ typed: full, dots: false });
      return;
    }
    this.setState({ dots: true });
    setTimeout(() => {
      this.setState({ dots: false });
      const step = () => {
        const n = this.state.typed + 2;
        if (n >= full) { this.setState({ typed: full }); return; }
        this.setState({ typed: n });
        this._t = setTimeout(step, 16);
      };
      step();
    }, 950);
  }

  componentWillUnmount2() { clearTimeout(this._t); }

  replyParts() {
    return [
      '"Mais completo" é uma característica do produto, não um benefício para o cliente. ',
      'Osterwalder',
      ' chamaria isso de descrição de features, não de proposta de valor. Se o seu cliente tivesse que explicar em 10 segundos por que ele te escolheu, o que ele diria?'
    ];
  }
  replyLen() { return this.replyParts().join('').length; }

  attachReveals(el) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show = (node) => {
      if (reduce) node.style.transition = 'none';
      node.style.opacity = '1';
      node.style.transform = 'none';
      const row = node.getAttribute('data-hexrow');
      if (row != null) {
        this._done[row] = true;
        const cells = node.querySelectorAll('[data-hexcell]');
        cells.forEach((c, i) => {
          const t = reduce ? 0 : 90 + i * 110;
          setTimeout(() => { c.style.opacity = '1'; }, t);
        });
      }
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
    el.querySelectorAll('[data-reveal]').forEach((n) => io.observe(n));
  }

  // Cluster of 7 hexes; `filled` of them light up when the row reveals.
  cluster(row, filled, gradient) {
    const h = React.createElement;
    const R = 13, s = Math.sqrt(3) * R;
    const centers = [[0, 0], [0, -1.5], [0.87, -0.75], [0.87, 0.75], [0, 1.5], [-0.87, 0.75], [-0.87, -0.75]];
    const W = s * 3.2, H = R * 5.4;
    const cx0 = W / 2, cy0 = H / 2;
    const pts = (cx, cy) => {
      let p = '';
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 180 * (60 * i - 90);
        p += (cx + R * Math.cos(a)).toFixed(1) + ',' + (cy + R * Math.sin(a)).toFixed(1) + ' ';
      }
      return p.trim();
    };
    const already = !!this._done[row];
    const cells = centers.map((c, i) => {
      const cx = cx0 + c[0] * s, cy = cy0 + c[1] * R;
      const isOn = i < filled;
      return h('polygon', {
        key: i, points: pts(cx, cy),
        fill: isOn ? (gradient ? `url(#gcGrad2-${row})` : 'rgba(255,255,255,0.13)') : 'none',
        stroke: isOn ? (gradient ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.26)') : 'rgba(255,255,255,0.10)',
        strokeWidth: 1,
        'data-hexcell': isOn ? '1' : null,
        style: isOn ? { opacity: already ? 1 : 0, transition: 'opacity .45s ease-out' } : null
      });
    });
    return h('svg', {
      viewBox: `0 0 ${W.toFixed(0)} ${H.toFixed(0)}`, width: '100%',
      style: { display: 'block' }, 'aria-hidden': 'true'
    }, [
      h('defs', { key: 'd' },
        h('linearGradient', { id: `gcGrad2-${row}`, x1: '0', y1: '0', x2: W, y2: H, gradientUnits: 'userSpaceOnUse' }, [
          h('stop', { key: 0, offset: '0%', stopColor: '#ED1E5A' }),
          h('stop', { key: 1, offset: '50%', stopColor: '#C4267E' }),
          h('stop', { key: 2, offset: '100%', stopColor: '#9B2AA0' })
        ])
      ),
      h('g', { key: 'c' }, cells)
    ]);
  }

  componentDidMount() {
    this._onResize = () => {
      const c = window.innerWidth < 760;
      if (c !== this.state.compact) this.setState({ compact: c });
    };
    window.addEventListener('resize', this._onResize);
  }
  componentWillUnmount() { window.removeEventListener('resize', this._onResize); }

  // Geometric "G": ring band with a gap upper-right + horizontal bar.
  inG(x, y) {
    const r = Math.sqrt(x * x + y * y);
    const bar = Math.abs(y) <= 0.14 && x >= 0.30 && x <= 1.02;
    if (bar) return true;
    if (r < 0.60 || r > 1.02) return false;
    let a = Math.atan2(-y, x) * 180 / Math.PI;
    if (a < 0) a += 360;
    if (a > 4 && a < 46) return false; // opening
    return true;
  }

  renderVals() {
    const h = React.createElement;
    const compact = this.state.compact;
    const R = compact ? 15 : 21;                 // circumradius, pointy-top
    const cols = compact ? 9 : 13;
    const rows = compact ? 11 : 14;
    const colStep = Math.sqrt(3) * R;
    const rowStep = 1.5 * R;
    const annual = !!this.state.annual;
    const p = this.replyParts();
    const n = this.state.typed;
    const dur = Number(this.props.fillDuration ?? 2.5);
    const meshOpacity = Number(this.props.meshOpacity ?? 1);

    const W = colStep * (cols + 0.5) + 4;
    const H = rowStep * (rows - 1) + 2 * R + 4;
    const gcx = W / 2, gcy = H / 2;
    const sx = colStep * (compact ? 4.1 : 4.4);
    const sy = rowStep * (compact ? 4.3 : 4.6);

    const pts = (cx, cy) => {
      let p = '';
      for (let i = 0; i < 6; i++) {
        const ang = Math.PI / 180 * (60 * i - 90);
        p += (cx + R * Math.cos(ang)).toFixed(1) + ',' + (cy + R * Math.sin(ang)).toFixed(1) + ' ';
      }
      return p.trim();
    };

    const bg = [], on = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = 2 + colStep * (c + (r % 2 ? 0.5 : 0)) + colStep / 2;
        const cy = 2 + R + rowStep * r;
        const nx = (cx - gcx) / sx, ny = (cy - gcy) / sy;
        if (this.inG(nx, ny)) {
          let a = Math.atan2(-ny, nx) * 180 / Math.PI;
          if (a < 0) a += 360;
          const isBar = Math.abs(ny) <= 0.14 && nx >= 0.30 && Math.sqrt(nx * nx + ny * ny) < 0.62;
          const key = isBar ? 400 + nx * 10 : (a - 46 + 360) % 360;
          on.push({ cx, cy, key });
        } else {
          bg.push({ cx, cy });
        }
      }
    }
    on.sort((a, b) => a.key - b.key);

    const bgCells = bg.map((p, i) => h('polygon', {
      key: 'b' + i, points: pts(p.cx, p.cy),
      fill: 'none', stroke: 'rgba(255,255,255,0.07)', strokeWidth: 1
    }));

    const onCells = on.map((p, i) => h('polygon', {
      key: 'g' + i, points: pts(p.cx, p.cy),
      fill: 'url(#gcGrad)', stroke: 'rgba(255,255,255,0.10)', strokeWidth: 1,
      style: {
        opacity: 0,
        animation: `gcCellFill .42s ease-out ${(0.35 + (i / Math.max(1, on.length - 1)) * dur).toFixed(3)}s forwards`
      }
    }));

    const onOutline = on.map((p, i) => h('polygon', {
      key: 'o' + i, points: pts(p.cx, p.cy),
      fill: 'none', stroke: 'rgba(255,255,255,0.07)', strokeWidth: 1
    }));

    const svg = h('svg', {
      viewBox: `0 0 ${W.toFixed(0)} ${H.toFixed(0)}`,
      width: '100%',
      style: { display: 'block', maxWidth: compact ? '340px' : '540px', overflow: 'visible' },
      role: 'img', 'aria-label': 'Malha hexagonal preenchendo-se até formar a letra G'
    }, [
      h('defs', { key: 'd' },
        h('linearGradient', { id: 'gcGrad', x1: '0', y1: '0', x2: W, y2: H, gradientUnits: 'userSpaceOnUse' }, [
          h('stop', { key: 0, offset: '0%', stopColor: '#ED1E5A' }),
          h('stop', { key: 1, offset: '50%', stopColor: '#C4267E' }),
          h('stop', { key: 2, offset: '100%', stopColor: '#9B2AA0' })
        ])
      ),
      h('g', { key: 'bg' }, bgCells),
      h('g', { key: 'oo' }, onOutline),
      h('g', { key: 'on' }, onCells)
    ]);

    const mesh = h('div', {
      style: {
        width: '100%', display: 'flex', justifyContent: 'center', opacity: meshOpacity,
        WebkitMaskImage: 'radial-gradient(ellipse at 50% 50%, #000 58%, transparent 100%)',
        maskImage: 'radial-gradient(ellipse at 50% 50%, #000 58%, transparent 100%)'
      }
    }, svg);

    return {
      mesh,
      setSecRef: this.setSecRef,
      setMentorRef: this.setMentorRef,
      setModulesRef: this.setModulesRef,
      setAudienceRef: this.setAudienceRef,
      setPlansRef: this.setPlansRef,
      setCtaRef: this.setCtaRef,
      ctaMesh: this.ctaBand(),
      setMonthly: () => this.setState({ annual: false }),
      setAnnual: () => this.setState({ annual: true }),
      monthlyBg: annual ? 'transparent' : '#1A1E26',
      monthlyFg: annual ? '#9AA0A8' : '#FFFFFF',
      annualBg: annual ? '#1A1E26' : 'transparent',
      annualFg: annual ? '#FFFFFF' : '#9AA0A8',
      proPrice: annual ? 'R$ 390' : 'R$ 39',
      proPeriod: annual ? '/ ano' : '/ mês',
      proNote: annual ? 'Equivale a R$ 32,50 por mês. Dois meses grátis.' : 'Cobrança mensal. Cancele quando quiser.',
      wideNav: !compact,
      showDots: this.state.dots,
      typing: this.state.typed > 0 && this.state.typed < this.replyLen(),
      replyA: p[0].slice(0, n),
      replyB: p[1].slice(0, Math.max(0, n - p[0].length)),
      replyC: p[2].slice(0, Math.max(0, n - p[0].length - p[1].length)),
      hex1: this.cluster(0, 2, false),
      hex2: this.cluster(1, 3, false),
      hex3: this.cluster(2, 4, false),
      hex4: this.cluster(3, 6, false),
      hex5: this.cluster(4, 7, true)
    };
  }
}
</script>


</body></html>