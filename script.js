const privileges = [
  {
    kicker: 'Enjoy benefits',
    offer: '',
    detail: 'worth up to<br>Rs.500/- off*<br>on your tickets.',
    brand: 'bookmyshow'
  },
  {
    kicker: 'Avail',
    offer: 'Apple Offer',
    detail: 'with up to<br>Rs.7,000/- off',
    brand: ''
  },
  {
    kicker: 'Get',
    offer: 'Activation Voucher',
    detail: 'with<br>Flat Rs.1,200/- off.',
    brand: 'ixigo'
  },
  {
    kicker: 'Get',
    offer: 'Activation Voucher',
    detail: 'with up to<br>Rs.1,500/- off*.',
    brand: 'Reliance digital'
  },
  {
    kicker: 'Unlock savings',
    offer: 'Dining Offer',
    detail: 'with up to<br>Rs.1,000/- off.',
    brand: 'EazyDiner'
  }
];

const videos = [
  {
    id: 'RJTCAL1DRro',
    label: 'Video 1',
    title: 'Video 1 - Chaptered playback',
    chapters: [
      { time: 0, title: 'Opening' },
      { time: 12, title: 'Context' },
      { time: 31, title: 'Main section' },
      { time: 58, title: 'Important detail' },
      { time: 86, title: 'Wrap-up' }
    ]
  },
  {
    id: 'jj_aUFX8SV8',
    label: 'Video 2',
    title: 'Video 2 - Chaptered playback',
    chapters: [
      { time: 0, title: 'Opening' },
      { time: 15, title: 'Setup' },
      { time: 42, title: 'Core explanation' },
      { time: 78, title: 'Example' },
      { time: 118, title: 'Closing' }
    ]
  },
  {
    id: 'xmmxkmVSiq0',
    label: 'Video 3',
    title: 'Video 3 - Chaptered playback',
    chapters: [
      { time: 0, title: 'Opening' },
      { time: 20, title: 'First point' },
      { time: 50, title: 'Second point' },
      { time: 92, title: 'Main takeaway' },
      { time: 132, title: 'End section' }
    ]
  }
];

let privilegeIndex = 2;
let videoIndex = 0;
let privilegeTimer;
let chapterPlayer;
let leadPlayer;
let chapterTracker;
let leadTracker;
let leadFormShown = false;
let youTubeReady = false;

const stage = document.getElementById('privilegeStage');
const dots = document.getElementById('privilegeDots');
let privilegeCards = [];
let privilegeDots = [];
const leadOverlay = document.getElementById('leadOverlay');
const playGate = document.getElementById('playGate');

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function privilegeState(index) {
  const length = privileges.length;
  const offset = (index - privilegeIndex + length) % length;
  if (offset === 0) return 'active';
  if (offset === length - 1) return 'prev';
  if (offset === 1) return 'next';
  return offset > length / 2 ? 'hidden-left' : 'hidden-right';
}

function createPrivilegeCards() {
  stage.innerHTML = '';
  dots.innerHTML = '';

  privilegeCards = privileges.map((item, index) => {
    const card = document.createElement('article');
    card.className = 'privilege-card';
    card.innerHTML = `
      <div class="privilege-copy">
        <p class="privilege-kicker">${item.kicker}</p>
        ${item.offer ? `<p class="privilege-offer">${item.offer}</p>` : ''}
        <p class="privilege-detail">${item.detail}</p>
        ${item.brand ? `<p class="privilege-brand">${item.brand}</p>` : ''}
        <p class="privilege-small">Terms and conditions apply</p>
      </div>
    `;
    stage.appendChild(card);
    return card;
  });

  privilegeDots = privileges.map((item, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Show privilege ${index + 1}`);
    dot.addEventListener('click', () => {
      movePrivilege(index - privilegeIndex, true);
    });
    dots.appendChild(dot);
    return dot;
  });

  updatePrivilegePositions();
}

function updatePrivilegePositions() {
  privilegeCards.forEach((card, index) => {
    card.className = `privilege-card ${privilegeState(index)}`;
  });
  privilegeDots.forEach((dot, index) => {
    dot.classList.toggle('active', index === privilegeIndex);
  });
}

function movePrivilege(direction = 1, manual = false) {
  const length = privileges.length;
  const normalizedDirection = direction === 0 ? 0 : direction > 0 ? 1 : -1;
  privilegeIndex = (privilegeIndex + normalizedDirection + length) % length;
  updatePrivilegePositions();

  if (manual) {
    window.clearInterval(privilegeTimer);
    privilegeTimer = window.setInterval(() => movePrivilege(1), 3000);
  }
}

document.querySelector('.privilege-arrow.prev').addEventListener('click', () => movePrivilege(-1, true));
document.querySelector('.privilege-arrow.next').addEventListener('click', () => movePrivilege(1, true));

function loadYouTubeApi() {
  const script = document.createElement('script');
  script.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(script);
}

window.onYouTubeIframeAPIReady = () => {
  youTubeReady = true;
  createPlayers();
};

function createPlayers() {
  if (!youTubeReady || chapterPlayer || leadPlayer) return;

  chapterPlayer = new YT.Player('chapterPlayer', {
    videoId: videos[videoIndex].id,
    playerVars: { rel: 0, modestbranding: 1, playsinline: 1 },
    events: {
      onReady: () => {
        renderVideos();
        startChapterTracker();
      },
      onStateChange: startChapterTracker
    }
  });

  leadPlayer = new YT.Player('leadPlayer', {
    videoId: 'RJTCAL1DRro',
    playerVars: { rel: 0, modestbranding: 1, playsinline: 1 },
    events: {
      onStateChange: handleLeadState
    }
  });
}

function renderVideos() {
  const active = videos[videoIndex];
  const tabs = document.getElementById('videoTabs');
  const chapters = document.getElementById('chapterList');

  document.getElementById('activeVideoTitle').textContent = active.title;
  tabs.innerHTML = '';
  chapters.innerHTML = '';

  videos.forEach((video, index) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = `video-tab ${index === videoIndex ? 'active' : ''}`;
    tab.textContent = video.label;
    tab.addEventListener('click', () => {
      selectVideo(index);
    });
    tabs.appendChild(tab);
  });

  active.chapters.forEach((chapter, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chapter-button';
    button.dataset.chapterIndex = String(index);
    button.innerHTML = `<span class="chapter-time">${formatTime(chapter.time)}</span><span>${chapter.title}</span>`;
    button.addEventListener('click', () => {
      if (chapterPlayer && chapterPlayer.seekTo) {
        chapterPlayer.seekTo(chapter.time, true);
        chapterPlayer.playVideo();
      }
    });
    chapters.appendChild(button);
  });

  updateChapterUi(0, 1);
}

function selectVideo(index) {
  videoIndex = index;
  renderVideos();
  if (chapterPlayer && chapterPlayer.loadVideoById) {
    chapterPlayer.loadVideoById(videos[videoIndex].id);
  }
}

function moveVideo(direction) {
  selectVideo((videoIndex + direction + videos.length) % videos.length);
}

document.getElementById('videoPrev').addEventListener('click', () => moveVideo(-1));
document.getElementById('videoNext').addEventListener('click', () => moveVideo(1));

function startChapterTracker() {
  window.clearInterval(chapterTracker);
  chapterTracker = window.setInterval(() => {
    if (!chapterPlayer || !chapterPlayer.getCurrentTime) return;
    const currentTime = chapterPlayer.getCurrentTime() || 0;
    const duration = chapterPlayer.getDuration ? chapterPlayer.getDuration() || 1 : 1;
    updateChapterUi(currentTime, duration);
  }, 250);
}

function updateChapterUi(currentTime, duration) {
  const active = videos[videoIndex];
  const chapterButtons = document.querySelectorAll('.chapter-button');
  const progressBar = document.getElementById('chapterProgressBar');
  const activeIndex = active.chapters.reduce((latest, chapter, index) => {
    return currentTime >= chapter.time ? index : latest;
  }, 0);

  chapterButtons.forEach((button, index) => {
    button.classList.toggle('active', index === activeIndex);
  });

  if (progressBar) {
    progressBar.style.width = `${Math.min(100, (currentTime / duration) * 100)}%`;
  }
}

function extractYouTubeId(url) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) return parsed.pathname.slice(1);
    if (parsed.searchParams.get('v')) return parsed.searchParams.get('v');
    const embedMatch = parsed.pathname.match(/\/embed\/([^/?]+)/);
    return embedMatch ? embedMatch[1] : '';
  } catch {
    return '';
  }
}

function chaptersForUrl(videoId) {
  const known = videos.find((video) => video.id === videoId);
  if (known) return known.chapters;

  return [
    { time: 0, title: 'Opening' },
    { time: 30, title: 'Context' },
    { time: 75, title: 'Main section' },
    { time: 135, title: 'Example or proof point' },
    { time: 210, title: 'Recap' }
  ];
}

document.getElementById('chapterGenerator').addEventListener('submit', (event) => {
  event.preventDefault();
  const url = new FormData(event.currentTarget).get('youtubeUrl');
  const videoId = extractYouTubeId(url);
  const output = document.getElementById('chapterOutput');

  if (!videoId) {
    output.textContent = 'Please enter a valid YouTube watch, short, or embed URL.';
    return;
  }

  const generated = chaptersForUrl(videoId);
  const chapterText = generated.map((chapter) => `${formatTime(chapter.time)} ${chapter.title}`).join('\n');
  const code = `<iframe src="https://www.youtube.com/embed/${videoId}?enablejsapi=1&rel=0" title="Chaptered YouTube video" allowfullscreen></iframe>`;
  output.textContent = `Detected video ID: ${videoId}\n\nSuggested chapters:\n${chapterText}\n\nEmbed code:\n${code}`;
});

function handleLeadState(event) {
  if (event.data === YT.PlayerState.PLAYING) {
    playGate.classList.add('hidden');
    startLeadTracker();
  }
}

function startLeadTracker() {
  window.clearInterval(leadTracker);
  leadTracker = window.setInterval(() => {
    if (!leadPlayer || !leadPlayer.getCurrentTime || leadFormShown) return;
    if (leadPlayer.getCurrentTime() >= 6) {
      leadFormShown = true;
      showLeadForm();
      window.clearInterval(leadTracker);
    }
  }, 150);
}

function showLeadForm() {
  leadOverlay.classList.add('visible');
  leadOverlay.setAttribute('aria-hidden', 'false');
}

playGate.addEventListener('click', () => {
  playGate.classList.add('hidden');
  if (leadPlayer && leadPlayer.playVideo) {
    leadPlayer.playVideo();
  }
});

document.getElementById('closeLeadForm').addEventListener('click', () => {
  leadOverlay.classList.remove('visible');
  leadOverlay.setAttribute('aria-hidden', 'true');
});

document.getElementById('leadCapture').addEventListener('submit', (event) => {
  event.preventDefault();
  document.getElementById('leadSuccess').textContent = 'Thanks. Your callback request has been captured.';
  event.currentTarget.reset();
});

createPrivilegeCards();
privilegeTimer = window.setInterval(() => movePrivilege(1), 3000);
loadYouTubeApi();
