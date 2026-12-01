function openEditorView() {
  const app = window.BirthdayApp;
  document.getElementById('edit-main-title').value = app.data.mainTitle;
  document.getElementById('edit-main-subtitle').value = app.data.mainSubtitle;
  document.getElementById('preview-unlock-toggle').checked = app.previewUnlockAll;
  renderEditorTabs();
  loadDayIntoEditor(app.currentEditingDay);
  switchView('editor-view');
}

function renderEditorTabs() {
  const app = window.BirthdayApp;
  const container = document.getElementById('editor-day-tabs');
  container.innerHTML = '';
  app.data.days.forEach((day) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${day.day === app.currentEditingDay ? 'bg-plum text-white shadow-soft' : 'bg-cream hover:bg-pastelLavender/60 text-plum border border-plum/10'}`;
    button.textContent = `${day.emoji} Día ${day.day}`;
    button.addEventListener('click', () => {
      app.currentEditingDay = day.day;
      renderEditorTabs();
      loadDayIntoEditor(day.day);
    });
    container.appendChild(button);
  });
}

function loadDayIntoEditor(dayNumber) {
  const item = window.BirthdayApp.data.days.find((day) => day.day === dayNumber);
  if (!item) return;
  document.getElementById('editor-selected-badge').textContent = `Editando: ${item.dateLabel}`;
  document.getElementById('edit-day-emoji').value = item.emoji;
  document.getElementById('edit-day-title').value = item.title;
  document.getElementById('edit-day-image').value = item.imageUrl || '';
  document.getElementById('edit-day-video').value = item.videoUrl || '';
  document.getElementById('edit-day-message').value = item.message;
}

function setupEditorListeners() {
  const app = window.BirthdayApp;
  document.getElementById('edit-main-title').addEventListener('input', (event) => {
    app.data.mainTitle = event.target.value;
    saveAppData();
  });
  document.getElementById('edit-main-subtitle').addEventListener('input', (event) => {
    app.data.mainSubtitle = event.target.value;
    saveAppData();
  });
  document.getElementById('preview-unlock-toggle').addEventListener('change', (event) => {
    app.previewUnlockAll = event.target.checked;
    updateCountdown();
    renderCalendar();
    showToast(app.previewUnlockAll ? 'Vista previa activada: puedes abrir todos los días ✨' : 'Vista previa desactivada: se respetan las fechas reales 🗓️');
  });
  const fields = [
    ['edit-day-emoji', 'emoji'],
    ['edit-day-title', 'title'],
    ['edit-day-image', 'imageUrl'],
    ['edit-day-video', 'videoUrl'],
    ['edit-day-message', 'message']
  ];
  fields.forEach(([id, property]) => {
    document.getElementById(id).addEventListener('input', (event) => {
      const item = app.data.days.find((day) => day.day === app.currentEditingDay);
      if (!item) return;
      item[property] = property === 'emoji' ? event.target.value || '✨' : event.target.value;
      saveAppData();
      if (property === 'emoji') renderEditorTabs();
    });
  });
  document.getElementById('reset-defaults-btn').addEventListener('click', () => {
    app.data = JSON.parse(JSON.stringify(window.BirthdayData.defaultAppData));
    saveAppData();
    openEditorView();
    showToast('Textos restablecidos a los valores originales 🌷');
  });
  document.getElementById('download-data-btn').addEventListener('click', exportAppData);
}

function exportAppData() {
  const blob = new Blob([JSON.stringify(window.BirthdayApp.data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'cumpleanos-configuracion.json';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast('Configuración descargada. Comparte también la carpeta de la aplicación para conservar sus módulos.');
}