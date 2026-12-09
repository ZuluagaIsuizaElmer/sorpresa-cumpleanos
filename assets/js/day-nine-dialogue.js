let dayNineUnlockTimer = null;

const DAY_NINE_HINT = 'Eyyy, pequeña, espera un poco más; ya falta poco. Pero por intentarlo te daré una pista: ¿recuerdas cómo fue el primer regalo que te di? 💗';

function resetDayNineDialogue() {
  if (dayNineUnlockTimer !== null) window.clearTimeout(dayNineUnlockTimer);
  dayNineUnlockTimer = null;

  const choiceButtons = document.getElementById('day-nine-choice-buttons');
  const noResponse = document.getElementById('day-nine-no-response');
  const lockPanel = document.getElementById('day-nine-lock-panel');
  const unlockButton = document.getElementById('day-nine-unlock-btn');
  const unlockStatus = document.getElementById('day-nine-unlock-status');
  const progressTrack = document.getElementById('day-nine-progress-track');
  const progressBar = document.getElementById('day-nine-progress-bar');
  const hintReveal = document.getElementById('day-nine-hint-reveal');
  const hintMessage = document.getElementById('day-nine-hint-message');

  choiceButtons.classList.remove('hidden');
  noResponse.classList.add('hidden');
  lockPanel.classList.add('hidden');
  unlockButton.disabled = false;
  unlockButton.textContent = '🔒';
  unlockButton.classList.remove('is-unlocking');
  unlockStatus.textContent = 'Presiona el candado para intentar abrirlo 💗';
  progressTrack.classList.add('hidden');
  progressTrack.setAttribute('aria-valuenow', '0');
  progressBar.classList.remove('is-running');
  hintReveal.classList.add('hidden');
  hintMessage.replaceChildren();
  hintMessage.removeAttribute('aria-label');
}

function setDayNineDialogueVisibility(dayNumber) {
  const wrapper = document.getElementById('day-nine-eve-wrapper');
  wrapper.classList.toggle('hidden', dayNumber !== 9);
  if (dayNumber !== 9) resetDayNineDialogue();
}

function setupDayNineDialogue() {
  const choiceButtons = document.getElementById('day-nine-choice-buttons');
  const yesButton = document.getElementById('day-nine-yes-btn');
  const noButton = document.getElementById('day-nine-no-btn');
  const noResponse = document.getElementById('day-nine-no-response');
  const lockPanel = document.getElementById('day-nine-lock-panel');
  const unlockButton = document.getElementById('day-nine-unlock-btn');
  const unlockStatus = document.getElementById('day-nine-unlock-status');
  const progressTrack = document.getElementById('day-nine-progress-track');
  const progressBar = document.getElementById('day-nine-progress-bar');
  const hintReveal = document.getElementById('day-nine-hint-reveal');
  const hintMessage = document.getElementById('day-nine-hint-message');

  yesButton.addEventListener('click', () => {
    choiceButtons.classList.add('hidden');
    noResponse.classList.add('hidden');
    lockPanel.classList.remove('hidden');
    unlockButton.focus();
  });

  noButton.addEventListener('click', () => {
    noResponse.classList.remove('hidden');
  });

  unlockButton.addEventListener('click', () => {
    if (dayNineUnlockTimer !== null) return;

    unlockButton.disabled = true;
    unlockButton.classList.add('is-unlocking');
    progressTrack.classList.remove('hidden');
    progressTrack.setAttribute('aria-valuenow', '0');
    progressBar.classList.remove('is-running');
    void progressBar.offsetWidth;
    progressBar.classList.add('is-running');
    unlockStatus.textContent = 'El candado está intentando abrirse... espera diez segundos ✨';

    dayNineUnlockTimer = window.setTimeout(() => {
      dayNineUnlockTimer = null;
      unlockButton.classList.remove('is-unlocking');
      unlockButton.textContent = '🔓';
      progressTrack.setAttribute('aria-valuenow', '100');
      unlockStatus.textContent = '¡Ya casi llega el gran día! 💗';
      hintMessage.setAttribute('aria-label', DAY_NINE_HINT);
      hintMessage.replaceChildren(...DAY_NINE_HINT.split(/\s+/).map((word, index, words) => {
        const letter = document.createElement('span');
        letter.className = 'day-nine-hint-word';
        letter.style.animationDelay = `${index * 65}ms`;
        letter.textContent = word;
        return letter;
      }));
      hintReveal.classList.remove('hidden');
    }, 10000);
  });
}

window.resetDayNineDialogue = resetDayNineDialogue;
window.setDayNineDialogueVisibility = setDayNineDialogueVisibility;
window.setupDayNineDialogue = setupDayNineDialogue;