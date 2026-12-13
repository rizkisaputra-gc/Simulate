const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const layoutHtml = fs.readFileSync(path.join(__dirname, '..', 'layout', 'index.html'), 'utf8');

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

test('factory layout page links the CAD source and provides interactive zones', () => {
  assert.match(layoutHtml, /<title>Digital Twin Pabrik \| Layout<\/title>/);
  assert.match(layoutHtml, /href="\.\.\/CAD%20print\.pdf"/);

  for (const id of ['floorplan', 'zoom-in', 'zoom-out', 'toggle-sensors', 'toggle-flow', 'detail-title', 'product-grid', 'product-viewer', 'product-frame']) {
    assert.match(layoutHtml, new RegExp(`\\bid="${id}"`), `Missing element #${id}`);
  }

  for (const zone of ['storage', 'production', 'support', 'packing']) {
    assert.match(layoutHtml, new RegExp(`data-zone="${zone}"`), `Missing zone ${zone}`);
  }

  const scripts = [...layoutHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, attributes]) => !/\bsrc\s*=/i.test(attributes))
    .map(([, , source]) => source);
  assert.ok(scripts.length > 0, 'Expected inline layout JavaScript');
  scripts.forEach((source, index) => {
    assert.doesNotThrow(() => new vm.Script(source), `Layout inline JavaScript ${index + 1} has invalid syntax`);
  });
});

test('building layout routes all product twins through the existing index page', () => {
  const productIds = ['pentol', 'lumpia', 'siomay', 'uk', 'kp', 'acin', 'ap', 'box'];

  assert.match(html, /href="layout\/index\.html"/);
  assert.match(html, /new URLSearchParams\(window\.location\.search\)/);
  assert.match(html, /switchProduct\(startupProductKey\)/);
  assert.match(layoutHtml, /new URL\('\.\.\/index\.html', window\.location\.href\)/);
  productIds.forEach((id) => {
    assert.match(layoutHtml, new RegExp(`id: '${id}'`), `Missing product twin ${id}`);
  });
});
