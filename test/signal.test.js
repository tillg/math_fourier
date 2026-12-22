// Prüft die Mathematik und jede Zahl, die im Text der Seite steht. Start: node --test
const { test } = require('node:test');
const assert = require('node:assert');
require('../signal.js');
const S = globalThis.Signal;
const near = (a, b, eps = 0.005) => assert.ok(Math.abs(a - b) <= eps, `${a} statt ${b}`);
const sine = (f, a = 1, p = 0) => (t) => S.wave({ f, a, p }, t);

test('Kapitel 2: Höhen bei t = 0,1', () => {
  [0.95, -0.52, 0.35].forEach((v, i) => near(S.wave(S.WAVES[i], 0.1), v));
  near(S.signal(0.1), 0.78);
});
test('Kapitel 3: gleiche Welle ergibt 1, fremde ergibt 0', () => {
  near(S.probe(sine(5), 5).s, 1, 1e-9);
  near(S.probe(sine(5), 3).s, 0, 1e-9);
  for (let i = 0; i <= 1000; i++) assert.ok(sine(5)(i / 1000) ** 2 >= 0);
});
test('Kapitel 4: nur die 2-Hz-Welle trägt zum 2-Hz-Test bei', () => {
  [1, 0, 0].forEach((v, i) => near(S.probe((t) => S.wave(S.WAVES[i], t), 2).s, v, 1e-9));
  near(S.probe(S.signal, 2).s, 1, 1e-9);
  near(S.probe(S.signal, 3).s, 0, 1e-9);
});
test('Kapitel 5: Sinustest allein täuscht, beide zusammen stimmen', () => {
  const r5 = S.probe(S.signal, 5), r9 = S.probe(S.signal, 9);
  near(r5.s, 0.30); near(r5.c, 0.52); near(r5.len, 0.6, 1e-9); near(r5.deg, 60, 1e-6);
  near(r9.s, -0.175, 1e-9); near(r9.len, 0.35, 1e-9); near(r9.deg, 120, 1e-6);
  near(S.probe(sine(5, 0.6, 90), 5).s, 0, 1e-9);
  near(S.probe(sine(5, 0.6, 180), 5).s, -0.6, 1e-9);
  for (let p = 0; p < 360; p += 15) near(S.probe(sine(5, 0.6, p), 5).len, 0.6, 1e-9);
});
test('Kapitel 7: Spektrum hat genau drei Balken', () => {
  for (let f = 0; f <= 14; f++) {
    const w = S.WAVES.find((x) => x.f === f);
    near(S.probe(S.signal, f).len, w ? w.a : 0, 1e-9);
  }
});
test('Kapitel 8: Zacken neben der Ecke bleiben bei rund 9 % des Sprungs', () => {
  for (const n of [20, 50, 200]) {
    let max = 0;
    for (let i = 0; i <= 40000; i++) max = Math.max(max, S.square(i / 80000, n));
    near((max - 1) / 2, 0.09, 0.002);
  }
});
test('Kapitel 9: Rechenschritte', () => {
  assert.equal(S.steps(1024, 0), 1048576);
  assert.equal(S.steps(1024, 1), 525312);
  assert.equal(S.steps(1024, 2), 264192);
  assert.equal(S.steps(1024, 10), 11264);
  near(1e6 * Math.log2(1e6) / 20e6, 1, 0.01);
  const cd = 44100 * 60;
  near(cd * cd / 7e12, 1, 0.01); near(cd * Math.log2(cd) / 56e6, 1, 0.01);
});
test('Kapitel 10: 9 Hz sieht bei 8 Messungen pro Sekunde aus wie 1 Hz', () => {
  for (let n = 0; n <= 8; n++) near(sine(9)(n / 8), sine(1)(n / 8), 1e-9);
});
