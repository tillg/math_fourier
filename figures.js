/* Alle SVG-Zeichnungen der Seite: window.Figures.<name>(div).
   Braucht window.Signal aus signal.js. Der Helferteil stammt aus math_riemann/figures.js.
   Texte stehen als tr(deutsch, englisch) nebeneinander, die Sprache kommt aus <html lang>.
   Alle Farben stehen als var(--gg-...) im SVG. Ein Themenwechsel wirkt dadurch sofort, ohne Neuzeichnen. */
(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';

  const CSS = `
.fig-root { display: block; width: 100%; min-width: 0; color: var(--gg-text); font: 400 15px/1.6 var(--gg-font-body) }
.fig-root, .fig-root * { box-sizing: border-box }
.fig-controls { display: flex; flex-wrap: wrap; gap: 8px 32px; margin: 0 0 12px; align-items: end }
.fig-slider { flex: 1 1 240px; min-width: 0; max-width: 460px }
.fig-slider label { display: flex; justify-content: space-between; gap: 12px; font: 600 14px/1.4 var(--gg-font-body); color: var(--gg-heading) }
.fig-slider label span:last-child { font-variant-numeric: tabular-nums; white-space: nowrap }
.fig-slider input { display: block; width: 100%; height: 40px; margin: 0; accent-color: var(--gg-accent); cursor: pointer }
.fig-buttons { display: flex; flex-wrap: wrap; gap: 8px }
.fig-root .gg-btn { min-height: 40px }
.fig-root .gg-btn[aria-pressed="true"] { background: var(--gg-bg-3); border-color: var(--gg-text-2) }
.fig-panels { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px 40px }
.fig-wide > .fig-two { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) }
.fig-title { font: 600 14px/1.45 var(--gg-font-body); color: var(--gg-heading); margin: 0 0 6px }
.fig-title span { display: block; font-weight: 400; color: var(--gg-text-2) }
.fig-title sup { line-height: 0 }
.fig-svg { display: block; width: 100%; touch-action: pan-y; user-select: none; -webkit-user-select: none }
.fig-svg text { font: 400 13px var(--gg-font-body); fill: var(--gg-text); font-variant-numeric: tabular-nums;
  paint-order: stroke; stroke: var(--gg-bg); stroke-width: 4px; stroke-linejoin: round }
.fig-svg text.fig-dim { fill: var(--gg-text-2) }
.fig-svg text.fig-key { fill: var(--gg-accent); font-weight: 700 }
.fig-svg text.fig-strong { fill: var(--gg-heading); font-weight: 600 }
.fig-root .fig-formula { margin: 12px 0 0; max-width: none; font: 500 18px/1.5 var(--gg-font-heading); color: var(--gg-heading); font-variant-numeric: tabular-nums }
.fig-formula b { font-weight: 600; color: var(--gg-accent) }
`;

  /* ---------- Helfer ---------- */

  const EN = document.documentElement.lang === 'en';
  const tr = (de, en) => (EN ? en : de);

  let uid = 0;

  function injectCss() {
    if (document.getElementById('fig-style')) return;
    const st = document.createElement('style');
    st.id = 'fig-style';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function html(tag, cls, parent, content) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (content != null) e.innerHTML = content;
    if (parent) parent.appendChild(e);
    return e;
  }

  function svg(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  const V = {
    bg: 'var(--gg-bg)', band: 'var(--gg-bg-2)', head: 'var(--gg-heading)', grey: 'var(--gg-text-2)',
    pale: 'var(--gg-hairline-strong)', hair: 'var(--gg-hairline)', key: 'var(--gg-accent)', soft: 'var(--gg-accent-soft)'
  };

  function line(p, x1, y1, x2, y2, stroke, w) {
    return svg('line', { x1, y1, x2, y2, stroke: stroke || V.hair, 'stroke-width': w || 1 }, p);
  }
  function dot(p, cx, cy, r, fill, stroke) {
    return svg('circle', { cx, cy, r, fill, stroke: stroke || 'none' }, p);
  }
  function text(p, x, y, str, cls, anchor) {
    const e = svg('text', { x, y, 'text-anchor': anchor || 'start' }, p);
    if (cls) e.setAttribute('class', cls);
    e.textContent = str;
    return e;
  }
  function path(p, d, stroke, w) {
    return svg('path', { d, fill: 'none', stroke, 'stroke-width': w || 1.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, p);
  }
  function toPath(pts) {
    return pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join('');
  }
  function arrow(p, x1, y1, x2, y2, color, w, head) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    line(p, x1, y1, x2, y2, color, w);
    if (len < 7) return;
    const a = Math.atan2(y2 - y1, x2 - x1), s = Math.min(head || 9, len * 0.4);
    const q = (d) => [x2 - s * Math.cos(a + d), y2 - s * Math.sin(a + d)];
    svg('path', { d: toPath([q(0.42), [x2, y2], q(-0.42)]) + 'Z', fill: color }, p);
  }

  function num(x, digits) {
    let s = Math.abs(x).toFixed(digits);
    if (x < 0 && Number(s) !== 0) s = '−' + s;
    return EN ? s : s.replace('.', ',');
  }

  function slider(parent, o) {
    const id = 'fig-in-' + (++uid);
    const wrap = html('div', 'fig-slider', parent);
    const lab = html('label', '', wrap);
    lab.htmlFor = id;
    html('span', '', lab, o.label);
    const val = html('span', '', lab);
    const input = html('input', '', wrap);
    Object.assign(input, { id, type: 'range', min: o.min, max: o.max, step: o.step, value: o.value });
    const show = () => {
      const v = Number(input.value);
      val.textContent = o.format(v);
      input.setAttribute('aria-valuetext', o.format(v));
    };
    input.addEventListener('input', () => { show(); o.change(Number(input.value)); });
    show();
    return {
      input,
      set(v) { input.value = v; show(); o.change(Number(input.value)); }
    };
  }

  function button(parent, label, click) {
    const b = html('button', 'gg-btn gg-btn--small gg-btn--secondary', parent, label);
    b.type = 'button';
    b.addEventListener('click', click);
    return b;
  }

  function panel(parent, title, sub) {
    const box = html('div', 'fig-panel', parent);
    const head = html('p', 'fig-title', box, title);
    if (sub) html('span', '', head, sub);
    const s = svg('svg', { class: 'fig-svg', role: 'img', focusable: 'false' }, box);
    return { box, head, svg: s };
  }

  /* Leert ein SVG und setzt es auf w mal h Pixel. Eine Einheit ist immer genau ein Pixel. */
  function reset(p, height) {
    const w = Math.floor(p.box.clientWidth), h = Math.round(typeof height === 'function' ? height(w) : height);
    p.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    p.svg.style.height = h + 'px';
    const layer = svg('g', {});
    if (p.layer) p.svg.replaceChild(layer, p.layer); else p.svg.insertBefore(layer, p.svg.firstChild);
    p.layer = layer;
    return { w, h, g: layer };
  }
  function clipped(g, x, y, width, height) {
    const id = 'fig-clip-' + (++uid);
    const c = svg('clipPath', { id }, g);
    svg('rect', { x, y, width, height }, c);
    return svg('g', { 'clip-path': `url(#${id})` }, g);
  }

  /* Gemeinsamer Rahmen: build() baut die Bedienung und liefert die Zeichenfunktion. */
  function mount(div, build) {
    injectCss();
    div.textContent = '';
    const root = html('div', 'fig-root', div);
    let width = 0, queued = false, draw = null;
    const run = () => {
      queued = false;
      width = root.clientWidth;
      if (!width || !draw) return;
      root.classList.toggle('fig-wide', width >= 640);
      draw(width);
    };
    const redraw = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
    draw = build(root, redraw);
    run();
    new ResizeObserver(() => { if (root.clientWidth !== width) redraw(); }).observe(root);
    // Webschriften ändern die Textbreiten, darum danach einmal neu setzen
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
    return root;
  }

  /* ---------- Bausteine für Kurven ---------- */

  const S = window.Signal, W2 = S.WAVES[0], W5 = S.WAVES[1], W9 = S.WAVES[2];
  const sine = (f) => (t) => S.wave({ f, a: 1, p: 0 }, t);
  const cosine = (f) => (t) => S.wave({ f, a: 1, p: 90 }, t);

  /* Eine Kurve über eine Sekunde. o: x0, x1, y (Nulllinie), u (Pixel pro 1), f, color, w, area */
  function curve(g, o) {
    const n = Math.max(200, Math.round(o.x1 - o.x0)), pts = [];
    for (let i = 0; i <= n; i++) pts.push([o.x0 + i / n * (o.x1 - o.x0), o.y - o.f(i / n) * o.u]);
    if (o.area) {
      const d = `M${o.x0} ${o.y}` + toPath(pts).replace('M', 'L') + `L${o.x1} ${o.y}Z`, r = 3 * o.u;
      svg('path', { d, fill: V.key, 'fill-opacity': 0.35 }, clipped(g, o.x0, o.y - r, o.x1 - o.x0, r));
      svg('path', { d, fill: V.grey, 'fill-opacity': 0.35 }, clipped(g, o.x0, o.y, o.x1 - o.x0, r));
    }
    line(g, o.x0, o.y, o.x1, o.y, V.pale);
    path(g, toPath(pts), o.color, o.w || 2);
  }
  function seconds(g, x0, x1, y) {
    [0, 0.25, 0.5, 0.75, 1].forEach((t) => text(g, x0 + t * (x1 - x0), y, t === 1 ? (x1 - x0 < 360 ? '1 s' : tr('1 Sekunde', '1 second')) : num(t, 2).replace(/[.,]?0+$/, '') || '0', 'fig-dim', t === 0 ? 'start' : t === 1 ? 'end' : 'middle'));
  }
  /* Knöpfe, von denen immer genau einer gedrückt ist */
  function choice(parent, items, start, change) {
    const box = html('div', 'fig-buttons', parent);
    const all = items.map(([value, label]) => {
      const b = button(box, label, () => { mark(value); change(value); });
      b.dataset.value = value;
      return b;
    });
    const mark = (v) => all.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === String(v))));
    mark(start);
  }
  /* Ebene mit Pfeil: nach rechts der Sinustest, nach oben der Kosinustest */
  function arrowPlane(g, o) {
    const { cx, cy, u } = o, r = o.r * u;
    line(g, cx - r - 12, cy, cx + r + 12, cy, V.pale);
    line(g, cx, cy - r - 12, cx, cy + r + 12, V.pale);
  }

  /* ---------- 1. Eine Welle und ihre drei Einstellungen ---------- */

  function wave(div) {
    return mount(div, (root, redraw) => {
      const w = { a: 1, f: 3, p: 0 };
      const ctl = html('div', 'fig-controls', root);
      const set = (k) => (v) => { w[k] = v; redraw(); };
      slider(ctl, { label: tr('Höhe', 'Height'), min: 0.2, max: 1.4, step: 0.1, value: w.a, format: (v) => num(v, 1), change: set('a') });
      slider(ctl, { label: tr('Frequenz', 'Frequency'), min: 1, max: 9, step: 1, value: w.f, format: (v) => v + ' Hz', change: set('f') });
      slider(ctl, { label: tr('Verschiebung', 'Shift'), min: 0, max: 360, step: 15, value: w.p, format: (v) => v + '°', change: set('p') });
      const P = panel(html('div', 'fig-panels', root), tr('Eine Sekunde einer reinen Welle', 'One second of a pure wave'), tr('Blass: dieselbe Welle ohne Verschiebung', 'Pale: the same wave without a shift'));
      const formula = html('p', 'fig-formula', root);
      return () => {
        const { w: W, h, g } = reset(P, 230);
        const x0 = 30, x1 = W - 8, y = (h - 24) / 2, u = (y - 10) / 1.4;
        [1, -1].forEach((v) => { line(g, x0, y - v * u, x1, y - v * u, V.hair); text(g, x0 - 7, y - v * u + 4, num(v, 0), 'fig-dim', 'end'); });
        text(g, x0 - 7, y + 4, '0', 'fig-dim', 'end');
        if (w.p % 360) curve(g, { x0, x1, y, u, f: (t) => S.wave({ ...w, p: 0 }, t), color: V.pale, w: 1.5 });
        curve(g, { x0, x1, y, u, f: (t) => S.wave(w, t), color: V.key, w: 2.5 });
        seconds(g, x0, x1, h - 4);
        formula.innerHTML = `${tr('Welle', 'Wave')}(t) = <b>${num(w.a, 1)}</b> · sin(360° · <b>${w.f}</b> · t + <b>${w.p}°</b>)`;
        P.svg.setAttribute('aria-label', tr(`Eine Sinuswelle mit Höhe ${num(w.a, 1)}, ${w.f} Schwingungen pro Sekunde und ${w.p} Grad Verschiebung.`, `A sine wave with height ${num(w.a, 1)}, ${w.f} oscillations per second and a shift of ${w.p} degrees.`));
      };
    });
  }

  /* ---------- 2. Drei Wellen werden zu einer Kurve ---------- */

  function sum(div) {
    return mount(div, (root) => {
      const t = 0.1;   // der Zeitpunkt aus dem Rechenbeispiel im Text
      const P = panel(html('div', 'fig-panels', root), tr('Drei Wellen und ihre Summe', 'Three waves and their sum'), tr('An jedem Zeitpunkt werden die drei Höhen addiert', 'At every moment the three heights are added'));
      const formula = html('p', 'fig-formula', root);
      return () => {
        const { w, h, g } = reset(P, 420);
        const x0 = 4, x1 = w - 8, u = 27, X = x0 + t * (x1 - x0);
        const rows = [[(s) => S.wave(W2, s), 52, tr('2 Hz, Höhe 1', '2 Hz, height 1')], [(s) => S.wave(W5, s), 132, tr('5 Hz, Höhe 0,6', '5 Hz, height 0.6')], [(s) => S.wave(W9, s), 204, tr('9 Hz, Höhe 0,35', '9 Hz, height 0.35')], [S.signal, 324, tr('Die Summe', 'The sum')]];
        line(g, X, 18, X, h - 22, V.grey);
        rows.forEach(([f, y, name], i) => {
          const key = i === 3, k = key ? 34 : u;
          curve(g, { x0, x1, y, u: k, f, color: key ? V.key : V.grey, w: key ? 2.5 : 2 });
          text(g, x0, y - [36, 28, 22, 66][i], name, key ? 'fig-key' : 'fig-strong');
          dot(g, X, y - f(t) * k, key ? 6 : 4.5, key ? V.key : V.head, V.bg);
        });
        seconds(g, x0, x1, h - 4);
        text(g, X, h - 4, num(t, 1), 'fig-strong', 'middle');
        const [a, b, c] = S.WAVES.map((q) => S.wave(q, t)), plus = (v) => (Number(v.toFixed(2)) < 0 ? ' − ' : ' + ') + num(Math.abs(v), 2);
        formula.innerHTML = `${num(a, 2)}${plus(b)}${plus(c)} ≈ <b>${num(S.signal(t), 2)}</b>`;
        P.svg.setAttribute('aria-label', tr('Drei Sinuswellen mit 2, 5 und 9 Schwingungen pro Sekunde untereinander, darunter ihre Summe: eine unregelmäßig wackelnde Kurve.', 'Three sine waves with 2, 5 and 9 oscillations per second, one below the other, and below them their sum: an irregular, wobbly curve.'));
      };
    });
  }

  /* ---------- 3. Der Test an einer reinen Welle ---------- */

  function testPure(div) {
    return mount(div, (root, redraw) => {
      let f = 5;
      const ctl = html('div', 'fig-controls', root);
      choice(ctl, [[5, tr('Mit 5 Hz testen', 'Test with 5 Hz')], [3, tr('Mit 3 Hz testen', 'Test with 3 Hz')]], f, (v) => { f = v; redraw(); });
      const P = panel(html('div', 'fig-panels', root), tr('Welle mal Testwelle', 'Wave times test wave'), tr('Grün: das Produkt ist positiv. Grau: es ist negativ', 'Green: the product is positive. Grey: it is negative'));
      const out = html('p', 'fig-formula', root);
      return () => {
        const { w, h, g } = reset(P, 330);
        const x0 = 4, x1 = w - 8, u = 30, prod = (t) => sine(5)(t) * sine(f)(t);
        [[sine(5), 56, tr('Die Welle: 5 Hz', 'The wave: 5 Hz'), V.grey], [sine(f), 152, tr(`Die Testwelle: ${f} Hz`, `The test wave: ${f} Hz`), V.head]].forEach(([fn, y, name, color]) => {
          curve(g, { x0, x1, y, u, f: fn, color });
          text(g, x0, y - 38, name, 'fig-strong');
        });
        curve(g, { x0, x1, y: 260, u: 42, f: prod, color: V.key, area: true });
        text(g, x0, 206, tr('Das Produkt', 'The product'), 'fig-key');
        seconds(g, x0, x1, h - 4);
        const r = S.probe(sine(5), f).s;
        out.innerHTML = tr(`Durchschnitt des Produkts: ${f === 5 ? '½' : '0'}, mal 2 ergibt <b>${num(r, 0)}</b>. ${f === 5 ? 'Die 5 Hz stecken drin.' : 'Keine 3 Hz drin.'}`,
          `Average of the product: ${f === 5 ? '½' : '0'}, times 2 gives <b>${num(r, 0)}</b>. ${f === 5 ? 'The 5 Hz are in there.' : 'No 3 Hz in there.'}`);
        P.svg.setAttribute('aria-label', f === 5 ? tr('Das Produkt zweier gleicher Wellen liegt nie unter null.', 'The product of two identical waves is never below zero.') : tr('Das Produkt von 5 Hz und 3 Hz liegt gleich viel über wie unter null.', 'The product of 5 Hz and 3 Hz lies as much above zero as below.'));
      };
    });
  }

  /* ---------- 4. Der Test an der Mischung, zerlegt ---------- */

  function testMix(div) {
    return mount(div, (root, redraw) => {
      let f = 2;
      const ctl = html('div', 'fig-controls', root);
      choice(ctl, [[2, tr('Mit 2 Hz testen', 'Test with 2 Hz')], [3, tr('Mit 3 Hz testen', 'Test with 3 Hz')]], f, (v) => { f = v; redraw(); });
      const P = panel(html('div', 'fig-panels', root), tr('Die Mischung mal Testwelle, zerlegt in ihre drei Teile', 'The mixture times the test wave, split into its three parts'), tr('Rechts steht der Durchschnitt mal 2', 'On the right: the average times 2'));
      return () => {
        const { w, h, g } = reset(P, 560);
        const x0 = 4, x1 = w - 56, u = 26, T = sine(f);
        const rows = [[S.signal, 76, tr('Die ganze Mischung mal Testwelle', 'The whole mixture times the test wave')], ...S.WAVES.map((q, i) => [(t) => S.wave(q, t), [196, 278, 348][i], tr(`Nur der Anteil mit ${q.f} Hz mal Testwelle`, `Only the ${q.f} Hz part times the test wave`)])];
        rows.forEach(([fn, y, name], i) => {
          curve(g, { x0, x1, y, u, f: (t) => fn(t) * T(t), color: i ? V.grey : V.key, area: true });
          text(g, x0, y - [58, 36, 28, 22][i], name, i ? 'fig-strong' : 'fig-key');
          const r = S.probe(fn, f).s;
          text(g, w - 4, y + 5, num(r, 0), Math.abs(r) > 0.01 ? 'fig-key' : 'fig-dim', 'end');
        });
        line(g, 0, 384, w, 384, V.hair);
        // laufende Summe über die ganze Mischung
        const run = [0], M = 1000;
        for (let n = 0; n < M; n++) run.push(run[n] + S.signal(n / M) * T(n / M) * 2 / M);
        text(g, x0, 410, tr('Die laufende Summe der ganzen Mischung', 'The running sum of the whole mixture'), 'fig-key');
        curve(g, { x0, x1, y: 516, u: 80, f: (t) => run[Math.round(t * M)], color: V.key, w: 2.5 });
        text(g, w - 4, 516 - run[M] * 80 + 5, num(run[M], 0), 'fig-key', 'end');
        seconds(g, x0, x1, h - 4);
        const parts = S.WAVES.map((q) => num(S.probe((t) => S.wave(q, t), f).s, 0)).join(', ');
        P.svg.setAttribute('aria-label', tr(`Test mit ${f} Hz. Beiträge der Anteile mit 2, 5 und 9 Hz: ${parts}. Die laufende Summe endet bei ${num(run[M], 0)}.`,
          `Test with ${f} Hz. Contributions of the 2, 5 and 9 Hz parts: ${parts}. The running sum ends at ${num(run[M], 0)}.`));
      };
    });
  }

  /* ---------- 5. Verschiebung: zwei Tests, ein Pfeil ---------- */

  function shift(div) {
    return mount(div, (root, redraw) => {
      let p = 60;
      const ctl = html('div', 'fig-controls', root);
      slider(ctl, { label: tr('Verschiebung der 5-Hz-Welle', 'Shift of the 5 Hz wave'), min: 0, max: 360, step: 15, value: p, format: (v) => v + '°', change: (v) => { p = v; redraw(); } });
      const panels = html('div', 'fig-panels fig-two', root);
      const L = panel(panels, tr('Zwei Tests', 'Two tests'), tr('Grün über null, grau darunter', 'Green above zero, grey below'));
      const R = panel(panels, tr('Ein Pfeil', 'One arrow'), tr('Sinustest nach rechts, Kosinustest nach oben', 'Sine test to the right, cosine test upwards'));
      const out = html('p', 'fig-formula', root);
      return () => {
        const f = (t) => S.wave({ f: 5, a: 0.6, p }, t), r = S.probe(f, 5);
        {
          const { w, h, g } = reset(L, 330), x0 = 4, x1 = w - 60, u = 58;
          [[f, 50, tr('Die Welle, Höhe 0,6', 'The wave, height 0.6'), 0], [(t) => f(t) * sine(5)(t), 158, tr('Mal Sinus', 'Times sine'), r.s], [(t) => f(t) * cosine(5)(t), 266, tr('Mal Kosinus', 'Times cosine'), r.c]].forEach(([fn, y, name, v], i) => {
            curve(g, { x0, x1, y, u: i ? u : 40, f: fn, color: i ? V.key : V.grey, area: !!i });
            text(g, x0, y - (i ? 42 : 32), name, 'fig-strong');
            if (i) text(g, w - 4, y + 5, num(v, 2), 'fig-key', 'end');
          });
          seconds(g, x0, x1, h - 4);
          L.svg.setAttribute('aria-label', tr(`Sinustest ${num(r.s, 2)}, Kosinustest ${num(r.c, 2)}.`, `Sine test ${num(r.s, 2)}, cosine test ${num(r.c, 2)}.`));
        }
        {
          const { w, h, g } = reset(R, 330), cx = w / 2, cy = h / 2, u = Math.min(w / 2 - 40, h / 2 - 30) / 0.6;
          arrowPlane(g, { cx, cy, u, r: 0.6 });
          svg('circle', { cx, cy, r: 0.6 * u, fill: 'none', stroke: V.pale }, g);
          const X = cx + r.s * u, Y = cy - r.c * u;
          line(g, X, cy, X, Y, V.grey, 2);
          line(g, cx, cy, X, cy, V.grey, 2);
          arrow(g, cx, cy, X, Y, V.key, 3, 13);
          const a = Math.min(p, 359.9) * Math.PI / 180, q = 30;
          if (p > 0) path(g, `M${cx + q} ${cy}A${q} ${q} 0 ${p > 180 ? 1 : 0} 0 ${(cx + q * Math.cos(a)).toFixed(2)} ${(cy - q * Math.sin(a)).toFixed(2)}`, V.head, 1.5);
          const m = p > 0 ? a / 2 : 0.35;
          text(g, cx + 50 * Math.cos(m), cy - 50 * Math.sin(m) + 5, p + '°', 'fig-strong', 'middle');
          text(g, 2, 14, tr('Kosinustest ↑', 'Cosine test ↑'), 'fig-dim');
          text(g, w - 2, h - 6, tr('Sinustest →', 'Sine test →'), 'fig-dim', 'end');
          R.svg.setAttribute('aria-label', tr(`Ein Pfeil der Länge 0,6, der in Richtung ${p} Grad zeigt. Beim Verschieben wandert er im Kreis.`, `An arrow of length 0.6 pointing towards ${p} degrees. As the shift changes, it moves around in a circle.`));
        }
        out.innerHTML = tr(`Sinustest ${num(r.s, 2)}, Kosinustest ${num(r.c, 2)}, Pfeillänge <b>${num(r.len, 2)}</b>`, `Sine test ${num(r.s, 2)}, cosine test ${num(r.c, 2)}, arrow length <b>${num(r.len, 2)}</b>`);
      };
    });
  }

  /* ---------- 6. Aufwickeln ---------- */

  function winding(div) {
    return mount(div, (root, redraw) => {
      let f = 3;
      const seen = new Set([f]);
      const ctl = html('div', 'fig-controls', root);
      slider(ctl, { label: tr('Umdrehungen pro Sekunde', 'Turns per second'), min: 1, max: 12, step: 1, value: f, format: (v) => String(v), change: (v) => { f = v; seen.add(v); redraw(); } });
      const panels = html('div', 'fig-panels fig-two', root);
      const L = panel(panels, tr('Die aufgewickelte Kurve', 'The wound-up curve'), tr('Grüner Punkt: ihr Schwerpunkt', 'Green dot: its centre of mass'));
      const R = panel(panels, tr('Abstand des Schwerpunkts von der Mitte, mal 2', 'Distance of the centre of mass from the middle, times 2'), tr('Jede ausprobierte Geschwindigkeit bleibt stehen', 'Every speed you try stays on the chart'));
      return () => {
        const r = S.probe(S.signal, f);
        {
          const { w, h, g } = reset(L, (b) => Math.min(b, 340)), cx = w / 2, cy = h / 2, u = (Math.min(w, h) / 2 - 16) / 1.9;
          arrowPlane(g, { cx, cy, u, r: 1.9 });
          const pts = [];
          for (let i = 0; i <= 1500; i++) {
            const t = i / 1500, v = S.signal(t) * u, a = 2 * Math.PI * f * t;
            pts.push([cx + v * Math.sin(a), cy - v * Math.cos(a)]);
          }
          path(g, toPath(pts), V.grey, 1.5);
          const X = cx + r.s / 2 * u, Y = cy - r.c / 2 * u;
          line(g, cx, cy, X, Y, V.key, 3);
          dot(g, X, Y, 7, V.key, V.bg);
          L.svg.setAttribute('aria-label', tr(`Die Kurve, mit ${f} Umdrehungen pro Sekunde um die Mitte gewickelt. Der Schwerpunkt liegt ${num(r.len / 2, 2)} von der Mitte entfernt.`, `The curve, wound around the middle at ${f} turns per second. The centre of mass is ${num(r.len / 2, 2)} away from the middle.`));
        }
        {
          const { w, h, g } = reset(R, 300), x0 = 30, x1 = w - 4, y0 = h - 44, y1 = 24, step = (x1 - x0) / 12;
          [0, 0.5, 1].forEach((v) => { const y = y0 - v * (y0 - y1); line(g, x0, y, x1, y, v ? V.hair : V.pale); text(g, x0 - 7, y + 4, num(v, v === 0.5 ? 1 : 0), 'fig-dim', 'end'); });
          for (let k = 1; k <= 12; k++) {
            const x = x0 + (k - 0.5) * step, now = k === f;
            text(g, x, y0 + 18, String(k), now ? 'fig-key' : 'fig-dim', 'middle');
            if (!seen.has(k)) continue;
            const v = S.probe(S.signal, k).len, bh = Math.max(v * (y0 - y1), 2);
            svg('rect', { x: x - step * 0.3, y: y0 - bh, width: step * 0.6, height: bh, fill: now ? V.key : V.grey }, g);
            if (now) text(g, x, y0 - bh - 7, num(v, 2), 'fig-key', 'middle');
          }
          text(g, x1, h - 6, tr('Umdrehungen pro Sekunde', 'Turns per second'), 'fig-dim', 'end');
          R.svg.setAttribute('aria-label', tr(`Balken für die ausprobierten Geschwindigkeiten. Bei ${f} ist der Wert ${num(r.len, 2)}.`, `Bars for the speeds tried so far. At ${f} the value is ${num(r.len, 2)}.`));
        }
      };
    });
  }

  /* ---------- 7. Spektrum, mit abschaltbaren Balken ---------- */

  function spectrum(div) {
    return mount(div, (root, redraw) => {
      const on = [true, true, true];
      const ctl = html('div', 'fig-controls', root), box = html('div', 'fig-buttons', ctl);
      S.WAVES.forEach((q, i) => {
        const b = button(box, `${q.f} Hz`, () => { on[i] = !on[i]; b.setAttribute('aria-pressed', String(on[i])); redraw(); });
        b.setAttribute('aria-pressed', 'true');
      });
      const panels = html('div', 'fig-panels fig-two', root);
      const L = panel(panels, tr('Das Spektrum', 'The spectrum'), tr('Welche Frequenz steckt wie stark drin?', 'How strong is each frequency?'));
      const R = panel(panels, tr('Die Kurve, daraus zurückgebaut', 'The curve, rebuilt from it'), tr('Blass: das Original', 'Pale: the original'));
      const mix = (t) => S.WAVES.reduce((s, q, i) => s + (on[i] ? S.wave(q, t) : 0), 0);
      return () => {
        {
          const { w, h, g } = reset(L, 280), x0 = 30, x1 = w - 4, y0 = h - 44, y1 = 24, step = (x1 - x0) / 13;
          [0, 0.5, 1].forEach((v) => { const y = y0 - v * (y0 - y1); line(g, x0, y, x1, y, v ? V.hair : V.pale); text(g, x0 - 7, y + 4, num(v, v === 0.5 ? 1 : 0), 'fig-dim', 'end'); });
          for (let k = 0; k <= 12; k++) {
            const x = x0 + (k + 0.5) * step, i = S.WAVES.findIndex((q) => q.f === k), v = S.probe(S.signal, k).len, bh = v * (y0 - y1);
            text(g, x, y0 + 18, String(k), i < 0 ? 'fig-dim' : 'fig-strong', 'middle');
            if (i < 0) continue;
            svg('rect', { x: x - step * 0.3, y: y0 - bh, width: step * 0.6, height: bh, fill: on[i] ? V.key : 'none', stroke: on[i] ? V.key : V.pale }, g);
            text(g, x, y0 - bh - 7, on[i] ? num(v, 2) : tr('aus', 'off'), on[i] ? 'fig-key' : 'fig-dim', 'middle');
          }
          text(g, x1, h - 6, tr('Frequenz in Hertz', 'Frequency in hertz'), 'fig-dim', 'end');
          L.svg.setAttribute('aria-label', tr('Spektrum mit drei Balken: 1 bei 2 Hertz, 0,6 bei 5 Hertz und 0,35 bei 9 Hertz. Überall sonst null.', 'Spectrum with three bars: 1 at 2 hertz, 0.6 at 5 hertz and 0.35 at 9 hertz. Zero everywhere else.'));
        }
        {
          const { w, h, g } = reset(R, 280), x0 = 4, x1 = w - 8, y = (h - 24) / 2, u = (y - 8) / 1.9;
          curve(g, { x0, x1, y, u, f: S.signal, color: V.pale, w: 2 });
          curve(g, { x0, x1, y, u, f: mix, color: V.key, w: 2.5 });
          seconds(g, x0, x1, h - 4);
          R.svg.setAttribute('aria-label', tr('Summe der eingeschalteten Wellen: ', 'Sum of the waves switched on: ') + (S.WAVES.filter((_, i) => on[i]).map((q) => q.f + tr(' Hertz', ' hertz')).join(', ') || tr('keine', 'none')) + '.');
        }
      };
    });
  }

  /* ---------- 8. Eine Ecke aus runden Wellen ---------- */

  function square(div) {
    return mount(div, (root, redraw) => {
      let n = 3;
      const ctl = html('div', 'fig-controls', root);
      slider(ctl, { label: tr('Anzahl der Wellen', 'Number of waves'), min: 1, max: 40, step: 1, value: n, format: (v) => String(v), change: (v) => { n = v; redraw(); } });
      const P = panel(html('div', 'fig-panels', root), tr('Sinuswellen bauen ein Rechteck', 'Sine waves build a square wave'), tr('Grau: das Ziel. Grün: die Summe der Wellen', 'Grey: the target. Green: the sum of the waves'));
      return () => {
        const { w, h, g } = reset(P, 280), x0 = 4, x1 = w - 8, y = h / 2, u = (h / 2 - 12) / 1.3, X = (t) => x0 + t * (x1 - x0);
        const box = [[0, 0], [0, 1], [0.25, 1], [0.25, -1], [0.5, -1], [0.5, 1], [0.75, 1], [0.75, -1], [1, -1], [1, 0]];
        path(g, toPath(box.map(([t, v]) => [X(t), y - v * u])), V.pale, 3);
        const M = Math.max(2400, Math.round(w * 3)), pts = [];
        for (let i = 0; i <= M; i++) pts.push([X(i / M), y - S.square(2 * i / M, n) * u]);
        path(g, toPath(pts), V.key, 2);
        P.svg.setAttribute('aria-label', tr(`Die Summe aus ${n} Sinuswellen nähert sich einem Rechteck. Neben den Ecken bleiben kleine Zacken.`, `The sum of ${n} sine waves approaches a square wave. Small spikes remain next to the corners.`));
      };
    });
  }

  /* ---------- 10. Zu selten gemessen ---------- */

  function alias(div) {
    return mount(div, (root, redraw) => {
      let rate = 8;
      const ctl = html('div', 'fig-controls', root);
      choice(ctl, [[8, tr('8 Messungen pro Sekunde', '8 samples per second')], [40, tr('40 Messungen pro Sekunde', '40 samples per second')]], rate, (v) => { rate = v; redraw(); });
      const P = panel(html('div', 'fig-panels', root), tr('Eine Welle mit 9 Hz, gemessen an einzelnen Punkten', 'A 9 Hz wave, measured at single points'), tr('Grau: die echte Welle. Grün: was man aus den Punkten herausliest', 'Grey: the real wave. Green: what you read from the points'));
      return () => {
        const { w, h, g } = reset(P, 230), x0 = 8, x1 = w - 10, y = (h - 24) / 2, u = y - 14;
        curve(g, { x0, x1, y, u, f: sine(9), color: V.pale, w: 2 });
        curve(g, { x0, x1, y, u, f: sine(rate === 8 ? 1 : 9), color: V.key, w: 2.5 });
        for (let n = 0; n <= rate; n++) dot(g, x0 + n / rate * (x1 - x0), y - sine(9)(n / rate) * u, 4.5, V.head, V.bg);
        seconds(g, x0, x1, h - 4);
        P.svg.setAttribute('aria-label', rate === 8 ? tr('Bei 8 Messungen pro Sekunde liegen alle Punkte auf einer Welle mit nur 1 Hertz.', 'At 8 samples per second all points lie on a wave of only 1 hertz.') : tr('Bei 40 Messungen pro Sekunde folgen die Punkte der echten Welle mit 9 Hertz.', 'At 40 samples per second the points follow the real wave of 9 hertz.'));
      };
    });
  }

  window.Figures = { wave, sum, testPure, testMix, shift, winding, spectrum, square, alias };
})();
