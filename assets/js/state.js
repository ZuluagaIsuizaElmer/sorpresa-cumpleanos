const APP_STORAGE_KEY = 'birthday_countdown_2026_data_v1';
const PREVIOUS_DAY_2_MESSAGE = "Cada persona tiene una luz propia, y la tuya ilumina cualquier lugar al que llegas.\n\n[Espacio reservado para escribir tus palabras bonitas del Día 2. Puedes editarlo desde el botón 'Personalizar textos y días' abajo.]";
const PREVIOUS_DAY_3_TITLE = 'Día 3 • Pequeños momentos inolvidables';
const PREVIOUS_DAY_3_MESSAGE = 'A veces los recuerdos más bonitos nacen de los momentos más sencillos y espontáneos.\n\n[Aquí puedes contar una anécdota linda o agregar la URL de una foto especial en el editor.]';
const PREVIOUS_DAY_4_MESSAGE = 'Ya vamos por el cuarto día de diciembre, y cada día falta menos para festejar en grande.\n\n[Escribe aquí tu dedicatoria personal para el Día 4.]';
const PREVIOUS_DAY_5_MESSAGE = 'Llegamos a la mitad de esta cuenta regresiva de 10 días. Solo faltan 5 días para el 10 de diciembre.\n\n[Espacio listo para tu mensaje del Día 5.]';
const PREVIOUS_DAY_6_MESSAGE = 'Quería tomarme un momento hoy para recordarte lo valiosa y especial que eres.\n\n[Escribe aquí tu carta o pensamiento del Día 6.]';
const PREVIOUS_DAY_7_MESSAGE = 'Se acerca un nuevo año de vida lleno de oportunidades, metas y aventuras por cumplir.\n\n[Escribe aquí tus buenos deseos para su próximo año.]';
const PREVIOUS_DAY_8_MESSAGE = 'La emoción ya se siente en el aire: pasado mañana celebramos tu cumpleaños.\n\n[Espacio para tu mensaje del Día 8.]';
const PREVIOUS_DAY_9_MESSAGE = 'Mañana es 10 de diciembre. Hoy es el último día de espera antes de celebrar tu vida como te mereces.\n\n[Escribe aquí unas palabras especiales de víspera para el Día 9.]';
const PREVIOUS_DAY_10_MESSAGE = '¡Llegó el gran día! Hoy celebramos tu vida, tu sonrisa y todo lo maravilloso que eres.\n\n[Aquí puedes escribir tu carta principal de cumpleaños para el 10 de diciembre. ¡Disfruta este día tan especial!]';

function loadAppData() {
  const defaultData = JSON.parse(JSON.stringify(window.BirthdayData.defaultAppData));
  try {
    const saved = localStorage.getItem(APP_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.days) && parsed.days.length === 10) {
        const savedRewardVideos = Array.isArray(parsed.dayTenRewardVideos) ? parsed.dayTenRewardVideos : null;
        const legacyRewardVideo = parsed.days.find((day) => day.day === 10)?.videoUrl;
        const dayTenRewardVideos = defaultData.dayTenRewardVideos.map((defaultVideo, index) => {
          const savedVideo = savedRewardVideos?.[index];
          return {
            ...defaultVideo,
            ...(savedVideo || {}),
            videoUrl: savedVideo?.videoUrl || (index === 1 && !savedRewardVideos && legacyRewardVideo) || defaultVideo.videoUrl
          };
        });
        return {
          ...defaultData,
          ...parsed,
          dayTenRewardVideos,
          days: defaultData.days.map((defaultDay) => {
            const savedDay = parsed.days.find((day) => day.day === defaultDay.day);
            if (!savedDay) return defaultDay;
            const mergedDay = {
              ...defaultDay,
              ...savedDay,
              imageUrl: savedDay.imageUrl || defaultDay.imageUrl,
              imageCaption: savedDay.imageCaption || defaultDay.imageCaption,
              videoUrl: savedDay.videoUrl ?? defaultDay.videoUrl
            };
            if (defaultDay.day === 2 && savedDay.message === PREVIOUS_DAY_2_MESSAGE) {
              mergedDay.message = defaultDay.message;
            }
            if (defaultDay.day === 3) {
              if (savedDay.title === PREVIOUS_DAY_3_TITLE) mergedDay.title = defaultDay.title;
              if (savedDay.message === PREVIOUS_DAY_3_MESSAGE) mergedDay.message = defaultDay.message;
              if (!savedDay.videoUrl) mergedDay.videoUrl = defaultDay.videoUrl;
            }
            if (defaultDay.day === 4 && savedDay.message === PREVIOUS_DAY_4_MESSAGE) {
              mergedDay.message = defaultDay.message;
            }
            if (defaultDay.day === 5 && savedDay.message === PREVIOUS_DAY_5_MESSAGE) {
              mergedDay.message = defaultDay.message;
            }
            if (defaultDay.day === 6 && !savedDay.videoUrl) {
              mergedDay.videoUrl = defaultDay.videoUrl;
            }
            if (defaultDay.day === 6 && savedDay.message === PREVIOUS_DAY_6_MESSAGE) {
              mergedDay.message = defaultDay.message;
            }
            if (defaultDay.day === 7 && savedDay.message === PREVIOUS_DAY_7_MESSAGE) {
              mergedDay.message = defaultDay.message;
            }
            if (defaultDay.day === 8 && savedDay.message === PREVIOUS_DAY_8_MESSAGE) {
              mergedDay.message = defaultDay.message;
            }
            if (defaultDay.day === 9 && savedDay.message === PREVIOUS_DAY_9_MESSAGE) {
              mergedDay.message = defaultDay.message;
            }
            if (defaultDay.day === 10 && savedDay.message === PREVIOUS_DAY_10_MESSAGE) {
              mergedDay.message = defaultDay.message;
            }
            if (defaultDay.day === 10 && !savedDay.videoUrl) {
              mergedDay.videoUrl = defaultDay.videoUrl;
            }
            return mergedDay;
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