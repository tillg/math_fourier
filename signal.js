/* Die Mathematik der Seite: window.Signal. Alle Winkel in Grad, alle Zeiten in Sekunden. */
(function (root) {
  'use strict';
  const RAD = Math.PI / 180, N = 1000;

  // f = Frequenz in Hertz, a = Höhe, p = Verschiebung
  const WAVES = [{ f: 2, a: 1, p: 0 }, { f: 5, a: 0.6, p: 60 }, { f: 9, a: 0.35, p: 120 }];
  const wave = (w, t) => w.a * Math.sin((360 * w.f * t + w.p) * RAD);
  const signal = (t) => WAVES.reduce((sum, w) => sum + wave(w, t), 0);

  /* Der Test: mit der Testwelle malnehmen, Durchschnitt über 1000 Punkte, mal 2.
     s = Test mit Sinus, c = Test mit Kosinus, zusammen ein Pfeil mit Länge len und Richtung deg. */
  function probe(fn, f) {
    let s = 0, c = 0;
    for (let n = 0; n < N; n++) {
      const t = n / N, x = fn(t), w = 360 * f * t * RAD;
      s += x * Math.sin(w);
      c += x * Math.cos(w);
    }
    s *= 2 / N; c *= 2 / N;
    return { s, c, len: Math.hypot(s, c), deg: (Math.atan2(c, s) / RAD + 360) % 360 };
  }

  // Rechteck aus count Sinuswellen: sin(x) + sin(3x)/3 + sin(5x)/5 + ...
  function square(t, count) {
    let sum = 0;
    for (let k = 1; k < 2 * count; k += 2) sum += Math.sin(360 * k * t * RAD) / k;
    return sum * 4 / Math.PI;
  }

  // Rechenschritte für n Punkte, wenn man splits-mal halbiert und jedes Mal n Schritte zum Zusammensetzen braucht
  const steps = (n, splits) => { const m = n / 2 ** splits; return 2 ** splits * m * m + splits * n; };

  root.Signal = { WAVES, wave, signal, probe, square, steps };
})(globalThis);
