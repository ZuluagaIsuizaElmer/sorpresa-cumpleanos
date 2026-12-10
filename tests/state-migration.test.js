const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function createUnlockContext(search, fixedNow = new Date(2026, 11, 1, 23, 8).getTime(), location = {}) {
  let currentNow = fixedNow;
  class FixedDate extends Date {
    constructor(...args) {
      super(...(args.length ? args : [currentNow]));
    }
  }
  const context = {
    window: { location: { search, protocol: 'http:', hostname: 'localhost', ...location } },
    localStorage: { getItem: () => null },
    URLSearchParams,
    Date: FixedDate,
    console,
    setNow: (timestamp) => { currentNow = timestamp; }
  };
  const dataScript = fs.readFileSync(path.join(__dirname, '../assets/js/data.js'), 'utf8');
  const stateScript = fs.readFileSync(path.join(__dirname, '../assets/js/state.js'), 'utf8');
  vm.runInNewContext(dataScript, context);
  vm.runInNewContext(stateScript, context);
  return context;
}

function startAppWithSearch(search, fixedNow = new Date(2026, 11, 1, 23, 8).getTime(), location = {}) {
  const context = createUnlockContext(search, fixedNow, location);
  let onReady;
  let intervalCallback;
  let currentView = 'calendar-view';
  context.calendarRenderCount = 0;
  context.refreshedNavigationDay = undefined;
  context.window.addEventListener = (event, callback) => {
    if (event === 'DOMContentLoaded') onReady = callback;
  };
  context.window.setInterval = (callback) => { intervalCallback = callback; };
  context.document = {
    getElementById: (id) => ({
      addEventListener: () => {},
      classList: {
        add: () => {},
        remove: () => {},
        contains: (className) => className === 'hidden' && id !== currentView
      }
    })
  };
  context.updateCountdown = () => {};
  context.renderCalendar = () => { context.calendarRenderCount += 1; };
  context.setupEditorListeners = () => {};
  context.setupDayFourSurprise = () => {};
  context.setupDaySevenReveal = () => {};
  context.openDayView = (day) => { context.openedDay = day; };
  context.updateDayNavigation = (day) => { context.refreshedNavigationDay = day; };
  context.openEditorView = () => {};
  context.playBirthdayMelody = () => {};
  context.launchConfetti = () => {};
  const appScript = fs.readFileSync(path.join(__dirname, '../assets/js/app.js'), 'utf8');
  vm.runInNewContext(appScript, context);
  onReady();
  context.setVisibleView = (view) => { currentView = view; };
  context.tick = () => intervalCallback();
  return context;
}

test('actualiza el mensaje provisional del Día 2 y conserva las demás personalizaciones', () => {
  const context = { window: {}, localStorage: { getItem: () => null }, console };
  const dataScript = fs.readFileSync(path.join(__dirname, '../assets/js/data.js'), 'utf8');
  const stateScript = fs.readFileSync(path.join(__dirname, '../assets/js/state.js'), 'utf8');
  vm.runInNewContext(dataScript, context);

  const savedData = JSON.parse(JSON.stringify(context.window.BirthdayData.defaultAppData));
  savedData.days[0].message = 'Dedicatoria personalizada del Día 1';
  savedData.days[1].message = "Cada persona tiene una luz propia, y la tuya ilumina cualquier lugar al que llegas.\n\n[Espacio reservado para escribir tus palabras bonitas del Día 2. Puedes editarlo desde el botón 'Personalizar textos y días' abajo.]";
  context.localStorage = { getItem: () => JSON.stringify(savedData) };
  vm.runInNewContext(stateScript, context);

  const loadedDays = context.window.BirthdayApp.data.days;
  assert.equal(loadedDays[1].message, context.window.BirthdayData.defaultAppData.days[1].message);
  assert.equal(loadedDays[0].message, 'Dedicatoria personalizada del Día 1');
});

test('recupera la foto y su descripción del Día 2 aunque los datos guardados no las incluyan', () => {
  const context = { window: {}, localStorage: { getItem: () => null }, console };
  const dataScript = fs.readFileSync(path.join(__dirname, '../assets/js/data.js'), 'utf8');
  const stateScript = fs.readFileSync(path.join(__dirname, '../assets/js/state.js'), 'utf8');
  vm.runInNewContext(dataScript, context);

  const savedData = JSON.parse(JSON.stringify(context.window.BirthdayData.defaultAppData));
  savedData.days[1].imageUrl = '';
  delete savedData.days[1].imageCaption;
  context.localStorage = { getItem: () => JSON.stringify(savedData) };
  vm.runInNewContext(stateScript, context);

  const dayTwo = context.window.BirthdayApp.data.days[1];
  assert.equal(dayTwo.imageUrl, 'IMG_20261110_184707.jpg');
  assert.equal(dayTwo.imageCaption, 'mi pequeña jugando =)');
  assert.equal(fs.existsSync(path.join(__dirname, '..', dayTwo.imageUrl)), true);
});

test('actualiza el título y la dedicatoria provisionales del Día 3 y agrega el video predeterminado', () => {
  const context = { window: {}, localStorage: { getItem: () => null }, console };
  const dataScript = fs.readFileSync(path.join(__dirname, '../assets/js/data.js'), 'utf8');
  const stateScript = fs.readFileSync(path.join(__dirname, '../assets/js/state.js'), 'utf8');
  vm.runInNewContext(dataScript, context);

  const savedData = JSON.parse(JSON.stringify(context.window.BirthdayData.defaultAppData));
  savedData.days[2].title = 'Día 3 • Pequeños momentos inolvidables';
  savedData.days[2].message = 'A veces los recuerdos más bonitos nacen de los momentos más sencillos y espontáneos.\n\n[Aquí puedes contar una anécdota linda o agregar la URL de una foto especial en el editor.]';
  savedData.days[2].videoUrl = '';
  context.localStorage = { getItem: () => JSON.stringify(savedData) };
  vm.runInNewContext(stateScript, context);

  const dayThree = context.window.BirthdayApp.data.days[2];
  assert.equal(dayThree.title, 'Día 3 • Escena que te dedico con cariño');
  assert.match(dayThree.message, /Pequeña hermosa/);
  assert.equal(dayThree.videoUrl, 'TxrAlex_video_no_watermark.mp4');
  assert.equal(fs.existsSync(path.join(__dirname, '..', dayThree.videoUrl)), true);
});

test('añade la dedicatoria nueva al Día 4 sin perder su mensaje previo ni personalizaciones', () => {
  const context = { window: {}, localStorage: { getItem: () => null }, console };
  const dataScript = fs.readFileSync(path.join(__dirname, '../assets/js/data.js'), 'utf8');
  const stateScript = fs.readFileSync(path.join(__dirname, '../assets/js/state.js'), 'utf8');
  vm.runInNewContext(dataScript, context);

  const savedData = JSON.parse(JSON.stringify(context.window.BirthdayData.defaultAppData));
  savedData.days[3].message = 'Ya vamos por el cuarto día de diciembre, y cada día falta menos para festejar en grande.\n\n[Escribe aquí tu dedicatoria personal para el Día 4.]';
  context.localStorage = { getItem: () => JSON.stringify(savedData) };
  vm.runInNewContext(stateScript, context);

  const dayFourMessage = context.window.BirthdayApp.data.days[3].message;
  assert.match(dayFourMessage, /Ya vamos por el cuarto día de diciembre/);
  assert.match(dayFourMessage, /Pequeña, todos los días me alegra seguir a tu lado/);

  const customContext = { window: {}, localStorage: { getItem: () => null }, console };
  vm.runInNewContext(dataScript, customContext);
  savedData.days[3].message = 'Dedicatoria personalizada del Día 4';
  customContext.localStorage = { getItem: () => JSON.stringify(savedData) };
  vm.runInNewContext(stateScript, customContext);
  assert.equal(customContext.window.BirthdayApp.data.days[3].message, 'Dedicatoria personalizada del Día 4');
});

test('actualiza el mensaje provisional del Día 5 y conserva el collage con sus fotos', () => {
  const context = { window: {}, localStorage: { getItem: () => null }, console };
  const dataScript = fs.readFileSync(path.join(__dirname, '../assets/js/data.js'), 'utf8');
  const stateScript = fs.readFileSync(path.join(__dirname, '../assets/js/state.js'), 'utf8');
  vm.runInNewContext(dataScript, context);

  const savedData = JSON.parse(JSON.stringify(context.window.BirthdayData.defaultAppData));
  savedData.days[4].message = 'Llegamos a la mitad de esta cuenta regresiva de 10 días. Solo faltan 5 días para el 10 de diciembre.\n\n[Espacio listo para tu mensaje del Día 5.]';
  context.localStorage = { getItem: () => JSON.stringify(savedData) };
  vm.runInNewContext(stateScript, context);

  const dayFive = context.window.BirthdayApp.data.days[4];
  assert.match(dayFive.message, /Mi querida Vale, no quería esperar/);
  assert.equal(dayFive.collageImages.length, 3);
  dayFive.collageImages.forEach((imagePath) => {
    assert.equal(fs.existsSync(path.join(__dirname, '..', imagePath)), true);
  });

  const customContext = { window: {}, localStorage: { getItem: () => null }, console };
  vm.runInNewContext(dataScript, customContext);
  const customData = JSON.parse(JSON.stringify(customContext.window.BirthdayData.defaultAppData));
  customData.days[4].message = 'Dedicatoria personalizada del Día 5';
  customContext.localStorage = { getItem: () => JSON.stringify(customData) };
  vm.runInNewContext(stateScript, customContext);
  assert.equal(customContext.window.BirthdayApp.data.days[4].message, 'Dedicatoria personalizada del Día 5');
});

test('conecta el video del Día 6, migra datos anteriores y conserva mensajes personalizados', () => {
  const context = { window: {}, localStorage: { getItem: () => null }, console };
  const dataScript = fs.readFileSync(path.join(__dirname, '../assets/js/data.js'), 'utf8');
  const stateScript = fs.readFileSync(path.join(__dirname, '../assets/js/state.js'), 'utf8');
  vm.runInNewContext(dataScript, context);

  const savedData = JSON.parse(JSON.stringify(context.window.BirthdayData.defaultAppData));
  savedData.days[5].message = 'Quería tomarme un momento hoy para recordarte lo valiosa y especial que eres.\n\n[Escribe aquí tu carta o pensamiento del Día 6.]';
  savedData.days[5].videoUrl = '';
  context.localStorage = { getItem: () => JSON.stringify(savedData) };
  vm.runInNewContext(stateScript, context);

  const daySix = context.window.BirthdayApp.data.days[5];
  assert.equal(daySix.message, context.window.BirthdayData.defaultAppData.days[5].message);
  assert.equal(daySix.videoUrl, 'WhatsApp Video 2026-12-05 at 9.07.01 PM.mp4');
  assert.equal(fs.existsSync(path.join(__dirname, '..', daySix.videoUrl)), true);
  assert.doesNotMatch(daySix.message, /Escribe aquí/);

  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const calendarScript = fs.readFileSync(path.join(__dirname, '../assets/js/calendar.js'), 'utf8');
  assert.match(html, /id="day-six-video-placeholder-wrapper"/);
  assert.match(html, /Mejor que te lo explique yo/);
  assert.match(html, /id="day-six-video"/);
  assert.doesNotMatch(html, /Aquí irá el video/);
  assert.match(calendarScript, /day-six-video/);

  const customContext = { window: {}, localStorage: { getItem: () => null }, console };
  vm.runInNewContext(dataScript, customContext);
  const customData = JSON.parse(JSON.stringify(customContext.window.BirthdayData.defaultAppData));
  customData.days[5].message = 'Carta personalizada del Día 6';
  customContext.localStorage = { getItem: () => JSON.stringify(customData) };
  vm.runInNewContext(stateScript, customContext);
  assert.equal(customContext.window.BirthdayApp.data.days[5].message, 'Carta personalizada del Día 6');
});

test('actualiza el mensaje provisional del Día 7 y conserva la frase para la foto y las personalizaciones', () => {
  const context = { window: {}, localStorage: { getItem: () => null }, console };
  const dataScript = fs.readFileSync(path.join(__dirname, '../assets/js/data.js'), 'utf8');
  const stateScript = fs.readFileSync(path.join(__dirname, '../assets/js/state.js'), 'utf8');
  vm.runInNewContext(dataScript, context);

  const savedData = JSON.parse(JSON.stringify(context.window.BirthdayData.defaultAppData));
  savedData.days[6].message = 'Se acerca un nuevo año de vida lleno de oportunidades, metas y aventuras por cumplir.\n\n[Escribe aquí tus buenos deseos para su próximo año.]';
  savedData.days[6].imageUrl = '';
  savedData.days[6].imageCaption = '';
  context.localStorage = { getItem: () => JSON.stringify(savedData) };
  vm.runInNewContext(stateScript, context);

  const daySeven = context.window.BirthdayApp.data.days[6];
  assert.equal(daySeven.message, context.window.BirthdayData.defaultAppData.days[6].message);
  assert.equal(daySeven.imageCaption, context.window.BirthdayData.defaultAppData.days[6].imageCaption);
  assert.equal(daySeven.imageUrl, 'IMG_20261012_150346.jpg');
  assert.equal(fs.existsSync(path.join(__dirname, '..', daySeven.imageUrl)), true);
  assert.match(daySeven.message, /mujer hermosa y valiente/);

  const customContext = { window: {}, localStorage: { getItem: () => null }, console };
  vm.runInNewContext(dataScript, customContext);
  const customData = JSON.parse(JSON.stringify(customContext.window.BirthdayData.defaultAppData));
  customData.days[6].message = 'Dedicatoria personalizada del Día 7';
  customContext.localStorage = { getItem: () => JSON.stringify(customData) };
  vm.runInNewContext(stateScript, customContext);
  assert.equal(customContext.window.BirthdayApp.data.days[6].message, 'Dedicatoria personalizada del Día 7');
});

test('actualiza el mensaje provisional del Día 8 y conserva las dedicatorias personalizadas', () => {
  const context = { window: {}, localStorage: { getItem: () => null }, console };
  const dataScript = fs.readFileSync(path.join(__dirname, '../assets/js/data.js'), 'utf8');
  const stateScript = fs.readFileSync(path.join(__dirname, '../assets/js/state.js'), 'utf8');
  vm.runInNewContext(dataScript, context);

  const savedData = JSON.parse(JSON.stringify(context.window.BirthdayData.defaultAppData));
  savedData.days[7].message = 'La emoción ya se siente en el aire: pasado mañana celebramos tu cumpleaños.\n\n[Espacio para tu mensaje del Día 8.]';
  context.localStorage = { getItem: () => JSON.stringify(savedData) };
  vm.runInNewContext(stateScript, context);
  assert.equal(context.window.BirthdayApp.data.days[7].message, context.window.BirthdayData.defaultAppData.days[7].message);

  const customContext = { window: {}, localStorage: { getItem: () => null }, console };
  vm.runInNewContext(dataScript, customContext);
  const customData = JSON.parse(JSON.stringify(customContext.window.BirthdayData.defaultAppData));
  customData.days[7].message = 'Carta personalizada del Día 8';
  customContext.localStorage = { getItem: () => JSON.stringify(customData) };
  vm.runInNewContext(stateScript, customContext);
  assert.equal(customContext.window.BirthdayApp.data.days[7].message, 'Carta personalizada del Día 8');
});

test('actualiza el mensaje provisional del Día 9 y conserva las dedicatorias personalizadas', () => {
  const context = { window: {}, localStorage: { getItem: () => null }, console };
  const dataScript = fs.readFileSync(path.join(__dirname, '../assets/js/data.js'), 'utf8');
  const stateScript = fs.readFileSync(path.join(__dirname, '../assets/js/state.js'), 'utf8');
  vm.runInNewContext(dataScript, context);

  const savedData = JSON.parse(JSON.stringify(context.window.BirthdayData.defaultAppData));
  savedData.days[8].message = 'Mañana es 10 de diciembre. Hoy es el último día de espera antes de celebrar tu vida como te mereces.\n\n[Escribe aquí unas palabras especiales de víspera para el Día 9.]';
  context.localStorage = { getItem: () => JSON.stringify(savedData) };
  vm.runInNewContext(stateScript, context);
  assert.equal(context.window.BirthdayApp.data.days[8].message, context.window.BirthdayData.defaultAppData.days[8].message);

  const customContext = { window: {}, localStorage: { getItem: () => null }, console };
  vm.runInNewContext(dataScript, customContext);
  const customData = JSON.parse(JSON.stringify(customContext.window.BirthdayData.defaultAppData));
  customData.days[8].message = 'Dedicatoria personalizada del Día 9';
  customContext.localStorage = { getItem: () => JSON.stringify(customData) };
  vm.runInNewContext(stateScript, customContext);
  assert.equal(customContext.window.BirthdayApp.data.days[8].message, 'Dedicatoria personalizada del Día 9');
});

test('actualiza el mensaje provisional del Día 10 y conserva el video personalizado', () => {
  const context = { window: {}, localStorage: { getItem: () => null }, console };
  const dataScript = fs.readFileSync(path.join(__dirname, '../assets/js/data.js'), 'utf8');
  const stateScript = fs.readFileSync(path.join(__dirname, '../assets/js/state.js'), 'utf8');
  vm.runInNewContext(dataScript, context);

  const savedData = JSON.parse(JSON.stringify(context.window.BirthdayData.defaultAppData));
  savedData.days[9].message = '¡Llegó el gran día! Hoy celebramos tu vida, tu sonrisa y todo lo maravilloso que eres.\n\n[Aquí puedes escribir tu carta principal de cumpleaños para el 10 de diciembre. ¡Disfruta este día tan especial!]';
  savedData.days[9].videoUrl = 'mi-video-de-cumple.mp4';
  context.localStorage = { getItem: () => JSON.stringify(savedData) };
  vm.runInNewContext(stateScript, context);

  const dayTen = context.window.BirthdayApp.data.days[9];
  assert.match(dayTen.message, /responde cinco preguntitas/);
  assert.equal(dayTen.videoUrl, 'mi-video-de-cumple.mp4');
});

test('recupera un video predeterminado del Día 10 si los datos guardados tenían la ruta vacía', () => {
  const context = { window: {}, localStorage: { getItem: () => null }, console };
  const dataScript = fs.readFileSync(path.join(__dirname, '../assets/js/data.js'), 'utf8');
  const stateScript = fs.readFileSync(path.join(__dirname, '../assets/js/state.js'), 'utf8');
  vm.runInNewContext(dataScript, context);

  const savedData = JSON.parse(JSON.stringify(context.window.BirthdayData.defaultAppData));
  context.window.BirthdayData.defaultAppData.days[9].videoUrl = 'sorpresa-dia-10.mp4';
  savedData.days[9].videoUrl = '';
  context.localStorage = { getItem: () => JSON.stringify(savedData) };
  vm.runInNewContext(stateScript, context);

  assert.equal(context.window.BirthdayApp.data.days[9].videoUrl, 'sorpresa-dia-10.mp4');
});

test('migra el video de recompensa antiguo al segundo espacio y conserva el primer video predeterminado', () => {
  const context = { window: {}, localStorage: { getItem: () => null }, console };
  const dataScript = fs.readFileSync(path.join(__dirname, '../assets/js/data.js'), 'utf8');
  const stateScript = fs.readFileSync(path.join(__dirname, '../assets/js/state.js'), 'utf8');
  vm.runInNewContext(dataScript, context);

  const savedData = JSON.parse(JSON.stringify(context.window.BirthdayData.defaultAppData));
  delete savedData.dayTenRewardVideos;
  savedData.days[9].videoUrl = 'mi-video-antiguo.mp4';
  context.localStorage = { getItem: () => JSON.stringify(savedData) };
  vm.runInNewContext(stateScript, context);

  const rewardVideos = context.window.BirthdayApp.data.dayTenRewardVideos;
  assert.equal(rewardVideos[0].videoUrl, 'WhatsApp Video 2026-12-09 at 6.50.52 PM.mp4');
  assert.equal(rewardVideos[1].videoUrl, 'mi-video-antiguo.mp4');
});

test('el parámetro previewDay no adelanta el desbloqueo del calendario', () => {
  const previewContext = createUnlockContext('?previewDay=3', new Date(2026, 11, 2, 23, 8).getTime());
  assert.equal(previewContext.isDayUnlocked(2), true);
  assert.equal(previewContext.isDayUnlocked(3), false);
  assert.equal(previewContext.isDayUnlocked(4), false);
});

test('el Día 5 permanece bloqueado hasta la medianoche local del 5 de diciembre', () => {
  const context = createUnlockContext('', new Date(2026, 11, 4, 23, 59).getTime());
  assert.equal(context.isDayUnlocked(5), false);

  context.setNow(new Date(2026, 11, 5, 0, 0).getTime());
  assert.equal(context.isDayUnlocked(5), true);
});

test('el Día 8 mantiene su desbloqueo normal hasta la medianoche local del 8 de diciembre', () => {
  const context = createUnlockContext('', new Date(2026, 11, 7, 23, 59).getTime());
  assert.equal(context.isDayUnlocked(8), false);

  context.setNow(new Date(2026, 11, 8, 0, 0).getTime());
  assert.equal(context.isDayUnlocked(8), true);
});

test('la animación de víspera no adelanta el Día 10', () => {
  const context = createUnlockContext('', new Date(2026, 11, 9, 23, 59).getTime());
  assert.equal(context.isDayUnlocked(9), true);
  assert.equal(context.isDayUnlocked(10), false);

  context.setNow(new Date(2026, 11, 10, 0, 0).getTime());
  assert.equal(context.isDayUnlocked(10), true);
});

test('actualiza el calendario al desbloquearse el Día 10 a medianoche local', () => {
  const context = startAppWithSearch('', new Date(2026, 11, 9, 23, 59).getTime());
  assert.equal(context.isDayUnlocked(10), false);
  context.setNow(new Date(2026, 11, 10, 0, 0).getTime());
  context.tick();

  assert.equal(context.isDayUnlocked(10), true);
  assert.equal(context.calendarRenderCount, 2);

  const detailContext = startAppWithSearch('', new Date(2026, 11, 9, 23, 59).getTime());
  detailContext.setVisibleView('day-detail-view');
  detailContext.setNow(new Date(2026, 11, 10, 0, 0).getTime());
  detailContext.tick();
  assert.equal(detailContext.refreshedNavigationDay, 1);
  assert.equal(detailContext.isDayUnlocked(10), true);
});