function setDayEightMemoriesVisibility(dayNumber) {
  const wrapper = document.getElementById('day-eight-memories-wrapper');
  const list = document.getElementById('day-eight-letter-list');
  const detailCard = document.getElementById('detail-card-container');
  const backgroundVideo = document.getElementById('day-eight-background-video');
  const backgroundOverlay = document.getElementById('day-eight-background-overlay');
  const isDayEight = dayNumber === 8;

  wrapper.classList.toggle('hidden', !isDayEight);
  detailCard.classList.toggle('day-eight-active', isDayEight);
  backgroundVideo.hidden = !isDayEight;
  backgroundVideo.classList.toggle('hidden', !isDayEight);
  backgroundOverlay.hidden = !isDayEight;
  backgroundOverlay.classList.toggle('hidden', !isDayEight);
  if (isDayEight) {
    backgroundVideo.play()?.catch(() => {});
  } else {
    backgroundVideo.pause();
  }
  list.replaceChildren();
  if (!isDayEight) return;

  const memories = window.BirthdayApp.data.days
    .filter((item) => item.day >= 1 && item.day <= 7)
    .sort((first, second) => first.day - second.day);

  memories.forEach((item) => {
    const letter = document.createElement('article');
    letter.className = 'day-eight-letter';

    const date = document.createElement('p');
    date.className = 'day-eight-letter__date';
    date.textContent = `${item.dateLabel} · Carta ${item.day}`;

    const title = document.createElement('h4');
    title.className = 'day-eight-letter__title';
    title.textContent = item.title;

    const message = document.createElement('p');
    message.className = 'day-eight-letter__message';
    message.textContent = item.message;

    const details = document.createElement('div');
    details.className = 'day-eight-letter__details';
    const keepsakes = [];
    if (item.imageUrl || (Array.isArray(item.collageImages) && item.collageImages.length)) {
      keepsakes.push('📷 Foto o collage');
    }
    if (item.videoUrl) keepsakes.push('🎞️ Video');
    if (item.day === 2) keepsakes.push('🌷 Minijuego de flores');
    if (item.day === 4) keepsakes.push('💌 Sorpresa animada');
    if (item.day === 7) keepsakes.push('🌸 Recuerdo con flores');

    keepsakes.forEach((label) => {
      const badge = document.createElement('span');
      badge.className = 'day-eight-letter__detail';
      badge.textContent = label;
      details.appendChild(badge);
    });

    const openDay = document.createElement('button');
    openDay.className = 'day-eight-letter__link';
    openDay.type = 'button';
    openDay.textContent = `Volver a vivir el Día ${item.day} →`;
    openDay.setAttribute('aria-label', `Volver a abrir el Día ${item.day}: ${item.title}`);
    openDay.addEventListener('click', () => openDayView(item.day));

    letter.append(date, title, message);
    if (keepsakes.length) letter.appendChild(details);
    letter.appendChild(openDay);
    list.appendChild(letter);
  });
}