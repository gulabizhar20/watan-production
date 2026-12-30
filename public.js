
const cfg = window.WATAN_CONFIG || {};

const configured =
  cfg.SUPABASE_URL?.startsWith('https://') &&
  cfg.SUPABASE_ANON_KEY &&
  !cfg.SUPABASE_ANON_KEY.includes('PASTE_');

const db = configured
  ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY)
  : null;

const $ = id => document.getElementById(id);

let allFilms = [];
let genre = 'ټول';

const genreAliases = {
  'اکشن': ['اکشن', 'Action', 'action'],
  'کامیډي': ['کامیډي', 'Comedy', 'comedy'],
  'ډرامه': ['ډرامه', 'Drama', 'drama'],
  'رومانتيک': ['رومانتيک', 'Romance', 'romance', 'Romantic'],
  'وحشت': ['وحشت', 'Horror', 'horror'],
  'تریلر': ['تریلر', 'Thriller', 'thriller'],
  'ماجراجویي': ['ماجراجویي', 'ماجراجویي', 'Adventure', 'adventure'],
  'علمي تخیلي': ['علمي تخیلي', 'Science Fiction', 'Sci-Fi', 'sci-fi', 'science fiction'],
  'فانتزي': ['فانتزي', 'Fantasy', 'fantasy'],
  'تاریخي': ['تاریخي', 'Historical', 'history', 'historical'],
  'جنایي': ['جنایي', 'Crime', 'crime'],
  'انیمېشن': ['انیمېشن', 'Animation', 'animation'],
  'مستند': ['مستند', 'Documentary', 'documentary']
};

function genreMatches(value, selected) {
  const filmGenres = String(value || '')
    .split(/[،,؛;|]/)
    .map(x => x.trim().toLowerCase())
    .filter(Boolean);

  const selectedGenres = (genreAliases[selected] || [selected])
    .map(x => String(x).trim().toLowerCase());

  return filmGenres.some(x => selectedGenres.includes(x));
}

function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2600);
}

function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : '#';
  } catch {
    return '#';
  }
}

function ytEmbed(url) {
  try {
    const u = new URL(url);
    let id = '';

    if (u.hostname.includes('youtu.be')) {
      id = u.pathname.slice(1);
    } else if (u.hostname.includes('youtube.com')) {
      id = u.searchParams.get('v') || u.pathname.split('/').pop();
    }

    return id && /^[\w-]{6,}$/.test(id)
      ? `https://www.youtube-nocookie.com/embed/${id}`
      : '';
  } catch {
    return '';
  }
}

/* =====================================================
   FILM CARDS
   عمومي پوسټر په عادي لېست کې ښکاره کېږي
===================================================== */

function card(f) {
  const el = document.createElement('article');
  el.className = 'movie-card';
  el.tabIndex = 0;

  const img = document.createElement('img');
  img.src = safeUrl(f.poster_url);
  img.alt = f.title || '';
  img.loading = 'lazy';

  img.onerror = () => {
    img.style.background = '#282522';
    img.removeAttribute('src');
  };

  const badge = document.createElement('span');
  badge.className = 'release-badge';

  const coming = (f.release_status || 'released') === 'coming_soon';

  badge.textContent = coming ? 'ژر راځي...' : '';

  if (!coming) badge.hidden = true;

  const h = document.createElement('h3');
  h.textContent = f.title || '';

  const sm = document.createElement('small');
  sm.textContent = [
    f.year,
    f.genre,
    f.rating ? '★ ' + f.rating : ''
  ].filter(Boolean).join(' · ');

  el.append(img, badge, h, sm);

  el.addEventListener('click', () => openDetail(f));

  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openDetail(f);
    }
  });

  return el;
}

/* =====================================================
   FILM LISTS AND SEARCH
   ځانګړی فلم هم په عادي لېست کې ساتل کېږي
===================================================== */

function render() {
  const query = ($('search').value || '')
    .trim()
    .toLocaleLowerCase();

  const filteredFilms = allFilms.filter(f => {
    const matchesGenre =
      genre === 'ټول' || genreMatches(f.genre, genre);

    const matchesSearch =
      String(f.title || '').toLocaleLowerCase().includes(query);

    return matchesGenre && matchesSearch;
  });

  const movies = filteredFilms.filter(f => f.type === 'film');
  const series = filteredFilms.filter(f => f.type === 'series');

  $('filmGrid').replaceChildren(...movies.map(card));
  $('seriesGrid').replaceChildren(...series.map(card));

  $('filmCount').textContent = `${movies.length} فلمونه`;

  if (!movies.length) {
    $('filmGrid').innerHTML =
      '<p class="empty">تر اوسه فلمونه نه دي موندل شوي.</p>';
  }

  if (!series.length) {
    $('seriesGrid').innerHTML =
      '<p class="empty">تر اوسه سریالونه نه دي موندل شوي.</p>';
  }
}

/* =====================================================
   FILM DETAILS
   په دې برخه کې عمومي پوسټر کارېږي
===================================================== */

function openDetail(f) {
  $('detailPoster').src = safeUrl(f.poster_url);
  $('detailTitle').textContent = f.title || '';

  $('detailType').textContent =
    f.type === 'series' ? 'سریال' : 'فلم';

  const isComing =
    (f.release_status || 'released') === 'coming_soon';

  $('detailRelease').textContent =
    isComing ? 'ژر راځي...' : '';

  $('detailRelease').hidden = !isComing;

  $('detailMeta').textContent = [
    f.year,
    f.genre,
    f.rating ? '★ ' + f.rating : ''
  ].filter(Boolean).join(' · ');

  $('detailStory').textContent =
    f.story || 'د دې فلم په اړه معلومات ژر خپرېږي.';

  const telegram = safeUrl(f.telegram_url);

  $('detailTelegram').href = telegram;
  $('detailTelegram').style.display =
    telegram === '#' ? 'none' : 'inline-flex';

  const embed = ytEmbed(f.trailer_url || '');

  $('trailerWrap').innerHTML = embed
    ? `<iframe
        src="${embed}"
        title="د فلم ټرېلر"
        loading="lazy"
        allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share"
        allowfullscreen></iframe>`
    : '';

  $('detailModal').classList.add('open');
  $('detailModal').setAttribute('aria-hidden', 'false');

  document.body.style.overflow = 'hidden';
}

/* =====================================================
   CLOSE FILM DETAILS
===================================================== */

$('closeModal').addEventListener('click', () => {
  $('detailModal').classList.remove('open');
  $('detailModal').setAttribute('aria-hidden', 'true');

  $('trailerWrap').replaceChildren();

  document.body.style.overflow = '';
});

$('detailModal').addEventListener('click', e => {
  if (e.target === $('detailModal')) {
    $('closeModal').click();
  }
});

/* =====================================================
   SEARCH AND GENRE FILTERS
===================================================== */

$('search').addEventListener('input', render);

document.querySelectorAll('.genre').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.genre').forEach(item => {
      item.classList.remove('active');
    });

    button.classList.add('active');

    genre = button.dataset.genre;

    render();
  });
});

$('year').textContent = new Date().getFullYear();

/* =====================================================
   FEATURED FILM
   hero_poster_url = ځانګړی افقي پوسټر
   poster_url      = عمومي پوسټر
===================================================== */

function showFeaturedFilm(films) {
  const featured = films.find(f =>
    f.featured === true &&
    f.type === 'film' &&
    (f.release_status || 'released') === 'released'
  );

  if (!featured) {
    $('heroTitle').textContent = 'د پښتو سینما نړۍ';
    $('heroStory').textContent =
      'د نړۍ کیسې په روانه پښتو ژبه.';

    $('heroYear').textContent = 'WATAN PRODUCTION';

    $('heroBg').style.backgroundImage = '';

    $('heroInfo').style.display = 'none';
    $('heroTelegram').style.display = 'none';

    return;
  }

  $('heroTitle').textContent = featured.title || '';

  $('heroStory').textContent =
    featured.story || 'د دې فلم په اړه معلومات وګورئ.';

  $('heroYear').textContent =
    featured.year || 'WATAN FEATURE';

  /*
    ځانګړی افقي پوسټر په سر کې کارېږي.
    که ځانګړی پوسټر نه وي، عمومي پوسټر د لنډمهاله بدیل په توګه کارېږي.
  */

  const heroPoster = safeUrl(
    featured.hero_poster_url || featured.poster_url
  );

  $('heroBg').style.backgroundImage =
    heroPoster === '#'
      ? ''
      : `url("${heroPoster}")`;

  $('heroInfo').textContent = 'نور ولولئ...';
  $('heroInfo').style.display = 'inline-flex';

  $('heroInfo').onclick = () => openDetail(featured);

  const telegram = safeUrl(featured.telegram_url);

  $('heroTelegram').href = telegram;

  $('heroTelegram').style.display =
    telegram === '#' ? 'none' : 'inline-flex';
}

/* =====================================================
   LOAD DATABASE
===================================================== */

async function load() {
  if (!db) {
    $('filmGrid').innerHTML =
      '<p class="empty">د فلمونو د ښکاره کولو لپاره د ویب‌سایټ تنظیم ته اړتیا ده. د README لارښود وګورئ.</p>';

    return;
  }

  const { data, error } = await db
    .from('films')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: false });

  if (error) {
    $('filmGrid').textContent =
      'د معلوماتو په ترلاسه کولو کې ستونزه. د Database تنظیم وګورئ.';

    console.error(error);

    return;
  }

  allFilms = data || [];

  render();

  showFeaturedFilm(allFilms);
}

load();
