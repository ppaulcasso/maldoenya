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
const HAND = (s) => `700 ${s}px Gaegu, cursive`;
const BIG = (s) => `${s}px "Black Han Sans", sans-serif`;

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
  ctx.save(); ctx.strokeStyle = ctx.fillStyle = '#151515'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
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
    const st = chain.t[+cv.dataset.i].strokes, d = window.devicePixelRatio || 1, w = cv.getBoundingClientRect().width || 300;
    cv.width = cv.height = Math.round(w * d);
    const ctx = cv.getContext('2d'); ctx.fillStyle = '#fffefa'; ctx.fillRect(0, 0, cv.width, cv.height);
    paint(ctx, st, cv.width * 0.04, cv.width * 0.04, cv.width * 0.92);
  });
}
function pad(cv, onFirst) {
  const ctx = cv.getContext('2d'); let strokes = [], cur = null, w = 0, began = false;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [Math.round(cl((e.clientX - r.left) / r.width) * SZ), Math.round(cl((e.clientY - r.top) / r.height) * SZ)]; };
  const redraw = () => { ctx.fillStyle = '#fffefa'; ctx.fillRect(0, 0, cv.width, cv.height); paint(ctx, strokes, 0, 0, cv.width); };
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

function home() {
  show(`<h1>말되냐</h1>
  <p class="lead">단톡방에 그림을 던지면, 먼저 누른 친구가 앞 그림 하나만 보고 이어 그려요. 판이 끝나면 제일 말 되는 반전이 8초 영상이 돼요.</p>
  <button class="btn" id="go" type="button">새 판 시작</button>
  ${nameChip(myName())}
  <ul class="facts"><li>로그인 없음</li><li>최대 ${MAX}명</li><li>단톡방에서 돌리기</li></ul>
  <ol class="how">
    <li><b>1</b><span>제시어가 나오면 그리기. 뜻 말고 글자 그대로 그려도 돼요. 첫 획부터 20초.</span></li>
    <li><b>2</b><span>다 그리면 보내기 창이 떠요. 같이 할 단톡방에 던지면 먼저 누른 사람이 이어 그리고, 다시 그 방에 던져요.</span></li>
    <li><b>3</b><span>끝나면 결과도 그 방에 올라와요. 세로 영상이 저절로 만들어져서 버튼 하나로 릴스·쇼츠에 올려요.</span></li>
  </ol>`, () => { bindName(); $('#go').onclick = start; });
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
  show(`<p class="turn">${k + 1}/${MAX}번째 차례</p>
  <p class="kick">${esc(jo(chain.t[0].n, '이', '가'))} 시작한 그림이 ${k}명을 거쳐 너한테 왔어</p>
  <div class="sheet"><canvas class="th" data-i="${k - 1}" aria-label="${esc(prev.n)}의 그림"></canvas><p class="hint">${esc(jo(prev.n, '이', '가'))} 그린 거. 제시어와 나머지는 판이 끝나야 공개돼요.</p></div>
  <div class="sheet">
    <label for="gs">이게 뭐로 보여?</label><input type="text" id="gs" maxlength="16" enterkeyhint="go" placeholder="한 줄로. 예: 눈 달린 사람">
    <p class="hint">정답 맞히기가 아니에요. 보이는 대로, 말 되게.</p>
    ${nameChip(myName(chain.t.map((x) => x.n)))}
  </div>
  <button class="btn coral" id="go" type="button">이걸 그리기</button>
  <p class="hint">다 그리면 이 링크를 받은 방에 다시 던지면 돼요.</p>`, () => {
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
  <canvas class="pad" id="pad" aria-label="그림판"></canvas>
  <div class="tools"><button class="tool" id="thin" type="button" aria-pressed="true">얇게</button><button class="tool" id="thick" type="button" aria-pressed="false">굵게</button><button class="tool" id="undo" type="button">되돌리기</button><button class="tool" id="clr" type="button">지우기</button></div>
  <button class="btn coral" id="fin" type="button">다 그렸어</button>`, () => {
    let over = false, iv = 0;
    const lock = () => {
      const cw = $('#cw'); if (cw) { word = cw.value.trim() || word; cw.outerHTML = `<div class="word" id="wd">${esc(word)}</div>`; }
      const pk = $('#picks'); if (pk) pk.remove();
      const tw = $('#tw'); if (tw) tw.remove();
    };
    fitWord($('#wd'));
    const begin = () => {
      lock(); const t0 = performance.now();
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
  try { await navigator.clipboard.writeText(s); if (btn) { const o = btn.textContent; btn.textContent = '복사했어요'; setTimeout(() => (btn.textContent = o), 1600); } }
  catch { const box = $('#urlbox'); if (box) { box.hidden = false; box.value = s; box.select(); } }
}

/* 기본은 단톡방에서 돌리기: 넘기기와 결과가 한 방에서 일어나야 중간 사람들도 결과를 본다. */
function passed(code, auto) {
  const k = chain.t.length, url = linkOf(code);
  const msg = `그림 넘어왔다 (${k + 1}/${MAX}번째) 먼저 누르는 사람이 이어 그리기! 앞 그림만 보고 20초`;
  show(`<p class="turn">${k}/${MAX} 완료</p><h1 style="font-size:52px">넘길 차례</h1>
  <div class="dots">${Array.from({ length: MAX }, (_, i) => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</div>
  <p class="lead">같이 하는 단톡방에 던지세요. 먼저 누른 사람이 이어 그리고, 결과도 그 방에서 다 같이 봐요.</p>
  <button class="btn coral" id="sh" type="button">단톡방에 던지기</button>
  <button class="btn ghost" id="cp" type="button">링크 복사</button>
  <input type="text" class="urlbox" id="urlbox" readonly hidden aria-label="판 링크">
  <p class="hint">한 명에게 보내도 돼요. 둘이 동시에 누르면 판이 두 갈래로 갈라지는데, 결과가 두 개 나와서 그것도 재밌어요.</p>
  ${k >= MIN_END ? '<button class="btn ghost" id="end" type="button">여기서 끝내고 결과 보기</button>' : `<p class="hint">${MIN_END}명이 넘으면 중간에 끝낼 수 있어요.</p>`}
  <p class="foot"><a href="${esc(location.href.split('#')[0])}">처음으로</a></p>`, () => {
    $('#sh').onclick = () => track('pass-share') || shareLink(url, msg, $('#sh'));
    $('#cp').onclick = () => { track('pass-copy'); copy(url, $('#cp')); };
    /* "다 그렸어"를 누른 손길이 아직 살아 있을 때 보내기 창을 바로 띄운다. 막히면 버튼이 그대로 있다. */
    if (auto) { track('pass-auto'); if (navigator.share) shareLink(url, msg, $('#sh')); else copy(url, $('#cp')); }
    const end = $('#end');
    if (end) end.onclick = async () => { track('end-' + k); chain.e = true; const c = await pack(chain); history.replaceState(null, '', '#g=' + c); ss.set('ended', c); reveal(); };
  });
}

/* ---------- 결과 ---------- */
const TPL = [['반전 한 컷', '그릴 말 → 첫 그림 → 꺾인 그림'], ['원래 뭐였게?', '꺾인 그림 먼저, 정답은 나중에'], ['빨리감기', '전부 넘기다 꺾인 곳에서 멈춤']];
function reveal() {
  const n = chain.t.length, W = [chain.p, ...chain.t.slice(1).map((x) => x.g)];
  let j = n > 1 ? 1 : 0, tpl = 1, made = null, gen = 0, vurl = '';
  const mine = ss.get('ended') === location.hash.slice(3), resText = `결과 나왔다 ㅋㅋ ${W[0]} → ${W[n - 1]} (${n}명) 눌러서 봐`;
  const steps = chain.t.map((x, i) => `${i === 0 ? '' : `<div class="read"><p><small>${esc(x.n)}의 눈엔</small>“${esc(x.g)}”</p><button class="pick" type="button" data-j="${i}" aria-pressed="${i === j}">이 반전으로</button></div>`}
    <div class="step"><canvas class="th" data-i="${i}" aria-label="${esc(x.n)}의 그림"></canvas><p class="who">${esc(jo(x.n, '이', '가'))} 그린 거 · 그릴 말: ${esc(W[i])}</p></div>`).join('');
  show(`<p class="turn">결과 · ${n}명</p>
  <p class="title">${esc(jo(W[0], '이', '가'))} ${n}명 거치니까 <b>${esc(W[n - 1])}</b></p>
  ${mine ? `<button class="btn tell" id="tell" type="button">같이 한 단톡방에 결과 올리기</button>` : ''}
  ${inApp ? `<div class="warn">${inApp === 'kakao' ? '카톡' : '인스타'} 안의 브라우저에서는 영상 저장이 안 될 수 있어요.${inApp === 'kakao' ? '<button class="btn" id="ext" type="button">다른 브라우저로 열기</button>' : ' 오른쪽 위 메뉴에서 "브라우저로 열기"를 눌러 주세요.'}</div>` : ''}
  ${n > 1 ? `<div class="sheet" id="vid">
    <canvas class="stage" id="stage" width="540" height="960" aria-label="영상 미리보기"></canvas>
    <button class="btn coral" id="sv" type="button" disabled>영상 만드는 중…</button>
    <a class="btn ghost" id="dl" href="#" hidden>파일로 저장</a>
    <p class="status" id="st" role="status"></p>
    <div class="chips" role="group" aria-label="영상 형식">${[1, 0, 2].map((i) => `<button class="chip" type="button" data-t="${i}" aria-pressed="${i === tpl}">${TPL[i][0]}</button>`).join('')}</div>
    <p class="hint" id="tdesc">${TPL[tpl][1]}. 아래 그림에서 "이 반전으로"를 누르면 꺾인 곳이 바뀌어요.</p>
    <p class="hint" id="caph"></p>
    <p class="storyrow"><span>스토리에 올리면 링크 스티커에 이 주소를 붙이세요</span><button class="mini" id="lk" type="button">주소 복사</button></p></div>` : ''}
  ${mine ? '' : `<a class="btn" id="new" href="${esc(HOME)}">나도 친구들이랑 해 보기</a>`}
  <div class="album start"><div class="step"><p class="lab">제시어</p><p class="word">${esc(W[0])}</p></div>${steps}</div>
  <button class="btn ghost" id="res" type="button">결과 링크 보내기</button>
  ${mine ? `<a class="btn" href="${esc(HOME)}">새 판 시작</a>` : ''}
  <p class="foot">말되냐 · 판은 링크 안에만 저장돼요</p>`, () => {
    paintThumbs();
    if (inApp) track('inapp-' + inApp);
    const ext = $('#ext'); if (ext) ext.onclick = () => { track('ext-open'); location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); };
    $('#res').onclick = () => track('result-share') || shareLink(location.href, resText, $('#res'));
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
      sv.hidden = false; sv.disabled = true; sv.textContent = '영상 만드는 중…'; dl.hidden = true; dl.className = 'btn ghost'; dl.textContent = '파일로 저장'; st.textContent = '';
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
        else { track('video-noshare'); sv.hidden = true; dl.hidden = false; dl.className = 'btn coral'; dl.textContent = '영상 저장'; }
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
    app.querySelectorAll('.pick').forEach((b) => b.onclick = () => { track('pick'); j = +b.dataset.j; app.querySelectorAll('.pick').forEach((x) => x.setAttribute('aria-pressed', x === b)); reset(); $('#vid').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    app.querySelectorAll('.chip').forEach((b) => b.onclick = () => { tpl = +b.dataset.t; app.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#tdesc').textContent = TPL[tpl][1]; reset(); });
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = (now) => { render(sctx, still ? 6500 : (now - t0) % T); if (!still) loop = requestAnimationFrame(tick); };
    loop = requestAnimationFrame(tick);
    prepare();
  });
}

/* ---------- 8초 영상 장면 (270×480 좌표로 그리고 화면 크기에 맞춰 늘림) ----------
   카톡 미리보기 카드와 같은 세계: 노랑 바탕 위에 스프링 달린 종이 카드가 살짝 기울어 있고, 마지막엔 "말 됨 · 인정" 도장.
   릴스·쇼츠 화면은 위쪽 약 14%와 아래쪽 약 35%를 앱 버튼과 캡션이 가린다(2차 자료 기준).
   그래서 글자와 카드는 y 67~312 안에만 두고, 첫 프레임부터 카드가 보이게 한다. */
const SAFE = [67, 312];
function scene(c, j, tpl) {
  const S = c.t.map((x) => x.strokes), N = c.t.map((x) => x.n), Wd = [c.p, ...c.t.slice(1).map((x) => x.g)], P = S.map(npts), n = S.length;
  const a = j - 1, b = j, INK = '#151515', SOFT = '#5e5a4c', PAPER = '#fffefa', Y = '#ffd93b', CORAL = '#ff5a36';
  const p = (t, s, e) => cl((t - s) / (e - s));
  let X;
  /* 글자: 들어온 투명도에 곱해서 그린다(카드가 흐려지면 글자도 같이 흐려지게). */
  const txt = (s, x, y, size, font, color = INK, al = 1, maxW = 230, align = 'center') => {
    let z = size; X.font = font(z); while (z > 12 && X.measureText(s).width > maxW) { z -= 1; X.font = font(z); }
    const g = X.globalAlpha; X.globalAlpha = g * al; X.fillStyle = color; X.textAlign = align; X.textBaseline = 'alphabetic'; X.fillText(s, x, y); X.globalAlpha = g;
  };
  const hand = (s, x, y, z = 22, col, al, maxW) => txt(s, x, y, z, HAND, col, al, maxW);
  const big = (s, x, y, z = 40, col, al, maxW) => txt(s, x, y, z, BIG, col, al, maxW);
  const rr = (x, y, w, h, r) => { X.beginPath(); if (X.roundRect) X.roundRect(x, y, w, h, r); else X.rect(x, y, w, h); };
  const top = (s, al = 1) => hand(s, 135, 86, 22, INK, al);
  /* 잉크 상자에 노란 글씨: 앱 결과 제목과 같은 강조 */
  const inkLabel = (s, y, size = 24, al = 1) => {
    let z = size; X.font = BIG(z); while (z > 13 && X.measureText(s).width > 214) { z -= 1; X.font = BIG(z); }
    const w = X.measureText(s).width + 20, g = X.globalAlpha; X.globalAlpha = g * al; X.fillStyle = INK; rr(135 - w / 2, y - z * 0.95, w, z * 1.3, 6); X.fill(); X.globalAlpha = g;
    txt(s, 135, y, z, BIG, Y, al, 220);
  };
  const bg = (t) => {
    X.fillStyle = Y; X.fillRect(0, 0, 270, 480);
    X.fillStyle = 'rgba(21,21,21,.14)'; X.fillRect(16, 38, 238, 3); X.fillStyle = INK; X.fillRect(16, 38, 238 * t / T, 3);
    /* 앱 버튼에 가려지는 아래쪽엔 옅은 워드마크만. 파일로 볼 때 빈 바닥이 아니게. */
    X.font = BIG(78); X.fillStyle = 'rgba(21,21,21,.07)'; X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.fillText('말되냐', 135, 420);
  };
  /* 종이 카드. 큰 카드는 맨 위 줄에 "말되냐"와 그린 사람, 그 사이에 스프링. 작은 카드는 스프링만. */
  const BIGC = { x: 135, y: 98, w: 218, h: 208 };
  const card = (o) => {
    const { x, y, w, h } = o.box || BIGC, rot = o.rot || 0, al = o.al ?? 1, L = x - w / 2, large = w > 160;
    X.save(); X.globalAlpha *= al;
    X.translate(x, y + h / 2); X.rotate((rot * Math.PI) / 180); X.translate(-x, -(y + h / 2));
    X.save(); X.shadowColor = 'rgba(90,70,0,.32)'; X.shadowBlur = 8; X.shadowOffsetY = 5; X.fillStyle = PAPER; rr(L, y, w, h, 12); X.fill(); X.restore();
    X.lineWidth = 3; X.strokeStyle = INK; rr(L, y, w, h, 12); X.stroke();
    const sy = y + 15, k = large ? 4 : 3, gap = large ? 20 : 18, r0 = x - ((k - 1) * gap) / 2;
    X.lineWidth = 1.6; X.strokeStyle = '#b9b4a2'; for (let i = 0; i < k; i++) { X.beginPath(); X.arc(r0 + i * gap, sy, 4, 0, 7); X.stroke(); }
    if (large) { txt('말되냐', L + 12, sy + 5, 14, BIG, INK, 1, 60, 'left'); if (o.name) txt(o.name, L + w - 12, sy + 5, 14, HAND, SOFT, 1, 62, 'right'); }
    if (o.i != null) { const s = large ? 164 : 92; const g = X.globalAlpha; paint(X, S[o.i], x - s / 2, y + (large ? 26 : 22), s, P[o.i] * (o.pr ?? 1) + 0.0001); X.globalAlpha = g; }
    if (o.body) o.body(x, y, w, h);
    if (o.label) txt(o.label, x, y + h - 11, large ? 20 : 15, HAND, o.labelCol || INK, 1, w - 22);
    X.restore();
  };
  const stamp = (t0, t, cx = 222, cy = 134, r = 32) => {
    const al = p(t, t0, t0 + 250); if (al <= 0) return;
    const sc = (1.3 - 0.3 * al) * (r / 40);
    X.save(); X.globalAlpha *= al; X.translate(cx, cy); X.rotate(-0.25); X.scale(sc, sc);
    X.fillStyle = PAPER; X.strokeStyle = CORAL; X.lineWidth = 4; X.beginPath(); X.arc(0, 0, 40, 0, 7); X.fill(); X.stroke();
    X.lineWidth = 1.5; X.beginPath(); X.arc(0, 0, 33, 0, 7); X.stroke();
    X.fillStyle = CORAL; X.textAlign = 'center'; X.font = BIG(20); X.fillText('말 됨', 0, 2); X.font = HAND(16); X.fillText('인정', 0, 21);
    X.restore();
  };
  /* 두 장 나란히: 꺾이기 전과 후. 끝 장면도 같은 자리를 써서 이어진다. */
  const L2 = { x: 72, y: 106, w: 112, h: 134 }, R2 = { x: 198, y: 106, w: 112, h: 134 };
  const pair = (i1, i2, l1, l2, al = 1) => {
    card({ box: L2, rot: -3, i: i1, label: l1, al }); card({ box: R2, rot: 3, i: i2, label: l2, al });
    hand('→', 135, 182, 26, INK, al);
  };
  const endCard = (t0, t, i1, i2, w1, w2, fromPair) => {
    const al = p(t, t0, t0 + 300);
    if (!fromPair) { const g = X.globalAlpha; X.globalAlpha = al; X.fillStyle = Y; X.fillRect(0, 44, 270, 436); X.globalAlpha = g; pair(i1, i2, w1, w2, al); stamp(t0 + 300, t, 238, 116, 26); }
    else { pair(i1, i2, w1, w2); stamp(-1, t, 238, 116, 26); }
    big('말되냐', 135, 92, 30, INK, al);
    const g = X.globalAlpha; X.globalAlpha = g * al; X.fillStyle = INK; rr(38, 252, 194, 40, 20); X.fill(); X.globalAlpha = g;
    hand('친구랑 이어그려 봐', 135, 279, 20, Y, al); hand(SHORT, 135, 307, 13, INK, al, 220);
  };
  const fill = [
    /* 반전 한 컷: 제시어 카드 → 첫 그림 → 다음 사람이 읽은 말 → 꺾인 그림 + 도장 */
    (t) => {
      if (t < 6800) top(`${Wd[a]} 그렸더니 다음 사람 눈엔?`);
      if (t < 800) card({ rot: -2, name: a === 0 ? '' : N[a], body: (x, y) => { hand(a === 0 ? '제시어' : `${jo(N[a], '이', '가')} 읽은 말`, x, y + 84, 20, SOFT); big(Wd[a], x, y + 140, 44, INK, 1, 190); } });
      else if (t < 2900) card({ rot: -2, name: N[a], i: a, pr: p(t, 800, 2700), label: Wd[a] });
      else if (t < 3700) {
        card({ rot: 2, name: N[b], body: (x, y) => {
          hand('다음 사람 눈엔', x, y + 84, 20, SOFT); big(`“${Wd[b]}”`, x, y + 136, 34, INK, 1, 190);
          const q = p(t, 3150, 3600); if (q > 0) { X.strokeStyle = CORAL; X.lineWidth = 5; X.lineCap = 'round'; X.beginPath(); X.moveTo(x - 80, y + 152); X.quadraticCurveTo(x - 80 + 80 * q, y + 160 * 1 + 2 * q, x - 80 + 160 * q, y + 152); X.stroke(); }
        } });
      }
      else if (t < 6800) { card({ rot: 2, name: N[b], i: b, pr: p(t, 3700, 5600), label: Wd[b] }); stamp(5900, t); }
      if (t >= 6800) endCard(6800, t, a, b, Wd[a], Wd[b], false);
    },
    /* 원래 뭐였게?: 꺾인 그림을 첫 프레임부터 보여 주고 댓글로 맞히게 한 뒤 정답, 마지막에 두 장 나란히 */
    (t) => {
      if (t < 3600) {
        big('이게 원래 뭐였게?', 135, 88, 26);
        card({ rot: 2, name: N[b], i: b, label: '댓글로 맞혀 봐', labelCol: INK });
        if (t >= 1000) { const k = Math.min(2, Math.floor((t - 1000) / 870)); X.fillStyle = CORAL; X.beginPath(); X.arc(226, 120, 22, 0, 7); X.fill(); big(String(3 - k), 226, 132, 30, INK); }
      }
      else if (t < 5800) { inkLabel(`정답: ${Wd[a]}`, 90, 24); card({ rot: -2, name: N[a], i: a, pr: p(t, 3600, 4800), label: Wd[a] }); }
      else if (t < 6800) { top(`${Wd[a]} → ${Wd[b]}`); pair(a, b, Wd[a], Wd[b]); stamp(6100, t, 238, 116, 26); hand(`${jo(N[b], '은', '는')} ‘${Wd[b]}’로 읽음`, 135, 284, 20, INK, 1, 220); }
      if (t >= 6800) endCard(6800, t, a, b, Wd[a], Wd[b], true);
    },
    /* 빨리감기: 전부 넘기다 꺾인 곳에서 멈춤, 처음과 끝을 나란히 */
    (t) => {
      const hold = 1400, rest = Math.max(280, (3900 - hold) / Math.max(1, n - 1)), dur = S.map((_, i) => (i === b ? hold : rest)), total = dur.reduce((x, y) => x + y, 0), sc = Math.min(1, 3900 / total);
      const end = 3900;
      if (t < end) {
        let acc = 0, i = 0; while (i < n - 1 && t >= acc + dur[i] * sc) { acc += dur[i] * sc; i++; }
        top(`${Wd[0]}, ${n}명 거치면?`);
        card({ rot: i % 2 ? 2 : -2, name: `${i + 1}/${n} ${N[i]}`, i, pr: i === 0 ? 1 : p(t, acc, acc + 220), label: Wd[i] });
        if (i === b && t > acc + 300) { const al = p(t, acc + 300, acc + 500); X.save(); X.globalAlpha = al; X.translate(202, 113); X.rotate(0.1); X.fillStyle = CORAL; X.fillRect(-52, -17, 104, 34); X.restore(); hand('여기서 꺾임', 202, 120, 19, INK, al); }
      }
      else if (t < 6600) { const al = p(t, end, end + 250); big(`${n}명 거치니까`, 135, 90, 26, INK, al); pair(0, n - 1, Wd[0], Wd[n - 1], al); stamp(end + 900, t, 238, 116, 26); hand(`${Wd[0]} → ${Wd[n - 1]}`, 135, 284, 20, INK, al, 220); }
      if (t >= 6600) endCard(6600, t, 0, n - 1, Wd[0], Wd[n - 1], true);
    },
  ];
  const render = (ctx, t) => { X = ctx; const K = ctx.canvas.width / 270; ctx.setTransform(K, 0, 0, K, 0, 0); ctx.globalAlpha = 1; bg(t); fill[tpl](t); ctx.setTransform(1, 0, 0, 1, 0, 0); };
  /* 캔버스 글자는 한글 글꼴 조각을 스스로 받지 않는다. 쓸 글자를 미리 받아 둔다. */
  const all = [...Wd, ...N, SHORT, '말되냐 말 됨 인정 이게 원래 뭐였게? 정답: 댓글로 맞혀 봐 그렸더니 다음 사람 눈엔? 읽은 말 제시어 거치면 거치니까 여기서 꺾임 친구랑 이어그려 봐 은는이가로 읽음 0123456789/,→“”‘’'].join(' ');
  render.fonts = document.fonts ? Promise.all([document.fonts.load(HAND(20), all), document.fonts.load(BIG(20), all)]).catch(() => {}) : Promise.resolve();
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
    show(`<h1 style="font-size:48px">링크가 깨졌어요</h1><p class="lead">${e.message === 'old' ? '이 브라우저가 너무 오래됐어요. 크롬이나 사파리 최신판으로 열어 주세요.' : '주소가 중간에 잘린 것 같아요. 보낸 사람에게 다시 받아 주세요.'}</p><a class="btn" href="${esc(location.href.split('#')[0])}">새 판 시작</a>`);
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
