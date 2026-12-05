#!/usr/bin/env node
'use strict';
// Builds js/search-index.js from the pages listed in js/nav.js.
// Usage: node tools/build-search-index.js
// Each page contributes its h1 text and every h2 and h3 that has an id.
// Dependency-free: uses only Node built-ins.

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const siteRoot = path.resolve(__dirname, '..');

function readText(file) {
  return fs.readFileSync(path.join(siteRoot, file), 'utf8');
}

function plainText(html) {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function loadPages() {
  const sandbox = { window: {} };
  vm.runInNewContext(readText('js/nav.js'), sandbox);
  const pages = sandbox.window.SITE_PAGES;
  if (!Array.isArray(pages) || pages.length === 0) {
    throw new Error('js/nav.js does not define window.SITE_PAGES');
  }
  return pages;
}

function buildEntry(file) {
  const html = readText(file);
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);
  if (!h1) {
    throw new Error(file + ' has no h1');
  }
  const headings = [];
  const re = /<h([23])\s+id='([^']+)'[^>]*>([\s\S]*?)<\/h\1>/g;
  let m;
  while ((m = re.exec(html))) {
    headings.push({ id: m[2], text: plainText(m[3]) });
  }
  return { file: file, title: plainText(h1[1]), headings: headings };
}

const entries = loadPages().map((page) => buildEntry(page.file));

const lines = entries.map((entry) => {
  const headingLines = entry.headings.map(
    (h) => '      { id: ' + JSON.stringify(h.id) + ', text: ' + JSON.stringify(h.text) + ' }'
  );
  return [
    '  {',
    '    file: ' + JSON.stringify(entry.file) + ',',
    '    title: ' + JSON.stringify(entry.title) + ',',
    '    headings: [' + (headingLines.length ? '\n' + headingLines.join(',\n') + '\n    ' : '') + ']',
    '  }'
  ].join('\n');
});

const out =
  'window.SITE_SEARCH = [\n' +
  lines.join(',\n') +
  '\n];\n';

fs.writeFileSync(path.join(siteRoot, 'js', 'search-index.js'), out, 'utf8');
console.log('Wrote js/search-index.js with ' + entries.length + ' page entries.');
