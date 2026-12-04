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
    focus() { this.focused = true; }
  };
}

function createSurpriseContext() {
  const elements = new Map([
    ['day-four-surprise-action', createElement()],
    ['open-day-four-surprise-btn', createElement()],
    ['close-day-four-surprise-btn', createElement()],
    ['day-four-surprise', createElement()]
  ]);
  const documentListeners = new Map();
  const context = {
    document: {
      body: { style: { overflow: '' } },
      getElementById: (id) => elements.get(id),
      addEventListener: (event, callback) => documentListeners.set(event, callback)
    }
  };
  const source = fs.readFileSync(path.join(__dirname, '../assets/js/day-four-surprise.js'), 'utf8');
  vm.runInNewContext(source, context);
  return { context, elements, documentListeners };
}

test('muestra la acción de la sorpresa únicamente en el Día 4', () => {
  const { context, elements } = createSurpriseContext();

  context.setDayFourSurpriseVisibility(4);
  assert.equal(elements.get('day-four-surprise-action').classList.contains('hidden'), false);

  context.setDayFourSurpriseVisibility(3);
  assert.equal(elements.get('day-four-surprise-action').classList.contains('hidden'), true);
});

test('abre la pantalla oscura y permite regresar con el botón o Escape', () => {
  const { context, elements, documentListeners } = createSurpriseContext();
  const openButton = elements.get('open-day-four-surprise-btn');
  const closeButton = elements.get('close-day-four-surprise-btn');
  const overlay = elements.get('day-four-surprise');
  context.setupDayFourSurprise();

  openButton.listeners.get('click')();
  assert.equal(overlay.classList.contains('hidden'), false);
  assert.equal(overlay.attributes.get('aria-hidden'), 'false');
  assert.equal(closeButton.focused, true);
  assert.equal(context.document.body.style.overflow, 'hidden');

  closeButton.listeners.get('click')();
  assert.equal(overlay.classList.contains('hidden'), true);
  assert.equal(overlay.attributes.get('aria-hidden'), 'true');
  assert.equal(openButton.focused, true);
  assert.equal(context.document.body.style.overflow, '');

  openButton.listeners.get('click')();
  documentListeners.get('keydown')({ key: 'Escape' });
  assert.equal(overlay.classList.contains('hidden'), true);
});