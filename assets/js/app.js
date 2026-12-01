window.addEventListener('DOMContentLoaded', () => {
  updateCountdown();
  window.setInterval(updateCountdown, 1000);
  renderCalendar();
  setupEditorListeners();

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