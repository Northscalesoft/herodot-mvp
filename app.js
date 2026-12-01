// Herodot MVP — tek kitap (Rojek Evde), statik PWA. Backend yok.
// Dil modeli (1 Ara 2026, Burhan kararı):
// - appLang: tek ana ayar — değişince arayüz + içerik hepsi değişir.
// - playerLang: sadece oynatıcıdaki geçici istisna — çalan kitabın dilini değiştirir,
//   appLang'e dokunmaz. null = appLang'i takip et.
const LS_APP = 'herodot-mvp.appLang';
const LS_PLAYER = 'herodot-mvp.playerLang';
const LS_LAST = 'herodot-mvp.last';
const AUDIO_CACHE = 'herodot-mvp-audio';

const LANGS = [
  { code: 'tr', flag: '🇹🇷', name: 'Türkçe' },
  { code: 'en', flag: '🇬🇧', name: 'English' },
  { code: 'es', flag: '🇪🇸', name: 'Español' },
];

const I18N = {
  tr: { featured: 'Öne çıkan', listen: 'Dinle', continue: 'Kaldığın yerden devam', chapters: 'Bölümler', chapter: 'Bölüm', about: 'Kitap hakkında', back: 'Geri', download: 'İndir', downloaded: 'İndirildi', downloading: 'İndiriliyor…', speed: 'Hız', uiLang: 'Uygulama dili', bookLang: 'Kitap dili', close: 'Kapat', children: 'Çocuk hikâyesi', offlineNote: 'İndirilen bölümler çevrimdışı çalınır.', min: 'dk', notStarted: 'Henüz dinlemedin' },
  en: { featured: 'Featured', listen: 'Listen', continue: 'Continue listening', chapters: 'Chapters', chapter: 'Chapter', about: 'About the book', back: 'Back', download: 'Download', downloaded: 'Downloaded', downloading: 'Downloading…', speed: 'Speed', uiLang: 'App language', bookLang: 'Book language', close: 'Close', children: "Children's story", offlineNote: 'Downloaded chapters play offline.', min: 'min', notStarted: 'Not started yet' },
  es: { featured: 'Destacado', listen: 'Escuchar', continue: 'Seguir escuchando', chapters: 'Capítulos', chapter: 'Capítulo', about: 'Sobre el libro', back: 'Atrás', download: 'Descargar', downloaded: 'Descargado', downloading: 'Descargando…', speed: 'Velocidad', uiLang: 'Idioma de la app', bookLang: 'Idioma del libro', close: 'Cerrar', children: 'Cuento infantil', offlineNote: 'Los capítulos descargados se reproducen sin conexión.', min: 'min', notStarted: 'Aún no empezado' },
};

const SPEEDS = [0.75, 1, 1.25, 1.5];

let book = null;
let appLang = localStorage.getItem(LS_APP) || 'tr';
// playerLang: oynatıcıdaki geçici istisna — null ise appLang takip edilir.
let playerLang = localStorage.getItem(LS_PLAYER) || null;
let currentChapter = null; // number
let currentLang = null; // audio language actually loaded
let speedIdx = 1;
let seeking = false;

const $ = (id) => document.getElementById(id);
const audio = $('audio');

function t(key) { return (I18N[appLang] || I18N.tr)[key]; }
// dinlenen dil: oynatıcı istisnası varsa o, yoksa uygulama dili
function effLang() { return playerLang || appLang; }
function langName(code) { const l = LANGS.find((x) => x.code === code); return l ? l.name : code; }
function langFlag(code) { const l = LANGS.find((x) => x.code === code); return l ? l.flag : ''; }

function fmt(sec) {
  if (!sec || !isFinite(sec)) return '0:00';
  sec = Math.floor(sec);
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}
function fmtDur(sec) {
  if (!sec || !isFinite(sec) || sec <= 0) return '';
  const m = Math.round(sec / 60);
  return m + ' ' + t('min');
}

function posKey(lang, n) { return `herodot-mvp.pos.${lang}.${n}`; }
function getPos(lang, n) { return parseFloat(localStorage.getItem(posKey(lang, n)) || '0') || 0; }
function setPos(lang, n, pos) { localStorage.setItem(posKey(lang, n), String(Math.max(0, pos))); }
function getLast() { try { return JSON.parse(localStorage.getItem(LS_LAST) || 'null'); } catch (e) { return null; } }
function setLast(lang, n, pos) { localStorage.setItem(LS_LAST, JSON.stringify({ lang, chapter: n, pos })); }

function chapterByNum(n) { return book.chapters.find((c) => c.number === n); }
function totalDur(lang) { return book.chapters.reduce((s, c) => s + (c.duration[lang] || 0), 0); }

// ---------- render ----------
function renderAll() {
  document.documentElement.lang = appLang;
  // üst bar dil butonu = dinlenen dil (istisna varsa o, yoksa uygulama dili)
  $('langBtnFlag').textContent = langFlag(effLang());
  $('langBtnName').textContent = langName(effLang());
  $('fullLangFlag').textContent = langFlag(effLang());
  $('fullLangName').textContent = langName(effLang());

  // başlık/açıklama = dinlenen dildeki gerçek başlık (SSOT kuralı)
  $('heroTitle').textContent = book.title[effLang()];
  $('detailTitle').textContent = book.title[effLang()];
  $('fullTitle').textContent = book.title[effLang()];
  $('heroDesc').textContent = book.description[effLang()];
  $('detailDesc').textContent = book.description[effLang()];
  const meta = t('children') + ' · 5 ' + t('chapters').toLowerCase();
  $('heroMeta').textContent = meta;
  $('detailMeta').textContent = meta;

  // arayüz dizgileri = uygulama dili
  $('featuredLabel').textContent = t('featured');
  $('heroPlayLabel').textContent = t('listen');
  $('detailPlayLabel').textContent = t('listen');
  $('continueLabel').textContent = t('continue');
  $('chaptersLabel').textContent = t('chapters');
  $('detailChaptersLabel').textContent = t('chapters');
  $('backLabel').textContent = t('back');
  $('offlineNote').textContent = t('offlineNote');
  $('sheetUiLabel').textContent = t('uiLang');
  $('sheetCloseBtn').textContent = t('close');
  $('playerSheetLabel').textContent = t('bookLang');
  $('playerSheetCloseBtn').textContent = t('close');
  $('downloadLabel').textContent = t('download');
  $('miniTitle').textContent = book.title[effLang()];

  renderChapterLists();
  renderContinue();
  renderSheet();
  syncPlayerUI();
}

function chapterRow(c, lang) {
  const row = document.createElement('button');
  row.type = 'button';
  row.className = 'chapter-row';
  row.dataset.chapter = c.number;
  const isCurrent = currentChapter === c.number && currentLang === lang;
  const isPlaying = isCurrent && !audio.paused;
  if (isCurrent) row.classList.add('playing');
  const pos = getPos(lang, c.number);
  const dur = c.duration[lang] || 0;
  const sub = pos > 5 && dur > 0 && pos < dur - 5
    ? fmt(pos) + ' / ' + fmt(dur)
    : t('chapter') + ' ' + c.number;
  row.innerHTML =
    '<span class="chapter-num">' + (isPlaying ? '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' : (isCurrent ? '♪' : c.number)) + '</span>' +
    '<span class="chapter-main"><span class="chapter-title">' + escapeHtml(c.title[lang]) + '</span>' +
    '<span class="chapter-sub">' + escapeHtml(sub) + '</span></span>' +
    '<span class="chapter-dur">' + fmtDur(dur) + '</span>';
  const dl = document.createElement('button');
  dl.type = 'button';
  dl.className = 'chapter-dl';
  dl.textContent = '↓';
  dl.setAttribute('aria-label', t('download'));
  dl.addEventListener('click', (e) => { e.stopPropagation(); downloadChapter(c, lang, dl); });
  row.appendChild(dl);
  row.addEventListener('click', () => playChapter(c.number, lang, true));
  return row;
}

function renderChapterLists() {
  const home = $('homeChapterList');
  const detail = $('detailChapterList');
  home.innerHTML = '';
  detail.innerHTML = '';
  book.chapters.forEach((c) => {
    home.appendChild(chapterRow(c, effLang()));
    detail.appendChild(chapterRow(c, effLang()));
  });
  refreshDownloadMarks();
}

function renderContinue() {
  const last = getLast();
  const card = $('continueCard');
  if (!last) { card.classList.add('hidden'); return; }
  const c = chapterByNum(last.chapter);
  if (!c) { card.classList.add('hidden'); return; }
  card.classList.remove('hidden');
  $('continueChapter').textContent = c.title[effLang()] + ' · ' + fmt(last.pos);
  const dur = c.duration[effLang()] || 0;
  $('continueBar').style.width = dur > 0 ? Math.min(100, (last.pos / dur) * 100) + '%' : '0%';
  $('continueTime').textContent = dur > 0 ? fmt(last.pos) + ' / ' + fmt(dur) : fmt(last.pos);
}

function renderSheet() {
  // Ana dil sayfası: SADECE uygulama dili (tek ana ayar).
  const ui = $('uiLangList');
  ui.innerHTML = '';
  LANGS.forEach((l) => {
    const r1 = document.createElement('button');
    r1.type = 'button';
    r1.className = 'lang-row' + (appLang === l.code ? ' active' : '');
    r1.innerHTML = '<span class="flag">' + l.flag + '</span><span class="lang-name">' + l.name + '</span>' + (appLang === l.code ? '<span class="check">✓</span>' : '');
    r1.addEventListener('click', () => { setAppLang(l.code); });
    ui.appendChild(r1);
  });
}

function renderPlayerSheet() {
  // Oynatıcı dil sayfası: SADECE çalan kitabın dili (uygulama diline dokunmaz).
  const list = $('playerLangList');
  list.innerHTML = '';
  LANGS.forEach((l) => {
    const r = document.createElement('button');
    r.type = 'button';
    r.className = 'lang-row' + (effLang() === l.code ? ' active' : '');
    r.innerHTML = '<span class="flag">' + l.flag + '</span><span class="lang-name">' + l.name + '</span>' + (effLang() === l.code ? '<span class="check">✓</span>' : '');
    r.addEventListener('click', () => { setPlayerLang(l.code); });
    list.appendChild(r);
  });
}

// ---------- dil ----------
function setAppLang(code) {
  if (code === appLang) { closeSheet(); return; }
  appLang = code;
  playerLang = null; // uygulama dili değişince istisna silinir, hepsi değişir
  localStorage.setItem(LS_APP, code);
  localStorage.removeItem(LS_PLAYER);
  closeSheet();
  // çalarken değişirse aynı saniyeden devam eder
  if (currentChapter != null) {
    const wasPlaying = !audio.paused;
    const sec = audio.currentTime || 0;
    loadChapter(currentChapter, code, wasPlaying, sec);
  }
  renderAll();
}

function setPlayerLang(code) {
  closePlayerSheet();
  if (code === effLang()) return;
  // istisna: sadece bu kitap; uygulama diline dokunmaz
  playerLang = (code === appLang) ? null : code;
  if (playerLang) localStorage.setItem(LS_PLAYER, playerLang);
  else localStorage.removeItem(LS_PLAYER);
  if (currentChapter != null) {
    const wasPlaying = !audio.paused;
    const sec = audio.currentTime || 0; // BAŞA SARMA: aynı saniyeden devam
    loadChapter(currentChapter, code, wasPlaying, sec);
  }
  renderAll();
}

// ---------- oynatıcı ----------
function loadChapter(n, lang, autoplay, resumePos) {
  const c = chapterByNum(n);
  if (!c) return;
  currentChapter = n;
  currentLang = lang;
  audio.src = c.audio[lang];
  audio.playbackRate = SPEEDS[speedIdx];
  // resumePos verildiyse (dil değişimi) AYNI SANİYEDEN devam et; yoksa kayıtlı yerden
  const pos = (resumePos != null) ? resumePos : getPos(lang, n);
  audio.addEventListener('loadedmetadata', function onMeta() {
    audio.removeEventListener('loadedmetadata', onMeta);
    const dur = c.duration[lang] || audio.duration || 0;
    if (pos > 0 && pos < dur - 5) audio.currentTime = pos;
    if (autoplay) audio.play().catch(() => {});
    syncPlayerUI();
  });
  $('miniPlayer').classList.remove('hidden');
  syncPlayerUI();
  renderChapterLists();
}

function playChapter(n, lang, autoplay, resumePos) {
  loadChapter(n, lang, autoplay, resumePos);
  showDetail(false);
}

function togglePlay() {
  if (!currentChapter) { playChapter(1, effLang(), true); return; }
  if (audio.paused) audio.play().catch(() => {});
  else audio.pause();
}

function syncPlayerUI() {
  const playing = currentChapter != null && !audio.paused;
  const icon = playing ? '❚❚' : '▶';
  $('playBtn').textContent = icon;
  $('miniPlayBtn').textContent = icon;
  if (currentChapter != null) {
    const c = chapterByNum(currentChapter);
    $('miniChapter').textContent = c.title[currentLang] + ' · ' + t('chapter') + ' ' + currentChapter;
    $('fullChapter').textContent = t('chapter') + ' ' + currentChapter + ' — ' + c.title[currentLang];
    $('miniTitle').textContent = book.title[currentLang];
    $('fullTitle').textContent = book.title[currentLang];
  }
  $('speedBtn').textContent = SPEEDS[speedIdx] + 'x';
  const dur = audio.duration || (currentChapter ? (chapterByNum(currentChapter).duration[currentLang] || 0) : 0);
  $('durTime').textContent = fmt(dur);
  updateProgress();
}

function updateProgress() {
  const dur = audio.duration || 0;
  const pos = audio.currentTime || 0;
  const pct = dur > 0 ? (pos / dur) * 100 : 0;
  $('miniBar').style.width = pct + '%';
  if (!seeking) $('seekBar').value = pct;
  $('posTime').textContent = fmt(pos);
  if (currentChapter != null && currentLang) {
    setPos(currentLang, currentChapter, pos);
    setLast(currentLang, currentChapter, pos);
  }
}

audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('play', () => { syncPlayerUI(); renderChapterLists(); });
audio.addEventListener('pause', () => { syncPlayerUI(); renderChapterLists(); });
audio.addEventListener('ended', () => {
  if (currentChapter != null && currentChapter < book.chapters.length) {
    loadChapter(currentChapter + 1, currentLang, true);
  } else {
    syncPlayerUI();
  }
  renderChapterLists();
  renderContinue();
});
audio.addEventListener('loadedmetadata', syncPlayerUI);

// ---------- indirme (çevrimdışı) ----------
async function isDownloaded(c, lang) {
  if (!('caches' in window)) return false;
  const cache = await caches.open(AUDIO_CACHE);
  const hit = await cache.match(c.audio[lang]);
  return !!hit;
}
async function refreshDownloadMarks() {
  if (!('caches' in window)) return;
  document.querySelectorAll('.chapter-row').forEach(async (row) => {
    const n = parseInt(row.dataset.chapter, 10);
    const c = chapterByNum(n);
    const dl = row.querySelector('.chapter-dl');
    if (!c || !dl) return;
    if (await isDownloaded(c, effLang())) {
      dl.classList.add('done');
      dl.textContent = '✓';
    }
  });
}
async function downloadChapter(c, lang, btn) {
  if (btn.classList.contains('done')) return;
  btn.textContent = '…';
  try {
    const res = await fetch(c.audio[lang]);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const cache = await caches.open(AUDIO_CACHE);
    await cache.put(c.audio[lang], res);
    btn.classList.add('done');
    btn.textContent = '✓';
    $('downloadLabel').textContent = t('downloaded');
  } catch (e) {
    btn.textContent = '↓';
  }
}

// ---------- görünüm ----------
function showDetail(show) {
  $('homeView').classList.toggle('hidden', show);
  $('detailView').classList.toggle('hidden', !show);
  window.scrollTo(0, 0);
}

// ---------- sheet ----------
function openSheet() {
  renderSheet();
  $('sheetScrim').classList.remove('hidden');
  $('langSheet').classList.remove('hidden');
}
function closeSheet() {
  $('sheetScrim').classList.add('hidden');
  $('langSheet').classList.add('hidden');
}
function openPlayerSheet() {
  renderPlayerSheet();
  $('sheetScrim').classList.remove('hidden');
  $('playerLangSheet').classList.remove('hidden');
}
function closePlayerSheet() {
  $('sheetScrim').classList.add('hidden');
  $('playerLangSheet').classList.add('hidden');
}
function closeAllSheets() { closeSheet(); closePlayerSheet(); }

// ---------- yardımcı ----------
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

// ---------- olaylar ----------
$('langBtn').addEventListener('click', openSheet);
$('fullLangBtn').addEventListener('click', openPlayerSheet);
$('sheetCloseBtn').addEventListener('click', closeSheet);
$('playerSheetCloseBtn').addEventListener('click', closePlayerSheet);
$('sheetScrim').addEventListener('click', closeAllSheets);
$('backBtn').addEventListener('click', () => showDetail(false));
$('heroCover').addEventListener('click', () => showDetail(true));
$('heroTitle').addEventListener('click', () => showDetail(true));
// kaldığı yerden devam: dinlenen dilde (istisna/app), aynı saniyeden
$('heroPlayBtn').addEventListener('click', () => {
  const last = getLast();
  if (last && last.chapter) playChapter(last.chapter, effLang(), true, last.pos);
  else playChapter(1, effLang(), true);
});
$('detailPlayBtn').addEventListener('click', () => {
  const last = getLast();
  if (last && last.chapter) playChapter(last.chapter, effLang(), true, last.pos);
  else playChapter(1, effLang(), true);
});
$('continueBtn').addEventListener('click', () => {
  const last = getLast();
  if (last) playChapter(last.chapter, effLang(), true, last.pos);
});
$('miniPlayBtn').addEventListener('click', togglePlay);
$('miniInfo').addEventListener('click', () => $('fullPlayer').classList.remove('hidden'));
$('fullCloseBtn').addEventListener('click', () => $('fullPlayer').classList.add('hidden'));
$('playBtn').addEventListener('click', togglePlay);
$('prevBtn').addEventListener('click', () => {
  if (currentChapter > 1) loadChapter(currentChapter - 1, currentLang, true);
});
$('nextBtn').addEventListener('click', () => {
  if (currentChapter < book.chapters.length) loadChapter(currentChapter + 1, currentLang, true);
});
$('back15Btn').addEventListener('click', () => { audio.currentTime = Math.max(0, audio.currentTime - 15); });
$('fwd15Btn').addEventListener('click', () => { audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 15); });
$('speedBtn').addEventListener('click', () => {
  speedIdx = (speedIdx + 1) % SPEEDS.length;
  audio.playbackRate = SPEEDS[speedIdx];
  syncPlayerUI();
});
$('seekBar').addEventListener('input', () => { seeking = true; });
$('seekBar').addEventListener('change', () => {
  const dur = audio.duration || 0;
  if (dur > 0) audio.currentTime = (parseFloat($('seekBar').value) / 100) * dur;
  seeking = false;
});
$('downloadBtn').addEventListener('click', async () => {
  if (currentChapter == null) return;
  const c = chapterByNum(currentChapter);
  const btn = $('downloadBtn');
  btn.textContent = '…';
  try {
    const res = await fetch(c.audio[currentLang]);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const cache = await caches.open(AUDIO_CACHE);
    await cache.put(c.audio[currentLang], res);
    $('downloadLabel').textContent = t('downloaded');
    btn.textContent = '✓ ' + t('downloaded');
    refreshDownloadMarks();
  } catch (e) {
    $('downloadLabel').textContent = t('download');
    btn.textContent = '↓ ' + t('download');
  }
});

// ---------- başlat ----------
fetch('data/book.json')
  .then((r) => r.json())
  .then((b) => {
    book = b;
    renderAll();
    // kaldığı yer varsa mini oynatıcıyı hazır tut (çalma) — dinlenen dilde, aynı saniyeden
    const last = getLast();
    if (last && last.chapter) {
      currentChapter = last.chapter;
      currentLang = effLang();
      const c = chapterByNum(last.chapter);
      audio.src = c.audio[effLang()];
      audio.playbackRate = SPEEDS[speedIdx];
      audio.addEventListener('loadedmetadata', function onMeta() {
        audio.removeEventListener('loadedmetadata', onMeta);
        if (last.pos > 0 && last.pos < (audio.duration || 0) - 5) audio.currentTime = last.pos;
        syncPlayerUI();
      });
      $('miniPlayer').classList.remove('hidden');
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  });
