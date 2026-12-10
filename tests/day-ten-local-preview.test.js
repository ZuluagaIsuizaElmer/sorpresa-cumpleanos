const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const appScript = fs.readFileSync(path.join(__dirname, '../assets/js/app.js'), 'utf8');

test('el Día 10 no expone un botón ni lógica de vista previa local', () => {
  assert.doesNotMatch(html, /day-ten-local-preview-btn|Probar el Día 10 · solo local/);
  assert.doesNotMatch(appScript, /dayTenPreviewButton|isLocalPreviewEnvironment/);
});