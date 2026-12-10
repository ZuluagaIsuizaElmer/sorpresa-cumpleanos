window.addEventListener('DOMContentLoaded', () => {
  updateCountdown();
  renderCalendar();
  setupEditorListeners();
  setupDayFourSurprise();
  setupDaySevenReveal();
  window.setupDayNineDialogue?.();
  window.setupDayTenQuiz?.();
  window.setupBirthdayEffects?.();

  const localDateKey = () => {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  };
  let currentDateKey = localDateKey();
  window.setInterval(() => {
    updateCountdown();
    const nextDateKey = localDateKey();
    if (nextDateKey === currentDateKey) return;
    currentDateKey = nextDateKey;

    const calendarView = document.getElementById('calendar-view');
    if (!calendarView.classList.contains('hidden')) renderCalendar();

    const detailView = document.getElementById('day-detail-view');
    if (!detailView.classList.contains('hidden')) updateDayNavigation(window.BirthdayApp.currentDetailDay);
  }, 1000);

  document.getElementById('back-to-calendar-btn').addEventListener('click', () => {
    stopBirthdayMelody();
    renderCalendar();
    switchView('calendar-view');
  });
  document.getElementById('open-editor-btn').addEventListener('click', openEditorView);
  document.getElementById('close-editor-btn').addEventListener('click', () => {
    renderCalendar();
    switchView('calendar-view');
  });
  document.getElementById('play-melody-btn').addEventListener('click', playBirthdayMelody);
  document.getElementById('trigger-confetti-btn').addEventListener('click', launchConfetti);
  window.addEventListener('resize', () => {
    const canvas = document.getElementById('confetti-canvas');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
});