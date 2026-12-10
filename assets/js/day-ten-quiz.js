const DAY_TEN_QUIZ_STORAGE_KEY = 'birthday_day_ten_quiz_completed_v1';
const DAY_TEN_QUESTIONS = [
  {
    question: '¿Qué dos recuerdos aparecen en los primeros días?',
    choices: ['Ir al cine y recoger flores', 'Preparar una torta y cantar karaoke', 'Viajar en tren y buscar estrellas', 'Pintar juntos y visitar un museo'],
    answer: 'Ir al cine y recoger flores'
  },
  {
    question: '¿Qué representa la escena del Día 3 y qué te prometo en el Día 4?',
    choices: ['Que entraste a mi corazón siendo tú y que siempre tendrás mi apoyo', 'Que ganaste un concurso y que te enseñaré a bailar', 'Que vimos una serie y que iremos a la playa', 'Que aprendiste a cocinar y que te regalaré flores'],
    answer: 'Que entraste a mi corazón siendo tú y que siempre tendrás mi apoyo'
  },
  {
    question: '¿Qué detalle de ti aparece en el Día 5 y cómo continúa el Día 6?',
    choices: ['Tu voz y un video para explicártelo', 'Tu dibujo y una canción para bailarla', 'Tu comida favorita y una receta', 'Tus zapatos y una caminata'],
    answer: 'Tu voz y un video para explicártelo'
  },
  {
    question: '¿Qué recuerdos se juntan en los días 7 y 8?',
    choices: ['Caminar juntos, ver el mar y releer nuestras cartas', 'Jugar fútbol y visitar una montaña', 'Ir al cine y conocer un restaurante', 'Hacer un viaje y adoptar una mascota'],
    answer: 'Caminar juntos, ver el mar y releer nuestras cartas'
  },
  {
    question: '¿Cuál es la pista que aparece en el Día 9?',
    choices: ['Cómo fue el primer regalo que te di', 'Cuál fue nuestra primera película', 'Qué flor recogiste en el juego', 'Dónde tomamos la foto del mar'],
    answer: 'Cómo fue el primer regalo que te di'
  }
];

let dayTenQuestionIndex = 0;
let dayTenSelectedChoice = '';
let dayTenQuizCompleted = false;
let dayTenAnsweredCorrectly = false;
let dayTenRewardStageIndex = 0;
let dayTenRewardTransitioning = false;
let dayTenSecondVideoIntroTimeoutId = null;
let dayTenFollowupCountdownIntervalId = null;

const DAY_TEN_CURTAIN_DURATION = 760;
const DAY_TEN_SECOND_VIDEO_INTRO_DURATION = 5000;

function renderDayTenQuestion() {
  const question = DAY_TEN_QUESTIONS[dayTenQuestionIndex];
  const choices = document.getElementById('day-ten-choices');
  const checkButton = document.getElementById('day-ten-check-btn');
  const nextButton = document.getElementById('day-ten-next-btn');
  const feedback = document.getElementById('day-ten-feedback');

  dayTenSelectedChoice = '';
  dayTenAnsweredCorrectly = false;
  document.getElementById('day-ten-question-count').textContent = `Pregunta ${dayTenQuestionIndex + 1} de ${DAY_TEN_QUESTIONS.length}`;
  document.getElementById('day-ten-question').textContent = question.question;
  document.getElementById('day-ten-progress-fill').style.width = `${(dayTenQuestionIndex / DAY_TEN_QUESTIONS.length) * 100}%`;
  feedback.textContent = '';
  checkButton.disabled = false;
  nextButton.classList.add('hidden');
  nextButton.textContent = dayTenQuestionIndex === DAY_TEN_QUESTIONS.length - 1 ? 'Ver mi recompensa 🎁' : 'Siguiente pregunta →';
  choices.replaceChildren();

  question.choices.forEach((choiceText) => {
    const choiceButton = document.createElement('button');
    choiceButton.type = 'button';
    choiceButton.className = 'day-ten-choice';
    choiceButton.textContent = choiceText;
    choiceButton.setAttribute('aria-pressed', 'false');
    choiceButton.addEventListener('click', () => {
      if (dayTenAnsweredCorrectly) return;
      dayTenSelectedChoice = choiceText;
      choices.querySelectorAll('.day-ten-choice').forEach((button) => button.setAttribute('aria-pressed', String(button === choiceButton)));
    });
    choices.appendChild(choiceButton);
  });
}

function showDayTenReward() {
  document.getElementById('day-ten-quiz-wrapper').classList.add('hidden');
  document.getElementById('day-ten-reward').classList.remove('hidden');
  renderDayTenRewardStage(0);
}

function resetDayTenFinalNote() {
  if (dayTenFollowupCountdownIntervalId !== null) {
    window.clearInterval(dayTenFollowupCountdownIntervalId);
    dayTenFollowupCountdownIntervalId = null;
  }
  const note = document.getElementById('day-ten-final-note');
  note.classList.add('hidden');
  note.setAttribute('aria-hidden', 'true');
  document.getElementById('day-ten-final-choice').classList.remove('hidden');
  document.getElementById('day-ten-final-no-response').classList.add('hidden');
  document.getElementById('day-ten-followup-countdown').classList.add('hidden');
  document.getElementById('day-ten-followup-complete').classList.add('hidden');
}

function updateDayTenFollowupCountdown(targetDate) {
  const remainingSeconds = Math.max(0, Math.ceil((targetDate - new Date()) / 1000));
  const values = [
    Math.floor(remainingSeconds / 86400),
    Math.floor((remainingSeconds / 3600) % 24),
    Math.floor((remainingSeconds / 60) % 60),
    remainingSeconds % 60
  ];
  ['day-ten-followup-days', 'day-ten-followup-hours', 'day-ten-followup-minutes', 'day-ten-followup-seconds']
    .forEach((id, index) => {
      document.getElementById(id).textContent = String(values[index]).padStart(2, '0');
    });

  if (remainingSeconds === 0) {
    document.getElementById('day-ten-followup-countdown').classList.add('hidden');
    document.getElementById('day-ten-followup-complete').classList.remove('hidden');
    if (dayTenFollowupCountdownIntervalId !== null) {
      window.clearInterval(dayTenFollowupCountdownIntervalId);
      dayTenFollowupCountdownIntervalId = null;
    }
  }
}

function startDayTenFollowupCountdown() {
  const app = window.BirthdayApp;
  const targetDate = new Date(app.targetYear, app.targetMonth, app.birthdayDay, 18, 0, 0);
  document.getElementById('day-ten-final-choice').classList.add('hidden');
  document.getElementById('day-ten-followup-countdown').classList.remove('hidden');
  updateDayTenFollowupCountdown(targetDate);
  if (targetDate > new Date()) {
    dayTenFollowupCountdownIntervalId = window.setInterval(() => updateDayTenFollowupCountdown(targetDate), 1000);
  }
}

function renderDayTenRewardStage(stageIndex) {
  const stages = window.BirthdayApp.data.dayTenRewardVideos || [];
  const stage = stages[stageIndex] || { title: `Recuerdo ${stageIndex + 1}`, videoUrl: '' };
  const video = document.getElementById('day-ten-reward-video');
  const videoWrapper = document.getElementById('day-ten-reward-video-wrapper');
  const placeholder = document.getElementById('day-ten-reward-placeholder');
  const secondVideoIntro = document.getElementById('day-ten-second-video-intro');
  const videoUrl = typeof stage.videoUrl === 'string' ? stage.videoUrl.trim() : '';
  const openButton = document.getElementById('day-ten-reward-open-curtain-btn');
  const nextButton = document.getElementById('day-ten-reward-next-btn');

  video.pause();
  video.removeAttribute('src');
  video.load();
  resetDayTenFinalNote();
  dayTenRewardStageIndex = stageIndex;
  secondVideoIntro.classList.add('hidden');
  secondVideoIntro.setAttribute('aria-hidden', 'true');
  document.getElementById('day-ten-reward-step').textContent = `Recuerdo ${stageIndex + 1} de 2`;
  document.getElementById('day-ten-reward-stage-title').textContent = stage.title;
  document.getElementById('day-ten-reward-placeholder-title').textContent = stageIndex === 0
    ? 'Aquí irá el primer video sorpresa'
    : 'Tu segundo video sorpresa estará aquí';
  document.getElementById('day-ten-reward-placeholder-copy').textContent = stageIndex === 0
    ? 'Este espacio queda reservado para el video que agregarás primero. 💗'
    : 'El espacio ya está preparado para añadir este video cuando lo tengas.';
  nextButton.textContent = stageIndex === 0 ? 'Ver el segundo recuerdo →' : 'Volver al primer recuerdo ↶';
  nextButton.setAttribute('aria-label', stageIndex === 0 ? 'Continuar al segundo video' : 'Volver al primer video');
  nextButton.classList.add('hidden');
  openButton.classList.remove('hidden');
  openButton.disabled = false;
  document.getElementById('day-ten-reward-curtain').classList.remove('is-open');

  if (videoUrl) {
    video.src = videoUrl;
    videoWrapper.classList.remove('hidden');
    placeholder.classList.add('hidden');
  } else {
    videoWrapper.classList.add('hidden');
    placeholder.classList.remove('hidden');
  }
}

function getDayTenCurtainDuration() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : DAY_TEN_CURTAIN_DURATION;
}

function openDayTenRewardCurtain() {
  if (dayTenRewardTransitioning) return;
  dayTenRewardTransitioning = true;
  const curtain = document.getElementById('day-ten-reward-curtain');
  const openButton = document.getElementById('day-ten-reward-open-curtain-btn');
  openButton.disabled = true;
  curtain.classList.add('is-open');
  window.setTimeout(() => {
    openButton.classList.add('hidden');
    openButton.disabled = false;
    document.getElementById('day-ten-reward-next-btn').classList.remove('hidden');
    dayTenRewardTransitioning = false;
  }, getDayTenCurtainDuration());
}

function transitionDayTenRewardStage() {
  if (dayTenRewardTransitioning) return;
  dayTenRewardTransitioning = true;
  const curtain = document.getElementById('day-ten-reward-curtain');
  const nextButton = document.getElementById('day-ten-reward-next-btn');
  const nextStageIndex = dayTenRewardStageIndex === 0 ? 1 : 0;
  nextButton.disabled = true;
  curtain.classList.remove('is-open');

  window.setTimeout(() => {
    renderDayTenRewardStage(nextStageIndex);
    curtain.classList.add('is-open');
    window.setTimeout(() => {
      document.getElementById('day-ten-reward-open-curtain-btn').classList.add('hidden');
      const currentNextButton = document.getElementById('day-ten-reward-next-btn');
      if (nextStageIndex === 1) {
        const secondVideoIntro = document.getElementById('day-ten-second-video-intro');
        secondVideoIntro.classList.remove('hidden');
        secondVideoIntro.setAttribute('aria-hidden', 'false');
        dayTenSecondVideoIntroTimeoutId = window.setTimeout(() => {
          secondVideoIntro.classList.add('hidden');
          secondVideoIntro.setAttribute('aria-hidden', 'true');
          dayTenSecondVideoIntroTimeoutId = null;
          currentNextButton.disabled = false;
          currentNextButton.classList.remove('hidden');
          const finalNote = document.getElementById('day-ten-final-note');
          finalNote.classList.remove('hidden');
          finalNote.setAttribute('aria-hidden', 'false');
          dayTenRewardTransitioning = false;
        }, DAY_TEN_SECOND_VIDEO_INTRO_DURATION);
        return;
      }
      currentNextButton.disabled = false;
      currentNextButton.classList.remove('hidden');
      dayTenRewardTransitioning = false;
    }, getDayTenCurtainDuration());
  }, getDayTenCurtainDuration());
}

function completeDayTenQuiz() {
  dayTenQuizCompleted = true;
  try {
    localStorage.setItem(DAY_TEN_QUIZ_STORAGE_KEY, 'true');
  } catch (error) {
    console.warn('No se pudo guardar el progreso del cuestionario:', error);
  }
  showDayTenReward();
}

function setupDayTenQuiz() {
  const checkButton = document.getElementById('day-ten-check-btn');
  const nextButton = document.getElementById('day-ten-next-btn');
  const feedback = document.getElementById('day-ten-feedback');
  document.getElementById('day-ten-reward-open-curtain-btn').addEventListener('click', openDayTenRewardCurtain);
  document.getElementById('day-ten-reward-next-btn').addEventListener('click', transitionDayTenRewardStage);
  document.getElementById('day-ten-final-no-btn').addEventListener('click', () => {
    const response = document.getElementById('day-ten-final-no-response');
    response.textContent = '¿Segura, cariño? 💗';
    response.classList.remove('hidden');
  });
  document.getElementById('day-ten-final-yes-btn').addEventListener('click', startDayTenFollowupCountdown);

  try {
    dayTenQuizCompleted = localStorage.getItem(DAY_TEN_QUIZ_STORAGE_KEY) === 'true';
  } catch (error) {
    dayTenQuizCompleted = false;
  }

  checkButton.addEventListener('click', () => {
    if (!dayTenSelectedChoice) {
      feedback.textContent = 'Elige una opción, pequeña 💗';
      return;
    }
    if (dayTenSelectedChoice !== DAY_TEN_QUESTIONS[dayTenQuestionIndex].answer) {
      feedback.textContent = 'Casi, pequeña. ¡Inténtalo otra vez! 🌷';
      return;
    }

    feedback.textContent = '¡Así es! Vamos con la siguiente 💖';
    dayTenAnsweredCorrectly = true;
    checkButton.disabled = true;
    document.getElementById('day-ten-progress-fill').style.width = `${((dayTenQuestionIndex + 1) / DAY_TEN_QUESTIONS.length) * 100}%`;
    nextButton.classList.remove('hidden');
  });

  nextButton.addEventListener('click', () => {
    if (!dayTenAnsweredCorrectly) return;
    if (dayTenQuestionIndex === DAY_TEN_QUESTIONS.length - 1) {
      completeDayTenQuiz();
      return;
    }
    dayTenQuestionIndex += 1;
    renderDayTenQuestion();
  });

  renderDayTenQuestion();
}

function setDayTenQuizVisibility(dayNumber) {
  const quiz = document.getElementById('day-ten-quiz-wrapper');
  const reward = document.getElementById('day-ten-reward');
  if (dayNumber !== 10) {
    quiz.classList.add('hidden');
    reward.classList.add('hidden');
    if (dayTenSecondVideoIntroTimeoutId !== null) {
      window.clearTimeout(dayTenSecondVideoIntroTimeoutId);
      dayTenSecondVideoIntroTimeoutId = null;
      const secondVideoIntro = document.getElementById('day-ten-second-video-intro');
      secondVideoIntro.classList.add('hidden');
      secondVideoIntro.setAttribute('aria-hidden', 'true');
      dayTenRewardTransitioning = false;
    }
    resetDayTenFinalNote();
    window.pauseDayTenRewardVideo?.();
    return;
  }

  if (dayTenQuizCompleted) showDayTenReward();
  else {
    reward.classList.add('hidden');
    quiz.classList.remove('hidden');
  }
}

function pauseDayTenRewardVideo() {
  document.getElementById('day-ten-reward-video').pause();
}

window.setupDayTenQuiz = setupDayTenQuiz;
window.setDayTenQuizVisibility = setDayTenQuizVisibility;
window.pauseDayTenRewardVideo = pauseDayTenRewardVideo;