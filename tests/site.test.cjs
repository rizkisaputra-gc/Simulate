const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('page has the expected Indonesian app shell and key controls', () => {
  assert.match(html, /^<!doctype html>/i);
  assert.match(html, /<html\b[^>]*lang="id"/i);
  assert.match(html, /<title>Digital Twin 3D/);

  for (const id of ['canvas-container', 'mode-existing', 'btn-sim-toggle', 'focus-toggle', 'station-list']) {
    assert.match(html, new RegExp(`\\bid="${id}"`), `Missing element #${id}`);
  }
});

test('inline JavaScript parses without syntax errors', () => {
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, attributes]) => !/\bsrc\s*=/i.test(attributes))
    .map(([, , source]) => source);

  assert.ok(scripts.length > 0, 'Expected inline JavaScript');
  scripts.forEach((source, index) => {
    assert.doesNotThrow(() => new vm.Script(source), `Inline script ${index + 1} has invalid syntax`);
  });
});
