const FlowerGameRules = Object.freeze({
  pointsPerFlower: 3,
  targetScore: 100,
  scoreAfterCatch(score) {
    return score + 3;
  },
  hasWon(score) {
    return score >= 100;
  },
  fallingSpeed(elapsedSeconds) {
    return Math.min(300, 90 + Math.max(0, elapsedSeconds) * 5);
  },
  spawnInterval(elapsedSeconds) {
    return Math.max(0.48, 1.35 - Math.max(0, elapsedSeconds) * 0.012);
  }
});

if (typeof window !== 'undefined') window.FlowerGameRules = FlowerGameRules;
if (typeof module !== 'undefined' && module.exports) module.exports = FlowerGameRules;

(() => {
  if (typeof document === 'undefined') return;

  const wrapper = document.getElementById('flower-game-wrapper');
  const canvas = document.getElementById('flower-game-canvas');
  if (!wrapper || !canvas) return;

  const context = canvas.getContext('2d');
  const scoreElement = document.getElementById('flower-game-score');
  const timeElement = document.getElementById('flower-game-time');
  const speedElement = document.getElementById('flower-game-speed');
  const progressTrack = document.getElementById('flower-game-progress-track');
  const progressElement = document.getElementById('flower-game-progress');
  const statusElement = document.getElementById('flower-game-status');
  const startButton = document.getElementById('flower-game-start');
  const leftButton = document.getElementById('flower-game-left');
  const rightButton = document.getElementById('flower-game-right');

  let score = 0;
  let elapsedSeconds = 0;
  let gameStarted = false;
  let isRunning = false;
  let hasWon = false;
  let gameStartTime = 0;
  let lastFrameTime = 0;
  let spawnElapsed = 0;
  let animationFrame = 0;
  let playerX = 360;
  let pointerTargetX = null;
  let flowers = [];
  let sparkles = [];
  const directions = { left: false, right: false };

  function updateButton() {
    startButton.disabled = isRunning;
    startButton.textContent = isRunning
      ? '🌼 ¡Jugando!'
      : hasWon
        ? '🌷 Volver a jugar'
        : gameStarted
          ? '▶ Continuar'
          : '🌷 Empezar';
  }

  function updateHud() {
    scoreElement.textContent = String(score);
    timeElement.textContent = `${Math.floor(elapsedSeconds)} s`;
    speedElement.textContent = elapsedSeconds < 8
      ? 'Suave'
      : elapsedSeconds < 20
        ? 'Ágil'
        : elapsedSeconds < 35
          ? 'Rápido'
          : '¡Veloz!';
    progressElement.style.width = `${Math.min(100, (score / FlowerGameRules.targetScore) * 100)}%`;
    progressTrack.setAttribute('aria-valuenow', String(Math.min(score, FlowerGameRules.targetScore)));
    updateButton();
  }

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(bounds.width * pixelRatio);
    canvas.height = Math.round(bounds.height * pixelRatio);
    drawScene();
  }

  function drawFlower(flower) {
    const colors = ['#F28BA8', '#AE91D2', '#F6B84A', '#F48F78', '#DF7EAA'];
    const color = colors[flower.colorIndex];
    context.save();
    context.strokeStyle = '#5D9C72';
    context.lineWidth = 3;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(flower.x, flower.y + 5);
    context.lineTo(flower.x - 2, flower.y + 22);
    context.stroke();
    context.fillStyle = '#75B982';
    context.beginPath();
    context.ellipse(flower.x - 4, flower.y + 15, 5, 2.5, -0.5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = color;
    for (let petal = 0; petal < 5; petal += 1) {
      const angle = (petal / 5) * Math.PI * 2;
      context.beginPath();
      context.arc(flower.x + Math.cos(angle) * 6, flower.y + Math.sin(angle) * 6, 4.5, 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = '#FFD56A';
    context.beginPath();
    context.arc(flower.x, flower.y, 3.5, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawGirl(x) {
    const groundY = 320;
    context.save();
    context.lineCap = 'round';

    context.strokeStyle = '#5C466E';
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(x - 7, groundY - 19);
    context.lineTo(x - 10, groundY - 3);
    context.moveTo(x + 7, groundY - 19);
    context.lineTo(x + 11, groundY - 3);
    context.stroke();
    context.fillStyle = '#F2A5A9';
    context.beginPath();
    context.ellipse(x - 12, groundY - 2, 8, 4, -0.15, 0, Math.PI * 2);
    context.ellipse(x + 13, groundY - 2, 8, 4, 0.15, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = '#F0B39E';
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(x - 11, groundY - 49);
    context.lineTo(x - 24, groundY - 32);
    context.moveTo(x + 11, groundY - 49);
    context.lineTo(x + 24, groundY - 32);
    context.stroke();

    context.fillStyle = '#E98DA9';
    context.beginPath();
    context.moveTo(x - 11, groundY - 53);
    context.lineTo(x + 11, groundY - 53);
    context.lineTo(x + 22, groundY - 20);
    context.quadraticCurveTo(x, groundY - 12, x - 22, groundY - 20);
    context.closePath();
    context.fill();
    context.fillStyle = '#F5B7C7';
    context.beginPath();
    context.arc(x, groundY - 50, 5, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = '#F6C8AE';
    context.beginPath();
    context.arc(x, groundY - 75, 20, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = '#563B55';
    context.beginPath();
    context.arc(x - 18, groundY - 84, 9, 0, Math.PI * 2);
    context.arc(x - 10, groundY - 96, 9, 0, Math.PI * 2);
    context.arc(x + 2, groundY - 99, 9, 0, Math.PI * 2);
    context.arc(x + 14, groundY - 94, 9, 0, Math.PI * 2);
    context.arc(x + 20, groundY - 82, 9, 0, Math.PI * 2);
    context.arc(x, groundY - 91, 13, Math.PI, Math.PI * 2);
    context.fill();

    context.strokeStyle = '#654A6B';
    context.lineWidth = 2.5;
    context.beginPath();
    context.arc(x - 7, groundY - 76, 6, 0, Math.PI * 2);
    context.arc(x + 7, groundY - 76, 6, 0, Math.PI * 2);
    context.moveTo(x - 1, groundY - 76);
    context.lineTo(x + 1, groundY - 76);
    context.stroke();
    context.fillStyle = '#563B55';
    context.beginPath();
    context.arc(x - 7, groundY - 76, 1.4, 0, Math.PI * 2);
    context.arc(x + 7, groundY - 76, 1.4, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#B86F78';
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(x, groundY - 69, 4, 0.2, Math.PI - 0.2);
    context.stroke();

    context.fillStyle = '#F0A5A6';
    context.beginPath();
    context.arc(x - 12, groundY - 69, 3, 0, Math.PI * 2);
    context.arc(x + 12, groundY - 69, 3, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawScene() {
    const scaleX = canvas.width / 720;
    const scaleY = canvas.height / 360;
    context.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    context.clearRect(0, 0, 720, 360);

    context.fillStyle = '#FFF9FB';
    context.fillRect(0, 0, 720, 260);
    context.fillStyle = '#F3EBFB';
    context.beginPath();
    context.ellipse(125, 70, 38, 13, 0, 0, Math.PI * 2);
    context.ellipse(151, 66, 27, 18, 0, 0, Math.PI * 2);
    context.ellipse(555, 105, 34, 12, 0, 0, Math.PI * 2);
    context.ellipse(581, 100, 25, 17, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = '#DDF1E1';
    context.beginPath();
    context.moveTo(0, 279);
    context.quadraticCurveTo(170, 236, 340, 278);
    context.quadraticCurveTo(520, 318, 720, 269);
    context.lineTo(720, 360);
    context.lineTo(0, 360);
    context.closePath();
    context.fill();

    flowers.forEach(drawFlower);
    sparkles.forEach((sparkle) => {
      context.globalAlpha = Math.max(0, sparkle.life / 0.55);
      context.fillStyle = '#E78AA7';
      context.font = '18px sans-serif';
      context.fillText('✦', sparkle.x, sparkle.y);
      context.globalAlpha = 1;
    });
    drawGirl(playerX);
  }

  function addFlower() {
    flowers.push({
      x: 34 + Math.random() * 652,
      y: -16,
      colorIndex: Math.floor(Math.random() * 5)
    });
  }

  function updatePlayer(deltaSeconds) {
    const movementSpeed = Math.min(520, 280 + elapsedSeconds * 2.5);
    if (pointerTargetX !== null) {
      const distance = pointerTargetX - playerX;
      playerX += Math.sign(distance) * Math.min(Math.abs(distance), movementSpeed * deltaSeconds);
    } else {
      const direction = Number(directions.right) - Number(directions.left);
      playerX += direction * movementSpeed * deltaSeconds;
    }
    playerX = Math.max(32, Math.min(688, playerX));
  }

  function animate(timestamp) {
    if (!isRunning) return;
    const deltaSeconds = Math.min((timestamp - lastFrameTime) / 1000, 0.05);
    lastFrameTime = timestamp;
    elapsedSeconds = Math.max(0, (timestamp - gameStartTime) / 1000);
    spawnElapsed += deltaSeconds;
    updatePlayer(deltaSeconds);

    if (spawnElapsed >= FlowerGameRules.spawnInterval(elapsedSeconds)) {
      addFlower();
      spawnElapsed = 0;
    }

    flowers = flowers.filter((flower) => {
      flower.y += FlowerGameRules.fallingSpeed(elapsedSeconds) * deltaSeconds;
      if (flower.y >= 268 && flower.y <= 330 && Math.abs(flower.x - playerX) < 39) {
        score = FlowerGameRules.scoreAfterCatch(score);
        sparkles.push({ x: flower.x, y: flower.y, life: 0.55 });
        return false;
      }
      return flower.y < 365;
    });
    sparkles = sparkles.filter((sparkle) => {
      sparkle.life -= deltaSeconds;
      sparkle.y -= 24 * deltaSeconds;
      return sparkle.life > 0;
    });

    updateHud();
    drawScene();
    if (FlowerGameRules.hasWon(score)) {
      finishGame();
      return;
    }
    animationFrame = window.requestAnimationFrame(animate);
  }

  function startGame() {
    if (hasWon) resetGame();
    gameStarted = true;
    isRunning = true;
    gameStartTime = performance.now() - elapsedSeconds * 1000;
    lastFrameTime = performance.now();
    statusElement.textContent = '¡A recoger flores! Usa las flechas o A / D 🌼';
    updateHud();
    animationFrame = window.requestAnimationFrame(animate);
  }

  function finishGame() {
    isRunning = false;
    hasWon = true;
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    statusElement.textContent = `¡Ganaste con ${score} puntos! Juntaste un ramo precioso 🌷💐`;
    updateHud();
    drawScene();
  }

  function pauseGame() {
    if (!isRunning) return;
    elapsedSeconds = Math.max(0, (performance.now() - gameStartTime) / 1000);
    isRunning = false;
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    pointerTargetX = null;
    directions.left = false;
    directions.right = false;
    statusElement.textContent = 'Pausamos un momentito. Toca «Continuar» cuando quieras 🌷';
    updateHud();
  }

  function resetGame() {
    pauseGame();
    score = 0;
    elapsedSeconds = 0;
    gameStarted = false;
    hasWon = false;
    spawnElapsed = 0;
    playerX = 360;
    flowers = [];
    sparkles = [];
    pointerTargetX = null;
    directions.left = false;
    directions.right = false;
    statusElement.textContent = 'Toca «Empezar» y ayúdala a recoger flores 🌼';
    updateHud();
    drawScene();
  }

  function stopFlowerGame() {
    pauseGame();
  }

  function setFlowerGameVisibility(isVisible) {
    wrapper.classList.toggle('hidden', !isVisible);
    stopFlowerGame();
    if (isVisible) {
      resizeCanvas();
      resetGame();
    }
  }

  function bindDirectionButton(button, direction) {
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      directions[direction] = true;
      if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((eventName) => {
      button.addEventListener(eventName, () => {
        directions[direction] = false;
      });
    });
  }

  function updatePointerTarget(event) {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width) return;
    pointerTargetX = ((event.clientX - bounds.left) / bounds.width) * 720;
  }

  startButton.addEventListener('click', startGame);
  bindDirectionButton(leftButton, 'left');
  bindDirectionButton(rightButton, 'right');
  canvas.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') {
      updatePointerTarget(event);
      if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
    }
  });
  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch' && event.buttons) updatePointerTarget(event);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((eventName) => {
    canvas.addEventListener(eventName, () => {
      pointerTargetX = null;
    });
  });

  window.addEventListener('keydown', (event) => {
    if (!isRunning) return;
    const key = event.key.toLowerCase();
    if (key === 'arrowleft' || key === 'a') {
      directions.left = true;
      event.preventDefault();
    } else if (key === 'arrowright' || key === 'd') {
      directions.right = true;
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'arrowleft' || key === 'a') directions.left = false;
    if (key === 'arrowright' || key === 'd') directions.right = false;
  });
  window.addEventListener('blur', () => {
    directions.left = false;
    directions.right = false;
    pointerTargetX = null;
  });
  window.addEventListener('resize', resizeCanvas);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseGame();
  });

  window.stopFlowerGame = stopFlowerGame;
  window.setFlowerGameVisibility = setFlowerGameVisibility;
  updateHud();
  drawScene();
})();