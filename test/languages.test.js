// Prüft, dass die deutsche und die englische Seite gleich aufgebaut sind. Start: node --test
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const de = read('index.html'), en = read('en/index.html');
const main = (s) => s.slice(s.indexOf('<main'), s.indexOf('</main>'));

test('gleiche Anker und gleiche Elemente in derselben Reihenfolge', () => {
  const shape = (s) => main(s).match(/<(section|h[1-3]|p|li|tr|div|math)\b|\bid="[^"]+"/g);
  assert.deepEqual(shape(en), shape(de));
});
test('beide Seiten nennen dieselben Sprachfassungen', () => {
  const list = (s) => s.match(/<link rel="alternate".*>/g);
  assert.equal(list(de).length, 3);
  assert.deepEqual(list(en), list(de));
});
test('nur die Übersetzung trägt den KI-Hinweis', () => {
  assert.ok(en.includes('class="ki-hinweis"'));
  assert.ok(!de.includes('ki-hinweis'));
});
