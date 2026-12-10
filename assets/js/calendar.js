function renderCalendar() {
  const app = window.BirthdayApp;
  document.getElementById('main-header-title').textContent = app.data.mainTitle;
  document.getElementById('main-header-subtitle').textContent = app.data.mainSubtitle;
  document.getElementById('creator-badge').classList.toggle('hidden', !app.previewUnlockAll);

  const grid = document.getElementById('days-grid');
  grid.innerHTML = '';
  app.data.days.forEach((item) => {
    const unlocked = isDayUnlocked(item.day);
    const isDay10 = item.day === 10;
    const card = document.createElement('button');
    card.type = 'button';
    const spanClasses = isDay10 ? 'sm:col-span-2 lg:col-span-3' : '';
    card.className = unlocked
      ? `${spanClasses} group text-left rounded-[24px] p-6 transition-all duration-300 shadow-soft hover:shadow-cardHover hover:-translate-y-1 border-2 border-white cursor-pointer relative overflow-hidden ${isDay10 ? 'bg-gradient-to-r from-pastelRose/90 via-pastelButter/90 to-pastelLavender/90' : `${item.themeBg}/80 hover:${item.themeBg}`}`
      : `${spanClasses} text-left rounded-[24px] p-6 transition-all duration-300 shadow-soft border border-plum/5 bg-white/65 backdrop-blur-sm opacity-85 hover:opacity-95 cursor-pointer relative overflow-hidden`;

    if (isDay10) {
      card.innerHTML = `<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div class="flex items-center gap-4"><div class="w-16 h-16 rounded-[20px] bg-white/90 flex items-center justify-center text-3xl shadow-soft shrink-0">${unlocked ? item.emoji : '🔒'}</div><div><div class="flex flex-wrap items-center gap-2 mb-1"><span class="px-3 py-0.5 rounded-full bg-white/90 text-plum text-xs font-extrabold">10 de Diciembre • Gran Final</span><span class="px-3 py-0.5 rounded-full ${unlocked ? 'bg-plum text-white' : 'bg-plum/10 text-mauve'} text-xs font-bold">${unlocked ? '¡Disponible! ✨' : 'Bloqueado hasta el 10 dic'}</span></div><h2 class="font-heading text-xl sm:text-2xl font-bold text-plum">${unlocked ? escapeHtml(item.title) : '10 de Diciembre • ¡Feliz Cumpleaños! 🎂'}</h2><p class="text-sm text-mauve mt-0.5">${unlocked ? 'Haz clic para abrir tu sorpresa especial de cumpleaños' : 'Un regalo especial te espera cuando llegue tu día'}</p></div></div><div class="self-end sm:self-center"><span class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white text-plum font-bold text-sm shadow-soft group-hover:translate-x-1 transition-transform">${unlocked ? 'Abrir sorpresa →' : '🔒 Esperando fecha'}</span></div></div>`;
    } else {
      card.innerHTML = `<div class="flex items-start justify-between gap-3 mb-4"><div class="w-12 h-12 rounded-2xl bg-white/90 flex items-center justify-center text-2xl shadow-soft">${unlocked ? item.emoji : '🔒'}</div><span class="px-3 py-1 rounded-full text-xs font-bold ${unlocked ? 'bg-white/90 text-plum shadow-sm' : 'bg-plum/5 text-mauve'}">${unlocked ? 'Disponible ✨' : 'Bloqueado'}</span></div><p class="text-xs font-extrabold uppercase tracking-wider text-mauve mb-1">${item.dateLabel}</p><h2 class="font-heading text-lg sm:text-xl font-bold text-plum line-clamp-2 mb-3">${unlocked ? escapeHtml(item.title) : `Sorpresa del ${item.dateLabel}`}</h2><div class="flex items-center justify-between pt-3 border-t border-plum/5 text-xs font-bold text-plum"><span>${unlocked ? 'Leer mensaje' : `Se abre el ${item.day} de dic`}</span><span class="group-hover:translate-x-1 transition-transform">${unlocked ? 'Abrir →' : '🌷'}</span></div>`;
    }

    card.addEventListener('click', () => {
      if (unlocked) {
        openDayView(item.day);
      } else {
        card.classList.remove('animate-shake');
        void card.offsetWidth;
        card.classList.add('animate-shake');
        showToast(`¡Aún no! Este recuerdo se desbloquea el ${item.day} de diciembre 🌷`);
      }
    });
    grid.appendChild(card);
  });
}

function renderDayFivePhotoCollage(item) {
  const wrapper = document.getElementById('day-five-photo-collage-wrapper');
  const collage = document.getElementById('day-five-photo-collage');
  const images = item.day === 5 && Array.isArray(item.collageImages) ? item.collageImages : [];
  collage.replaceChildren();
  wrapper.classList.toggle('hidden', images.length === 0);

  images.forEach((imagePath, index) => {
    const frame = document.createElement('figure');
    frame.className = `day-five-collage-frame day-five-collage-frame--${index + 1}`;

    const image = document.createElement('img');
    image.className = 'day-five-collage-image';
    image.src = imagePath;
    image.alt = 'Un recuerdo de nuestra videollamada';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.onerror = () => frame.classList.add('hidden');

    frame.appendChild(image);
    collage.appendChild(frame);
  });
}

function switchView(viewId) {
  if (viewId !== 'day-detail-view') {
    window.stopFlowerGame?.();
    window.resetDaySevenReveal?.();
    window.resetDayNineDialogue?.();
    window.setDayEightMemoriesVisibility?.(null);
    window.pauseDayTenRewardVideo?.();
    document.getElementById('detail-video').pause();
    document.getElementById('day-six-video').pause();
  }
  ['calendar-view', 'day-detail-view', 'editor-view'].forEach((id) => {
    const element = document.getElementById(id);
    if (id === viewId) {
      element.classList.remove('hidden', 'view-transition');
      void element.offsetWidth;
      element.classList.add('view-transition');
    } else {
      element.classList.add('hidden');
    }
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openDayView(dayNumber) {
  const app = window.BirthdayApp;
  app.currentDetailDay = dayNumber;
  const item = app.data.days.find((day) => day.day === dayNumber);
  if (!item) return;
  stopBirthdayMelody();
  if (dayNumber === 10) playBirthdayMelody();

  const datePill = document.getElementById('detail-date-pill');
  datePill.textContent = item.dateLabel;
  datePill.className = `px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold text-plum shadow-soft ${item.themeBg}`;
  const emojiBadge = document.getElementById('detail-emoji-badge');
  emojiBadge.textContent = item.emoji || '✨';
  emojiBadge.className = `w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-[22px] ${item.themeBg} flex items-center justify-center text-3xl sm:text-4xl shadow-soft mb-4`;
  document.getElementById('detail-day-label').textContent = `Día ${item.day} de 10`;
  document.getElementById('detail-title').textContent = item.title;
  document.getElementById('detail-message').textContent = item.message;
  const daySixVideoWrapper = document.getElementById('day-six-video-placeholder-wrapper');
  const daySixVideo = document.getElementById('day-six-video');
  daySixVideo.pause();
  daySixVideo.removeAttribute('src');
  daySixVideo.load();
  const hasVideo = typeof item.videoUrl === 'string' && item.videoUrl.trim();
  daySixVideoWrapper.classList.toggle('hidden', dayNumber !== 6 || !hasVideo);
  if (dayNumber === 6 && hasVideo) daySixVideo.src = item.videoUrl.trim();
  window.setDaySevenRevealVisibility(dayNumber, item);
  window.setDayNineDialogueVisibility?.(dayNumber);
  window.setDayEightMemoriesVisibility(dayNumber);
  renderDayFivePhotoCollage(item);
  setDayFourSurpriseVisibility(dayNumber);

  const videoWrapper = document.getElementById('detail-video-wrapper');
  const video = document.getElementById('detail-video');
  video.pause();
  video.removeAttribute('src');
  video.load();
  if (dayNumber !== 6 && dayNumber !== 10 && hasVideo) {
    video.src = item.videoUrl.trim();
    videoWrapper.classList.remove('hidden');
  } else {
    videoWrapper.classList.add('hidden');
  }

  const imageWrapper = document.getElementById('detail-image-wrapper');
  const image = document.getElementById('detail-image');
  const imageCaption = document.getElementById('detail-image-caption');
  if (dayNumber !== 7 && item.imageUrl && item.imageUrl.trim()) {
    image.src = item.imageUrl.trim();
    image.onerror = () => imageWrapper.classList.add('hidden');
    imageWrapper.classList.remove('hidden');
    imageCaption.textContent = item.imageCaption || '';
    imageCaption.classList.toggle('hidden', !item.imageCaption);
  } else {
    imageWrapper.classList.add('hidden');
    image.src = '';
    imageCaption.textContent = '';
    imageCaption.classList.add('hidden');
  }

  document.getElementById('day10-special-header').classList.toggle('hidden', dayNumber !== 10);
  window.setDayTenQuizVisibility?.(dayNumber);
  if (dayNumber === 10) launchConfetti();
  updateDayNavigation(dayNumber);
  switchView('day-detail-view');
  window.setFlowerGameVisibility?.(dayNumber === 2);
}

function updateDayNavigation(dayNumber) {
  const prev = document.getElementById('prev-day-btn');
  const next = document.getElementById('next-day-btn');
  prev.disabled = dayNumber === 1;
  document.getElementById('prev-day-text').textContent = dayNumber === 1 ? 'Inicio' : `Día ${dayNumber - 1}`;
  if (dayNumber > 1) prev.onclick = () => openDayView(dayNumber - 1);
  next.disabled = dayNumber === 10;
  document.getElementById('next-day-text').textContent = dayNumber === 10 ? '¡Gran Final! 🎂' : `Día ${dayNumber + 1}${isDayUnlocked(dayNumber + 1) ? '' : ' 🔒'}`;
  if (dayNumber < 10) next.onclick = () => {
    if (isDayUnlocked(dayNumber + 1)) openDayView(dayNumber + 1);
    else showToast(`¡Aún no! El Día ${dayNumber + 1} se desbloquea el ${dayNumber + 1} de diciembre 🌷`);
  };
}