const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
test('el botón y la lógica de prueba local del Día 8 ya no existen', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const app = fs.readFileSync(path.join(__dirname, '../assets/js/app.js'), 'utf8');

  assert.doesNotMatch(html, /preview-day-eight-btn|Probar Día 8 · solo local/);
  assert.doesNotMatch(app, /preview-day-eight-btn|openDayView\(8\)/);
});