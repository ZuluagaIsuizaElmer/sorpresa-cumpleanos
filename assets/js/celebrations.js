function playBirthdayMelody() {
  const app = window.BirthdayApp;
  if (app.isPlayingMelody) {
    stopBirthdayMelody();
    return;
  }
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    showToast('Tu navegador no soporta audio sintetizado.');
    return;
  }
  const context = new AudioContext();
  app.isPlayingMelody = true;
  document.getElementById('melody-icon').textContent = '⏸️';
  document.getElementById('melody-label').textContent = 'Detener melodía';
  const notes = [261.63, 261.63, 293.66, 261.63, 349.23, 329.63, 261.63, 261.63, 293.66, 261.63, 392, 349.23, 261.63, 261.63, 523.25, 440, 349.23, 329.63, 293.66, 466.16, 466.16, 440, 349.23, 392, 349.23];
  let time = context.currentTime + 0.05;
  notes.forEach((frequency, index) => {
    const duration = index % 6 === 5 ? 1 : 0.5;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, time);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.exponentialRampToValueAtTime(0.18, time + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration * 0.95);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(time);
    oscillator.stop(time + duration);
    time += duration + 0.04;
  });
  const timer = setTimeout(() => {
    stopBirthdayMelody();
    context.close();
  }, (time - context.currentTime) * 1000);
  app.melodyTimers.push({ timer, context });
}

function stopBirthdayMelody() {
  const app = window.BirthdayApp;
  app.isPlayingMelody = false;
  app.melodyTimers.forEach(({ timer, context }) => {
    clearTimeout(timer);
    if (context && context.state !== 'closed') context.close().catch(() => {});
  });
  app.melodyTimers = [];
  const icon = document.getElementById('melody-icon');
  const label = document.getElementById('melody-label');
  if (icon) icon.textContent = '🎵';
  if (label) label.textContent = 'Escuchar melodía de cumpleaños';
}

function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  const context = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const palette = ['#E8DFF5', '#FCE1E4', '#DCF5EC', '#FFE5D9', '#FCF4DD', '#F6C6D0', '#C9B6E4'];
  const pieces = Array.from({ length: 95 }, () => ({
    x: Math.random() * canvas.width, y: Math.random() * -canvas.height,
    w: Math.random() * 10 + 6, h: Math.random() * 6 + 4,
    color: palette[Math.floor(Math.random() * palette.length)],
    speedY: Math.random() * 2.5 + 1.8, speedX: Math.random() * 2 - 1,
    angle: Math.random() * 360, spin: Math.random() * 6 - 3
  }));
  let frame = 0;
  function animate() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    let active = false;
    pieces.forEach((piece) => {
      piece.y += piece.speedY;
      piece.x += piece.speedX;
      piece.angle += piece.spin;
      if (piece.y < canvas.height + 20) active = true;
      context.save();
      context.translate(piece.x, piece.y);
      context.rotate(piece.angle * Math.PI / 180);
      context.fillStyle = piece.color;
      context.beginPath();
      context.roundRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h, 3);
      context.fill();
      context.restore();
    });
    frame += 1;
    if (active && frame < 320) requestAnimationFrame(animate);
    else context.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(animate);
}