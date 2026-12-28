{
const $ = id => document.getElementById(id), all = q => [...document.querySelectorAll(q)];
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const url = f => 'photos/' + f, press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));
all('[data-name]').forEach(e => e.textContent = SITE.name); $('say').textContent = SITE.intro;

/* ---------- heart made of her face ---------- */
const faces = ['23', '01', '12', '06', '14', '25', '03', '15', '21', '13', '19', '11', '16', '04', '10', '18', '08', '20', '02', '23b'];
let n = 0;
['0110110', '1111111', '0111110', '0011100', '0001000'].forEach((row, r) => [...row].forEach((v, c) => {
  if (v === '0') return;
  const t = el('i'), s = { c, r, d: n * 60 + 'ms', x: (c - 3) * 13 + 'vw', y: (r - 2) * 15 + 'vh' };
  t.style.backgroundImage = `url(heart/${faces[n % faces.length]}.jpg)`;
  for (const k in s) t.style.setProperty('--' + k, s[k]);
  $('heart').append(t); n++;
}));
requestAnimationFrame(() => setTimeout(() => $('heart').classList.remove('out'), 200));
setTimeout(() => $('heart').classList.add('beat'), 2800);

const size = c => { const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight; if (c.width !== (w * d | 0) || c.height !== (h * d | 0)) { c.width = w * d; c.height = h * d; } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return g; };
let introOn = true;
(function ring(t) {
  if (!introOn) return;
  const g = size($('dots')), b = $('heart').getBoundingClientRect(), k = innerWidth < 600 ? Math.min(b.width / 27, (innerWidth - 16) / 33) : b.width / 27.5, N = 150;
  for (let i = 0; i < N; i++) {
    const u = i / N * 6.283, j = Math.sin(i * 78.2) * .5, q = k * (1.02 + j * .1);
    const x = 16 * Math.sin(u) ** 3, y = 13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u);
    g.globalAlpha = still ? .7 : .4 + .4 * Math.sin(t / 700 + i * 2.1);
    g.fillStyle = i % 4 ? '#f4c3cb' : '#fff'; g.beginPath();
    g.arc(b.left + b.width / 2 + x * q, b.top + b.height * .45 - y * q, 1 + Math.abs(j) * 2.2, 0, 7); g.fill();
  }
  if (!still) requestAnimationFrame(ring);
})(0);

/* ---------- drifting petals ---------- */
let bits = [], running = false;
function petals(cols, count = 34) {
  if (still) return;
  for (let i = 0; i < count; i++) bits.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * .7, v: .9 + Math.random() * 1.4, s: 8 + Math.random() * 11, a: Math.random() * 6, w: Math.random() * 6, c: cols[i % cols.length] });
  if (!running) { running = true; requestAnimationFrame(tick); }
}
function tick() {
  const g = size($('fx')); bits = bits.filter(b => b.y < innerHeight + 30);
  for (const b of bits) {
    b.y += b.v; b.w += .02; b.x += Math.sin(b.w) * .8; b.a += .012;
    g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.scale(1, .45 + .5 * Math.abs(Math.sin(b.w * .8))); g.globalAlpha = .88; g.fillStyle = b.c;
    g.beginPath(); g.moveTo(0, b.s); g.bezierCurveTo(-b.s * 1.2, b.s * .2, -b.s * .8, -b.s, 0, -b.s * .75); g.bezierCurveTo(b.s * .8, -b.s, b.s * 1.2, b.s * .2, 0, b.s); g.fill(); g.restore();
  }
  running = bits.length > 0; if (running) requestAnimationFrame(tick);
}
const pink = ['#d98a9b', '#f4d9dc', '#b34a63'], blue = ['#6d93ec', '#a9c3fa', '#e6eeff'];

$('heart').onclick = () => {
  if ($('intro').classList.contains('open')) return;
  $('intro').classList.add('open'); $('heart').classList.add('out'); introOn = false; size($('dots'));
  petals(pink); $('mini').hidden = false; if (songs[song].youtube) song = 0; play(song);
  setTimeout(() => $('intro').hidden = true, still ? 0 : 2500);
};

/* ---------- moving between pages ---------- */
const pages = all('.page').map(p => p.id);
let inside = false, homeY = 0;
function show() {
  const h = location.hash.slice(1), at = pages.includes(h) ? h : '';
  if ($('box').open) $('box').close();
  bits = []; // no petals over the next page
  pages.forEach(p => $(p).hidden = p !== at); $('home').hidden = !!at; $('back').hidden = !at; scrollTo(0, at ? 0 : homeY);
  if (at === 'flowers') setTimeout(() => $('stage').classList.add('bloom'), 150);
}
all('[data-go]').forEach(b => b.onclick = () => { inside = true; homeY = scrollY; location.hash = b.dataset.go; });
$('back').onclick = () => inside ? history.back() : (location.hash = 'home');

/* ---------- gallery ---------- */
let shown = [];
function grid(f) {
  shown = SITE.photos.filter(p => f === 'all' || p.who === f);
  $('grid').replaceChildren(...shown.map((p, i) => { const b = el('button'), m = el('img'); m.src = url(p.file); m.alt = ''; b.append(m, p.caption); b.onclick = () => openBox(i); return b; }));
}
all('#chips button').forEach(b => b.onclick = () => { press(all('#chips button'), b); grid(b.dataset.f); });
grid('all');
const reel = $('reel'), cur = () => Math.round(reel.scrollLeft / reel.clientWidth);
const to = (i, smooth) => reel.scrollTo({ left: (i + shown.length) % shown.length * reel.clientWidth, behavior: smooth && !still ? 'smooth' : 'instant' });
function openBox(i) {
  reel.replaceChildren(...shown.map(p => { const f = el('figure'), m = el('img'); m.src = url(p.file); m.alt = p.caption; f.append(m, el('figcaption', p.caption)); return f; }));
  $('box').showModal(); to(i);
}
$('x').onclick = () => $('box').close();
$('pv').onclick = () => to(cur() - 1, true); $('nx').onclick = () => to(cur() + 1, true);
$('box').onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); to(cur() + d, true); } };

/* ---------- letter ---------- */
$('paper').append(el('div', SITE.name + ',', 'hi'), ...SITE.letter.map(t => el('p', t)), el('div', SITE.letterEnd), el('div', SITE.from, 'sig'));
$('env').onclick = () => { $('env').classList.add('opening'); setTimeout(() => { $('env').hidden = true; $('paper').hidden = false; petals(pink, 9); }, still ? 0 : 950); };

/* ---------- music ---------- */
const au = $('au'), ytId = s => (String(s).match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/) || [])[1];
const keep = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const songs = [...SITE.songs]; let song = 0;
const own = v => ({ title: 'Your pick', artist: 'From YouTube', youtube: v });
if (ytId(keep('formyka-link'))) songs.push(own(keep('formyka-link')));
function paint() {
  const vid = !!$('yt').firstChild, on = !au.paused || vid;
  $('lp').style.display = vid ? 'none' : ''; $('lp').classList.toggle('playing', on);
  $('ico').setAttribute('d', on ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z');
  $('mini').setAttribute('aria-label', on ? 'Pause music' : 'Play music');
  $('now').textContent = songs[song].title; press(all('#songs button'), $('songs').children[song]);
}
function list() { $('songs').replaceChildren(...songs.map((s, i) => { const b = el('button'); b.append(el('b', s.title), el('span', s.artist)); b.onclick = () => { play(i); $('music').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); }; return b; })); paint(); }
function play(i) {
  song = i; const s = songs[i], id = s.youtube && ytId(s.youtube);
  $('msg').textContent = s.artist; $('yt').replaceChildren();
  if (id) {
    au.pause(); const f = el('iframe'), a = el('a', 'open it on YouTube');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&loop=1&playlist=${id}`;
    f.allow = 'autoplay; encrypted-media; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = s.title;
    a.href = 'https://www.youtube.com/watch?v=' + id; a.target = '_blank'; a.rel = 'noopener';
    $('yt').append(f); $('msg').append('. Tap the video if it is paused, or ', a, '.');
  } else {
    const src = 'music/' + s.file; if (au.getAttribute('src') !== src) au.src = src;
    au.volume = .75; au.play().catch(paint);
  }
  paint();
}
au.onplay = au.onpause = paint; list();
$('mini').onclick = () => { if ($('yt').firstChild) { $('yt').replaceChildren(); paint(); } else if (au.paused) play(song); else au.pause(); };
$('add').onsubmit = e => {
  e.preventDefault(); const v = $('link').value.trim();
  if (!ytId(v)) { $('msg').textContent = 'That is not a YouTube link. Tap Share on the video, then Copy link.'; $('msg').scrollIntoView({ block: 'center' }); return; }
  if (songs.length > SITE.songs.length) songs.pop();
  songs.push(own(v)); keep('formyka-link', v); $('link').value = ''; list(); play(songs.length - 1); $('music').scrollIntoView();
};

/* ---------- bouquet ---------- */
// picture, x%, y%, width%, turn: back flowers first
const kinds = { rose1: 'Blue rose', rose2: 'Blue rose', rose3: 'Pale blue rose', hyd: 'Hydrangea', anem: 'White anemone', forget: 'Forget-me-nots' };
const spots = [['rose3', 50, 13, 27, 0], ['hyd', 26, 20, 30, 0], ['forget', 74, 18, 25, 20], ['anem', 12, 36, 25, -12], ['forget', 89, 36, 23, -30], ['rose1', 33, 37, 32, 12], ['hyd', 67, 35, 31, 90], ['rose2', 17, 54, 27, -14], ['anem', 50, 49, 27, 40], ['rose3', 84, 53, 26, 14], ['rose2', 36, 62, 28, -6], ['rose1', 66, 61, 30, 16]];
const seen = new Set(), stage = $('stage'), lf = el('img', '', 'lf'); lf.src = 'flowers/leaf.webp'; lf.alt = ''; stage.append(lf);
stage.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 400 496"><defs><linearGradient id="pb" x2="1"><stop stop-color="#93a9dc"/><stop offset=".5" stop-color="#c6d4f4"/><stop offset="1" stop-color="#8198d0"/></linearGradient></defs><path d="M22 208L70 190 200 250 332 188 378 206 236 470H164z" fill="url(#pb)"/></svg>`);
spots.forEach(([k, x, y, w, a], i) => {
  const b = el('button'), m = el('img'); m.src = `flowers/${k}.webp`; m.alt = ''; b.setAttribute('aria-label', kinds[k]); b.append(m);
  const s = { x: x + '%', y: y + '%', w: w + '%', a: a + 'deg', d: i * 130 + 'ms' }; for (const q in s) b.style.setProperty('--' + q, s[q]);
  b.onclick = () => { all('#stage button').forEach(o => o.classList.toggle('on', o === b)); seen.add(i); note(i, kinds[k]); };
  stage.append(b);
});
stage.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 400 496"><defs><linearGradient id="pa" x2="1"><stop stop-color="#dfe8fd"/><stop offset=".55" stop-color="#f7f9ff"/><stop offset="1" stop-color="#b9caf2"/></linearGradient><linearGradient id="pc" x2="1"><stop stop-color="#b4c6f1"/><stop offset="1" stop-color="#eef3ff"/></linearGradient><linearGradient id="rb" y2="1"><stop stop-color="#f7f9ff"/><stop offset="1" stop-color="#a3b9ec"/></linearGradient></defs>
<path d="M20 268q52 62 128 74l64 58-32 92h-22z" fill="url(#pc)"/><path d="M380 262q-40 74-170 98l-58 34 28 98h52z" fill="url(#pa)"/><path d="M380 262q-40 74-170 98l-58 34" fill="none" stroke="#8fa6de" stroke-opacity=".7"/><path d="M340 322L222 478M300 344l-88 124" stroke="#9fb4e6" stroke-opacity=".55"/>
<g fill="url(#rb)" stroke="#6f8ad0" stroke-width="1"><path d="M196 412q-14 40-40 72l22-4 10 14q20-40 20-80zM204 412q14 38 42 66l-23-1-7 16q-22-36-20-78z"/><path d="M200 408c-24-34-70-38-74-14s44 34 74 14zM200 408c24-34 70-38 74-14s-44 34-74 14z"/><path d="M200 408c-18-14-40-18-56-13M200 408c18-14 40-18 56-13" fill="none"/><rect x="188" y="396" width="24" height="24" rx="8"/></g></svg>`);
const note = (i, name) => {
  $('note').replaceChildren(document.createTextNode(SITE.flowers[i]), el('small', `${name}, ${seen.size} of ${spots.length} opened`));
  if (seen.size === spots.length) $('note').append(wishBtn());
};
$('note').append(el('small', 'Open all 12 and there is one more thing.'));
function wishBtn() {
  const b = el('button', '', 'hold'); b.append(el('span', 'Make a wish, then hold')); b.style.justifySelf = 'center'; let t;
  const done = () => { $('star').classList.add('go2'); petals(blue, 50); all('#stage button').forEach(o => o.classList.remove('on')); $('note').replaceChildren(document.createTextNode(SITE.wish)); setTimeout(() => $('star').classList.remove('go2'), 2500); };
  b.onpointerdown = () => { b.classList.add('h'); t = setTimeout(done, 1500); };
  b.onpointerup = b.onpointerleave = b.onpointercancel = () => { clearTimeout(t); b.classList.remove('h'); };
  b.oncontextmenu = e => e.preventDefault(); b.onclick = e => e.detail === 0 && done();
  return b;
}
addEventListener('hashchange', show); show();
}
