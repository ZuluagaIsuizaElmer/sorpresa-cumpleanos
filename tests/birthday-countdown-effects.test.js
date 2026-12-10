const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function createElement(initiallyHidden = true) {
  const classes = new Set(initiallyHidden ? ['hidden'] : []);
  const listeners = new Map();
  return {
    classes,
    listeners,
    classList: {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
      contains: (name) => classes.has(name),
      toggle(name, force) {
        if (force) classes.add(name);
        else classes.delete(name);
      }
    },
    style: {},
    addEventListener: (event, callback) => listeners.set(event, callback),
    appendChild(child) { (this.children ||= []).push(child); }
  };
}

function createEffectsContext(reducedMotion = true) {
  const ids = ['birthday-heart-rain', 'calendar-view', 'birthday-cake-overlay', 'birthday-cake', 'birthday-cake-greeting', 'birthday-cake-open-gift-btn'];
  const elements = new Map(ids.map((id) => [id, createElement(id === 'calendar-view' ? false : true)]));
  const frames = [];
  const context = {
    document: {
      body: { classList: createElement(false).classList },
      getElementById: (id) => elements.get(id),
      createElement: () => createElement()
    },
    window: {
      innerWidth: 1000,
      innerHeight: 700,
      matchMedia: () => ({ matches: reducedMotion }),
      requestAnimationFrame: (callback) => frames.push(callback),
      setTimeout: () => 1,
      addEventListener: () => {}
    },
    openDayView: (day) => { context.openedDay = day; }
  };
  const source = fs.readFileSync(path.join(__dirname, '../assets/js/celebrations.js'), 'utf8');
  vm.runInNewContext(source, context);
  return { context, elements, frames };
}

test('la lluvia de corazones empieza al entrar en la última hora y solo se ve en el calendario', () => {
  const { context, elements } = createEffectsContext(false);
  context.window.setupBirthdayEffects();
  context.window.updateBirthdayEffects(3600001);
  assert.equal(elements.get('birthday-heart-rain').classList.contains('hidden'), true);

  context.window.updateBirthdayEffects(3600000);
  assert.equal(elements.get('birthday-heart-rain').classList.contains('hidden'), false);
  elements.get('calendar-view').classList.add('hidden');
  context.window.updateBirthdayEffects(3599000);
  assert.equal(elements.get('birthday-heart-rain').classList.contains('hidden'), true);
});

test('al terminar el conteo aparece la celebración de torta y el botón abre el Día 10', () => {
  const { context, elements, frames } = createEffectsContext();
  context.window.setupBirthdayEffects();
  context.window.updateBirthdayEffects(0);

  assert.equal(elements.get('birthday-cake-overlay').classList.contains('hidden'), false);
  assert.equal(elements.get('birthday-heart-rain').classList.contains('hidden'), true);
  assert.equal(elements.get('birthday-cake-greeting').classList.contains('hidden'), false);
  assert.equal(frames.length, 0);

  elements.get('birthday-cake-open-gift-btn').listeners.get('click')();
  assert.equal(elements.get('birthday-cake-overlay').classList.contains('hidden'), true);
  assert.equal(context.openedDay, 10);
});

test('la celebración animada respeta la preferencia de movimiento reducido', () => {
  const { context, elements, frames } = createEffectsContext(false);
  context.window.setupBirthdayEffects();
  context.window.updateBirthdayEffects(0);

  assert.equal(elements.get('birthday-cake-overlay').classList.contains('hidden'), false);
  assert.equal(frames.length, 1);
  const css = fs.readFileSync(path.join(__dirname, '../assets/css/app.css'), 'utf8');
  assert.match(css, /birthdayCakeBounce/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});