const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function createElement() {
  const listeners = new Map();
  const attributes = new Map();
  const classes = new Set(['hidden']);
  return {
    listeners,
    attributes,
    classes,
    classList: {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
      contains: (name) => classes.has(name),
      toggle: (name, force) => force ? classes.add(name) : classes.delete(name)
    },
    addEventListener: (event, callback) => listeners.set(event, callback),
    setAttribute: (name, value) => attributes.set(name, value),
    removeAttribute(name) {
      attributes.delete(name);
      if (name === 'src') delete this.src;
    }
  };
}

function createRevealContext() {
  const ids = [
    'day-seven-memory-wrapper',
    'day-seven-photo',
    'day-seven-photo-placeholder',
    'day-seven-photo-caption',
    'day-seven-reveal-btn',
    'day-seven-flower-burst',
    'day-seven-memory-reveal',
    'day-seven-reveal-status'
  ];
  const elements = new Map(ids.map((id) => [id, createElement()]));
  let pendingTimeout;
  const context = {
    document: { getElementById: (id) => elements.get(id) },
    window: {
      clearTimeout: () => { pendingTimeout = undefined; },
      setTimeout: (callback, delay) => {
        pendingTimeout = { callback, delay };
        return 1;
      },
      matchMedia: () => ({ matches: false })
    },
    runPendingTimeout: () => pendingTimeout?.callback(),
    getPendingTimeout: () => pendingTimeout
  };
  const source = fs.readFileSync(path.join(__dirname, '../assets/js/day-seven-reveal.js'), 'utf8');
  vm.runInNewContext(source, context);
  return { context, elements };
}

test('el reveal del Día 7 muestra la animación floral y luego la foto', () => {
  const { context, elements } = createRevealContext();
  const item = {
    imageUrl: 'aventura-junto-al-mar.jpg',
    imageCaption: 'Viendo lo más hermoso que puedo ver y... al costado, la vista al mar.'
  };

  context.setDaySevenRevealVisibility(7, item);
  assert.equal(elements.get('day-seven-memory-wrapper').classList.contains('hidden'), false);
  assert.equal(elements.get('day-seven-photo').src, item.imageUrl);
  assert.equal(elements.get('day-seven-photo-caption').textContent, item.imageCaption);

  context.setupDaySevenReveal();
  const button = elements.get('day-seven-reveal-btn');
  button.listeners.get('click')();
  assert.equal(button.disabled, true);
  assert.equal(elements.get('day-seven-flower-burst').classList.contains('hidden'), false);
  assert.equal(elements.get('day-seven-memory-reveal').classList.contains('hidden'), true);
  assert.equal(context.getPendingTimeout().delay, 1950);

  context.runPendingTimeout();
  assert.equal(elements.get('day-seven-flower-burst').classList.contains('hidden'), true);
  assert.equal(elements.get('day-seven-memory-reveal').classList.contains('hidden'), false);
  assert.equal(button.disabled, false);
  assert.equal(button.attributes.get('aria-expanded'), 'true');
});

test('el Día 7 conserva un marco temporal hasta que se agregue la foto y el reveal se oculta en otros días', () => {
  const { context, elements } = createRevealContext();

  context.setDaySevenRevealVisibility(7, { imageUrl: '', imageCaption: '' });
  assert.equal(elements.get('day-seven-photo').classList.contains('hidden'), true);
  assert.equal(elements.get('day-seven-photo-placeholder').classList.contains('hidden'), false);
  assert.match(elements.get('day-seven-photo-caption').textContent, /vista al mar/);

  context.setDaySevenRevealVisibility(6, { imageUrl: 'otra-foto.jpg' });
  assert.equal(elements.get('day-seven-memory-wrapper').classList.contains('hidden'), true);
  assert.equal(elements.get('day-seven-photo').classList.contains('hidden'), true);
});