let daySevenRevealTimer = null;

function resetDaySevenReveal() {
  if (daySevenRevealTimer !== null) window.clearTimeout(daySevenRevealTimer);
  daySevenRevealTimer = null;

  const button = document.getElementById('day-seven-reveal-btn');
  const flowerBurst = document.getElementById('day-seven-flower-burst');
  const memoryReveal = document.getElementById('day-seven-memory-reveal');
  const status = document.getElementById('day-seven-reveal-status');
  button.disabled = false;
  button.textContent = '🌸 Haz florecer este recuerdo 🌼';
  button.setAttribute('aria-expanded', 'false');
  flowerBurst.classList.add('hidden');
  memoryReveal.classList.add('hidden');
  status.textContent = '';
}

function setDaySevenRevealVisibility(dayNumber, item) {
  const wrapper = document.getElementById('day-seven-memory-wrapper');
  const image = document.getElementById('day-seven-photo');
  const placeholder = document.getElementById('day-seven-photo-placeholder');
  const caption = document.getElementById('day-seven-photo-caption');

  resetDaySevenReveal();
  wrapper.classList.toggle('hidden', dayNumber !== 7);
  image.onerror = () => {
    image.classList.add('hidden');
    placeholder.classList.remove('hidden');
  };

  const imageUrl = dayNumber === 7 && typeof item.imageUrl === 'string' ? item.imageUrl.trim() : '';
  image.classList.toggle('hidden', !imageUrl);
  placeholder.classList.toggle('hidden', Boolean(imageUrl));
  if (imageUrl) image.src = imageUrl;
  else image.removeAttribute('src');
  caption.textContent = item.imageCaption || 'Viendo lo más hermoso que puedo ver y... al costado, la vista al mar.';
}

function setupDaySevenReveal() {
  const button = document.getElementById('day-seven-reveal-btn');
  button.addEventListener('click', () => {
    if (button.disabled) return;

    const flowerBurst = document.getElementById('day-seven-flower-burst');
    const memoryReveal = document.getElementById('day-seven-memory-reveal');
    const status = document.getElementById('day-seven-reveal-status');
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    button.disabled = true;
    button.setAttribute('aria-expanded', 'false');
    flowerBurst.classList.remove('hidden');
    memoryReveal.classList.add('hidden');
    status.textContent = 'Las flores están apareciendo...';

    daySevenRevealTimer = window.setTimeout(() => {
      daySevenRevealTimer = null;
      flowerBurst.classList.add('hidden');
      memoryReveal.classList.remove('hidden');
      button.disabled = false;
      button.textContent = 'Ver las flores otra vez 🌷';
      button.setAttribute('aria-expanded', 'true');
      status.textContent = '¡El recuerdo floreció!';
    }, reducedMotion ? 100 : 1950);
  });
}

window.resetDaySevenReveal = resetDaySevenReveal;
window.setDaySevenRevealVisibility = setDaySevenRevealVisibility;