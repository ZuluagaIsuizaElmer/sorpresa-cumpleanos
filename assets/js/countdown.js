function updateCountdown() {
  const app = window.BirthdayApp;
  const now = new Date();
  const birthdayDate = new Date(app.targetYear, app.targetMonth, app.birthdayDay, 0, 0, 0);
  const diff = birthdayDate - now;
  window.updateBirthdayEffects?.(diff);
  const unlockedCount = app.data.days.filter((item) => isDayUnlocked(item.day)).length;
  const progressLabel = document.getElementById('countdown-progress-label');
  const progressBar = document.getElementById('countdown-progress-bar');
  const progressTrack = document.getElementById('countdown-progress-track');

  if (progressLabel && progressBar && progressTrack) {
    progressLabel.textContent = `${unlockedCount} de 10`;
    progressBar.style.width = `${unlockedCount * 10}%`;
    progressTrack.setAttribute('aria-valuenow', String(unlockedCount));
  }

  const boxes = document.getElementById('countdown-boxes');
  const arrived = document.getElementById('birthday-arrived-banner');
  if (diff <= 0) {
    boxes.classList.add('hidden');
    arrived.classList.remove('hidden');
    return;
  }

  boxes.classList.remove('hidden');
  arrived.classList.add('hidden');
  const values = [
    Math.floor(diff / 86400000),
    Math.floor((diff / 3600000) % 24),
    Math.floor((diff / 60000) % 60),
    Math.floor((diff / 1000) % 60)
  ];
  ['cd-days', 'cd-hours', 'cd-minutes', 'cd-seconds'].forEach((id, index) => {
    document.getElementById(id).textContent = String(values[index]).padStart(2, '0');
  });
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'px-5 py-3 rounded-full bg-plum text-white text-xs sm:text-sm font-semibold shadow-lg text-center transition-all duration-300 opacity-0 translate-y-2';
  toast.textContent = message;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.remove('opacity-0', 'translate-y-2'));
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}