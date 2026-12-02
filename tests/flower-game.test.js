const assert = require('node:assert/strict');
const test = require('node:test');
const flowerGameRules = require('../assets/js/flower-game.js');

test('cada flor suma tres puntos y la meta se alcanza al superar cien', () => {
  assert.equal(flowerGameRules.scoreAfterCatch(0), 3);
  assert.equal(flowerGameRules.scoreAfterCatch(99), 102);
  assert.equal(flowerGameRules.hasWon(99), false);
  assert.equal(flowerGameRules.hasWon(100), true);
  assert.equal(flowerGameRules.hasWon(102), true);
});

test('las flores caen más rápido y aparecen con más frecuencia con el tiempo', () => {
  assert.ok(flowerGameRules.fallingSpeed(20) > flowerGameRules.fallingSpeed(0));
  assert.ok(flowerGameRules.spawnInterval(20) < flowerGameRules.spawnInterval(0));
  assert.equal(flowerGameRules.fallingSpeed(1000), 300);
  assert.equal(flowerGameRules.spawnInterval(1000), 0.48);
});