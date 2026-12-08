const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function createElement() {
  const classes = new Set(['hidden']);
  const listeners = new Map();
  return {
    children: [],
    classList: {
      toggle(name, force) {
        if (force) classes.add(name);
        else classes.delete(name);
      },
      contains: (name) => classes.has(name)
    },
    append(...elements) { this.children.push(...elements); },
    appendChild(element) { this.children.push(element); },
    replaceChildren(...elements) { this.children = elements; },
    addEventListener: (event, listener) => listeners.set(event, listener),
    play() { this.playCount = (this.playCount || 0) + 1; return { catch() {} }; },
    pause() { this.pauseCount = (this.pauseCount || 0) + 1; },
    setAttribute(name, value) { this[name] = value; },
    listeners
  };
}

function createMemoriesContext() {
  const elements = new Map([
    ['day-eight-memories-wrapper', createElement()],
    ['day-eight-letter-list', createElement()],
    ['detail-card-container', createElement()],
    ['day-eight-background-video', createElement()],
    ['day-eight-background-overlay', createElement()]
  ]);
  const context = {
    document: {
      getElementById: (id) => elements.get(id),
      createElement: () => createElement()
    },
    window: {
      BirthdayApp: {
        data: {
          days: [
            { day: 1, dateLabel: '1 de diciembre', title: 'Carta uno', message: 'Mensaje uno', videoUrl: 'recuerdo.mp4' },
            { day: 2, dateLabel: '2 de diciembre', title: 'Carta dos', message: 'Mensaje dos', imageUrl: 'foto.jpg' },
            { day: 8, dateLabel: '8 de diciembre', title: 'Día ocho', message: 'Mensaje ocho' }
          ]
        }
      }
    },
    openDayView: (dayNumber) => { context.openedDay = dayNumber; }
  };
  const source = fs.readFileSync(path.join(__dirname, '../assets/js/day-eight-memories.js'), 'utf8');
  vm.runInNewContext(source, context);
  return { context, elements };
}

test('el Día 8 muestra cartas cronológicas de los días anteriores con sus recuerdos y accesos', () => {
  const { context, elements } = createMemoriesContext();
  context.setDayEightMemoriesVisibility(8);

  const wrapper = elements.get('day-eight-memories-wrapper');
  const list = elements.get('day-eight-letter-list');
  assert.equal(wrapper.classList.contains('hidden'), false);
  assert.equal(elements.get('detail-card-container').classList.contains('day-eight-active'), true);
  assert.equal(elements.get('day-eight-background-video').hidden, false);
  assert.equal(elements.get('day-eight-background-video').playCount, 1);
  assert.equal(elements.get('day-eight-background-overlay').hidden, false);
  assert.equal(list.children.length, 2);
  assert.equal(list.children[0].children[0].textContent, '1 de diciembre · Carta 1');
  assert.equal(list.children[0].children[2].textContent, 'Mensaje uno');
  assert.equal(list.children[0].children[3].children[0].textContent, '🎞️ Video');
  assert.equal(list.children[1].children[3].children[0].textContent, '📷 Foto o collage');

  list.children[1].children.at(-1).listeners.get('click')();
  assert.equal(context.openedDay, 2);
});

test('la recopilación se oculta fuera del Día 8 y limpia las cartas renderizadas', () => {
  const { context, elements } = createMemoriesContext();
  context.setDayEightMemoriesVisibility(8);
  context.setDayEightMemoriesVisibility(7);

  assert.equal(elements.get('day-eight-memories-wrapper').classList.contains('hidden'), true);
  assert.equal(elements.get('detail-card-container').classList.contains('day-eight-active'), false);
  assert.equal(elements.get('day-eight-background-video').hidden, true);
  assert.equal(elements.get('day-eight-background-video').pauseCount, 1);
  assert.equal(elements.get('day-eight-background-overlay').hidden, true);
  assert.equal(elements.get('day-eight-letter-list').children.length, 0);
});

test('el video se limita al fondo del Día 8 y la animación de pareja queda retirada', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, '../assets/css/app.css'), 'utf8');
  const calendar = fs.readFileSync(path.join(__dirname, '../assets/js/calendar.js'), 'utf8');
  const memories = fs.readFileSync(path.join(__dirname, '../assets/js/day-eight-memories.js'), 'utf8');
  const videoPath = path.join(__dirname, '../gemini_generated_video_6f9d5e83.mp4');
  const backgroundVideo = html.match(/<video\s+id="day-eight-background-video"[\s\S]*?<\/video>/)?.[0];

  assert.match(html, /id="day-eight-memories-wrapper"/);
  assert.match(html, /Pequeña hermosa, estoy muy emocionado por tu cumpleaños/);
  assert.ok(backgroundVideo);
  assert.match(backgroundVideo, /class="hidden"/);
  assert.match(backgroundVideo, /muted/);
  assert.match(backgroundVideo, /loop/);
  assert.match(backgroundVideo, /playsinline/);
  assert.match(backgroundVideo, /gemini_generated_video_6f9d5e83\.mp4/);
  assert.match(html, /id="day-eight-background-overlay" class="hidden"/);
  assert.doesNotMatch(html, /site-background-video|site-background-overlay/);
  assert.equal(fs.existsSync(videoPath), true);
  assert.match(css, /#day-eight-background-video\s*\{[\s\S]*?position:\s*fixed/);
  assert.match(css, /#day-eight-background-overlay\s*\{/);
  assert.match(css, /#detail-card-container\.day-eight-active\s*\{[\s\S]*?background-color:\s*rgba\(255, 255, 255, 0\.14\)/);
  assert.match(memories, /backgroundVideo\.play\(\)/);
  assert.match(memories, /backgroundVideo\.pause\(\)/);
  assert.match(html, /<figure hidden class="day-eight-couple-card hidden[^"]*"/);
  assert.doesNotMatch(memories, /day-eight-couple-scene|is-playing/);
  assert.match(calendar, /setDayEightMemoriesVisibility\(dayNumber\)/);
  assert.match(calendar, /setDayEightMemoriesVisibility\?\.\(null\)/);
});