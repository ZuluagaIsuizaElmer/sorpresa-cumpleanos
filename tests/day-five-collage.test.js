const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function createElement() {
  const classes = new Set(['hidden']);
  return {
    children: [],
    classList: {
      add: (name) => classes.add(name),
      contains: (name) => classes.has(name),
      toggle: (name, force) => force ? classes.add(name) : classes.delete(name)
    },
    appendChild(child) { this.children.push(child); },
    replaceChildren(...children) { this.children = children; }
  };
}

function createCollageContext() {
  const elements = new Map([
    ['day-five-photo-collage-wrapper', createElement()],
    ['day-five-photo-collage', createElement()]
  ]);
  const context = {
    document: {
      getElementById: (id) => elements.get(id),
      createElement
    }
  };
  const source = fs.readFileSync(path.join(__dirname, '../assets/js/calendar.js'), 'utf8');
  vm.runInNewContext(source, context);
  return { context, elements };
}

test('renderiza las tres fotos en el Día 5 y oculta el collage para los demás días', () => {
  const { context, elements } = createCollageContext();
  const imagePaths = ['foto-1.jpg', 'foto-2.jpg', 'foto-3.jpg'];
  const wrapper = elements.get('day-five-photo-collage-wrapper');
  const collage = elements.get('day-five-photo-collage');

  context.renderDayFivePhotoCollage({ day: 5, collageImages: imagePaths });
  assert.equal(wrapper.classList.contains('hidden'), false);
  assert.equal(collage.children.length, 3);
  assert.deepEqual(collage.children.map((frame) => frame.children[0].src), imagePaths);

  context.renderDayFivePhotoCollage({ day: 4, collageImages: imagePaths });
  assert.equal(wrapper.classList.contains('hidden'), true);
  assert.equal(collage.children.length, 0);
});