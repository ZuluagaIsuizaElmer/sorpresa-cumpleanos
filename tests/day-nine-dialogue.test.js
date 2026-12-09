const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function createElement() {
  const classes = new Set(['hidden']);
  const attributes = new Map();
  const listeners = new Map();
  return {
    classes,
    attributes,
    listeners,
    children: [],
    style: {},
    disabled: false,
    classList: {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
      contains: (name) => classes.has(name),
      toggle(name, force) {
        if (force) classes.add(name);
        else classes.delete(name);
      }
    },
    addEventListener: (event, callback) => listeners.set(event, callback),
    setAttribute: (name, value) => attributes.set(name, value),
    removeAttribute: (name) => attributes.delete(name),
    replaceChildren(...children) { this.children = children; },
    focus() { this.focused = true; }
  };
}

function createDialogueContext() {
  const ids = [
    'day-nine-eve-wrapper',
    'day-nine-choice-buttons',
    'day-nine-yes-btn',
    'day-nine-no-btn',
    'day-nine-no-response',
    'day-nine-lock-panel',
    'day-nine-unlock-btn',
    'day-nine-unlock-status',
    'day-nine-progress-track',
    'day-nine-progress-bar',
    'day-nine-hint-reveal',
    'day-nine-hint-message'
  ];
  const elements = new Map(ids.map((id) => [id, createElement()]));
  elements.get('day-nine-no-response').textContent = 'La curiosidad también es buena, ¿no, hermosa? 💗';
  let pendingTimeout;
  const context = {
    document: {
      getElementById: (id) => elements.get(id),
      createElement: () => createElement()
    },
    window: {
      clearTimeout: () => { pendingTimeout = undefined; },
      setTimeout: (callback, delay) => {
        pendingTimeout = { callback, delay };
        return 1;
      }
    },
    runPendingTimeout: () => pendingTimeout?.callback(),
    getPendingTimeout: () => pendingTimeout
  };
  const source = fs.readFileSync(path.join(__dirname, '../assets/js/day-nine-dialogue.js'), 'utf8');
  vm.runInNewContext(source, context);
  return { context, elements };
}

test('el botón «No» muestra la respuesta cariñosa y la sección solo aparece en el Día 9', () => {
  const { context, elements } = createDialogueContext();
  context.setDayNineDialogueVisibility(9);
  assert.equal(elements.get('day-nine-eve-wrapper').classList.contains('hidden'), false);

  context.setupDayNineDialogue();
  elements.get('day-nine-no-btn').listeners.get('click')();
  assert.equal(elements.get('day-nine-no-response').classList.contains('hidden'), false);
  assert.match(elements.get('day-nine-no-response').textContent, /La curiosidad también es buena/);

  context.setDayNineDialogueVisibility(8);
  assert.equal(elements.get('day-nine-eve-wrapper').classList.contains('hidden'), true);
  assert.equal(elements.get('day-nine-no-response').classList.contains('hidden'), true);
});

test('el botón «Sí» guía al candado y revela la pista después de diez segundos', () => {
  const { context, elements } = createDialogueContext();
  context.setupDayNineDialogue();
  elements.get('day-nine-yes-btn').listeners.get('click')();

  assert.equal(elements.get('day-nine-choice-buttons').classList.contains('hidden'), true);
  assert.equal(elements.get('day-nine-lock-panel').classList.contains('hidden'), false);
  assert.equal(elements.get('day-nine-unlock-btn').focused, true);

  const lock = elements.get('day-nine-unlock-btn');
  lock.listeners.get('click')();
  assert.equal(lock.disabled, true);
  assert.equal(lock.classList.contains('is-unlocking'), true);
  assert.equal(elements.get('day-nine-progress-track').classList.contains('hidden'), false);
  assert.equal(elements.get('day-nine-hint-reveal').classList.contains('hidden'), true);
  assert.equal(context.getPendingTimeout().delay, 10000);

  context.runPendingTimeout();
  const hint = elements.get('day-nine-hint-message');
  assert.equal(elements.get('day-nine-hint-reveal').classList.contains('hidden'), false);
  assert.match(hint.attributes.get('aria-label'), /¿recuerdas cómo fue el primer regalo que te di\?/);
  assert.ok(hint.children.length > 10);
  assert.ok(hint.children.every((word) => word.className === 'day-nine-hint-word'));
  assert.equal(elements.get('day-nine-progress-track').attributes.get('aria-valuenow'), '100');
});

test('al salir del Día 9 se cancela el intento y la interfaz vuelve a su estado inicial', () => {
  const { context, elements } = createDialogueContext();
  context.setupDayNineDialogue();
  elements.get('day-nine-yes-btn').listeners.get('click')();
  elements.get('day-nine-unlock-btn').listeners.get('click')();

  context.setDayNineDialogueVisibility(10);

  assert.equal(context.getPendingTimeout(), undefined);
  assert.equal(elements.get('day-nine-lock-panel').classList.contains('hidden'), true);
  assert.equal(elements.get('day-nine-choice-buttons').classList.contains('hidden'), false);
  assert.equal(elements.get('day-nine-unlock-btn').disabled, false);
  assert.equal(elements.get('day-nine-progress-track').attributes.get('aria-valuenow'), '0');
});

test('la interfaz no llama al desbloqueo ni abre directamente el Día 10', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const dialogue = fs.readFileSync(path.join(__dirname, '../assets/js/day-nine-dialogue.js'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, '../assets/css/app.css'), 'utf8');

  assert.match(html, /¿Estás lista para mañana, pequeña hermosa\?/);
  assert.match(html, /La curiosidad también es buena, ¿no, hermosa\?/);
  assert.match(html, /assets\/js\/day-nine-dialogue\.js/);
  assert.match(dialogue, /}, 10000\)/);
  assert.doesNotMatch(dialogue, /isDayUnlocked|openDayView/);
  assert.match(css, /dayNineUnlockProgress 10s linear/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});