const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function createElement() {
  const classes = new Set(['hidden']);
  return {
    classList: {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
      toggle(name, force) {
        if (force) classes.add(name);
        else classes.delete(name);
      }
    },
    replaceChildren() {},
    pause() {},
    remove() {},
    removeAttribute() {},
    load() {}
  };
}

function createCalendarContext() {
  const elements = new Map();
  let melodyStarts = 0;
  const context = {
    document: {
      getElementById(id) {
        if (!elements.has(id)) elements.set(id, createElement());
        return elements.get(id);
      }
    },
    window: {
      BirthdayApp: {
        data: {
          days: [
            { day: 1, dateLabel: '1 de Diciembre', themeBg: '', emoji: '💗', title: 'Día 1', message: '' },
            { day: 10, dateLabel: '10 de Diciembre', themeBg: '', emoji: '🎂', title: 'Día 10', message: '' }
          ]
        }
      },
      setDaySevenRevealVisibility() {},
      setDayNineDialogueVisibility() {},
      setDayEightMemoriesVisibility() {},
      setDayTenQuizVisibility() {},
      setFlowerGameVisibility() {},
      scrollTo() {}
    },
    stopBirthdayMelody() {},
    playBirthdayMelody() { melodyStarts += 1; },
    isDayUnlocked() { return true; },
    renderDayFivePhotoCollage() {},
    setDayFourSurpriseVisibility() {},
    updateDayNavigation() {},
    launchConfetti() {}
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/js/calendar.js'), 'utf8'), context);
  return { context, getMelodyStarts: () => melodyStarts };
}

test('la melodía se inicia al entrar al Día 10 y no al abrir otros días', () => {
  const { context, getMelodyStarts } = createCalendarContext();

  context.openDayView(1);
  assert.equal(getMelodyStarts(), 0);

  context.openDayView(10);
  assert.equal(getMelodyStarts(), 1);
});