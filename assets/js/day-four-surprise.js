function setDayFourSurpriseVisibility(dayNumber) {
  document.getElementById('day-four-surprise-action').classList.toggle('hidden', dayNumber !== 4);
}

function setupDayFourSurprise() {
  const openButton = document.getElementById('open-day-four-surprise-btn');
  const closeButton = document.getElementById('close-day-four-surprise-btn');
  const overlay = document.getElementById('day-four-surprise');

  const closeSurprise = () => {
    overlay.classList.add('hidden');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    openButton.focus();
  };

  openButton.addEventListener('click', () => {
    overlay.classList.remove('hidden');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeButton.focus();
  });
  closeButton.addEventListener('click', closeSurprise);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !overlay.classList.contains('hidden')) closeSurprise();
  });
}