/* 말되냐: 링크로 넘기는 이어그리기.
   서버 없이 판 전체를 주소의 # 뒤에 압축해 담는다. 한 판 최대 8차례. */
{
/* 측정: GoatCounter 사이트 코드를 넣으면 익명 이벤트 수만 보낸다(쿠키·개인정보 없음). 비우면 아무것도 안 보낸다. */
const GOATCOUNTER = '';
const Q = new URLSearchParams(location.search), TEST = Q.has('test');
const MAX = 8, SEC = (TEST && +Q.get('sec')) || 20, MIN_END = 3, T = 8000, SZ = 255;
/* 반전이 나오는 제시어: 글자 그대로 그리면 다른 그림이 되는 말(관용구, 쪼개 읽히는 낱말, 줄임말). 이쪽이 먼저 나온다. */
const TWIST = ['개미핥기','바다코끼리','우산꽂이','닭살','붕어빵','오리발','문어발','거북목','불닭','등골 브레이커','고구마','사이다','철벽','멘붕','손절','꿀팁','눈치싸움','수능 찍기','김칫국 마시다','옆구리 시리다','귀 빠진 날',
  '발등에 불','손이 크다','눈이 높다','귀가 얇다','입이 짧다','간이 크다','발이 넓다','배가 아프다','머리를 굴리다','국수 먹다','손을 씻다','바가지 쓰다','비행기 태우다','파리 날리다','코가 납작','얼굴이 두껍다','입이 무겁다','눈에 콩깍지','귀에 못 박히다','손에 땀을 쥐다','배꼽 빠지다','이를 갈다','발목 잡다','깨가 쏟아지다','바람 맞다','뒷북 치다','콧대가 높다','엉덩이가 무겁다','목 빠지게 기다리다','간 떨어질 뻔','입만 살다','뒤통수 치다','골 때리다','어깨가 무겁다','눈에 밟히다','두 손 두 발 다 들다','무릎을 치다','허리띠 졸라매다','찬물 끼얹다','국물도 없다','손발이 맞다','입에 거미줄','고래고래',
  '그림의 떡','우물 안 개구리','식은 죽 먹기','도토리 키 재기','소 귀에 경 읽기','새우 등 터지다','발 없는 말','엎질러진 물','하늘의 별 따기','배가 산으로 간다','쥐구멍'];
/* 계절 단어는 가끔만 나온다. 그대로 그리면 그대로 맞혀서 반전이 잘 안 나온다. */
const SEASON = ['눈사람','군고구마','호떡','고드름','썰매','털모자','롱패딩','가채점','방학 첫날'];
const WORDS = [...TWIST, ...SEASON];
const FONT = (w) => (s) => `${w} ${s}px "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`;
const HEAVY = FONT(900), BOLD = FONT(700), MED = FONT(600);

const app = document.getElementById('app');
const $ = (s) => app.querySelector(s);
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const jo = (w, a, b) => { w = String(w); const c = w.charCodeAt(w.length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
const store = {
  get(k, d = '') { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};
const ss = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch {} },
};
const inApp = /KAKAOTALK/i.test(navigator.userAgent) ? 'kakao' : /Instagram|FBAN|FBAV/i.test(navigator.userAgent) ? 'insta' : '';
let chain = null, loop = 0;
const nowMin = () => Math.floor(Date.now() / 60000);

/* ---------- 측정 ---------- */
const events = [];
let gcReady = null;
function loadGC() {
  if (gcReady || !GOATCOUNTER || TEST) return gcReady;
  gcReady = new Promise((res) => {
    window.goatcounter = { no_onload: true, allow_local: false };
    const sc = document.createElement('script'); sc.async = true; sc.src = 'https://gc.zgo.at/count.js';
    sc.dataset.goatcounter = `https://${GOATCOUNTER}.goatcounter.com/count`;
    sc.onload = () => { try { window.goatcounter.count({ path: location.pathname }); } catch {} res(true); };
    sc.onerror = () => res(false);
    document.head.appendChild(sc);
  });
  return gcReady;
}
function track(name) {
  events.push(name);
  const r = loadGC(); if (!r) return;
  r.then((ok) => { if (ok) try { window.goatcounter.count({ path: 'ev/' + name, title: name, event: true }); } catch {} });
}
function trackOnce(name, key) { const k = 'ev:' + name + ':' + key; if (ss.get(k)) return; ss.set(k, '1'); track(name); }
const gapBucket = (m) => (m < 10 ? '10m' : m < 60 ? '1h' : m < 360 ? '6h' : m < 1440 ? '24h' : 'over24h');

/* ---------- 주소에 판 담기 ---------- */
const b64u = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = (s) => { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const pipe = async (u8, stream) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer());
const encS = (strokes) => strokes.map((s) => { const a = [s.w]; let px = 0, py = 0; for (let i = 0; i < s.pts.length; i += 2) { a.push(s.pts[i] - px, s.pts[i + 1] - py); px = s.pts[i]; py = s.pts[i + 1]; } return a; });
const decS = (arr) => (Array.isArray(arr) ? arr : []).map((a) => { const pts = []; let x = 0, y = 0; for (let i = 1; i + 1 < a.length; i += 2) { x += a[i] | 0; y += a[i + 1] | 0; pts.push(cl(x, 0, SZ), cl(y, 0, SZ)); } return { w: a[0] ? 1 : 0, pts }; }).filter((s) => s.pts.length);
async function pack(c) {
  const json = JSON.stringify({ v: 1, p: c.p, e: c.e ? 1 : 0, s: c.s | 0, t: c.t.map((x) => ({ n: x.n, g: x.g, m: x.m | 0, s: encS(x.strokes) })) });
  const raw = new TextEncoder().encode(json);
  if (window.CompressionStream) return 'z' + b64u(await pipe(raw, new CompressionStream('deflate-raw')));
  return 'j' + b64u(raw);
}
async function unpack(code) {
  let u8 = unb64u(code.slice(1));
  if (code[0] === 'z') { if (!window.DecompressionStream) throw new Error('old'); u8 = await pipe(u8, new DecompressionStream('deflate-raw')); }
  const o = JSON.parse(new TextDecoder().decode(u8));
  if (!o || typeof o.p !== 'string' || !Array.isArray(o.t) || !o.t.length) throw new Error('bad');
  return { p: o.p.slice(0, 20), e: !!o.e, s: +o.s || 0, t: o.t.slice(0, MAX).map((x) => ({ n: String(x.n || '익명').slice(0, 10), g: String(x.g || '').slice(0, 20), m: +x.m || 0, strokes: decS(x.s) })) };
}
const linkOf = (code) => location.href.split('#')[0] + '#g=' + code;
const HOME = location.origin + location.pathname, SHORT = HOME.replace(/^https?:\/\//, '').replace(/\/(index\.html)?$/, '');

/* ---------- 그림 ---------- */
const npts = (st) => st.reduce((a, s) => a + s.pts.length / 2, 0);
function paint(ctx, strokes, x, y, size, upto = Infinity) {
  const k = size / SZ; let left = upto;
  ctx.save(); ctx.strokeStyle = ctx.fillStyle = '#0a0a0a'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const s of strokes) {
    if (left <= 0) break;
    const n = s.pts.length / 2, m = Math.min(n, Math.ceil(left)); left -= n;
    ctx.lineWidth = (s.w ? 9 : 3.4) * k;
    if (n === 1) { ctx.beginPath(); ctx.arc(x + s.pts[0] * k, y + s.pts[1] * k, ctx.lineWidth / 2, 0, 7); ctx.fill(); continue; }
    ctx.beginPath(); ctx.moveTo(x + s.pts[0] * k, y + s.pts[1] * k);
    for (let i = 1; i < m; i++) ctx.lineTo(x + s.pts[2 * i] * k, y + s.pts[2 * i + 1] * k);
    ctx.stroke();
  }
  ctx.restore();
}
function paintThumbs() {
  app.querySelectorAll('canvas.th').forEach((cv) => {
    const st = chain.t[+cv.dataset.i].strokes, d = window.devicePixelRatio || 1, r = cv.getBoundingClientRect(), w = r.width || 300, h = r.height || w;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const ctx = cv.getContext('2d'), s = Math.min(cv.width, cv.height) * (cv.width > cv.height ? 0.84 : 0.88);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
    paint(ctx, st, (cv.width - s) / 2, (cv.height - s) / 2 - (cv.width > cv.height ? s * 0.02 : 0), s);
  });
}
function pad(cv, onFirst) {
  const ctx = cv.getContext('2d'); let strokes = [], cur = null, w = 0, began = false;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [Math.round(cl((e.clientX - r.left) / r.width) * SZ), Math.round(cl((e.clientY - r.top) / r.height) * SZ)]; };
  const redraw = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); paint(ctx, strokes, 0, 0, cv.width); };
  const fit = () => { const d = window.devicePixelRatio || 1, r = cv.getBoundingClientRect(); cv.width = cv.height = Math.round(r.width * d); redraw(); };
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!began) { began = true; if (onFirst) onFirst(); } try { cv.setPointerCapture(e.pointerId); } catch {} cur = { w, pts: pos(e) }; strokes.push(cur); redraw(); });
  cv.addEventListener('pointermove', (e) => {
    if (!cur) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of evs.length ? evs : [e]) { const [x, y] = pos(ev), n = cur.pts.length; const dx = x - cur.pts[n - 2], dy = y - cur.pts[n - 1]; if (dx * dx + dy * dy >= 7) cur.pts.push(x, y); }
    redraw();
  });
  const up = () => { cur = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
  const ro = new ResizeObserver(fit); ro.observe(cv);
  return { get strokes() { return strokes; }, undo() { strokes.pop(); redraw(); }, clear() { strokes = []; redraw(); }, set width(v) { w = v; }, stop() { ro.disconnect(); cur = null; } };
}

/* ---------- 화면 ---------- */
function show(html, after) { cancelAnimationFrame(loop); app.innerHTML = html; window.scrollTo(0, 0); if (after) after(); }
const ANIMALS = ['너구리','펭귄','수달','고양이','햄스터','다람쥐','오리','알파카','판다','코알라','부엉이','고래','두더지','미어캣','카피바라','해달'];
/* 이름은 안 적어도 된다. 처음엔 동물 이름을 주고, 같은 판에 이미 있으면 다른 동물로 바꾼다. */
function myName(taken = []) {
  const n = store.get('name');
  if (n && !(store.get('autoName') && taken.includes(n))) return n;
  const pool = ANIMALS.filter((a) => !taken.includes(a)), from = pool.length ? pool : ANIMALS;
  const pick = from[Math.floor(Math.random() * from.length)];
  store.set('name', pick); store.set('autoName', '1'); return pick;
}
const nameChip = (n) => `<p class="namechip" id="nmbox"><span>내 이름</span><b>${esc(n)}</b><button type="button" class="mini" id="nmc">바꾸기</button></p>`;
function bindName() {
  const b = $('#nmc'); if (!b) return;
  b.onclick = () => {
    $('#nmbox').innerHTML = `<label for="nm">내 이름</label><input type="text" id="nm" maxlength="8" autocomplete="nickname" value="${esc(store.get('name'))}">`;
    const el = $('#nm'); el.focus(); el.select();
    el.addEventListener('input', () => { const v = el.value.trim(); if (v) { store.set('name', v); store.set('autoName', ''); } });
  };
}
let recent = [];
function rndWord() {
  const fresh = (list) => list.filter((x) => !recent.includes(x));
  let from = fresh(Math.random() < 0.85 ? TWIST : SEASON); if (!from.length) from = fresh(TWIST);
  const w = from[Math.floor(Math.random() * from.length)];
  recent = [w, ...recent].slice(0, 15); return w;
}
/* 긴 제시어는 한 줄에 들어가게 글자를 줄인다(최소 18px). */
function fitWord(el) {
  if (!el) return;
  const run = () => {
    el.style.fontSize = '';
    let s = parseFloat(getComputedStyle(el).fontSize);
    while (el.getBoundingClientRect().height > s * 1.6 && s > 18) { s -= 1; el.style.fontSize = s + 'px'; }
  };
  run();
  /* 글꼴(한글은 글자 묶음별로)이 늦게 와서 줄이 바뀌면 다시 맞춘다. */
  if (!el._fit) {
    el._fit = new ResizeObserver(() => { if (!el.isConnected) { el._fit.disconnect(); return; } const fs = parseFloat(getComputedStyle(el).fontSize); if (el.getBoundingClientRect().height > fs * 1.6) run(); });
    el._fit.observe(el);
  }
}

/* 첫 화면 예시 그림: "옆구리 시리다"가 4명째에 "눈사람 된 친구"가 된 그림. 선이 한 획씩 그려진다. */
const DOODLE = ['M100 100c26 0 42 16 42 38s-18 40-42 40-42-18-42-40 16-38 42-38z', 'M100 40c18 0 30 12 30 30s-12 30-30 30-30-12-30-30 12-30 30-30z', 'M92 42c2-10 8-14 12-6 2-8 10-8 10 2', 'M89 63v5M111 63v5', 'M92 80c5 4 11 4 16 0', 'M74 95c16 8 36 8 52 0M114 99l5 20 9-4', 'M100 122v2M100 140v2M100 158v2', 'M60 124l-28-14M44 116l-6-12M140 124l28-14M156 116l6-12', 'M130 52c4 6 4 10 0 10s-4-4 0-10z'];
const top = (right, h1) => `<header class="top">${h1 ? `<h1 class="wm">말되냐</h1>` : `<a class="wm" href="${esc(HOME)}">말되냐</a>`}<span class="turn">${right}</span></header>`;
const topPlain = (right) => `<header class="top"><span class="wm">말되냐</span><span class="turn">${right}</span></header>`;

function home() {
  show(`${top('링크로 넘기는 이어그리기', true)}
  <figure class="hero" style="margin:0 0 22px">
    <figcaption><b>이게 원래 뭐였게?</b><span>예시 · 4명이 앞 그림 하나만 보고 이어 그림</span></figcaption>
    <div class="frame"><svg class="doodle" viewBox="20 24 166 166" aria-label="눈사람처럼 생긴 사람 그림">${DOODLE.map((d, i) => `<path pathLength="1" style="--i:${i}" d="${d}"/>`).join('')}</svg></div>
    <p class="ans"><span class="badge">정답</span>옆구리 시리다</p>
  </figure>
  <p class="lead">단톡방에 그림을 던지면 먼저 누른 친구가 앞 그림만 보고 20초 안에 이어 그려요. 끝나면 8초 세로 영상이 저절로 나와요.</p>
  <button class="btn" id="go" type="button">새 판 시작</button>
  ${nameChip(myName())}
  <ol class="how">
    <li><span>제시어를 그려요. 뜻 말고 글자 그대로 그려도 돼요. 첫 획부터 20초.</span></li>
    <li><span>단톡방에 던지면 먼저 누른 사람이 이어 그리고, 다시 그 방에 던져요.</span></li>
    <li><span>끝나면 결과가 그 방에 올라오고, 버튼 하나로 릴스·쇼츠에 올려요.</span></li>
  </ol>
  <p class="foot">로그인 없음 · 최대 ${MAX}명 · 판은 링크 안에만 저장돼요</p>`, () => { bindName(); $('#go').onclick = start; });
}

function start() {
  track('start-screen'); if (store.get('gotLink')) track('new-after-link');
  draw(rndWord(), (strokes, word, byHand) => { chain = { p: word, e: false, s: nowMin(), t: [{ n: myName(), g: '', m: 0, strokes }] }; afterTurn(byHand); }, true);
}

function received(code) {
  const k = chain.t.length, prev = chain.t[k - 1];
  store.set('gotLink', '1');
  trackOnce('recv-' + (k + 1), code);
  if (chain.s) trackOnce('gap-' + gapBucket(nowMin() - chain.s - prev.m), code);
  show(`${topPlain(`${k + 1} / ${MAX}번째 차례`)}
  <p class="kick">${k === 1 ? `${esc(jo(prev.n, '이', '가'))} 그린 그림이 너한테 왔어` : `${esc(jo(chain.t[0].n, '이', '가'))} 시작한 그림이 ${k}명을 거쳐 너한테 왔어`}</p>
  <figure class="rcv"><div class="frame"><canvas class="th" data-i="${k - 1}" aria-label="${esc(prev.n)}의 그림"></canvas></div><figcaption>${esc(jo(prev.n, '이', '가'))} 그린 거 · 제시어는 판이 끝나야 공개</figcaption></figure>
  <label for="gs">이게 뭐로 보여?</label><input type="text" id="gs" maxlength="16" enterkeyhint="go" placeholder="한 줄로. 예: 눈 달린 사람">
  <button class="btn" id="go" type="button">이걸 그리기</button>
  <p class="hint">정답 맞히기가 아니에요. 보이는 대로, 말 되게. 다 그리면 이 링크를 받은 방에 다시 던지면 돼요.</p>
  ${nameChip(myName(chain.t.map((x) => x.n)))}`, () => {
    paintThumbs(); bindName();
    const go = () => {
      const g = $('#gs').value.trim(); if (!g) { $('#gs').focus(); $('#gs').placeholder = '뭐로 보이는지 한 줄 적어 주세요'; return; }
      const n = myName(chain.t.map((x) => x.n));
      draw(g, (strokes, _w, byHand) => { chain.t.push({ n, g, m: chain.s ? nowMin() - chain.s : 0, strokes }); afterTurn(byHand); });
    };
    $('#go').onclick = go;
    $('#gs').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); go(); } });
  });
}

function draw(word, done, pickable) {
  show(`<p class="lab" id="lab">그릴 것 · 글자 그대로 그려도 돼요</p>
  <div class="wordrow"><div class="word" id="wd">${esc(word)}</div>${pickable ? '<div class="picks" id="picks"><button class="mini" id="re" type="button">다른 단어</button><button class="mini" id="own" type="button">직접 쓰기</button></div>' : ''}</div>
  <div class="timer"><small class="tw" id="tw">첫 획부터</small><div class="bar"><i id="tb"></i></div><span class="secs" id="ts">${SEC}</span></div>
  <div class="padwrap frame"><canvas class="pad" id="pad" aria-label="그림판"></canvas></div>
  <div class="tools"><button class="tool" id="thin" type="button" aria-pressed="true">얇게</button><button class="tool" id="thick" type="button" aria-pressed="false">굵게</button><button class="tool" id="undo" type="button">되돌리기</button><button class="tool" id="clr" type="button">지우기</button></div>
  <button class="btn" id="fin" type="button">다 그렸어</button>`, () => {
    let over = false, iv = 0;
    const lock = () => {
      const cw = $('#cw'); if (cw) { word = cw.value.trim() || word; cw.outerHTML = `<div class="word" id="wd">${esc(word)}</div>`; }
      const pk = $('#picks'); if (pk) pk.remove();
      const tw = $('#tw'); if (tw) tw.remove();
    };
    fitWord($('#wd'));
    const begin = () => {
      lock(); const t0 = performance.now(); $('.timer').classList.add('run');
      iv = setInterval(() => {
        const left = SEC - (performance.now() - t0) / 1000;
        if (!$('#tb')) { clearInterval(iv); return; }
        $('#tb').style.width = cl(left / SEC) * 100 + '%'; $('#ts').textContent = Math.max(0, Math.ceil(left));
        if (left <= 0) finish(false);
      }, 100);
    };
    const P = pad($('#pad'), begin);
    const setW = (v) => { P.width = v; $('#thin').setAttribute('aria-pressed', v ? 'false' : 'true'); $('#thick').setAttribute('aria-pressed', v ? 'true' : 'false'); };
    $('#thin').onclick = () => setW(0); $('#thick').onclick = () => setW(1);
    $('#undo').onclick = () => P.undo(); $('#clr').onclick = () => P.clear();
    if (pickable) {
      $('#re').onclick = () => { word = rndWord(); const cw = $('#cw'); if (cw) { cw.outerHTML = '<div class="word" id="wd"></div>'; $('#own').hidden = false; } $('#wd').textContent = word; fitWord($('#wd')); };
      $('#own').onclick = () => { $('#wd').outerHTML = '<input type="text" id="cw" class="word wordin" maxlength="16" placeholder="제시어 쓰기" aria-label="내가 정한 제시어">'; $('#own').hidden = true; $('#cw').focus(); };
    }
    function finish(byHand) { if (over) return; over = true; clearInterval(iv); lock(); P.stop(); $('#fin').disabled = true; $('#fin').textContent = '넘기는 중…'; done(P.strokes.map((s) => ({ w: s.w, pts: s.pts.slice() })), word, byHand); }
    $('#fin').onclick = () => finish(true);
  });
}

async function afterTurn(byHand) {
  track('turn-' + chain.t.length);
  if (chain.t.length >= MAX) { chain.e = true; track('end-' + MAX); }
  const code = await pack(chain);
  history.replaceState(null, '', '#g=' + code);
  if (chain.e) { ss.set('ended', code); reveal(); return; }
  ss.set('mine', code);
  passed(code, byHand && !TEST);
}

async function shareLink(url, text, btn) {
  if (navigator.share) { try { await navigator.share({ title: '말되냐', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  copy(url, btn);
}
async function copy(s, btn) {
  try { await navigator.clipboard.writeText(s); if (btn) { const o = btn.textContent; btn.textContent = '복사했어요'; setTimeout(() => (btn.textContent = o), 1600); } return true; }
  catch { const box = $('#urlbox'); if (box) { box.hidden = false; box.value = s; box.select(); } return false; }
}

/* 기본은 단톡방에서 돌리기: 넘기기와 결과가 한 방에서 일어나야 중간 사람들도 결과를 본다. */
function passed(code, auto) {
  const k = chain.t.length, url = linkOf(code);
  const msg = `그림 넘어왔다 (${k + 1}/${MAX}번째) 먼저 누르는 사람이 이어 그리기! 앞 그림만 보고 20초`;
  show(`${topPlain(`${k} / ${MAX} 완료`)}<h1>넘길 차례</h1>
  <div class="dots" aria-hidden="true">${Array.from({ length: MAX }, (_, i) => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</div>
  <div class="mine"><div class="frame sm"><canvas class="th" data-i="${k - 1}" aria-label="방금 그린 그림"></canvas></div><p>다음 사람은 이 그림 하나만 보고 맞혀요.<span>제시어는 판이 끝날 때까지 비밀</span></p></div>
  <p class="lead">같이 하는 단톡방에 던지세요. 먼저 누른 사람이 이어 그리고, 결과도 그 방에서 다 같이 봐요.</p>
  ${navigator.share ? '<button class="btn" id="sh" type="button">단톡방에 던지기</button><button class="btn ghost" id="cp" type="button">링크 복사</button>' : '<button class="btn" id="cp" type="button">링크 복사</button>'}
  <p class="status" id="ps" role="status"></p>
  <input type="text" class="urlbox" id="urlbox" readonly hidden aria-label="판 링크">
  <p class="hint">한 명에게 보내도 돼요. 둘이 동시에 누르면 판이 두 갈래로 갈라지고 결과도 두 개 나와요.</p>
  ${k >= MIN_END ? '<button class="txt" id="end" type="button">여기서 끝내고 결과 보기</button>' : `<p class="hint">${MIN_END}명이 넘으면 중간에 끝낼 수 있어요.</p>`}
  <p class="foot"><a href="${esc(location.href.split('#')[0])}">처음으로</a></p>`, () => {
    paintThumbs();
    const sh = $('#sh'), ps = $('#ps');
    /* 공유 창이 없으면(카톡 안 브라우저 등) 복사한 뒤 할 일을 말해 준다. */
    const told = (ok) => { if (!ps) return; ps.textContent = ok ? (inApp === 'kakao' ? '복사했어요. 이 창을 닫고 단톡방에 붙여 넣으면 돼요.' : '복사했어요. 단톡방에 붙여 넣으면 돼요.') : '아래 주소를 길게 눌러 복사한 뒤 단톡방에 붙여 넣어 주세요.'; };
    const cpy = async () => told(await copy(url, $('#cp')));
    if (sh) sh.onclick = () => track('pass-share') || shareLink(url, msg, sh);
    $('#cp').onclick = () => { track('pass-copy'); cpy(); };
    /* "다 그렸어"를 누른 손길이 아직 살아 있을 때 보내기 창을 바로 띄운다. 막히면 버튼이 그대로 있다. */
    if (auto) { track('pass-auto'); if (navigator.share) shareLink(url, msg, sh); else cpy(); }
    const end = $('#end');
    if (end) end.onclick = async () => { track('end-' + k); chain.e = true; const c = await pack(chain); history.replaceState(null, '', '#g=' + c); ss.set('ended', c); reveal(); };
  });
}

/* ---------- 결과 ---------- */
const TPL = [['반전 한 컷', '그릴 말 → 첫 그림 → 꺾인 그림'], ['원래 뭐였게?', '꺾인 그림 먼저, 정답은 나중에'], ['웹툰 스크롤', '위에서 아래로 내려 읽다가 꺾인 칸에서 멈춤']];
function reveal() {
  const n = chain.t.length, W = [chain.p, ...chain.t.slice(1).map((x) => x.g)];
  let j = n > 1 ? 1 : 0, tpl = 1, made = null, gen = 0, vurl = '';
  const mine = ss.get('ended') === location.hash.slice(3), resText = `결과 나왔다 ㅋㅋ ${W[0]} → ${W[n - 1]} (${n}명) 눌러서 봐`;
  const PRI = mine ? 'btn' : 'btn ghost';
  /* 그린 순서는 웹툰처럼 세로로: 칸 → 여백(다음 사람이 읽은 말) → 칸. 영상에 쓰는 반전 칸에 "여기서 꺾임". */
  const steps = chain.t.map((x, i) => `${i === 0 ? '' : `<div class="gut"><p><small>${esc(jo(x.n, '이', '가'))} 보기엔</small><b>“${esc(x.g)}”</b></p><button class="pick" type="button" data-j="${i}" aria-pressed="${i === j}">이 반전으로</button></div>`}
    <figure class="panel"><div class="frame"><canvas class="th" data-i="${i}" aria-label="${esc(x.n)}의 그림"></canvas><span class="badge twist" data-p="${i}"${i === j && i > 0 ? '' : ' hidden'}>여기서 꺾임</span><span class="who"><b>${String(i + 1).padStart(2, '0')}</b>${esc(x.n)}</span></div></figure>`).join('');
  const tellBtn = (cls) => (mine ? `<button class="${cls}" id="tell" type="button">같이 한 단톡방에 결과 올리기</button>` : '');
  show(`${top(`결과 · ${n}명`)}
  <p class="title"><span>${esc(jo(W[0], '이', '가'))} ${n}명 거치니까</span><b>${esc(W[n - 1])}</b></p>
  ${mine ? (n > 1 ? '' : tellBtn('btn')) : `<a class="btn" id="new" href="${esc(HOME)}">나도 친구들이랑 해 보기</a>`}
  ${n > 1 ? `<div id="vid">
    <canvas class="stage" id="stage" width="540" height="960" aria-label="영상 미리보기"></canvas>
    ${inApp ? `<div class="warn">${inApp === 'kakao' ? '카톡' : '인스타'} 안에서는 영상 저장이 안 될 수 있어요.${inApp === 'kakao' ? `<button class="${PRI}" id="ext" type="button">사파리·크롬으로 열어서 저장</button>` : ' 오른쪽 위 메뉴에서 "브라우저로 열기"를 눌러 주세요.'}</div>` : ''}
    <button class="${PRI}" id="sv" type="button" disabled>영상 만드는 중…</button>
    ${tellBtn('btn ghost')}
    <a class="txt" id="dl" href="#" hidden>파일로 저장</a>
    <p class="status" id="st" role="status"></p>
    <details class="more"><summary>영상 형식 · 캡션</summary>
      <div class="chips" role="group" aria-label="영상 형식">${[1, 0, 2].map((i) => `<button class="chip" type="button" data-t="${i}" aria-pressed="${i === tpl}">${TPL[i][0]}</button>`).join('')}</div>
      <p class="hint" id="tdesc">${TPL[tpl][1]}</p>
      <p class="hint">아래 그림에서 "이 반전으로"를 누르면 꺾인 곳이 바뀌어요.</p>
      <p class="hint" id="caph"></p>
      <p class="storyrow"><span>스토리에 올리면 링크 스티커에 이 주소를 붙이세요</span><button class="mini" id="lk" type="button">주소 복사</button></p>
    </details></div>` : ''}
  <section class="album start"><h2>그린 순서<span>${n}명</span></h2><div class="toon"><p class="gut first"><span><small>제시어</small><b>${esc(W[0])}</b></span></p>${steps}<p class="gut end"><b>${n}명 거치니까 이렇게 됨</b></p></div></section>
  ${mine ? `<a class="btn ghost" href="${esc(HOME)}" style="margin-top:32px">새 판 시작</a>` : '<button class="txt" id="res" type="button">결과 링크 보내기</button>'}
  <p class="foot">판은 링크 안에만 저장돼요</p>`, () => {
    paintThumbs();
    if (inApp) track('inapp-' + inApp);
    const ext = $('#ext'); if (ext) ext.onclick = () => { track('ext-open'); location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); };
    const res = $('#res'); if (res) res.onclick = () => track('result-share') || shareLink(location.href, resText, res);
    const tell = $('#tell'); if (tell) tell.onclick = async () => { track('result-tell'); await shareLink(location.href, resText, tell); tell.textContent = '다른 방에도 올리기'; };
    const nw = $('#new'); if (nw) nw.addEventListener('click', () => track('new-from-result'));
    if (n < 2) return;
    const stage = $('#stage'), sctx = stage.getContext('2d'); let t0 = performance.now(), render = scene(chain, j, tpl);
    const cap = () => (tpl === 1 ? '이게 원래 뭐였게? 댓글로 맞혀 봐 ㅋㅋ' : tpl === 2 ? `${jo(W[0], '이', '가')} ${n}명 거치니까 ${W[n - 1]} 됨 ㅋㅋ` : `${jo(W[j - 1], '이', '가')} ${W[j]} 됨 ㅋㅋ 너도 이어그려 봐`) + ` #말되냐 #이어그리기 ${SHORT}`;
    const copyCap = () => { try { navigator.clipboard.writeText(cap()).catch(() => {}); } catch {} };
    const sv = $('#sv'), dl = $('#dl'), st = $('#st');
    /* 결과가 열리면 영상을 미리 만들어 둔다. 형식이나 반전을 바꾸면 하던 걸 버리고 다시 만든다. */
    async function prepare() {
      const my = ++gen; made = null;
      if (vurl) { URL.revokeObjectURL(vurl); vurl = ''; }
      sv.hidden = false; sv.disabled = true; sv.textContent = '영상 만드는 중…'; dl.hidden = true; dl.className = 'txt'; dl.textContent = '파일로 저장'; st.textContent = '';
      $('#caph').textContent = `보낼 때 캡션이 복사돼요: ${cap()}`;
      if (document.visibilityState === 'hidden') await new Promise((r) => document.addEventListener('visibilitychange', function h() { if (document.visibilityState !== 'hidden') { document.removeEventListener('visibilitychange', h); r(); } }));
      if (my !== gen) return;
      track('video-prep-t' + tpl);
      try {
        const blob = await record(render, (q) => { if (my === gen) sv.textContent = `영상 만드는 중… ${Math.round(cl(q) * 100)}%`; }, () => my !== gen || !stage.isConnected);
        if (my !== gen) return;
        const ext2 = blob.type.includes('mp4') ? 'mp4' : 'webm';
        track('video-ok-t' + tpl + '-' + ext2);
        made = new File([blob], `maldoenya-${Date.now()}.${ext2}`, { type: blob.type });
        vurl = URL.createObjectURL(blob); dl.href = vurl; dl.download = made.name;
        if (navigator.canShare && navigator.canShare({ files: [made] })) { sv.disabled = false; sv.textContent = '릴스·쇼츠로 보내기'; dl.hidden = false; }
        else { track('video-noshare'); sv.hidden = true; dl.hidden = false; dl.className = inApp === 'kakao' ? 'txt' : PRI; dl.textContent = '영상 저장'; }
        if (ext2 === 'webm') st.textContent = '이 브라우저는 webm으로 저장돼요. 인스타엔 크롬·사파리 최신판을 권해요.';
      } catch (e) {
        if (e.message === 'aborted' || my !== gen) return;
        track('video-fail-' + (e.message === 'unsupported' ? 'unsupported' : 'error'));
        if (e.message === 'unsupported') { sv.hidden = true; st.textContent = '이 브라우저는 영상을 못 만들어요. 크롬이나 사파리로 열어 주세요.'; }
        else { sv.disabled = false; sv.textContent = '영상 다시 만들기'; st.textContent = '영상 만들기에 실패했어요.'; }
      }
    }
    sv.onclick = async () => {
      if (!made) { prepare(); return; }
      track('video-share'); copyCap();
      try { await navigator.share({ files: [made], text: cap() }); track('video-share-done'); } catch {}
    };
    dl.addEventListener('click', () => { track('video-save'); copyCap(); });
    $('#lk').onclick = () => { track('story-link-copy'); copy(HOME, $('#lk')); };
    const reset = () => { render = scene(chain, j, tpl); t0 = performance.now(); prepare(); };
    app.querySelectorAll('.pick').forEach((b) => b.onclick = () => { track('pick'); j = +b.dataset.j; app.querySelectorAll('.pick').forEach((x) => x.setAttribute('aria-pressed', x === b)); app.querySelectorAll('.twist').forEach((x) => (x.hidden = +x.dataset.p !== j)); reset(); $('#vid').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    app.querySelectorAll('.chip').forEach((b) => b.onclick = () => { tpl = +b.dataset.t; app.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#tdesc').textContent = TPL[tpl][1]; reset(); });
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = (now) => { render(sctx, still ? 6500 : (now - t0) % T); if (!still) loop = requestAnimationFrame(tick); };
    loop = requestAnimationFrame(tick);
    prepare();
  });
}

/* ---------- 8초 영상 장면 (270×480 좌표로 그리고 화면 크기에 맞춰 늘림) ----------
   앱과 같은 짤 세계: 흰 바탕, 맨 위 줄에 "말되냐", 굵은 캡션 한 줄, 그 아래 그림 한 장(오른쪽 아래 워터마크).
   장면은 뚝 끊어 바뀌고, 정답·반전이 나올 때만 그림 칸이 살짝 튀어 들어온다.
   릴스·쇼츠 화면은 위쪽 약 14%와 아래쪽 약 35%를 앱 버튼과 캡션이 가린다(2차 자료 기준).
   그래서 글자와 그림은 y 67~312 안에만 두고, 첫 프레임부터 그림이 보이게 한다. */
const SAFE = [67, 312];
function scene(c, j, tpl) {
  const S = c.t.map((x) => x.strokes), N = c.t.map((x) => x.n), Wd = [c.p, ...c.t.slice(1).map((x) => x.g)], P = S.map(npts), n = S.length;
  const a = j - 1, b = j, INK = '#0a0a0a', MUTE = '#6b6b6b', LINE = '#e3e3e3';
  const p = (t, s, e) => cl((t - s) / (e - s)), out3 = (x) => 1 - Math.pow(1 - x, 3);
  let X;
  /* 글자: 폭에 맞게 줄이고, 굵은 글자는 자간을 조인다. */
  const txt = (s, x, y, size, font, color = INK, maxW = 230, align = 'left', min = 11) => {
    let z = size; const fit = () => { X.font = font(z); if ('letterSpacing' in X) X.letterSpacing = (font === HEAVY ? -0.05 * z : -0.015 * z).toFixed(2) + 'px'; };
    fit(); while (z > min && X.measureText(s).width > maxW) { z -= 1; fit(); }
    X.fillStyle = color; X.textAlign = align; X.textBaseline = 'alphabetic'; X.fillText(s, x, y);
    if ('letterSpacing' in X) X.letterSpacing = '0px';
  };
  const head = (meta) => { txt('말되냐', 20, 82, 13, HEAVY, INK, 80); if (meta) txt(meta, 250, 82, 11, MED, MUTE, 150, 'right', 9); };
  const cap = (s, size = 26) => txt(s, 20, 114, size, HEAVY, INK, 230, 'left', 14);
  const sub = (s) => txt(s, 20, 307, 12, MED, MUTE, 230, 'left', 9);
  /* 검정 네모 딱지: "말 됨", "여기서 꺾임", 카운트다운 */
  const badge = (s, x, y, right) => {
    X.font = HEAVY(12); if ('letterSpacing' in X) X.letterSpacing = '-0.3px';
    const w = Math.ceil(X.measureText(s).width) + 14, bx = right ? x - w : x;
    X.fillStyle = INK; X.fillRect(bx, y, w, 22); X.fillStyle = '#fff'; X.textAlign = 'left'; X.textBaseline = 'alphabetic'; X.fillText(s, bx + 7, y + 15.5);
    if ('letterSpacing' in X) X.letterSpacing = '0px';
  };
  const IMG = { x: 20, y: 126, w: 230, h: 182 }, L2 = { x: 20, y: 140, w: 112, h: 150 }, R2 = { x: 138, y: 140, w: 112, h: 150 };
  /* 그림 칸. punch: 그 시각부터 0.18초 동안 6% 크게 시작해 제자리로. */
  const frame = (t, o) => {
    const { x, y, w, h } = o.box || IMG, small = w < 200;
    X.save();
    if (o.punch != null) { const q = p(t, o.punch, o.punch + 180); if (q > 0 && q < 1) { const s = 1 + 0.06 * (1 - out3(q)), cx = x + w / 2, cy = y + h / 2; X.translate(cx, cy); X.scale(s, s); X.translate(-cx, -cy); } }
    X.fillStyle = '#fff'; X.fillRect(x, y, w, h); X.strokeStyle = LINE; X.lineWidth = 1; X.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    if (o.i != null) { const s = Math.min(w, h) - (small ? 16 : 12); paint(X, S[o.i], x + (w - s) / 2, y + (h - s) / 2 - (o.label ? 6 : 0), s, P[o.i] * (o.pr ?? 1) + 0.0001); }
    if (o.word) txt(o.word, x + w / 2, y + h / 2 + 11, 32, HEAVY, INK, w - 32, 'center', 14);
    if (o.label) txt(o.label, x + 8, y + h - 9, small ? 11 : 12, BOLD, INK, w - (small ? 16 : 70), 'left', 8);
    if (!small) txt('말되냐', x + w - 8, y + h - 8, 9, HEAVY, '#a3a3a3', 60, 'right');
    if (o.tag) badge(o.tag, o.tagRight ? x + w - 8 : x + 8, y + 8, o.tagRight);
    X.restore();
  };
  const count = (t, t0) => { const k = Math.min(2, Math.floor((t - t0) / 870)); X.fillStyle = INK; X.fillRect(IMG.x + IMG.w - 36, IMG.y + 8, 28, 28); txt(String(3 - k), IMG.x + IMG.w - 22, IMG.y + 29, 19, HEAVY, '#fff', 30, 'center'); };
  /* 두 장 나란히: 꺾이기 전과 후. 오른쪽에 "말 됨" 딱지. */
  const pair = (t, i1, i2, l1, l2, t0) => {
    frame(t, { box: L2, i: i1, label: l1 });
    frame(t, { box: R2, i: i2, label: l2, tag: t >= t0 + 350 ? '말 됨' : null, tagRight: true, punch: t0 + 350 });
  };
  /* 끝 장면: 큰 워드마크, 한 줄 설명, 처음과 끝 그림, 주소 */
  const endCard = (t, i1, i2, w1, w2) => {
    txt('말되냐', 18, 124, 54, HEAVY, INK, 234);
    txt('앞 그림만 보고 20초 안에 이어 그리기', 20, 148, 12, MED, MUTE, 230, 'left', 9);
    frame(t, { box: { x: 20, y: 166, w: 112, h: 112 }, i: i1, label: w1 }); frame(t, { box: { x: 138, y: 166, w: 112, h: 112 }, i: i2, label: w2 });
    txt(SHORT, 20, 302, 13, BOLD, INK, 230, 'left', 9);
    X.font = BOLD(13); X.fillStyle = INK; X.fillRect(20, 306, Math.min(230, X.measureText(SHORT).width), 1);
  };
  /* 아래 가림 구역(y 324~)은 검정 띠. 릴스 캡션(흰 글씨)이 그 위에서 잘 읽히고, 파일로 볼 때 빈 바닥이 아니다. */
  const BAND = 324;
  const bg = (t) => {
    X.fillStyle = '#fff'; X.fillRect(0, 0, 270, 480);
    X.fillStyle = '#ececec'; X.fillRect(20, 36, 230, 2); X.fillStyle = INK; X.fillRect(20, 36, 230 * t / T, 2);
    X.fillStyle = INK; X.fillRect(0, BAND, 270, 480 - BAND);
  };
  const by = (i, w) => `${jo(N[i], '이', '가')} ${w}`;
  const fill = [
    /* 반전 한 컷: 그릴 말 → 첫 그림 → 다음 사람이 읽은 말 → 꺾인 그림 + "말 됨" */
    (t) => {
      if (t < 800) { head(a === 0 ? '제시어' : by(a, '읽은 말')); cap('이걸 그리면?'); frame(t, { word: Wd[a] }); }
      else if (t < 2900) { head(by(a, '그림')); cap(Wd[a]); frame(t, { i: a, pr: p(t, 800, 2700) }); }
      else if (t < 3700) { head(`다음 차례 · ${N[b]}`); cap('다음 사람 눈엔?'); frame(t, { word: `“${Wd[b]}”`, punch: 2900 }); }
      else if (t < 6800) { head(by(b, '그림')); cap(`${Wd[a]} → ${Wd[b]}`, 24); frame(t, { i: b, pr: p(t, 3700, 5600), tag: t >= 5900 ? '말 됨' : null, tagRight: true, punch: 5900 }); }
      else endCard(t, a, b, Wd[a], Wd[b]);
    },
    /* 원래 뭐였게?: 꺾인 그림을 첫 프레임부터 보여 주고 3초 세며 댓글로 맞히게 한 뒤 정답, 두 장 나란히 */
    (t) => {
      if (t < 3600) { head(`${n}명이 이어 그림`); cap('이게 원래 뭐였게?'); frame(t, { i: b }); if (t >= 1000) count(t, 1000); }
      else if (t < 5800) { head(a === 0 ? '제시어' : by(a, '읽은 말')); cap(`정답: ${Wd[a]}`); frame(t, { i: a, pr: p(t, 3600, 4800), punch: 3600 }); }
      else if (t < 6800) { head(`${n}명이 이어 그림`); cap(`${Wd[a]} → ${Wd[b]}`, 22); pair(t, a, b, Wd[a], Wd[b], 5800); sub(`${jo(N[b], '은', '는')} 이걸 ‘${Wd[b]}’로 읽음`); }
      else endCard(t, a, b, Wd[a], Wd[b]);
    },
    /* 웹툰 스크롤: 칸을 세로로 이어 붙이고 위에서 아래로 내려 읽는다. 꺾인 칸에서 멈춰 "여기서 꺾임", 마지막 칸에서 멈춘 뒤 끝 장면.
       스크롤은 안전 구역 창(y 88~312) 안에서만 움직인다. 칸 사이 여백엔 다음 사람이 읽은 말. */
    (t) => {
      if (t >= 6600) { endCard(t, 0, n - 1, Wd[0], Wd[n - 1]); return; }
      const H = IMG.h, G = 76, top0 = 34, at = (i) => top0 + i * (H + G), Y0 = 92;
      const sB = at(b) - top0, sE = Math.max(sB, at(n - 1) - 4), io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
      const sc = t < 500 ? 0 : t < 2000 ? sB * io(p(t, 500, 2000)) : t < 3400 ? sB : t < 5400 ? sB + (sE - sB) * io(p(t, 3400, 5400)) : sE;
      const y = (v) => Y0 + v - sc;
      let cur = 0; for (let i = 0; i < n; i++) if (Math.abs(y(at(i)) + H / 2 - 210) < Math.abs(y(at(cur)) + H / 2 - 210)) cur = i;
      head(`${cur + 1} / ${n} · ${N[cur]}`);
      X.save(); X.beginPath(); X.rect(0, 88, 270, SAFE[1] - 88); X.clip();
      txt(`${Wd[0]}, ${n}명 거치면?`, 20, y(22), 24, HEAVY, INK, 230, 'left', 14);
      for (let i = 0; i < n; i++) {
        const py = y(at(i)); if (py > SAFE[1] || py + H + G < 88) continue;
        const twist = i === b && t >= 2150;
        frame(t, { box: { x: 20, y: py, w: 230, h: H }, i, label: `${String(i + 1).padStart(2, '0')} ${N[i]}`, tag: twist ? '여기서 꺾임' : null, punch: i === b ? 2150 : null });
        if (i < n - 1) { txt('다음 사람 눈엔', 20, py + H + 28, 11, MED, MUTE, 230, 'left', 9); txt(`“${Wd[i + 1]}”`, 20, py + H + 54, 20, HEAVY, INK, 230, 'left', 12); }
        else txt(`${n}명 거치니까 이렇게 됨`, 20, py + H + 26, 15, HEAVY, INK, 230, 'left', 11);
      }
      /* 창 위아래 가장자리는 흰색으로 흐리게: 칸이 잘리지 않고 스크롤되어 들어오고 나가는 느낌 */
      if (sc > 0) { const g = X.createLinearGradient(0, 88, 0, 102); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = g; X.fillRect(0, 88, 270, 14); }
      { const g = X.createLinearGradient(0, SAFE[1] - 14, 0, SAFE[1]); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, '#fff'); X.fillStyle = g; X.fillRect(0, SAFE[1] - 14, 270, 14); }
      X.restore();
    },
  ];
  const render = (ctx, t) => { X = ctx; const K = ctx.canvas.width / 270; ctx.setTransform(K, 0, 0, K, 0, 0); ctx.globalAlpha = 1; bg(t); fill[tpl](t); ctx.setTransform(1, 0, 0, 1, 0, 0); };
  /* 캔버스 글자는 한글 글꼴 조각을 스스로 받지 않는다. 쓸 글자를 미리 받아 둔다. */
  const all = [...Wd, ...N, SHORT, '말되냐 말 됨 이게 원래 뭐였게? 정답: 이걸 그리면? 다음 사람 눈엔? 다음 차례 · 읽은 말 그림 제시어 명이 이어 그림 거치면? 거치니까 이렇게 됨 거침 여기서 꺾임 앞 그림만 보고 20초 안에 이어 그리기 은는이가 이걸 로 읽음 0123456789/,→“”‘’'].join(' ');
  render.fonts = document.fonts ? Promise.all([HEAVY, BOLD, MED].map((f) => document.fonts.load(f(20), all))).catch(() => {}) : Promise.resolve();
  return render;
}

async function record(render, prog, stale = () => false) {
  const cv = document.createElement('canvas'); cv.width = 720; cv.height = 1280;
  const mime = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
  if (!mime || !cv.captureStream) throw new Error('unsupported');
  if (document.fonts) await document.fonts.ready;
  if (render.fonts) await render.fonts;
  const ctx = cv.getContext('2d'); render(ctx, 0);
  const stream = cv.captureStream(30), rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5e6 }), chunks = [];
  rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
  const stopped = new Promise((r) => (rec.onstop = r));
  rec.start(200);
  const t0 = performance.now();
  let aborted = false;
  await new Promise((res) => { const step = () => { if (stale()) { aborted = true; res(); return; } const t = performance.now() - t0; render(ctx, Math.min(t, T - 1)); prog(t / T); if (t < T + 700) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
  rec.stop(); await stopped; stream.getTracks().forEach((tr) => tr.stop());
  if (aborted) throw new Error('aborted');
  if (!chunks.length) throw new Error('empty');
  return new Blob(chunks, { type: mime.split(';')[0] });
}

/* ---------- 길 찾기 ---------- */
async function route() {
  const m = location.hash.match(/^#g=([A-Za-z0-9_-]+)$/);
  if (!m) { chain = null; trackOnce('home', 'x'); home(); return; }
  try { chain = await unpack(m[1]); }
  catch (e) {
    track('link-broken');
    show(`${topPlain('')}<h1>링크가 깨졌어요</h1><p class="lead">${e.message === 'old' ? '이 브라우저가 너무 오래됐어요. 크롬이나 사파리 최신판으로 열어 주세요.' : '주소가 중간에 잘린 것 같아요. 보낸 사람에게 다시 받아 주세요.'}</p><a class="btn" href="${esc(location.href.split('#')[0])}">새 판 시작</a>`);
    return;
  }
  if (chain.e || chain.t.length >= MAX) { if (ss.get('ended') !== m[1]) trackOnce('result-open', m[1]); reveal(); }
  else if (ss.get('mine') === m[1]) passed(m[1]);
  else received(m[1]);
}
window.__mdy = { pack, unpack, jo, scene, SAFE, TWIST, SEASON, rndWord, record, npts, events, MAX, SEC, T, get chain() { return chain; } };
window.addEventListener('hashchange', route);
route();
}
