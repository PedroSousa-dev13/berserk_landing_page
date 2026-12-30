(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const raiz = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const lim = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
  const suave = (n) => n * n * (3 - 2 * n);

  function tela(canvas) {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    const c = canvas.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c, w, h };
  }

  /* Capa: linhas de concentração que seguem o leitor. */
  const capa = $('.capa'), som = $('.som');
  let L = tela($('.linhas'));
  const alvo = { x: .5, y: .4 }, foco = { x: .5, y: .4 };
  let forca = 0, ultimo = 0;
  function linhas() {
    const { c, w, h } = L, R = Math.hypot(w, h);
    const fx = foco.x * w, fy = foco.y * h;
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#fff';
    const n = w < 700 ? 110 : 190, base = Math.min(w, h) * (.36 - .2 * forca);
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i + Math.random() * .8) / n * Math.PI * 2;
      const dentro = base + Math.random() ** 2 * R * .3;
      const larg = (.0015 + Math.random() ** 3 * .017) * (1 + forca * .7);
      c.moveTo(fx + Math.cos(a) * dentro, fy + Math.sin(a) * dentro);
      c.lineTo(fx + Math.cos(a - larg) * R, fy + Math.sin(a - larg) * R);
      c.lineTo(fx + Math.cos(a + larg) * R, fy + Math.sin(a + larg) * R);
    }
    c.fill();
  }

  /* Eclipse: coroa e tinta vermelha a escorrer. */
  let C = tela($('.coroa'));
  const raios = Array.from({ length: 150 }, (_, i) => [(i + Math.random()) / 150 * Math.PI * 2, Math.random() ** 2, Math.random()]);
  const pingos = Array.from({ length: 26 }, () => [Math.random(), .15 + Math.random() ** 2 * .85, 1.5 + Math.random() ** 3 * 15]);
  const sol = $('.sol');
  function coroa(e, k) {
    const { c, w, h } = C;
    c.clearRect(0, 0, w, h);
    const x = sol.offsetLeft + sol.offsetWidth / 2, y = sol.offsetTop + sol.offsetHeight / 2, r = sol.offsetWidth / 2;
    const vermelho = e > .97;
    c.fillStyle = vermelho ? '#b5071c' : '#0b0b0b';
    c.beginPath();
    for (const [a, t, g] of raios) {
      const fim = r * (1.12 + t * (vermelho ? .35 + k * .9 : .75)), l = .004 + g * .012;
      c.moveTo(x + Math.cos(a) * fim, y + Math.sin(a) * fim);
      c.lineTo(x + Math.cos(a - l) * r * 1.03, y + Math.sin(a - l) * r * 1.03);
      c.lineTo(x + Math.cos(a + l) * r * 1.03, y + Math.sin(a + l) * r * 1.03);
    }
    c.fill();
    if (k <= 0) return;
    c.fillStyle = '#b5071c';
    for (const [px, len, l] of pingos) {
      const y2 = len * k * h * .62, x0 = px * w;
      c.fillRect(x0 - l / 2, 0, l, y2);
      c.beginPath(); c.ellipse(x0, y2, l * .75, l * 1.3, 0, 0, 7); c.fill();
    }
  }

  /* Tudo o que depende do scroll passa por aqui. */
  const peso = $('.peso'), bloco = $('.bloco'), ouro = $('.ouro'), ecl = $('.eclipse'), ceu = $('.ceu');
  const tracos = [...document.querySelectorAll('.tracos path')];
  const vh = () => innerHeight;
  const preso = (el) => { const r = el.getBoundingClientRect(); return lim(-r.top / Math.max(1, r.height - vh())); };
  const visivel = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < vh(); };

  function ler() {
    if (calmo.matches) return;
    if (visivel(peso)) {
      const p = preso(peso), curso = bloco.offsetWidth - innerWidth * .72;
      bloco.style.setProperty('--x', (innerWidth * .95 * (1 - lim(p * 2.6)) - curso * lim((p - .3) / .7)).toFixed(1) + 'px');
    }
    if (visivel(ouro)) {
      const r = ouro.getBoundingClientRect();
      ouro.style.setProperty('--d', lim((vh() * .8 - r.top) / r.height).toFixed(4));
    }
    const re = ecl.getBoundingClientRect();
    const antes = lim(1 - re.top / (vh() * 2.5)), depois = lim(re.bottom / vh());
    raiz.style.setProperty('--perto', (antes * depois).toFixed(3));
    if (visivel(ecl)) {
      const p = preso(ecl), e = suave(lim(p / .55)), k = lim((p - .56) / .26);
      const preto = e > .97;
      ecl.style.setProperty('--e', e.toFixed(4));
      ecl.style.setProperty('--k', k.toFixed(3));
      ceu.style.setProperty('--fundo', preto ? '#0b0b0b' : '#fff');
      sol.style.background = preto ? '#b5071c' : '#fff';
      coroa(e, k);
    }
  }

  let pedido = 0, yAntes = scrollY;
  function quadro(t) {
    pedido = 0;
    ler();
    if (calmo.matches || !visivel(capa)) return;
    const dx = alvo.x - foco.x, dy = alvo.y - foco.y;
    foco.x += dx * .16; foco.y += dy * .16; forca *= .9;
    if (t - ultimo > 70) { ultimo = t; linhas(); }
    if (Math.abs(dx) + Math.abs(dy) > .004 || forca > .02) pedir();
  }
  const pedir = () => { if (!pedido) pedido = requestAnimationFrame(quadro); };

  addEventListener('scroll', () => {
    forca = lim(forca + Math.abs(scrollY - yAntes) / 500); yAntes = scrollY; pedir();
  }, { passive: true });
  const mira = (ev) => {
    const r = capa.getBoundingClientRect();
    alvo.x = lim((ev.clientX - r.left) / r.width); alvo.y = lim((ev.clientY - r.top) / r.height); pedir();
  };
  capa.addEventListener('pointermove', mira);
  capa.addEventListener('click', (ev) => {
    if (calmo.matches) return;
    mira(ev); forca = 1;
    const r = capa.getBoundingClientRect(), w = som.offsetWidth, h = som.offsetHeight;
    som.style.left = lim(ev.clientX - r.left - w / 2, 8, Math.max(8, r.width - w - 8)) + 'px';
    som.style.top = lim(ev.clientY - r.top - h / 2, 8, r.height - h - 8) + 'px';
    som.classList.remove('bate'); void som.offsetWidth; som.classList.add('bate');
  });

  /* Os arcos trocam de lugar entre a ordem de leitura e a cronológica. */
  const tira = $('.tira'), botoes = [...document.querySelectorAll('[data-ordem]')];
  botoes.forEach((b) => b.addEventListener('click', () => {
    const chave = b.dataset.ordem, itens = [...tira.children];
    const de = new Map(itens.map((i) => [i, i.getBoundingClientRect()]));
    itens.sort((a, z) => a.dataset[chave] - z.dataset[chave]).forEach((i) => tira.append(i));
    botoes.forEach((o) => o.setAttribute('aria-pressed', o === b));
    $('[role=status]').textContent = 'Ordem: ' + [...tira.querySelectorAll('h3')].map((h) => h.textContent).join(', ');
    if (calmo.matches) return;
    itens.forEach((i) => {
      const a = de.get(i), z = i.getBoundingClientRect(), x = a.left - z.left, y = a.top - z.top;
      if (x || y) i.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.7,0,.15,1)' });
    });
  }));

  function montar() {
    [peso, ouro, ecl].forEach((s) => s.classList.toggle('vivo', !calmo.matches));
    L = tela($('.linhas')); C = tela($('.coroa'));
    // vector-effect mede o tracejado em píxeis do ecrã, por isso o comprimento é medido já esticado
    const sx = ouro.clientWidth / 400, sy = ouro.clientHeight / 1600;
    tracos.forEach((p) => {
      p.removeAttribute('pathLength');
      const n = p.getTotalLength(); let s = 0, a = p.getPointAtLength(0);
      for (let i = 1; i <= 80; i++) { const b = p.getPointAtLength(n * i / 80); s += Math.hypot((b.x - a.x) * sx, (b.y - a.y) * sy); a = b; }
      p.style.setProperty('--c', Math.ceil(s + 4));
    });
    linhas();
    if (calmo.matches) {
      ['--e', '--k'].forEach((v) => ecl.style.removeProperty(v));
      ceu.style.removeProperty('--fundo'); bloco.style.removeProperty('--x'); raiz.style.removeProperty('--perto');
      sol.style.background = '#b5071c'; coroa(1, 1);
    } else ler();
  }
  let larg = 0, alt = 0;
  const medir = () => {
    // no telemóvel a barra do browser muda a altura a meio do scroll: ignorar essas variações
    if (innerWidth === larg && Math.abs(innerHeight - alt) < 120) return;
    larg = innerWidth; alt = innerHeight; montar();
  };
  addEventListener('resize', medir);
  calmo.addEventListener('change', montar);
  medir();
  document.fonts?.ready.then(montar);
})();
