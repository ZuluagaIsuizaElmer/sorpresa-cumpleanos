const APP_STORAGE_KEY = 'birthday_countdown_2026_data_v1';

function loadAppData() {
  const defaultData = JSON.parse(JSON.stringify(window.BirthdayData.defaultAppData));
  try {
    const saved = localStorage.getItem(APP_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.days) && parsed.days.length === 10) {
        return {
          ...defaultData,
          ...parsed,
          days: defaultData.days.map((defaultDay) => {
            const savedDay = parsed.days.find((day) => day.day === defaultDay.day);
            return savedDay
              ? { ...defaultDay, ...savedDay, videoUrl: savedDay.videoUrl ?? defaultDay.videoUrl }
              : defaultDay;
          })
        };
      }
    }
  } catch (error) {
    console.warn('No se pudo leer localStorage:', error);
  }
  return defaultData;
}

window.BirthdayApp = {
  data: loadAppData(),
  previewUnlockAll: false,
  currentDetailDay: 1,
  currentEditingDay: 1,
  isPlayingMelody: false,
  melodyTimers: [],
  targetYear: 2026,
  targetMonth: 11,
  birthdayDay: 10
};

function saveAppData() {
  try {
    localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(window.BirthdayApp.data));
  } catch (error) {
    console.warn('No se pudo guardar en localStorage:', error);
  }
}

function isDayUnlocked(dayNumber) {
  const app = window.BirthdayApp;
  if (app.previewUnlockAll) return true;
  return new Date() >= new Date(app.targetYear, app.targetMonth, dayNumber, 0, 0, 0);
}

function escapeHtml(text) {
  const element = document.createElement('div');
  element.textContent = text;
  return element.innerHTML;
}