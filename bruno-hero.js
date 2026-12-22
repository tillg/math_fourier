/* Bruno wandert über die Summenkurve: window.BrunoHero.mount(div).
   Braucht three.js (r128) und window.Signal. Bruno selbst stammt aus math_riemann/landscape.js. */
(function () {
  'use strict';
  const PI = Math.PI, S = window.Signal;
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- Bruno (aus dem Bruno-Design übernommen, nur die benötigten Teile) ----------
  function makeKit(colors) {
    const seg = 24, hseg = 17, cache = {}, group = new THREE.Group();
    const mat = (role) => cache[role] ||
      (cache[role] = new THREE.MeshStandardMaterial({ color: new THREE.Color(colors[role]), roughness: 0.8, metalness: 0 }));
    const G = {
      sphere: (r) => new THREE.SphereGeometry(r, seg, hseg),
      box: (w, h, d) => new THREE.BoxGeometry(w, h, d),
      cyl: (rt, rb, h) => new THREE.CylinderGeometry(rt, rb, h, seg),
      cone: (r, h) => new THREE.ConeGeometry(r, h, seg),
      torus: (R0, r) => new THREE.TorusGeometry(R0, r, 12, 36)
    };
    function add(geo, role, o) {
      o = o || {};
      const m = new THREE.Mesh(geo, mat(role));
      if (o.p) m.position.set(o.p[0], o.p[1], o.p[2]);
      if (o.r) m.rotation.set(o.r[0], o.r[1], o.r[2]);
      if (o.s) m.scale.set(o.s[0], o.s[1], o.s[2]);
      (o.parent || group).add(m);
      return m;
    }
    function eyes(o) {
      for (const s of [-1, 1]) {
        add(G.sphere(o.r), "ink", { p: [s * o.dx, o.y, o.z] });
        add(G.sphere(o.r * 0.35), "light", { p: [s * o.dx + o.r * 0.3, o.y + o.r * 0.35, o.z + o.r * 0.75] });
      }
    }
    function limb(a, b, r, role, parent) {
      const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A);
      const m = add(G.cyl(r, r, d.length()), role, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], parent });
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      add(G.sphere(r), role, { p: a, parent });
      add(G.sphere(r), role, { p: b, parent });
    }
    function pivot(name, p, r) {
      const g = new THREE.Group();
      g.name = name;
      g.position.set(...p);
      if (r) g.rotation.set(...r);
      group.add(g);
      return g;
    }
    return { G, add, eyes, limb, pivot, group, mat };
  }

  function between(mesh, A, B) {
    const d = B.clone().sub(A);
    mesh.position.copy(A).add(B).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    mesh.scale.set(1, d.length(), 1);
  }

  function buildBruno(accent) {
    const k = makeKit({ primary: "#E4E5E6", secondary: "#888888", light: "#FFFFFF", ink: "#2E3235", accent: "#2F6B4F" });
    k.mat("accent").color.copy(accent);
    k.add(k.G.sphere(0.5), "primary", { p: [0, 0.95, 0], s: [1, 1.1, 0.9] });
    k.add(k.G.sphere(0.36), "light", { p: [0, 0.9, 0.27], s: [1, 1.15, 0.6] });
    k.add(k.G.sphere(0.4), "primary", { p: [0, 1.7, 0] });
    for (const s of [-1, 1]) k.add(k.G.sphere(0.13), "primary", { p: [s * 0.3, 2.02, 0], s: [1, 1, 0.6] });
    k.add(k.G.sphere(0.17), "light", { p: [0, 1.6, 0.33], s: [1.2, 0.85, 1] });
    k.add(k.G.sphere(0.065), "ink", { p: [0, 1.67, 0.49], s: [1.3, 0.9, 1] });
    k.eyes({ y: 1.8, z: 0.34, dx: 0.15, r: 0.055 });
    k.add(k.G.torus(0.3, 0.07), "accent", { p: [0, 1.36, 0.02], r: [PI / 2, 0, 0] });
    k.add(k.G.cone(0.1, 0.22), "accent", { p: [0.08, 1.24, 0.3], r: [0.3, 0, PI] });
    k.add(k.G.box(0.62, 0.66, 0.32), "secondary", { p: [0, 1.05, -0.56] });
    for (const s of [-1, 1]) k.add(k.G.box(0.08, 0.5, 0.05), "secondary", { p: [s * 0.22, 1.18, 0.35], r: [-0.45, 0, 0] });
    k.add(k.G.cyl(0.1, 0.1, 0.62), "accent", { p: [0, 1.44, -0.55], r: [0, 0, PI / 2] });
    const armL = k.pivot("armL", [-0.45, 1.2, 0]);
    k.limb([0, 0, 0], [-0.1, -0.25, 0.25], 0.11, "primary", armL);
    k.add(k.G.sphere(0.13), "secondary", { p: [-0.1, -0.28, 0.32], parent: armL });
    const armR = k.pivot("armR", [0.45, 1.2, 0]);
    k.limb([0, 0, 0], [0.1, -0.3, -0.2], 0.11, "primary", armR);
    k.add(k.G.sphere(0.13), "secondary", { p: [0.11, -0.34, -0.25], parent: armR });
    const legL = k.pivot("legL", [-0.22, 0.55, 0], [-0.29, 0, 0]);
    k.limb([0, 0, 0], [-0.03, -0.4, 0], 0.13, "primary", legL);
    k.add(k.G.box(0.26, 0.16, 0.38), "ink", { p: [-0.03, -0.47, 0.08], parent: legL });
    const legR = k.pivot("legR", [0.22, 0.55, 0], [0.2, 0, 0]);
    k.limb([0, 0, 0], [0.04, -0.4, 0], 0.13, "primary", legR);
    k.add(k.G.box(0.26, 0.16, 0.38), "ink", { p: [0.04, -0.47, 0.08], parent: legR });
    k.add(k.G.sphere(0.09), "primary", { p: [0, 0.75, -0.45] });
    const pole = k.add(k.G.cyl(0.022, 0.022, 1), "ink");
    between(pole, new THREE.Vector3(-0.66, 0.02, 0.5), new THREE.Vector3(-0.57, 1.37, 0.34));

    // Gehbewegung, vereinfacht: Beine, Arme, leichtes Wippen; der Stock folgt der linken Pfote
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    function walk(phase) {
      const s = Math.sin(phase), c = Math.cos(phase);
      legL.rotation.x = -0.45 * s;
      legR.rotation.x = 0.45 * s;
      armL.rotation.x = 0.25 * s;
      armR.rotation.x = -0.3 * s;
      k.group.position.y = 0.035 * Math.abs(c);
      const grip = V(-0.1, -0.24, 0.33).applyAxisAngle(V(1, 0, 0), armL.rotation.x).add(armL.position);
      const tip = V(grip.x - 0.08, 0.03 + 0.1 * Math.max(0, -c), grip.z + 0.05 + 0.3 * -s);
      const dir = tip.clone().sub(grip).setLength(1.08);
      between(pole, grip.clone().add(dir), grip.clone().addScaledVector(dir, -0.13));
    }
    const holder = new THREE.Group();
    holder.add(k.group);
    return { holder, walk, accent: k.mat("accent") };
  }

  // Weg entlang der kritischen Linie, je Darstellung, einmal für alle Instanzen
  const WALK0 = 3, WALK1 = 30, WSTEP = 0.1;

  // Eine Sekunde der Kurve ist LEN Einheiten lang. Sie wiederholt sich, deshalb ist der Weg endlos.
  const LEN = 38, HIGH = 1.05, SPEED = 0.95, STEPS = 760, REPEAT = 4;
  const ground = (x) => S.signal((((x / LEN) % 1) + 1) % 1) * HIGH;

  // Band entlang x mit Oberkante f(x), nach unten zum Boden geschlossen
  function ribbon(f, z, depth, base, mat) {
    const pos = [], idx = [];
    for (let i = 0; i <= STEPS * REPEAT; i++) {
      const x = i / STEPS * LEN, y = f(x);
      pos.push(x, y, z - depth, x, y, z, x, y, z, x, base, z);   // Oberseite und Vorderseite getrennt, damit die Kante scharf bleibt
      if (i) {
        const b = i * 4, a = b - 4;
        idx.push(a, a + 1, b, a + 1, b + 1, b, a + 2, a + 3, b + 2, a + 3, b + 3, b + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  }

  // Linie auf der Oberkante
  function ridge(f, z, mat) {
    const pts = [];
    for (let i = 0; i <= STEPS * REPEAT; i++) pts.push(new THREE.Vector3(i / STEPS * LEN, f(i / STEPS * LEN) + 0.02, z));
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
  }

  function mount(div) {
    const missing = () => { div.textContent = 'Hier würde Bruno in 3D über die Welle wandern. Dein Browser kann das gerade nicht zeichnen.'; };
    if (!window.THREE) return missing();
    let gl;
    try { gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return missing(); }
    gl.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    const canvas = gl.domElement;
    canvas.style.cssText = 'display:block;width:100%';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Der Bär Bruno wandert mit Rucksack und Stock über eine wellige Kurve. Dahinter stehen die drei einfachen Wellen, aus denen sie besteht.');
    div.appendChild(canvas);

    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 1, 200);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 0.75));
    const sun = new THREE.DirectionalLight(0xffffff, 0.55);
    sun.position.set(3, 6, 6);
    scene.add(sun);

    const world = new THREE.Group();
    scene.add(world);
    const path = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, side: THREE.DoubleSide });
    const back = S.WAVES.map(() => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));   // ohne Licht: jede Welle eine eigene Graustufe
    const edge = new THREE.LineBasicMaterial(), crest = new THREE.LineBasicMaterial();
    world.add(ribbon(ground, 0.8, 1.6, -3, path));
    world.add(ridge(ground, 0.81, edge));
    // Die drei Wellen dahinter, gestaffelt nach oben
    S.WAVES.forEach((w, i) => {
      const f = (x) => S.wave(w, x / LEN) * HIGH + 1.5 + i * 2.1, z = -4 - i * 3;
      world.add(ribbon(f, z, 0.1, -3, back[i]), ridge(f, z + 0.01, crest));
    });

    const bruno = buildBruno(new THREE.Color('#2F6B4F'));
    scene.add(bruno.holder);

    let walked = LEN * 0.56, phase = 0.9, last = 0, frame = 0, paused = false, visible = true;

    function theme() {
      const cs = getComputedStyle(div), c = (n) => new THREE.Color(cs.getPropertyValue('--gg-' + n).trim());
      const dark = c('bg').r < 0.5;
      path.color.set(dark ? '#6A6D70' : '#C4C8CB');
      (dark ? ['#3A3C3E', '#303233', '#272829'] : ['#E4E6E8', '#EEF0F2', '#F7F8F9']).forEach((c, i) => back[i].color.set(c));
      crest.color.copy(c('hairline-strong'));
      edge.color.copy(c('accent'));
      bruno.accent.color.copy(c('accent'));
      draw();
    }
    function draw() {
      if (!div.clientWidth) return;
      world.position.x = -(walked % LEN) - LEN;
      const slope = (ground(walked + 0.3) - ground(walked - 0.3)) / 0.6;
      // höchster Punkt unter den Füßen, damit sie nicht im Hang versinken
      const y = Math.max(ground(walked), (ground(walked + 0.25) + ground(walked - 0.25)) / 2);
      bruno.holder.position.set(0, y, 0);
      bruno.holder.rotation.set(0, PI / 2 - 0.5, Math.atan(slope) * 0.35, 'ZYX');
      bruno.walk(phase);
      gl.render(scene, cam);
    }
    function tick(now) {
      frame = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      walked += SPEED * dt;
      phase += SPEED * 3.6 * dt;
      draw();
      run();
    }
    function run() {
      const go = visible && !paused && !motionQuery.matches;
      if (go && !frame) frame = requestAnimationFrame(tick);
      if (!go) { cancelAnimationFrame(frame); frame = 0; last = 0; }
    }
    function resize() {
      const w = div.clientWidth, h = Math.round(Math.min(400, Math.max(250, w * 0.44)));
      gl.setSize(w, h, false);
      canvas.style.height = h + 'px';
      cam.aspect = w / h;
      cam.position.set(0, 5.2, 24);
      cam.lookAt(0, 1.7, 0);
      cam.updateProjectionMatrix();
      draw();
    }

    if (!motionQuery.matches) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gg-btn gg-btn--small gg-btn--secondary bruno-knopf';
      b.textContent = 'Bruno anhalten';
      b.addEventListener('click', () => { paused = !paused; b.textContent = paused ? 'Bruno weitergehen lassen' : 'Bruno anhalten'; run(); });
      div.appendChild(b);
    }
    new ResizeObserver(resize).observe(div);
    new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; run(); }).observe(canvas);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
    motionQuery.addEventListener('change', run);
    resize();
    theme();
    run();
  }

  window.BrunoHero = { mount };
})();
