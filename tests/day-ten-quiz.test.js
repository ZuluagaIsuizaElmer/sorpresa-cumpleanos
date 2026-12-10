const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function createElement() {
  const classes = new Set(['hidden']);
  const listeners = new Map();
  const attributes = new Map();
  return {
    classes,
    listeners,
    attributes,
    children: [],
    style: {},
    textContent: '',
    className: '',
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
    appendChild(child) { this.children.push(child); },
    querySelectorAll() { return this.children; },
    pause() { this.paused = true; },
    load() { this.loaded = true; }
  };
}

function createQuizContext(initialStorage = {}, videoUrls = ['primer-recuerdo.mp4', 'vale-birthday.mp4']) {
  const ids = [
    'day-ten-quiz-wrapper', 'day-ten-question-count', 'day-ten-question', 'day-ten-choices',
    'day-ten-feedback', 'day-ten-progress-fill', 'day-ten-check-btn', 'day-ten-next-btn',
    'day-ten-reward', 'day-ten-reward-video-wrapper', 'day-ten-reward-video', 'day-ten-reward-placeholder',
    'day-ten-reward-step', 'day-ten-reward-stage-title', 'day-ten-reward-placeholder-title',
    'day-ten-reward-placeholder-copy', 'day-ten-reward-curtain', 'day-ten-reward-open-curtain-btn',
    'day-ten-reward-next-btn', 'day-ten-second-video-intro', 'day-ten-final-note', 'day-ten-final-choice',
    'day-ten-final-yes-btn', 'day-ten-final-no-btn', 'day-ten-final-no-response', 'day-ten-followup-countdown',
    'day-ten-followup-days', 'day-ten-followup-hours', 'day-ten-followup-minutes', 'day-ten-followup-seconds',
    'day-ten-followup-complete'
  ];
  const elements = new Map(ids.map((id) => [id, createElement()]));
  elements.get('day-ten-final-yes-btn').classList.remove('hidden');
  elements.get('day-ten-final-no-btn').classList.remove('hidden');
  const storage = new Map(Object.entries(initialStorage));
  const timers = new Map();
  const intervals = new Map();
  const scheduledTimeouts = [];
  let nextTimerId = 0;
  let nextIntervalId = 0;
  let now = new Date(2026, 11, 10, 16, 0, 0).getTime();
  const TestDate = class extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
  };
  const context = {
    Date: TestDate,
    document: {
      getElementById: (id) => elements.get(id),
      createElement: () => createElement()
    },
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value)
    },
    window: {
      BirthdayApp: {
        targetYear: 2026,
        targetMonth: 11,
        birthdayDay: 10,
        data: {
          days: Array.from({ length: 10 }, (_, index) => ({ day: index + 1, videoUrl: '' })),
          dayTenRewardVideos: [
            { title: 'El primer recuerdo', videoUrl: videoUrls[0] },
            { title: 'Tu video sorpresa', videoUrl: videoUrls[1] }
          ]
        }
      },
      setTimeout: (callback, delay) => {
        scheduledTimeouts.push(delay);
        if (delay === 5000) {
          const timerId = ++nextTimerId;
          timers.set(timerId, callback);
          return timerId;
        }
        callback();
        return 0;
      },
      clearTimeout: (timerId) => timers.delete(timerId),
      setInterval: (callback, delay) => {
        const timerId = ++nextIntervalId;
        intervals.set(timerId, { callback, delay });
        return timerId;
      },
      clearInterval: (timerId) => intervals.delete(timerId),
      matchMedia: () => ({ matches: false })
    }
  };
  const source = fs.readFileSync(path.join(__dirname, '../assets/js/day-ten-quiz.js'), 'utf8');
  vm.runInNewContext(source, context);
  return { context, elements, storage, timers, intervals, scheduledTimeouts, setNow: (value) => { now = value; } };
}

function completeQuiz(context, elements) {
  for (const answer of [
    'Ir al cine y recoger flores',
    'Que entraste a mi corazón siendo tú y que siempre tendrás mi apoyo',
    'Tu voz y un video para explicártelo',
    'Caminar juntos, ver el mar y releer nuestras cartas',
    'Cómo fue el primer regalo que te di'
  ]) {
    answerCurrentQuestion(context, elements, answer);
    elements.get('day-ten-next-btn').listeners.get('click')();
  }
}

function revealSecondVideoNote(context, elements, timers) {
  completeQuiz(context, elements);
  elements.get('day-ten-reward-open-curtain-btn').listeners.get('click')();
  elements.get('day-ten-reward-next-btn').listeners.get('click')();
  [...timers.values()][0]();
}

function answerCurrentQuestion(context, elements, answerText) {
  const choice = elements.get('day-ten-choices').children.find((button) => button.textContent === answerText);
  assert.ok(choice, `No se encontró la opción: ${answerText}`);
  choice.listeners.get('click')();
  elements.get('day-ten-check-btn').listeners.get('click')();
}

test('el Día 10 tiene cinco preguntas de opción múltiple antes de mostrar la recompensa', () => {
  const { context, elements } = createQuizContext();
  context.window.setupDayTenQuiz();
  context.window.setDayTenQuizVisibility(10);

  const answers = [
    'Ir al cine y recoger flores',
    'Que entraste a mi corazón siendo tú y que siempre tendrás mi apoyo',
    'Tu voz y un video para explicártelo',
    'Caminar juntos, ver el mar y releer nuestras cartas',
    'Cómo fue el primer regalo que te di'
  ];

  assert.equal(elements.get('day-ten-question-count').textContent, 'Pregunta 1 de 5');
  assert.equal(elements.get('day-ten-reward').classList.contains('hidden'), true);
  for (let index = 0; index < answers.length; index += 1) {
    answerCurrentQuestion(context, elements, answers[index]);
    assert.equal(elements.get('day-ten-next-btn').classList.contains('hidden'), false);
    if (index < answers.length - 1) elements.get('day-ten-next-btn').listeners.get('click')();
  }

  elements.get('day-ten-next-btn').listeners.get('click')();
  assert.equal(elements.get('day-ten-quiz-wrapper').classList.contains('hidden'), true);
  assert.equal(elements.get('day-ten-reward').classList.contains('hidden'), false);
  assert.equal(elements.get('day-ten-reward-step').textContent, 'Recuerdo 1 de 2');
  assert.equal(elements.get('day-ten-reward-video').src, 'primer-recuerdo.mp4');
  assert.equal(elements.get('day-ten-reward-video-wrapper').classList.contains('hidden'), false);
  elements.get('day-ten-reward-open-curtain-btn').listeners.get('click')();
  elements.get('day-ten-reward-next-btn').listeners.get('click')();
  assert.equal(elements.get('day-ten-reward-video').src, 'vale-birthday.mp4');
  assert.equal(elements.get('day-ten-reward-video-wrapper').classList.contains('hidden'), false);
  assert.equal(elements.get('day-ten-reward-step').textContent, 'Recuerdo 2 de 2');
});

test('una respuesta incorrecta no deja avanzar y un Día 10 sin archivo muestra un espacio reservado', () => {
  const { context, elements } = createQuizContext({}, ['', '']);
  context.window.setupDayTenQuiz();
  context.window.setDayTenQuizVisibility(10);

  elements.get('day-ten-choices').children[1].listeners.get('click')();
  elements.get('day-ten-check-btn').listeners.get('click')();
  assert.equal(elements.get('day-ten-next-btn').classList.contains('hidden'), true);
  assert.match(elements.get('day-ten-feedback').textContent, /inténtalo/i);

  answerCurrentQuestion(context, elements, 'Ir al cine y recoger flores');
  for (const answer of [
    'Que entraste a mi corazón siendo tú y que siempre tendrás mi apoyo',
    'Tu voz y un video para explicártelo',
    'Caminar juntos, ver el mar y releer nuestras cartas',
    'Cómo fue el primer regalo que te di'
  ]) {
    elements.get('day-ten-next-btn').listeners.get('click')();
    answerCurrentQuestion(context, elements, answer);
  }
  elements.get('day-ten-next-btn').listeners.get('click')();

  assert.equal(elements.get('day-ten-reward-video-wrapper').classList.contains('hidden'), true);
  assert.equal(elements.get('day-ten-reward-placeholder').classList.contains('hidden'), false);
});

test('la recompensa completada se conserva al volver a abrir la página', () => {
  const first = createQuizContext();
  first.context.window.setupDayTenQuiz();
  first.context.window.setDayTenQuizVisibility(10);
  for (const answer of [
    'Ir al cine y recoger flores',
    'Que entraste a mi corazón siendo tú y que siempre tendrás mi apoyo',
    'Tu voz y un video para explicártelo',
    'Caminar juntos, ver el mar y releer nuestras cartas',
    'Cómo fue el primer regalo que te di'
  ]) {
    answerCurrentQuestion(first.context, first.elements, answer);
    first.elements.get('day-ten-next-btn').listeners.get('click')();
  }

  const second = createQuizContext(Object.fromEntries(first.storage));
  second.context.window.setupDayTenQuiz();
  second.context.window.setDayTenQuizVisibility(10);
  assert.equal(second.elements.get('day-ten-reward').classList.contains('hidden'), false);
  assert.equal(second.elements.get('day-ten-quiz-wrapper').classList.contains('hidden'), true);
});

test('al avanzar al segundo video aparece el mensaje animado automáticamente durante cinco segundos', () => {
  const { context, elements, timers, scheduledTimeouts } = createQuizContext();
  context.window.setupDayTenQuiz();
  context.window.setDayTenQuizVisibility(10);
  for (const answer of [
    'Ir al cine y recoger flores',
    'Que entraste a mi corazón siendo tú y que siempre tendrás mi apoyo',
    'Tu voz y un video para explicártelo',
    'Caminar juntos, ver el mar y releer nuestras cartas',
    'Cómo fue el primer regalo que te di'
  ]) {
    answerCurrentQuestion(context, elements, answer);
    elements.get('day-ten-next-btn').listeners.get('click')();
  }

  elements.get('day-ten-reward-open-curtain-btn').listeners.get('click')();
  elements.get('day-ten-reward-next-btn').listeners.get('click')();

  const intro = elements.get('day-ten-second-video-intro');
  const nextButton = elements.get('day-ten-reward-next-btn');
  assert.equal(elements.get('day-ten-reward-video').src, 'vale-birthday.mp4');
  assert.equal(intro.classList.contains('hidden'), false);
  assert.equal(intro.attributes.get('aria-hidden'), 'false');
  assert.equal(nextButton.classList.contains('hidden'), true);
  assert.equal(nextButton.disabled, true);
  assert.equal(scheduledTimeouts.includes(5000), true);

  [...timers.values()][0]();
  assert.equal(intro.classList.contains('hidden'), true);
  assert.equal(intro.attributes.get('aria-hidden'), 'true');
  assert.equal(nextButton.classList.contains('hidden'), false);
  assert.equal(nextButton.disabled, false);
});

test('al salir del Día 10 se cancela y oculta la animación pendiente', () => {
  const { context, elements, timers } = createQuizContext();
  context.window.setupDayTenQuiz();
  context.window.setDayTenQuizVisibility(10);
  for (const answer of [
    'Ir al cine y recoger flores',
    'Que entraste a mi corazón siendo tú y que siempre tendrás mi apoyo',
    'Tu voz y un video para explicártelo',
    'Caminar juntos, ver el mar y releer nuestras cartas',
    'Cómo fue el primer regalo que te di'
  ]) {
    answerCurrentQuestion(context, elements, answer);
    elements.get('day-ten-next-btn').listeners.get('click')();
  }

  elements.get('day-ten-reward-open-curtain-btn').listeners.get('click')();
  elements.get('day-ten-reward-next-btn').listeners.get('click')();
  context.window.setDayTenQuizVisibility(9);

  assert.equal(elements.get('day-ten-second-video-intro').classList.contains('hidden'), true);
  assert.equal(timers.size, 0);
});

test('la nota aparece bajo el segundo video y No muestra la respuesta solicitada', () => {
  const { context, elements, timers } = createQuizContext();
  context.window.setupDayTenQuiz();
  context.window.setDayTenQuizVisibility(10);
  revealSecondVideoNote(context, elements, timers);

  assert.equal(elements.get('day-ten-final-note').classList.contains('hidden'), false);
  assert.equal(elements.get('day-ten-final-note').attributes.get('aria-hidden'), 'false');
  elements.get('day-ten-final-no-btn').listeners.get('click')();
  assert.equal(elements.get('day-ten-final-no-response').classList.contains('hidden'), false);
  assert.match(elements.get('day-ten-final-no-response').textContent, /¿Segura, cariño\?/);
  assert.equal(elements.get('day-ten-final-yes-btn').classList.contains('hidden'), false);
});

test('Sí inicia una cuenta regresiva local hasta las 18:00 del 10 de diciembre', () => {
  const { context, elements, timers, intervals, setNow } = createQuizContext();
  context.window.setupDayTenQuiz();
  context.window.setDayTenQuizVisibility(10);
  revealSecondVideoNote(context, elements, timers);

  elements.get('day-ten-final-yes-btn').listeners.get('click')();
  assert.equal(elements.get('day-ten-final-choice').classList.contains('hidden'), true);
  assert.equal(elements.get('day-ten-followup-countdown').classList.contains('hidden'), false);
  assert.equal(elements.get('day-ten-followup-hours').textContent, '02');
  assert.equal(intervals.size, 1);

  setNow(new Date(2026, 11, 10, 18, 0, 0).getTime());
  [...intervals.values()][0].callback();
  assert.equal(elements.get('day-ten-followup-countdown').classList.contains('hidden'), true);
  assert.equal(elements.get('day-ten-followup-complete').classList.contains('hidden'), false);
  assert.equal(intervals.size, 0);
});

test('al salir del Día 10 se detiene el nuevo conteo', () => {
  const { context, elements, timers, intervals } = createQuizContext();
  context.window.setupDayTenQuiz();
  context.window.setDayTenQuizVisibility(10);
  revealSecondVideoNote(context, elements, timers);
  elements.get('day-ten-final-yes-btn').listeners.get('click')();

  context.window.setDayTenQuizVisibility(9);
  assert.equal(intervals.size, 0);
  assert.equal(elements.get('day-ten-final-note').classList.contains('hidden'), true);
});

test('el Día 10 conecta los dos videos sorpresa y ambos archivos existen', () => {
  const context = { window: {} };
  const dataScript = fs.readFileSync(path.join(__dirname, '../assets/js/data.js'), 'utf8');
  vm.runInNewContext(dataScript, context);
  const stages = context.window.BirthdayData.defaultAppData.dayTenRewardVideos;

  assert.equal(stages[0].videoUrl, 'WhatsApp Video 2026-12-09 at 6.50.52 PM.mp4');
  assert.equal(stages[1].videoUrl, 'Mi video.mp4');
  assert.equal(fs.existsSync(path.join(__dirname, '..', stages[0].videoUrl)), true);
  assert.equal(fs.existsSync(path.join(__dirname, '..', stages[1].videoUrl)), true);
});