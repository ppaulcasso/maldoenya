/* 말되냐: 링크로 넘기는 이어그리기.
   서버 없이 판 전체를 주소의 # 뒤에 압축해 담는다. 한 판 최대 8차례. */
{
/* 측정: GoatCounter 사이트 코드를 넣으면 익명 이벤트 수만 보낸다(쿠키·개인정보 없음). 비우면 아무것도 안 보낸다. */
const GOATCOUNTER = '';
/* 카톡 공유: 카카오 개발자 앱의 JavaScript 키. 앱 설정 > 플랫폼 > Web 사이트 도메인에 https://ppaulcasso.github.io 를 등록해야 한다.
   넣으면 방 초대가 '카톡으로 친구 부르기' 한 번(카톡 채팅방 고르기)으로 끝난다. 비우면 공유 창이나 복사로. */
const KAKAO_KEY = '';
const Q = new URLSearchParams(location.search), TEST = Q.has('test');
const MAX = 8, SEC = (TEST && +Q.get('sec')) || 20, MIN_END = 3, T = 8000, SZ = 255;
/* 반전이 나오는 제시어: 글자 그대로 그리면 다른 그림이 되는 말(관용구, 쪼개 읽히는 낱말, 줄임말). 이쪽이 먼저 나온다.
   2026-12-17: 한눈에 정답인 물건(붕어빵·사이다 등)과 그릴 모양이 없는 말을 빼고, 쪼개 읽히는 말과 수능 뒤 학생 말을 넣었다. */
const TWIST = ['개미핥기','바다코끼리','닭살','거북목','수능 찍기','김칫국 마시다','옆구리 시리다','귀가 얇다','입이 짧다','발이 넓다','배가 아프다','머리를 굴리다','바가지 쓰다','비행기 태우다','코가 납작','얼굴이 두껍다','입이 무겁다','귀에 못 박히다','손에 땀을 쥐다','배꼽 빠지다','이를 갈다','발목 잡다','바람 맞다','뒷북 치다','엉덩이가 무겁다','목 빠지게 기다리다','간 떨어질 뻔','입만 살다','뒤통수 치다','골 때리다','어깨가 무겁다','눈에 밟히다','두 손 두 발 다 들다','무릎을 치다','허리띠 졸라매다','찬물 끼얹다','국물도 없다','입에 거미줄','고래고래','도토리 키 재기','소 귀에 경 읽기','새우 등 터지다','발 없는 말','엎질러진 물','배가 산으로 간다',
  '벼락치기','새치기','발연기','말싸움','말꼬리 잡기','말실수','말이 씨가 된다','소개팅','사과하기','밤새기','다리에 쥐 나다','곰탕','칼국수','갈매기살','총각김치','야자 째기','물수능','불수능','개꿀','킹받네','열받네','눈 깜짝할 새','떡실신','파김치 되다','오리발 내밀기','닭 쫓던 개','멍 때리기','똥손','읽씹','잠수 타다','배꼽시계','김빠지다','뼈 때리다'];
/* 장면 제시어는 가끔만 나온다. 요소가 둘셋이라 20초에 다 못 담고, 빠진 만큼 말이 바뀐다. */
const SCENE = ['수능 끝난 날 교문','지각 3초 전','급식 먹으러 전력 질주','엄마 몰래 치킨','라면 먹고 부은 얼굴','알람 다섯 개 끄기','버스 놓친 뒷모습','이불 밖은 위험해','누워서 폰 얼굴에 떨굼','얼죽아','롱패딩 입은 펭귄','눈사람이랑 셀카','붕어빵 꼬리부터 먹기','고양이가 시험지 먹음','아이스크림 먹는 눈사람'];
const WORDS = [...TWIST, ...SCENE];
const FONT = (w) => (s) => `${w} ${s}px "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`;
const HEAVY = FONT(900), BOLD = FONT(700), MED = FONT(600);

const app = document.getElementById('app');
const $ = (s) => app.querySelector(s);
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* '로/으로': 받침 없거나 ㄹ 받침이면 '로' */
const ro = (w) => { w = String(w); const c = w.charCodeAt(w.length - 1), k = (c - 0xac00) % 28; return w + (c >= 0xac00 && c <= 0xd7a3 && k && k !== 8 ? '으로' : '로'); };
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
/* 보낼 때만 선을 줄인다(더글러스-포이커, 0~255 칸에서 0.9 이하로 벗어나는 점은 버림). 선 굵기 3.4라 눈엔 같고 링크는 짧아진다. */
function simp(pts, eps = 0.9) {
  const n = pts.length / 2; if (n < 3) return pts;
  const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1; const st = [[0, n - 1]];
  while (st.length) {
    const [a, z] = st.pop(), ax = pts[2 * a], ay = pts[2 * a + 1], zx = pts[2 * z], zy = pts[2 * z + 1], L = Math.hypot(zx - ax, zy - ay);
    let md = 0, mi = -1;
    for (let i = a + 1; i < z; i++) { const px = pts[2 * i], py = pts[2 * i + 1], d = L ? Math.abs((zx - ax) * (ay - py) - (ax - px) * (zy - ay)) / L : Math.hypot(px - ax, py - ay); if (d > md) { md = d; mi = i; } }
    if (md > eps) { keep[mi] = 1; st.push([a, mi], [mi, z]); }
  }
  const o = []; for (let i = 0; i < n; i++) if (keep[i]) o.push(pts[2 * i], pts[2 * i + 1]); return o;
}
const encS = (strokes, eps) => strokes.map((s0) => { const s = { w: s0.w, pts: simp(s0.pts, eps) }; const a = [s.w]; let px = 0, py = 0; for (let i = 0; i < s.pts.length; i += 2) { a.push(s.pts[i] - px, s.pts[i + 1] - py); px = s.pts[i]; py = s.pts[i + 1]; } return a; });
const decS = (arr) => (Array.isArray(arr) ? arr : []).filter(Array.isArray).map((a) => { const pts = []; let x = 0, y = 0; for (let i = 1; i + 1 < a.length; i += 2) { x += a[i] | 0; y += a[i + 1] | 0; pts.push(cl(x, 0, SZ), cl(y, 0, SZ)); } return { w: a[0] ? 1 : 0, pts }; }).filter((s) => s.pts.length);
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
/* 그림 문제(#q=): 그림 한 장 + 정답 + 낸 사람. 인스타 DM 글자 한도에 들어가게 선을 조금 더 줄인다. 답장(#a=)은 낸 사람에게 돌려주는 한 줄. */
async function enc(o) { const raw = new TextEncoder().encode(JSON.stringify(o)); return window.CompressionStream ? 'z' + b64u(await pipe(raw, new CompressionStream('deflate-raw'))) : 'j' + b64u(raw); }
async function dec(code) { let u8 = unb64u(code.slice(1)); if (code[0] === 'z') { if (!window.DecompressionStream) throw new Error('old'); u8 = await pipe(u8, new DecompressionStream('deflate-raw')); } return JSON.parse(new TextDecoder().decode(u8)); }
const str = (v, n) => String(v == null ? '' : v).slice(0, n);
const packQ = (q) => enc({ v: 1, i: q.i, p: q.p, n: q.n || '', o: q.o || '', s: encS(q.strokes, 1.3) });
async function unpackQ(code) {
  const o = await dec(code);
  if (!o || typeof o.i !== 'string' || typeof o.p !== 'string' || !o.p.trim()) throw new Error('bad');
  const strokes = decS(o.s); if (!strokes.length) throw new Error('bad');
  return { i: str(o.i, 8), p: str(o.p, 20), n: str(o.n, 10), o: str(o.o, 20), strokes };
}
const packA = (a) => enc({ v: 1, i: a.i, g: a.g, n: a.n, p: a.p, r: a.r });
async function unpackA(code) {
  const o = await dec(code);
  if (!o || typeof o.i !== 'string' || typeof o.g !== 'string' || !o.g.trim()) throw new Error('bad');
  return { i: str(o.i, 8), g: str(o.g, 20), n: str(o.n, 10) || '친구', p: str(o.p, 20), r: str(o.r, 8) };
}
/* 낸 문제(mine)와 받은 문제에 적은 답(g)을 기기에 기억한다. 답장이 오면 낸 문제 밑에 쌓인다. */
const quiz = {
  all() { try { return JSON.parse(store.get('quiz') || '{}') || {}; } catch { return {}; } },
  get(i) { const v = quiz.all()[i]; return v && typeof v === 'object' ? v : null; },
  put(i, v) {
    const a = quiz.all(); a[i] = { ...(a[i] || {}), ...v };
    const ks = Object.keys(a).filter((k) => k !== i).sort((x, y) => (a[x].mine ? 1 : 0) - (a[y].mine ? 1 : 0) || (a[x].at || 0) - (a[y].at || 0));
    while (Object.keys(a).length > 60 && ks.length) delete a[ks.shift()];
    try { store.set('quiz', JSON.stringify(a)); } catch {}
  },
  /* 내가 낸 문제로 처음 한 번만 적는다(다시 복사해도 모인 답이 안 지워지게) */
  mine(i, c, p) { if (!(quiz.get(i) || {}).mine) quiz.put(i, { mine: 1, c, p, at: Date.now(), ans: [] }); },
  /* 내가 낸 문제(최근 것부터)와 모인 답 수, 그중 맞힌 수 */
  mineList() {
    const a = quiz.all(), L = Object.entries(a).filter(([, v]) => v && v.mine && v.c).map(([i, v]) => ({ i, ...v, ans: Array.isArray(v.ans) ? v.ans : [] })).sort((x, y) => (y.at || 0) - (x.at || 0));
    const n = L.reduce((t, x) => t + x.ans.length, 0), ok = L.reduce((t, x) => t + x.ans.filter((y) => hit(y.g, x.p)).length, 0);
    return { L, n, ok };
  },
};
/* 내가 그린 판을 기억한다(카톡 창을 닫아도 남게 localStorage). 판 열쇠 = 제시어|시작 시각|첫 사람.
   내 링크를 다시 누르면 넘기기 화면, 이미 그린 판이 다시 오면 "다른 친구한테 넘겨 줘". */
const fpOf = (c) => `${c.p}|${c.s}|${c.t[0] ? c.t[0].n : ''}`;
const turns = {
  all() { try { return JSON.parse(store.get('turns') || '{}') || {}; } catch { return {}; } },
  of(c) { const v = turns.all()[fpOf(c)]; return Array.isArray(v) ? v : []; },
  mark(c) { const a = turns.all(), f = fpOf(c); a[f] = [...turns.of(c), c.t.length - 1]; const ks = Object.keys(a); if (ks.length > 40) delete a[ks[0]]; store.set('turns', JSON.stringify(a)); },
};
const seenKey = (c) => fpOf(c) + '|' + c.t.length;
const seen = {
  has(c) { try { return (JSON.parse(store.get('seen') || '[]') || []).includes(seenKey(c)); } catch { return false; } },
  add(c) { let a = []; try { a = JSON.parse(store.get('seen') || '[]') || []; } catch {} a = [...a.filter((x) => x !== seenKey(c)), seenKey(c)].slice(-40); store.set('seen', JSON.stringify(a)); },
};
/* 그림 문제 링크는 q/ 폴더로 보낸다(미리보기가 '이거 뭐로 보여?'). 그 페이지에서도 처음 화면은 바깥 폴더. */
const homeOf = (u) => u.replace(/\/[qa]\/(index\.html)?$/, '/');
const HOME = homeOf(location.origin + location.pathname), BASE = HOME.replace(/[^/]*$/, ''), SHORT = BASE.replace(/^https?:\/\//, '').replace(/\/$/, '');
/* 답장은 첫 화면 주소로: 단톡방에 올라가도 미리보기가 '눌러서 맞혀 봐'가 아니게 */
const QLINK = (c) => BASE + 'q/#q=' + c, ALINK = (c) => BASE + 'a/#a=' + c;
/* 이름을 안 정한 사람(저절로 붙은 동물 이름)은 링크에 이름을 싣지 않는다 */
const sayName = () => (store.get('autoName') ? '' : myName());
/* 말이 처음 꺾인 곳: 앞 말과 다르게 읽은 첫 장('뭔지 모르겠음'으로 따라 그린 장은 빼고). 없으면 1. */
const UNK = '뭔지 모르겠음';
const nrm = (s) => String(s || '').replace(/[\s.,!?~ㅋㅎ]/g, '').toLowerCase();
const hit = (g, p) => { const a = nrm(g), b = nrm(p); if (!a || !b) return 0; if (a === b) return 2; const [s1, l1] = a.length < b.length ? [a, b] : [b, a]; return s1.length >= 2 && l1.includes(s1) ? 1 : 0; };
const wordAt = (W, i) => { while (i > 0 && (!W[i] || W[i] === UNK)) i--; return W[i] || W[0]; };
const twistAt = (W) => { for (let i = 1; i < W.length; i++) if (W[i] && W[i] !== UNK && nrm(W[i]) !== nrm(wordAt(W, i - 1))) return i; return W.length > 1 ? 1 : 0; };
const turned = (W, i) => i > 0 && !!W[i] && W[i] !== UNK && nrm(W[i]) !== nrm(wordAt(W, i - 1));

/* ---------- 그림 ---------- */
const npts = (st) => st.reduce((a, s) => a + s.pts.length / 2, 0);
/* 손그림 선(perfect-freehand): 점을 직선으로 잇지 않고 윤곽을 만든다. 천천히 그은 곳은 굵고 빠르게 그은 곳은 가늘어 마커로 그린 맛이 난다.
   보내는 그림 자료(점 목록)는 그대로다. 윤곽은 그릴 때만 만들고, 획마다 기억해 둔다. 라이브러리를 못 받았으면 예전 직선으로. */
const inkCache = new WeakMap();
function inkPath(s, m, n) {
  const c = inkCache.get(s); if (c && c.m === m) return c.p;
  const pts = []; for (let i = 0; i < m; i++) pts.push([s.pts[2 * i], s.pts[2 * i + 1]]);
  const o = window.PF.getStroke(pts, { size: s.w ? 11 : 6, thinning: 0.35, smoothing: 0.5, streamline: 0.3, simulatePressure: true, last: m === n });
  const p = new Path2D();
  if (o.length > 2) {
    p.moveTo((o[0][0] + o[1][0]) / 2, (o[0][1] + o[1][1]) / 2);
    for (let i = 1; i < o.length; i++) { const q = o[(i + 1) % o.length]; p.quadraticCurveTo(o[i][0], o[i][1], (o[i][0] + q[0]) / 2, (o[i][1] + q[1]) / 2); }
    p.closePath();
  }
  inkCache.set(s, { m, p }); return p;
}
function paint(ctx, strokes, x, y, size, upto = Infinity) {
  const k = size / SZ, pf = !!(window.PF && window.Path2D); let left = upto;
  ctx.save(); ctx.strokeStyle = ctx.fillStyle = '#0a0a0a'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const s of strokes) {
    if (left <= 0) break;
    const n = s.pts.length / 2, m = Math.min(n, Math.ceil(left)); left -= n;
    ctx.lineWidth = (s.w ? 9 : 4.4) * k;
    if (n === 1) { ctx.beginPath(); ctx.arc(x + s.pts[0] * k, y + s.pts[1] * k, ctx.lineWidth / 2, 0, 7); ctx.fill(); continue; }
    if (pf && m > 1) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fill(inkPath(s, m, n)); ctx.restore(); continue; }
    ctx.beginPath(); ctx.moveTo(x + s.pts[0] * k, y + s.pts[1] * k);
    for (let i = 1; i < m; i++) ctx.lineTo(x + s.pts[2 * i] * k, y + s.pts[2 * i + 1] * k);
    ctx.stroke();
  }
  ctx.restore();
}
function paintThumbs(list) {
  const L = list || chain.t;
  app.querySelectorAll('canvas.th').forEach((cv) => {
    if (!L[+cv.dataset.i] || cv.closest('[hidden]')) return;
    const st = L[+cv.dataset.i].strokes, d = window.devicePixelRatio || 1, r = cv.getBoundingClientRect(), w = r.width || 300, h = r.height || w;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const ctx = cv.getContext('2d'), s = Math.min(cv.width, cv.height) * (cv.width > cv.height ? 0.84 : 0.88);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
    paint(ctx, st, (cv.width - s) / 2, (cv.height - s) / 2 - (cv.width > cv.height ? s * 0.02 : 0), s);
  });
}
function pad(cv, onFirst) {
  const ctx = cv.getContext('2d'); let strokes = [], cur = null, w = 0, began = false, pid = null;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [Math.round(cl((e.clientX - r.left) / r.width) * SZ), Math.round(cl((e.clientY - r.top) / r.height) * SZ)]; };
  const redraw = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); paint(ctx, strokes, 0, 0, cv.width); };
  const fit = () => { const d = window.devicePixelRatio || 1, r = cv.getBoundingClientRect(); cv.width = cv.height = Math.round(r.width * d); redraw(); };
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (cur) return; pid = e.pointerId; if (!began) { began = true; if (onFirst) onFirst(); } try { cv.setPointerCapture(e.pointerId); } catch {} cur = { w, pts: pos(e) }; strokes.push(cur); redraw(); });
  cv.addEventListener('pointermove', (e) => {
    if (!cur || e.pointerId !== pid) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of evs.length ? evs : [e]) { const [x, y] = pos(ev), n = cur.pts.length; const dx = x - cur.pts[n - 2], dy = y - cur.pts[n - 1]; if (dx * dx + dy * dy >= 7) cur.pts.push(x, y); }
    redraw();
  });
  const up = (e) => { if (e.pointerId === pid) { cur = null; pid = null; } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
  const ro = new ResizeObserver(fit); ro.observe(cv);
  return { get strokes() { return strokes; }, undo() { strokes.pop(); redraw(); }, clear() { strokes = []; redraw(); }, set width(v) { w = v; }, stop() { ro.disconnect(); cur = null; } };
}

/* ---------- 화면 ---------- */
/* 화면이 바뀌면 읽는 순서의 첫 제목으로 초점을 옮긴다(화면 읽기 사용자가 새 화면을 듣게). 입력칸이 있으면 after()가 다시 가져간다. */
function show(html, after) {
  cancelAnimationFrame(loop); app.classList.remove('typing'); app.innerHTML = html; window.scrollTo(0, 0);
  const h = app.querySelector('h1:not(.wm),.kick,.title,#wd,#cd,#lab');
  if (h) { h.tabIndex = -1; try { h.focus({ preventScroll: true }); } catch {} }
  if (after) after();
}
/* 빈 칸으로 누르면: 자리표시 글자만 바꾸지 않고 읽히는 안내를 단다 */
function nag(inp, msg) {
  inp.setAttribute('aria-invalid', 'true'); inp.focus();
  let e = document.getElementById(inp.id + '-err');
  if (!e) { e = document.createElement('p'); e.id = inp.id + '-err'; e.className = 'err'; e.setAttribute('role', 'status'); inp.after(e); inp.setAttribute('aria-describedby', e.id); }
  e.textContent = msg;
  inp.addEventListener('input', () => { inp.removeAttribute('aria-invalid'); e.textContent = ''; }, { once: true });
}
/* 키보드가 올라오면 아래 버튼이 가려지고, 받은 그림은 위로 밀려 안 보인다(그림을 보면서 적어야 하는데).
   적는 동안엔 그림을 남은 높이에 맞게 줄이고(.typing, --vvh), 키보드가 다 뜬 뒤 버튼을 화면 안으로. */
const fitH = () => { const vv = window.visualViewport; if (vv) document.documentElement.style.setProperty('--vvh', Math.round(vv.height) + 'px'); };
if (window.visualViewport) window.visualViewport.addEventListener('resize', fitH);
function keepVisible(inp, target) {
  const vv = window.visualViewport;
  inp.addEventListener('focus', () => {
    fitH(); app.classList.add('typing'); let done = false;
    const f = () => { if (done) return; done = true; if (vv) vv.removeEventListener('resize', f); fitH(); requestAnimationFrame(() => { if (target.isConnected) target.scrollIntoView({ block: 'nearest' }); }); };
    if (vv) vv.addEventListener('resize', f); setTimeout(f, 450);
  });
  inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp) app.classList.remove('typing'); }, 120));
}
const ANIMALS = ['너구리','펭귄','수달','고양이','햄스터','다람쥐','오리','알파카','판다','코알라','부엉이','고래','두더지','미어캣','카피바라','해달'];
/* 이름은 안 적어도 된다. 처음엔 동물 이름을 주고, 같은 판에 이미 있으면 다른 동물로 바꾼다. */
function myName(taken = []) {
  const n = store.get('name');
  if (n && !(store.get('autoName') && taken.includes(n))) return n;
  const pool = ANIMALS.filter((a) => !taken.includes(a)), from = pool.length ? pool : ANIMALS;
  const pick = from[Math.floor(Math.random() * from.length)];
  store.set('name', pick); store.set('autoName', '1'); return pick;
}
const nameChip = (n) => `<p class="namechip" id="nmbox"><span>이름 <b>${esc(n)}</b></span><button type="button" class="link" id="nmc">바꾸기</button></p>`;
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
  let from = fresh(Math.random() < 0.85 ? TWIST : SCENE); if (!from.length) from = fresh(TWIST);
  const w = from[Math.floor(Math.random() * from.length)];
  recent = [w, ...recent].slice(0, 40); return w;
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
  const my = quiz.mineList();
  show(`${top('', true)}
  <figure class="hero">
    <figcaption><b>이거 뭐로 보여?</b></figcaption>
    <div class="frame"><svg class="doodle" viewBox="20 24 166 166" aria-label="눈사람처럼 생긴 사람 그림">${DOODLE.map((d, i) => `<path pathLength="1" style="--i:${i}" d="${d}"/>`).join('')}</svg></div>
    <p class="ans"><span class="badge">정답</span>옆구리 시리다</p>
  </figure>
  <button class="btn" id="solo" type="button">그려서 친구한테 물어보기</button>
  <button class="txt" id="live" type="button">친구랑 지금 같이 하기 (${LIVE_MIN}~${MAX}명)</button>
  ${my.L.length ? `<button class="txt sub" id="my" type="button">내가 낸 문제 ${my.L.length}개 · 받은 답 ${my.n}개</button>` : ''}`, () => { loadKakao(); $('#solo').onclick = quizDraw; $('#live').onclick = newRoom; const b = $('#my'); if (b) b.onclick = () => { location.hash = '#my'; }; });
}

function start() {
  track('start-screen'); if (store.get('gotLink')) track('new-after-link');
  draw(rndWord(), (strokes, word, byHand) => { chain = { p: word, e: false, s: nowMin(), t: [{ n: myName(), g: '', m: 0, strokes }] }; afterTurn(byHand); }, true);
}

function received(code, anyway) {
  if (!anyway && turns.of(chain).length) { already(code); return; }
  const k = chain.t.length, prev = chain.t[k - 1];
  store.set('gotLink', '1');
  trackOnce('recv-' + (k + 1), code);
  if (chain.s) trackOnce('gap-' + gapBucket(nowMin() - chain.s - prev.m), code);
  show(`${topPlain(`${k + 1} / ${MAX}번째 차례`)}
  <p class="kick">${esc(prev.n)} 그림이 왔어</p>
  <figure class="rcv"><div class="frame"><canvas role="img" class="th" data-i="${k - 1}" aria-label="${esc(prev.n)}의 그림"></canvas></div></figure>
  <label class="vh" for="gs">뭐로 보여?</label><input type="text" id="gs" maxlength="16" enterkeyhint="go" placeholder="뭐로 보여? 정답 말고 보이는 대로">
  <button class="btn" id="go" type="button">이걸 그리기</button>
  ${nameChip(myName(chain.t.map((x) => x.n)))}`, () => {
    paintThumbs(); bindName(); keepVisible($('#gs'), $('#go'));
    const go = () => {
      const g = $('#gs').value.trim(); if (!g) { nag($('#gs'), '뭐로 보이는지 한 줄 적어 주세요'); return; }
      const n = myName(chain.t.map((x) => x.n));
      draw(g, (strokes, _w, byHand) => { chain.t.push({ n, g, m: chain.s ? nowMin() - chain.s : 0, strokes }); afterTurn(byHand); });
    };
    $('#go').onclick = go;
    $('#gs').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); go(); } });
  });
}

/* lim: 실시간 방에서는 화면이 뜨자마자 남은 시간(초)으로 시작한다. */
function draw(word, done, pickable, lim, lab, ref, leftFn) {
  /* 실시간 방이 그리기 직전에 꽂아 두는 알림: 획 수가 바뀔 때마다 부른다(친구 기다림 화면에 '그리는 중 · 획 n') */
  const ink = draw.ink || (() => {}); draw.ink = null;
  const total = lim || SEC;
  show(`<div class="wordrow"><div class="word" id="wd">${esc(word)}</div>${ref ? '<div class="frame sm refth"><canvas role="img" class="th" data-i="0" aria-label="따라 그릴 그림"></canvas></div>' : ''}${pickable ? '<div class="picks" id="picks"><button class="tool" id="re" type="button">다른 단어</button><button class="tool" id="own" type="button">직접 쓰기</button></div>' : ''}</div>
  <div class="timer"><div class="bar"><i id="tb"></i></div><span class="secs" id="ts">${Math.ceil(total)}</span></div>
  <div class="padwrap frame"><canvas class="pad" id="pad" aria-label="${esc(word)} 그리는 그림판"></canvas><p class="padhint" id="lab">${esc(lab || '말 그대로 그려도 돼요\n글씨만 빼고')}</p></div>
  <div class="tools"><button class="tool" id="undo" type="button">되돌리기</button><button class="tool" id="clr" type="button">지우기</button></div>
  <button class="btn" id="fin" type="button" disabled>다 그렸어</button>`, () => {
    let over = false, iv = 0;
    const lock = () => {
      const cw = $('#cw'); if (cw) { word = cw.value.trim() || word; cw.outerHTML = `<div class="word" id="wd">${esc(word)}</div>`; }
      const pk = $('#picks'); if (pk) pk.remove();
    };
    fitWord($('#wd'));
    if (ref) paintThumbs([{ strokes: ref }]);
    let started = false;
    const begin = () => {
      if (started) return; started = true;
      lock(); const t0 = performance.now(); $('.timer').classList.add('run');
      iv = setInterval(() => {
        let left = total - (performance.now() - t0) / 1000; if (leftFn) left = Math.min(left, leftFn() - 1);
        if (!$('#tb')) { clearInterval(iv); return; }
        $('#tb').style.width = cl(left / total) * 100 + '%'; $('#ts').textContent = Math.max(0, Math.ceil(left));
        if (left <= 0) finish(false);
      }, 100);
    };
    const P = pad($('#pad'), () => { const h = $('#lab'); if (h) h.classList.add('gone'); if (!over) $('#fin').disabled = false; begin(); });
    if (lim) begin();
    const empty = () => { if (!over) $('#fin').disabled = !P.strokes.length; ink(P.strokes.length); };
    $('#pad').addEventListener('pointerdown', empty); $('#undo').onclick = () => { P.undo(); empty(); }; $('#clr').onclick = () => { P.clear(); empty(); };
    ink(0);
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
  turns.mark(chain);
  if (chain.t.length >= MAX) { chain.e = true; track('end-' + MAX); }
  const code = await pack(chain);
  history.replaceState(null, '', '#g=' + code);
  if (chain.e) { ss.set('ended', code); reveal(); return; }
  ss.set('mine', code);
  passed(code, byHand && !TEST);
}

/* 공유 창이 없으면(카톡 안 등) 문구까지 같이 복사한다: 붙여 넣었을 때 무슨 링크인지 보이게. 돌려주는 값: 'shared' | 'abort' | 복사 성공 여부 */
async function shareLink(url, text, btn) {
  if (navigator.share) { try { await navigator.share({ title: '말되냐', text, url }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'abort'; } }
  return copy(`${text} ${url}`, btn);
}
const passMsg = (k) => `그림 넘어왔다 (${k + 1}/${MAX}번째) 먼저 누르는 사람이 이어 그리기! 앞 그림만 보고 20초`;
const shareHTML = (lab = '단톡방에 던지기') => `${navigator.share ? `<button class="btn" id="sh" type="button">${lab}</button><button class="txt" id="cp" type="button">링크만 복사</button>` : '<button class="btn" id="cp" type="button">문구랑 링크 복사</button>'}
  <p class="status" id="ps" role="status"></p>
  <input type="text" class="urlbox" id="urlbox" readonly hidden aria-label="판 링크">`;
const shareOne = (lab) => `<button class="btn" id="${navigator.share ? 'sh' : 'cp'}" type="button">${lab}</button>
  <p class="status" id="ps" role="status"></p>
  <input type="text" class="urlbox" id="urlbox" readonly hidden aria-label="링크">`;
function bindShare(url, msg, auto) {
  const sh = $('#sh'), ps = $('#ps');
  /* 공유 창이 없으면 복사한 뒤 할 일을 말해 준다. */
  const told = (ok) => { if (!ps) return; ps.textContent = ok ? (inApp === 'kakao' ? '문구랑 링크를 복사했어요. 단톡방이나 DM에 붙여 넣으면 돼요.' : '복사했어요. 단톡방이나 DM에 붙여 넣으면 돼요.') : '아래 글을 길게 눌러 복사한 뒤 단톡방에 붙여 넣어 주세요.'; };
  const cpy = async () => told(await copy(`${msg} ${url}`, $('#cp')));
  if (sh) sh.onclick = () => track('pass-share') || shareLink(url, msg, sh);
  if ($('#cp')) $('#cp').onclick = () => { track('pass-copy'); cpy(); };
  /* "다 그렸어"를 누른 손길이 아직 살아 있을 때 보내기 창을 바로 띄운다. 막히면 버튼이 그대로 있다. */
  if (auto) { track('pass-auto'); if (navigator.share) shareLink(url, msg, sh); else cpy(); }
}
function bindEnd(k) {
  const end = $('#end');
  if (end) end.onclick = async () => { track('end-' + k); chain.e = true; const c = await pack(chain); history.replaceState(null, '', '#g=' + c); ss.set('ended', c); reveal(); };
}
const endHTML = (k) => (k >= MIN_END ? '<button class="txt" id="end" type="button">여기서 끝내고 결과 보기</button><p class="hint c">아무도 안 이으면 나중에 이 링크로 끝내도 돼요.</p>' : '');
/* 몇 번 거쳤나: 같은 사람이 두 번 그린 판(3~5명 방)은 '6번', 아니면 '4명'. */
const hops = (names) => (new Set(names).size < names.length ? names.length + '번' : names.length + '명');
const byWho = (names) => { const k = new Set(names).size; return k < names.length ? `${k}명이 ${names.length}번` : `${names.length}명이`; };
/* 말 꼬리: 처음과 끝 사이에 거쳐 간 말들(못 낸 사람 때문에 같은 말이 이어지면 한 번만). */
const mids = (w0, t) => { const out = []; let pv = w0; for (const x of t.slice(1, -1)) { if (x.g && x.g !== pv) out.push(x.g); pv = x.g || pv; } return out; };
const trail = (ws) => (ws.length ? `<span class="tr">${ws.map((w) => `<span>→ ${esc(w)}</span>`).join(' ')} →</span>` : '');
/* 판 끝: 처음 말과 끝 말을 나란히. 결과 공개의 웃음 포인트. */
const punch = (w0, w1, n, hide, mid = []) => `<div class="punch" id="endl"${hide ? ' hidden' : ''}><p class="p0"><small>처음</small>${esc(w0)}</p>${trail(mid)}<p class="p1"><small>${n} 거치니까</small><b>${esc(w1)}</b></p></div>`;
const dotsHTML = (k) => `<div class="dots" aria-hidden="true">${Array.from({ length: MAX }, (_, i) => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</div>`;

/* 이미 그린 판이 다시 왔을 때: 다른 친구에게 넘기게. 폰 하나로 돌려 하는 경우를 위해 "그냥 그리기"는 남긴다. */
function already(code) {
  const k = chain.t.length, url = linkOf(code);
  track('already-' + k);
  show(`${topPlain(`${k} / ${MAX}`)}<h1>이 판엔 이미 그렸어요</h1>
  ${dotsHTML(k)}
  <p class="lead">다른 친구가 이어 그리게 단톡방에 다시 던져 주세요.</p>
  ${shareHTML()}
  ${endHTML(k)}
  <button class="txt" id="anyway" type="button">폰 하나로 돌려 하는 중이면 그냥 그리기</button>
  <p class="foot"><a href="${esc(HOME)}">처음으로</a></p>`, () => {
    bindShare(url, passMsg(k)); bindEnd(k);
    $('#anyway').onclick = () => { track('already-anyway'); received(code, true); };
  });
}
/* 복사: 클립보드 API가 막힌 앱 안 브라우저(카톡 등)를 위해 예전 방식(execCommand)으로 한 번 더. 둘 다 안 되면 글상자를 띄운다. */
function oldCopy(s) {
  const t = document.createElement('textarea'); t.value = s; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';
  document.body.appendChild(t); t.select(); t.setSelectionRange(0, s.length); let ok = false; try { ok = document.execCommand('copy'); } catch {} t.remove(); return ok;
}
async function copy(s, btn) {
  let ok = false;
  try { await navigator.clipboard.writeText(s); ok = true; } catch { ok = oldCopy(s); }
  if (ok) { if (btn) { const o = btn.textContent; btn.textContent = '복사했어요'; setTimeout(() => { if (btn.textContent === '복사했어요') btn.textContent = o; }, 1600); } return true; }
  const box = $('#urlbox'); if (box) { box.hidden = false; box.value = s; box.select(); } return false;
}
/* 카톡 공유(키가 있을 때만 SDK를 받는다). 누르는 순간 바로 보내야 해서 미리 받아 둔다. */
let kkLoad = null;
function loadKakao() {
  if (!KAKAO_KEY || kkLoad) return kkLoad;
  kkLoad = new Promise((res) => {
    const sc = document.createElement('script'); sc.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js';
    sc.integrity = 'sha384-DKYJZ8NLiK8MN4/C5P2dtSmLQ4KwPaoqAfyA/DfmEc1VDxu4yyC7wy6K1Hs90nka'; sc.crossOrigin = 'anonymous';
    sc.onload = () => { try { if (!window.Kakao.isInitialized()) window.Kakao.init(KAKAO_KEY); res(true); } catch { res(false); } };
    sc.onerror = () => res(false); document.head.appendChild(sc);
  });
  return kkLoad;
}
const kakaoOn = () => { try { return !!(window.Kakao && window.Kakao.isInitialized() && window.Kakao.Share); } catch { return false; } };
/* 방 초대 보내기. 카톡 SDK가 있으면 카톡 채팅방 고르기, 없으면 공유 창, 그것도 없으면 문구까지 복사. 돌려주는 값: 'kakao' | 'shared' | 'abort' | true(복사) | false */
async function invite(code, text, btn) {
  const url = HOME + '#r=' + code;
  if (kakaoOn()) {
    /* 카톡 링크는 # 뒤가 빠질 수 있어 방 번호를 ?r= 로 보낸다(route가 #r= 로 바꾼다) */
    const link = { mobileWebUrl: HOME + '?r=' + code, webUrl: HOME + '?r=' + code };
    try { window.Kakao.Share.sendDefault({ objectType: 'feed', content: { title: text, description: '앞사람 그림만 보고 맞혀서 이어 그리기. 로그인 없이 바로.', imageUrl: HOME.replace(/\/$/, '') + '/og.png', link }, buttons: [{ title: '같이 그리기', link }] }); return 'kakao'; } catch {}
  }
  return shareLink(url, text, btn);
}
const inviteLabel = (ok) => (ok ? '한 명 더 부르기' : kakaoOn() ? '카톡으로 친구 부르기' : navigator.share ? '톡방에 방 링크 보내기' : '방 링크 복사하기');

/* 기본은 단톡방에서 돌리기: 넘기기와 결과가 한 방에서 일어나야 중간 사람들도 결과를 본다. */
function passed(code, auto) {
  const k = chain.t.length, url = linkOf(code);
  show(`${top(`${k} / ${MAX}`)}<h1>넘길 차례</h1>
  ${dotsHTML(k)}
  <div class="mine"><div class="frame sm"><canvas role="img" class="th" data-i="${k - 1}" aria-label="방금 그린 그림"></canvas></div><p class="lead">먼저 누른 친구가 이 그림만 보고 이어 그려요. 결과도 그 방에.</p></div>
  ${shareHTML()}
  ${endHTML(k)}`, () => {
    paintThumbs(); bindShare(url, passMsg(k), auto); bindEnd(k);
  });
}


/* ---------- 그림 문제: 혼자 그려서 묻기 ----------
   같은 시간에 모일 필요가 없다. 한 장 그려 보내면, 받은 친구는 맞혀 보고 바로 정답을 본다. 그다음 자기 문제를 낸다.
   받은 친구가 '내 답 알려 주기'를 누르면 답장 링크(#a=)가 가고, 낸 사람 폰에서 그 답이 그림 밑에 쌓인다. */
const ASK = '이거 뭐로 보여? ㅋㅋ 20초 그림, 눌러서 맞혀 봐';
function quizDraw() {
  track('quiz-new'); if (store.get('gotLink')) track('quiz-new-after-link');
  draw(rndWord(), async (strokes, word, byHand) => {
    if (!strokes.length) { quizDraw(); return; }
    const q = { i: 'q' + rid(5), p: word, n: sayName(), o: '', strokes };
    const c = await packQ(q);
    quiz.mine(q.i, c, word);
    history.replaceState(null, '', '#q=' + c);
    quizMine(q, c, byHand && !TEST);
  }, true);
}
/* 내 문제: 보내기, 돌아온 답 */
function quizMine(q, c, auto, fresh) {
  const rec = quiz.get(q.i) || {}, ans = Array.isArray(rec.ans) ? rec.ans : [];
  track(fresh ? 'quiz-answers-open' : 'quiz-mine');
  show(`${top('')}<h1>${ans.length ? `${ans.length}명이 이렇게 봤어` : '다 그렸다'}</h1>
  <div class="mine${ans.length ? '' : ' big'}"><div class="frame sm"><canvas role="img" class="th" data-i="0" aria-label="내가 그린 그림"></canvas></div><p class="qp"><span>정답</span><b>${esc(q.p)}</b></p></div>
  ${ans.length ? `<ul class="said">${ans.map((a) => `<li${fresh && a.n === fresh.n && a.g === fresh.g ? ' class="new"' : ''}><small>${esc(a.n || '친구')}${hit(a.g, q.p) ? ` <span class="badge${hit(a.g, q.p) < 2 ? ' soft' : ''}">${hit(a.g, q.p) < 2 ? '거의' : '맞힘'}</span>` : ''}</small><b>“${esc(a.g)}”</b></li>`).join('')}</ul>` : ''}
  ${shareOne(ans.length ? '더 물어보기' : '친구한테 보내기')}
  <button class="txt" id="more" type="button">하나 더 그리기</button>
  ${quiz.mineList().L.length > 1 ? '<a class="txt sub" href="#my">내가 낸 문제 다 보기</a>' : ''}`, () => {
    paintThumbs([{ strokes: q.strokes }]);
    bindShare(QLINK(c), ASK, auto);
    $('#more').onclick = quizDraw;
  });
}
/* 초성: 한글 음절만 첫 자음으로, 나머지(띄어쓰기·영문)는 그대로 */
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const cho = (w) => [...String(w)].map((c) => { const k = c.charCodeAt(0) - 0xac00; return k >= 0 && k < 11172 ? CHO[Math.floor(k / 588)] : c; }).join('');
/* 내가 낸 문제 모아 보기: 답이 쌓이는 게 보이게(트리·케이크 롤링페이퍼처럼). 누르면 그 문제 화면. */
async function quizList() {
  const { L, n, ok } = quiz.mineList();
  if (!L.length) { home(); return; }
  track('quiz-list');
  const qs = await Promise.all(L.map((x) => unpackQ(x.c).catch(() => null)));
  const rows = L.map((x, k) => (qs[k] ? `<li role="button" tabindex="0" data-k="${k}" aria-label="${esc(x.p)} 문제 보기"><div class="frame sm"><canvas role="img" class="th" data-i="${k}" aria-label="내가 그린 그림"></canvas></div><p><small>${x.ans.length ? x.ans.slice(-3).map((y) => `${esc(y.n || '친구')} “${esc(y.g)}”`).join(' · ') : '아직 답 없음'}</small><b>${esc(x.p)}</b>${x.ans.length ? `<span class="lolc">답 ${x.ans.length}${x.ans.some((y) => hit(y.g, x.p)) ? ` · 맞힘 ${x.ans.filter((y) => hit(y.g, x.p)).length}` : ''}</span>` : ''}</p><i class="go" aria-hidden="true">›</i></li>` : '')).join('');
  show(`${top('')}<h1>내가 낸 문제</h1>
  <p class="how">${L.length}개 · 받은 답 ${n}개${n ? ` · 그중 맞힌 답 ${ok}개` : ''}</p>
  <ul class="ends">${rows}</ul>
  <button class="btn" id="mk" type="button">하나 더 그리기</button>`, () => {
    paintThumbs(qs.map((q) => ({ strokes: q ? q.strokes : [] })));
    const open = (k) => { history.replaceState(null, '', '#q=' + L[k].c); quizMine(qs[k], L[k].c); };
    app.querySelectorAll('.ends li').forEach((li) => { li.onclick = () => open(+li.dataset.k); li.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(+li.dataset.k); } }; });
    $('#mk').onclick = quizDraw;
  });
}
/* 받은 그림을 한 획씩 다시 그린다(친구가 그리는 걸 보는 맛) */
function replay(cv, strokes, ms = 1700) {
  const d = window.devicePixelRatio || 1, r = cv.getBoundingClientRect(), w = Math.max(60, Math.round((r.width || 300) * d));
  cv.width = cv.height = w;
  const ctx = cv.getContext('2d'), s = w * 0.88, total = npts(strokes), t0 = performance.now(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f = (now) => { if (!cv.isConnected) return; const k = still ? 1 : cl((now - t0) / ms); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, w); paint(ctx, strokes, (w - s) / 2, (w - s) / 2, s, total * k + 0.0001); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
/* 받은 문제: 보이는 대로 한 줄 → 정답 */
function quizGot(q, c) {
  const rec = quiz.get(q.i);
  if (rec && rec.mine && rec.c) { if (rec.c === c) quizMine(q, c); else unpackQ(rec.c).then((m) => quizMine(m, rec.c), () => {}); return; }
  if (rec && rec.g && !rec.mine) { quizAns(q, rec.g); return; }
  store.set('gotLink', '1'); trackOnce('quiz-open', q.i);
  show(`${top('')}
  <p class="kick">${esc(q.n || '친구')} 그림, 뭐로 보여?</p>
  <figure class="rcv"><div class="frame"><canvas role="img" class="th" id="qv" aria-label="친구가 그린 그림"></canvas></div></figure>
  <label class="vh" for="gs">뭐로 보여?</label><input type="text" id="gs" maxlength="16" enterkeyhint="go" autocomplete="off" placeholder="보이는 대로 한 줄">
  <button class="btn" id="go" type="button">정답 보기</button>
  <button class="txt" id="hn" type="button">초성 힌트</button>`, () => {
    replay($('#qv'), q.strokes); keepVisible($('#gs'), $('#go'));
    $('#hn').onclick = () => { track('quiz-hint'); const b = $('#hn'); b.outerHTML = `<p class="cho" aria-label="초성 힌트">${esc(cho(q.p))}</p>`; };
    const go = () => {
      const g = $('#gs').value.trim(); if (!g) { nag($('#gs'), '뭐로 보이는지 한 줄 적어 주세요'); return; }
      quiz.put(q.i, { g, r: rid(4), at: Date.now() }); track(['quiz-wrong', 'quiz-close', 'quiz-right'][hit(g, q.p)]); quizAns(q, g, true);
    };
    $('#go').onclick = go;
    $('#gs').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); go(); } });
  });
}
/* 정답: 네 눈엔 → (다른 친구 눈엔) → 정답. 그다음 할 일은 '나도 하나 내기' 하나 */
function quizAns(q, g) {
  const h = hit(g, q.p), other = q.o && nrm(q.o) !== nrm(q.p) && nrm(q.o) !== nrm(g) ? q.o : '';
  show(`${top('')}
  <figure class="rcv sm"><div class="frame"><canvas role="img" class="th" data-i="0" aria-label="친구가 그린 그림"></canvas></div></figure>
  <div class="punch qz"><p class="p0"><small>네 눈엔</small>${esc(g)}</p>${other ? `<p class="p0"><small>다른 친구 눈엔</small>${esc(other)}</p>` : ''}<p class="p1"><small>${['정답', '정답 · 거의 맞혔다', '정답 · 맞혔다'][h]}</small><b>${esc(q.p)}</b></p></div>
  ${nameChip(myName()).replace('class="namechip"', 'class="namechip tight"')}
  <button class="btn" id="rp" type="button">${q.n ? `${esc(q.n)}한테 내 답 보내기` : '내 답 보내기'}</button>
  <p class="status" id="ps" role="status"></p><input type="text" class="urlbox" id="urlbox" readonly hidden aria-label="답장 링크">
  <button class="txt" id="mk" type="button">나도 하나 내기</button>`, () => {
    paintThumbs([{ strokes: q.strokes }]); bindName();
    const rr = (quiz.get(q.i) || {}).r || rid(4);
    $('#mk').onclick = () => { track('quiz-make-after-answer'); quizDraw(); };
    $('#rp').onclick = async () => {
      track('quiz-reply');
      /* 단톡방에 올라가도 정답이 안 새게: 맞혔으면 답 대신 '맞힘'만 쓴다 */
      const say = h === 2 ? '네 그림 한 번에 맞힘 ㅋ' : h ? '네 그림 거의 맞힘 ㅋㅋ' : `네 그림 난 “${g}”${ro(g).slice(g.length)} 봤다 ㅋㅋ`;
      const a = await packA({ i: q.i, g, n: myName(), p: q.p, r: rr });
      const r = await shareLink(ALINK(a), say, $('#rp'));
      if (r === true) $('#ps').textContent = '복사했어요. 그림이 올라온 톡방에 붙여 넣어 주세요.';
      else if (r === false) $('#ps').textContent = '아래 글을 길게 눌러 복사해서 그림이 올라온 톡방에 붙여 넣어 주세요.';
    };
  });
}
async function quizReply(a) {
  const rec = quiz.get(a.i);
  if (rec && rec.mine && rec.c) {
    const ans = Array.isArray(rec.ans) ? rec.ans : [];
    if (!ans.some((x) => (a.r && x.r ? x.r === a.r : x.n === a.n && x.g === a.g))) { ans.push({ n: a.n, g: a.g, r: a.r }); quiz.put(a.i, { ans: ans.slice(-30) }); track('quiz-answer-in'); }
    try { const q = await unpackQ(rec.c); history.replaceState(null, '', '#q=' + rec.c); quizMine(q, rec.c, false, a); return; } catch {}
  }
  /* 단톡방에 올라온 남의 답장을 연 친구에겐 정답을 안 보인다(아직 안 맞혔을 수 있다). 이미 맞힌 사람만 정답까지. */
  trackOnce('quiz-answer-elsewhere', a.i + a.n);
  const seen = rec && rec.g, h = a.p ? hit(a.g, a.p) : 0, hide = h && !seen;
  show(`${top('')}<p class="kick">${esc(a.n || '친구')}의 답</p>
  <div class="punch qz"><p class="p1"><small>이 그림을</small><b>${hide ? (h === 2 ? '맞혔대요' : '거의 맞혔대요') : `“${esc(a.g)}”`}</b></p>${seen && a.p ? `<p class="p0 after"><small>정답</small>${esc(a.p)}</p>` : ''}</div>
  ${seen ? '' : '<p class="hint c">그림은 톡방 위쪽에 올라온 링크에 있어요. 먼저 맞혀 봐요.</p>'}
  <button class="btn" id="mk" type="button">나도 그려서 물어보기</button>`, () => { $('#mk').onclick = quizDraw; });
}

/* ---------- 결과 ---------- */
const TPL = [['반전 한 컷', '그릴 말 → 첫 그림 → 꺾인 그림'], ['원래 뭐였게?', '꺾인 그림 먼저, 정답은 나중에'], ['웹툰 스크롤', '위에서 아래로 내려 읽다가 꺾인 칸에서 멈춤']];
function reveal() {
  const n = chain.t.length, W = [chain.p, ...chain.t.slice(1).map((x) => x.g)], NM = chain.t.map((x) => x.n), HP = hops(NM);
  let j = twistAt(W), tpl = 1, made = null, gen = 0, vurl = '';
  /* 주소 끝 .숫자: 카톡에서 사파리·크롬으로 나갈 때 고른 반전을 들고 간다(한 장씩 넘기기 없이 바로 영상) */
  const hm = location.hash.match(/^#g=([A-Za-z0-9_-]+)(?:\.(\d))?$/), cur = hm ? hm[1] : '', vj = hm && hm[2] != null ? +hm[2] : -1;
  if (vj >= 1 && vj < n) j = vj;
  if (vj >= 0) { ss.set('ended', cur); history.replaceState(null, '', location.pathname + location.search + '#g=' + cur); }
  /* 방에서 '제일 웃긴 순간'으로 왔으면 그 장을 반전으로 */
  const tw = (ss.get('twist') || '').split('|'); if (tw[0] === cur && +tw[1] >= 1 && +tw[1] < n) j = +tw[1];
  const mine = ss.get('ended') === cur, resText = `결과 나왔다 ㅋㅋ ${W[0]} → ${W[n - 1]} (${HP}) 눌러서 봐`;
  const PRI = mine ? 'btn' : 'btn ghost';
  /* 실시간 방에서 영상을 만들러 왔으면 방으로 돌아갈 길을 남긴다. */
  const bk = (ss.get('backRoom') || '').split('|'), back = bk[1] === cur ? bk[0] : '';
  /* 결과 링크를 받은 친구는 영상 도구보다 "어떻게 변했나"가 먼저: 실시간 방처럼 한 장씩 넘겨 본다. 한 번 다 본 판은 바로 펼친다. */
  const flip = !mine && !back && n > 1 && !seen.has(chain);
  /* 그린 순서는 웹툰처럼 세로로: 칸 → 여백(다음 사람이 읽은 말) → 칸. 영상에 쓰는 반전 칸에 "여기서 꺾임". */
  const steps = chain.t.map((x, i) => `<div class="step" data-k="${i}"${flip && i > 0 ? ' hidden' : ''}>${i === 0 ? '' : `<div class="gut"><p><small>${esc(jo(x.n, '이', '가'))} 보기엔</small><b>“${esc(x.g)}”</b></p><button class="pick" type="button" data-j="${i}" aria-pressed="${i === j}" aria-label="“${esc(x.g)}”에서 꺾인 걸로 영상 만들기">이 반전으로</button></div>`}
    <figure class="panel"><div class="frame"><canvas role="img" class="th" data-i="${i}" aria-label="${esc(x.n)}의 그림"></canvas><span class="badge twist" data-p="${i}"${i === j && i > 0 ? '' : ' hidden'}>여기서 꺾임</span><span class="who"><b>${String(i + 1).padStart(2, '0')}</b>${esc(x.n)}</span></div></figure></div>`).join('');
  const tellBtn = (cls) => (mine ? `<button class="${cls}" id="tell" type="button">같이 한 단톡방에 결과 올리기</button>` : '');
  const album = `<section class="album start${flip ? ' flipping' : ''}">${flip ? '' : `<h2>그린 순서<span>${HP}</span></h2>`}<div class="toon${flip ? ' rv' : ''}"><p class="gut first"><span><small>${flip ? `${esc(jo(chain.t[0].n, '이', '가'))} 받은 ` : ''}제시어</small><b>${esc(W[0])}</b></span></p>${steps}<p class="gut end" id="endl"${flip ? ' hidden' : ''}><b>${HP} 거치니까 이렇게 됨</b></p></div></section>`;
  const fbar = flip ? `<div class="livebar" id="fbar"><div class="lrow"><button class="btn" id="fnx" type="button">다음 장 · 2 / ${n}</button></div><button class="txt" id="fall" type="button">끝까지 한 번에</button></div>` : '';
  show(`${top(`결과 · ${HP}`)}
  ${flip ? `<p class="kick">${byWho(NM)} 이어 그린 결과</p>${album}${fbar}<div id="after" hidden>` : ''}
  <p class="title"><span>${esc(jo(W[0], '이', '가'))} ${HP} 거치니까</span>${trail(mids(W[0], chain.t))}<b>${esc(W[n - 1])}</b></p>
  ${mine ? (n > 1 ? '' : tellBtn('btn')) : '<button class="btn" id="new" type="button">나도 하나 그려서 물어보기</button>'}
  ${n > 1 ? `<div id="vid">
    <canvas role="img" class="stage" id="stage" width="540" height="960" aria-label="영상 미리보기: ${esc(W[0])}에서 ${esc(W[n - 1])}까지"></canvas>
    ${inApp ? `<div class="warn">${inApp === 'kakao' ? '카톡' : '인스타'} 안에서는 영상 저장이 안 될 수 있어요.${inApp === 'kakao' ? `<button class="btn ghost" id="ext" type="button">사파리·크롬으로 열어서 저장</button>` : ' 오른쪽 위 메뉴에서 "브라우저로 열기"를 눌러 주세요.'}</div>` : ''}
    <button class="${PRI}" id="sv" type="button" disabled>영상 만드는 중…</button>
    ${tellBtn('txt')}
    <a class="txt" id="dl" href="#" hidden>파일로 저장</a>
    <p class="status" id="st" role="status"></p>
    <details class="more"><summary>영상 형식 · 캡션</summary>
      <div class="chips" role="group" aria-label="영상 형식">${[1, 0, 2].map((i) => `<button class="chip" type="button" data-t="${i}" aria-pressed="${i === tpl}">${TPL[i][0]}</button>`).join('')}</div>
      <p class="hint" id="tdesc">${TPL[tpl][1]}</p>
      <p class="hint">아래 그림에서 "이 반전으로"를 누르면 꺾인 곳이 바뀌어요.</p>
      <p class="storyrow"><span id="caph"></span><button class="mini" id="cc" type="button">캡션 복사</button></p>
      <p class="storyrow"><span>스토리 링크 스티커엔 이 판 그림 문제 링크</span><button class="mini" id="lk" type="button">링크 복사</button></p>
      <input type="text" class="urlbox" id="urlbox" readonly hidden aria-label="복사할 글">
    </details></div>` : ''}
  ${back ? `<a class="btn ghost" href="#r=${esc(back)}">방으로 돌아가기</a>` : ''}
  ${flip ? '' : album}
  ${back || mine ? '' : '<button class="txt" id="res" type="button">결과 링크 보내기</button>'}
  ${flip ? '</div>' : ''}`, () => {
    paintThumbs();
    if (inApp) track('inapp-' + inApp);
    const ext = $('#ext'); if (ext) ext.onclick = () => {
      track('ext-open'); location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(HOME + '#g=' + cur + '.' + j);
      /* 2초 뒤에도 이 화면이 그대로면 안 열린 것: 메뉴로 여는 길을 말한다 */
      setTimeout(() => { if (document.visibilityState === 'visible' && $('#st')) { track('ext-stuck'); $('#st').textContent = '안 열리면 카톡 화면의 ⋯ 메뉴에서 "다른 브라우저로 열기"를 눌러 주세요.'; } }, 2000);
    };
    const res = $('#res'); if (res) res.onclick = () => track('result-share') || shareLink(location.href, resText, res);
    const tell = $('#tell'); if (tell) tell.onclick = async () => { track('result-tell'); await shareLink(location.href, resText, tell); tell.textContent = '다른 방에도 올리기'; };
    const nw = $('#new'); if (nw) nw.onclick = () => { track('new-from-result'); quizDraw(); };
    if (n < 2) return;
    const stage = $('#stage'), sctx = stage.getContext('2d'); let t0 = performance.now(), render = scene(chain, j, tpl);
    const cap = () => (tpl === 1 ? '이게 원래 뭐였게? 댓글로 맞혀 봐 ㅋㅋ' : tpl === 2 ? `${jo(W[0], '이', '가')} ${HP} 거치니까 ${W[n - 1]} 됨 ㅋㅋ` : `${jo(wordAt(W, j - 1), '이', '가')} ${W[j]} 됨 ㅋㅋ 너도 이어그려 봐`) + ` #말되냐 #이어그리기 ${SHORT}`;
    /* 공유 창을 띄우기 전에 기다리지 않고 복사한다. 복사가 안 되면 아래 칸에 링크를 보인다. */
    const quiet = (t, msg) => {
      const fail = () => { if (oldCopy(t)) { st.textContent = msg; return; } st.textContent = '복사가 안 됐어요. 아래 링크를 길게 눌러 복사해 주세요.'; const b = $('#urlbox'); if (b) { b.hidden = false; b.value = t; } };
      try { navigator.clipboard.writeText(t).then(() => (st.textContent = msg), fail); } catch { fail(); }
    };
    /* 스토리 링크: 영상에 안 나온 그림 한 장으로 만든 그림 문제. 영상을 본 친구가 링크를 누르면 혼자서 바로 맞혀 보고 자기 문제를 낸다.
       영상에 나온 그림은 답이 이미 보였으니 피한다. 그런 그림이 없으면 첫 화면 주소. */
    let sq = null, sc = '';
    const storyQ = () => {
      if (tpl === 2) return null; /* 웹툰 스크롤은 모든 칸과 읽은 말이 영상에 나온다 */
      const a = Math.max(0, j - 1), skip = new Set([0, a, j, n - 1]), cand = [];
      for (let i = 1; i < n - 1; i++) if (!skip.has(i) && W[i] !== UNK && chain.t[i].strokes.length) cand.push(i);
      const i = cand.find((x) => turned(W, x + 1)) ?? cand[0]; if (i == null) return null;
      return { i: 'q' + rid(5), p: wordAt(W, i), n: '', o: turned(W, i + 1) ? W[i + 1] : '', strokes: chain.t[i].strokes };
    };
    const storyLink = () => { if (!sq) return HOME; quiz.mine(sq.i, sc, sq.p); return QLINK(sc); };
    const sv = $('#sv'), dl = $('#dl'), st = $('#st');
    /* 결과가 열리면 영상을 미리 만들어 둔다. 형식이나 반전을 바꾸면 하던 걸 버리고 다시 만든다. */
    async function prepare() {
      const my = ++gen; made = null;
      if (vurl) { URL.revokeObjectURL(vurl); vurl = ''; }
      sv.hidden = false; sv.disabled = true; sv.textContent = '영상 만드는 중…'; dl.hidden = true; dl.className = 'txt'; dl.textContent = '파일로 저장'; st.textContent = '';
      $('#caph').textContent = `캡션: ${cap()}`;
      sq = storyQ(); sc = ''; if (sq) packQ(sq).then((c) => { if (my === gen) sc = c; else return; if (!sc) sq = null; });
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
        if (navigator.canShare && navigator.canShare({ files: [made] })) { sv.disabled = false; sv.textContent = '스토리·릴스로 보내기'; dl.hidden = false; }
        else { track('video-noshare'); sv.hidden = true; dl.hidden = false; dl.className = inApp === 'kakao' ? 'txt' : PRI; dl.textContent = '영상 저장'; const ex = $('#ext'); if (ex) ex.className = PRI; }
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
      /* 아이폰은 글을 같이 넘기면 파일이 빠질 수 있다(WebKit 251500): 파일만 넘기고, 스토리 링크는 미리 복사해 둔다 */
      track('video-share'); const L = sc ? storyLink() : HOME;
      quiet(L, sc ? '그림 문제 링크를 복사했어요. 스토리에 올리면 링크 스티커에 붙여 넣어요.' : '주소를 복사했어요. 스토리에 올리면 링크 스티커에 붙여 넣어요.');
      try { await navigator.share({ files: [made] }); track('video-share-done'); } catch {}
    };
    dl.addEventListener('click', () => { track('video-save'); quiet(sc ? storyLink() : HOME, '저장한 뒤 스토리에 올리면, 복사된 링크를 링크 스티커에 붙여 넣어요.'); });
    $('#cc').onclick = () => { track('caption-copy'); copy(cap(), $('#cc')); };
    $('#lk').onclick = () => { track('story-link-copy'); copy(sc ? storyLink() : HOME, $('#lk')); };
    const reset = () => { render = scene(chain, j, tpl); t0 = performance.now(); prepare(); };
    app.querySelectorAll('.pick').forEach((b) => b.onclick = () => { track('pick'); j = +b.dataset.j; app.querySelectorAll('.pick').forEach((x) => x.setAttribute('aria-pressed', x === b)); app.querySelectorAll('.twist').forEach((x) => (x.hidden = +x.dataset.p !== j)); reset(); $('#vid').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); });
    app.querySelectorAll('.chip').forEach((b) => b.onclick = () => { tpl = +b.dataset.t; app.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#tdesc').textContent = TPL[tpl][1]; reset(); });
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = (now) => { render(sctx, still ? 6500 : (now - t0) % T); if (!still) loop = requestAnimationFrame(tick); };
    if (!flip) { loop = requestAnimationFrame(tick); prepare(); return; }
    /* 한 장씩 넘기기: 다 보면 제목·나도 해 보기·영상이 아래에 열리고, 그때부터 영상을 만든다(넘기는 동안 버벅이지 않게). */
    let k = 0;
    const open = (to) => {
      k = Math.min(n - 1, to);
      app.querySelectorAll('.step').forEach((el) => (el.hidden = +el.dataset.k > k));
      paintThumbs();
      const last = app.querySelector(`.step[data-k="${k}"]`);
      if (k < n - 1) { $('#fnx').textContent = `다음 장 · ${k + 2} / ${n}`; if (last) last.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); return; }
      /* 끝 장면은 큰 제목("○○가 n명 거치니까 / △△")이 맡는다 */
      $('#fbar').remove(); $('#after').hidden = false;
      app.querySelector('.album').classList.remove('flipping');
      seen.add(chain); track('flip-done');
      if (last) last.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
      t0 = performance.now(); loop = requestAnimationFrame(tick); prepare();
    };
    let at = 0;
    $('#fnx').onclick = () => { if (Date.now() - at < 300) return; at = Date.now(); open(k + 1); };
    $('#fall').onclick = () => { track('flip-all'); open(n - 1); };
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
  const a = j - 1, b = j, Wa = wordAt(Wd, a), INK = '#0a0a0a', MUTE = '#6b6b6b', LINE = '#e3e3e3';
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
      if (t < 800) { head(a === 0 ? '제시어' : by(a, '읽은 말')); cap('이걸 그리면?'); frame(t, { word: Wa }); }
      else if (t < 2900) { head(by(a, '그림')); cap(Wa); frame(t, { i: a, pr: p(t, 800, 2700) }); }
      else if (t < 3700) { head(`다음 차례 · ${N[b]}`); cap('다음 사람 눈엔?'); frame(t, { word: `“${Wd[b]}”`, punch: 2900 }); }
      else if (t < 6800) { head(by(b, '그림')); cap(`${Wa} → ${Wd[b]}`, 24); frame(t, { i: b, pr: p(t, 3700, 5600), tag: t >= 5900 ? '말 됨' : null, tagRight: true, punch: 5900 }); }
      else endCard(t, a, b, Wa, Wd[b]);
    },
    /* 원래 뭐였게?: 꺾인 그림을 첫 프레임부터 보여 주고 3초 세며 댓글로 맞히게 한 뒤 정답, 두 장 나란히 */
    (t) => {
      if (t < 3600) { head(`${byWho(N)} 이어 그림`); cap('이게 원래 뭐였게?'); frame(t, { i: b }); if (t >= 1000) count(t, 1000); }
      else if (t < 5800) { head(a === 0 ? '제시어' : by(a, '읽은 말')); cap(`정답: ${Wa}`); frame(t, { i: a, pr: p(t, 3600, 4800), punch: 3600 }); }
      else if (t < 6800) { head(`${byWho(N)} 이어 그림`); cap(`${Wa} → ${Wd[b]}`, 22); pair(t, a, b, Wa, Wd[b], 5800); sub(`${jo(N[b], '은', '는')} 이걸 ‘${Wd[b]}’로 읽음`); }
      else endCard(t, a, b, Wa, Wd[b]);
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
      txt(`${Wd[0]}, ${hops(N)} 거치면?`, 20, y(22), 24, HEAVY, INK, 230, 'left', 14);
      for (let i = 0; i < n; i++) {
        const py = y(at(i)); if (py > SAFE[1] || py + H + G < 88) continue;
        const twist = i === b && t >= 2150;
        frame(t, { box: { x: 20, y: py, w: 230, h: H }, i, label: `${String(i + 1).padStart(2, '0')} ${N[i]}`, tag: twist ? '여기서 꺾임' : null, punch: i === b ? 2150 : null });
        if (i < n - 1) { txt('다음 사람 눈엔', 20, py + H + 28, 11, MED, MUTE, 230, 'left', 9); txt(`“${Wd[i + 1]}”`, 20, py + H + 54, 20, HEAVY, INK, 230, 'left', 12); }
        else txt(`${hops(N)} 거치니까 이렇게 됨`, 20, py + H + 26, 15, HEAVY, INK, 230, 'left', 11);
      }
      /* 창 위아래 가장자리는 흰색으로 흐리게: 칸이 잘리지 않고 스크롤되어 들어오고 나가는 느낌 */
      if (sc > 0) { const g = X.createLinearGradient(0, 88, 0, 102); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = g; X.fillRect(0, 88, 270, 14); }
      { const g = X.createLinearGradient(0, SAFE[1] - 14, 0, SAFE[1]); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, '#fff'); X.fillStyle = g; X.fillRect(0, SAFE[1] - 14, 270, 14); }
      X.restore();
    },
  ];
  const render = (ctx, t) => { X = ctx; const K = ctx.canvas.width / 270; ctx.setTransform(K, 0, 0, K, 0, 0); ctx.globalAlpha = 1; bg(t); fill[tpl](t); ctx.setTransform(1, 0, 0, 1, 0, 0); };
  /* 캔버스 글자는 한글 글꼴 조각을 스스로 받지 않는다. 쓸 글자를 미리 받아 둔다. */
  const all = [...Wd, ...N, SHORT, '말되냐 말 됨 이게 원래 뭐였게? 정답: 이걸 그리면? 다음 사람 눈엔? 다음 차례 · 읽은 말 그림 제시어 명이 번 이어 그림 거치면? 거치니까 이렇게 됨 거침 여기서 꺾임 앞 그림만 보고 20초 안에 이어 그리기 은는이가 이걸 로 읽음 0123456789/,→“”‘’'].join(' ');
  render.fonts = document.fonts ? Promise.all([HEAVY, BOLD, MED].map((f) => document.fonts.load(f(20), all))).catch(() => {}) : Promise.resolve();
  return render;
}

/* 영상 만들기.
   되는 브라우저에선 화면을 한 장씩 그려 바로 MP4(H.264)로 묶는다(WebCodecs + Mediabunny): 8초를 실제로 기다리지 않고, 늘 mp4가 나온다.
   안 되면(인코더 없음, 받기 실패, 중간 오류, 25초 넘게 걸림) 예전처럼 화면을 실제로 녹화한다(recordLive). */
const FPS = 30;
async function recordFast(render, prog, stale) {
  if (!window.VideoEncoder || TEST && Q.get('live')) return null;
  const mb = await import(new URL('vendor/mediabunny-mp4.mjs?v=31', HOME).href);
  if (!(await mb.canEncodeVideo('avc', { width: 720, height: 1280, bitrate: 5e6 }))) return null;
  if (document.fonts) await document.fonts.ready;
  if (render.fonts) await render.fonts;
  const cv = document.createElement('canvas'); cv.width = 720; cv.height = 1280;
  const ctx = cv.getContext('2d'), n = Math.round((T + 700) / 1000 * FPS);
  const out = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new mb.BufferTarget() });
  const src = new mb.CanvasSource(cv, { codec: 'avc', bitrate: 5e6, keyFrameInterval: 1 });
  out.addVideoTrack(src, { frameRate: FPS });
  await out.start();
  for (let i = 0; i < n; i++) {
    if (stale()) { try { await out.cancel(); } catch {} throw new Error('aborted'); }
    render(ctx, Math.min(i * 1000 / FPS, T - 1));
    await src.add(i / FPS, 1 / FPS);
    if (i % 6 === 5) { prog(i / n); await new Promise((r) => setTimeout(r)); }
  }
  await out.finalize();
  if (!out.target.buffer || !out.target.buffer.byteLength) throw new Error('empty');
  return new Blob([out.target.buffer], { type: 'video/mp4' });
}
async function record(render, prog, stale = () => false) {
  let dead = false, timer;
  try {
    const fast = recordFast(render, prog, () => dead || stale());
    fast.catch(() => {});
    const blob = await Promise.race([fast, new Promise((r) => { timer = setTimeout(() => r('slow'), 25000); })]);
    if (blob && blob !== 'slow') { track('video-fast'); return blob; }
    dead = true;
  } catch (e) { dead = true; if (e.message === 'aborted') throw e; }
  finally { clearTimeout(timer); }
  if (stale()) throw new Error('aborted');
  track('video-live');
  return recordLive(render, prog, stale);
}
async function recordLive(render, prog, stale = () => false) {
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
/* ---------- 실시간 방 ----------
   우리 서버는 없다. 공개 MQTT 중계를 빌려 방 안의 폰 하나(진행 폰)가 판을 들고, 나머지는 그 폰에 그림을 보낸다.
   방 주소 #r=<중계 번호 1자리><방 이름>. 그림은 중계를 지나가기만 하고 어디에도 남기지 않는다(retain 안 씀). */
const TITLE0 = document.title;
/* 두 중계에 동시에 붙는다(test.mosquitto.org는 2026-12-17에 14번 중 14번 안 붙어서 뺐다). */
const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
/* 3~5명 방은 판 길이 6이라 한 바퀴를 넘긴다. 처음 그린 사람(정답을 아는 사람)에게는 자기 판이 다시 안 가게 바퀴마다 옮기는 칸 수를 정해 둔다.
   바퀴마다 '판 c → c+옮김' 이라 모두가 한 판씩 받는다. 6명부터는 0,1,2,… 그대로. 진행 폰이 상태에 실어 보낸다(of). */
const ROT = { 3: [0, 1, 2, 1, 2, 1], 4: [0, 1, 2, 3, 1, 2], 5: [0, 1, 2, 3, 4, 2] };
const offOf = (o, r) => (Array.isArray(o) && Number.isInteger(o[r]) ? o[r] : r);
const LAST = (TEST && +Q.get('last')) || 12000, LIVE_MIN = 2, GUESS = (TEST && +Q.get('guess')) || 20, GRACE = 2500, PRE = 3, RMAX = 6;
/* 판 길이는 최소 6: 3~5명이면 한 바퀴를 넘겨 더 돈다(짧으면 말이 꼬일 틈이 없다). 시험에선 ?len=으로 줄인다. */
const LEN_MIN = (TEST && +Q.get('len')) || 6;
const te = new TextEncoder(), td = new TextDecoder();
const cat = (...ps) => { let n = 0; for (const x of ps) n += x.length; const u = new Uint8Array(n); let o = 0; for (const x of ps) { u.set(x, o); o += x.length; } return u; };
const rid = (n = 8) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b & 31]).join('');
async function zip(o) {
  const raw = te.encode(JSON.stringify(o));
  return window.CompressionStream ? cat(new Uint8Array([0x7a]), await pipe(raw, new CompressionStream('deflate-raw'))) : raw;
}
async function unzip(b) { return JSON.parse(td.decode(b[0] === 0x7a ? await pipe(b.subarray(1), new DecompressionStream('deflate-raw')) : b)); }

/* MQTT 3.1.1 중 꼭 필요한 것만: 접속, 구독, QoS0 발행, 핑. 끊기면 다시 잇는다. */
function mqtt(url, subs, onMsg, onUp, onDown) {
  let ws = null, buf = new Uint8Array(0), alive = true, ping = 0, retry = 0, up = false, timer = 0, wd = 0, rx = Date.now();
  const str = (x) => { const b = te.encode(x); return cat(new Uint8Array([b.length >> 8, b.length & 255]), b); };
  const rl = (n) => { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n) d |= 128; o.push(d); } while (n); return new Uint8Array(o); };
  const pk = (h, body) => cat(new Uint8Array([h]), rl(body.length), body);
  function open() {
    clearTimeout(timer);
    if (!alive || (ws && ws.readyState <= 1)) return;
    let s; try { s = ws = new WebSocket(url, ['mqtt']); } catch { later(); return; }
    /* 처리기는 자기 소켓 것만: 닫히는 중인 옛 소켓이 새 소켓의 핑·상태를 지우지 않게 */
    s.binaryType = 'arraybuffer'; buf = new Uint8Array(0); rx = Date.now();
    /* 걸었는데 5초 안에 구독까지 안 끝나면(중계가 대답 없음) 끊고 다시 건다 */
    clearTimeout(wd); wd = setTimeout(() => { if (ws !== s || up) return; ws = null; clearInterval(ping); try { s.close(); } catch {} later(); }, 5000);
    s.onopen = () => { if (ws === s) s.send(pk(0x10, cat(str('MQTT'), new Uint8Array([4, 2, 0, 30]), str('md' + rid(10))))); };
    s.onmessage = (e) => { if (ws !== s) return; rx = Date.now(); buf = cat(buf, new Uint8Array(e.data)); parse(); };
    s.onclose = () => { if (ws !== s) return; clearInterval(ping); if (up) { up = false; if (onDown) onDown(); } later(); };
    s.onerror = () => { try { s.close(); } catch {} };
  }
  function later() { if (alive) timer = setTimeout(open, Math.min(6000, 400 * 2 ** retry++)); }
  function parse() {
    while (buf.length >= 2) {
      let mul = 1, len = 0, i = 1, d;
      do { if (i >= buf.length) return; d = buf[i++]; len += (d & 127) * mul; mul *= 128; } while (d & 128);
      if (buf.length < i + len) return;
      const h = buf[0], body = buf.slice(i, i + len); buf = buf.slice(i + len);
      const type = h >> 4;
      if (type === 2) {
        if (body[1] !== 0) { ws.close(); return; }
        retry = 0;
        ws.send(pk(0x82, cat(new Uint8Array([0, 1]), ...subs.map((t) => cat(str(t), new Uint8Array([0]))))));
        /* 10초마다 핑. 25초 동안 아무것도 안 오면(망 전환, 백그라운드 뒤) 열린 척하는 소켓을 닫고 다시 잇는다. */
        clearInterval(ping);
        ping = setInterval(() => { if (Date.now() - rx > 25000) { try { ws.close(); } catch {} return; } try { ws.send(new Uint8Array([0xc0, 0])); } catch {} }, 10000);
      } else if (type === 9) { up = true; clearTimeout(wd); if (onUp) onUp(); }
      else if (type === 3) { const tl = (body[0] << 8) | body[1]; let off = 2 + tl; if ((h >> 1) & 3) off += 2; onMsg(td.decode(body.subarray(2, 2 + tl)), body.slice(off)); }
    }
  }
  open();
  return {
    pub(topic, bytes) { if (!up) return false; try { ws.send(pk(0x30, cat(str(topic), bytes))); return true; } catch { return false; } },
    get up() { return up; },
    kick() { retry = 0; if (ws && ws.readyState === 1 && Date.now() - rx > 15000) { const old = ws; ws = null; clearInterval(ping); if (up) { up = false; if (onDown) onDown(); } try { old.close(); } catch {} } open(); },
    close() { alive = false; clearTimeout(timer); clearTimeout(wd); clearInterval(ping); try { ws.send(new Uint8Array([0xe0, 0])); ws.close(); } catch {} },
  };
}

/* 중계 하나가 죽어도 이미 보낸 초대 링크로 만나야 한다: 모든 중계에 같이 붙어 같은 말을 양쪽에 보내고, 두 번 온 말은 번호(앞 8바이트)로 한 번만 받는다. */
function relay(urls, subs, onMsg, onUp, onDown) {
  const got = new Set(), any = () => cs.some((c) => c.up);
  const cs = urls.map((u) => mqtt(u, subs, (t, b) => {
    if (b.length < 9) return; const id = String.fromCharCode(...b.subarray(0, 8)); if (got.has(id)) return;
    got.add(id); if (got.size > 600) got.delete(got.values().next().value);
    onMsg(t, b.slice(8));
  }, () => onUp(cs.filter((c) => c.up).length === 1), () => { if (!any()) onDown(); }));
  return {
    pub(topic, bytes) { const m = cat(crypto.getRandomValues(new Uint8Array(8)), bytes); return cs.map((c) => c.pub(topic, m)).some(Boolean); },
    get up() { return any(); }, kick() { cs.forEach((c) => c.kick()); }, close() { cs.forEach((c) => c.close()); },
  };
}

let room = null;
function leaveRoom() { if (room) { room.end(); room = null; } }
const toChain = (c) => ({ p: c.p, e: true, s: nowMin(), t: c.t.map((x) => ({ n: x.n, g: x.g, m: 0, strokes: decS(x.s) })) });

function newRoom() {
  track('live-new');
  const code = '0' + rid(8), me = rid(6);
  /* '친구들이랑 지금 하기'를 누른 그 손길로 바로 초대를 보낸다(카톡이면 문구가 복사돼 있다). 방은 그사이 열린다. */
  invite(code, '말되냐 방 열었다 ㅋㅋ 눌러서 같이 그리자').then((r) => { ss.set('invited:' + code, String(r)); if (room && room.code === code) room.invited(r); });
  /* 지난 방 기록은 새 방을 열 때 지운다(localStorage가 쌓이지 않게) */
  try { Object.keys(localStorage).filter((k) => /^(room|me|host):/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch {}
  store.set('me:' + code, me); ss.set('fresh:' + code, me);
  location.hash = '#r=' + code;
}

/* 방장은 없다. 방에 있는 폰 하나가 말없이 판을 들고(진행 폰) 나머지에게 상태를 보낸다.
   모두가 판 전체와 이번 바퀴에 낸 그림을 받아 두므로, 진행 폰이 나가면 다음 폰이 몇 초 안에 이어받는다.
   시작·한 판 더는 누구나 누른다. 아무도 없는 방에 들어오면 그 폰이 판을 든다(이 폰에 남은 기록이 있으면 거기서 이어서).
   카톡에선 링크를 붙여 넣으러 나가는 순간 창이 닫히니, 방을 연 사람이 화면을 지킬 필요가 없어야 한다. */
function liveRoom(code) {
  if (room && room.code === code) return;
  leaveRoom();
  loadKakao();
  const base = 'maldoenya/v2/' + code.slice(1), TA = base + '/a', TH = base + '/h';
  /* 누가 누군지는 localStorage에: 카톡 창을 닫았다 링크로 다시 와도 그 자리 */
  let me = store.get('me:' + code) || ss.get('me:' + code); if (!me) me = rid(6); store.set('me:' + code, me);
  const fresh = ss.get('fresh:' + code) === me; if (fresh) ss.set('fresh:' + code, '');
  const url = HOME + '#r=' + code;
  let S = null, view = '', lastHost = Date.now(), dlLocal = 0, sent = '', ended = false, sticky = null, upAt = 0;
  const ivs = [], heard = {}, born = Date.now();
  /* 이번 바퀴에 낸 그림: 진행 폰이 바뀌어도 잃지 않게 모두가 받아 둔다 */
  let subs = { key: '', m: {} };
  const num = (x) => (Number.isFinite(+x) ? Math.floor(+x) : 0);

  /* ---- 진행 폰: 판을 들고 있는 쪽 ---- */
  let isHost = false, H = null, autoAt = 0, holdUntil = 0;
  const save = (o) => store.set('room:' + code, JSON.stringify({ ...o, at: Date.now() }));
  const view4 = () => ({ k: 'st', v: H.v, gid: H.gid, ph: H.ph, host: H.host, ps: H.ps, ord: H.ord, r: H.r, R: H.R, left: H.dl - Date.now(), ch: H.ch, dn: Object.keys(H.sub), sh: H.sh, lol: H.lol, lk: H.lk || {}, of: H.of || null });
  /* 보내는 순서를 지킨다(큰 상태를 압축하는 동안 작은 변화가 먼저 나가 버리지 않게). 변화 조각엔 바로 앞 판 번호 b를 붙여, 앞을 놓친 폰은 전체를 다시 받는다. */
  let pq = Promise.resolve();
  const out = (msg) => { pq = pq.then(async () => { if (conn) conn.pub(TA, await zip(msg)); }).catch(() => {}); };
  function cast(full = true, extra) {
    if (!isHost) return;
    H.v++; save(H);
    const msg = full ? view4() : { k: extra.k, v: H.v, b: H.v - 1, ...extra };
    onState(JSON.parse(JSON.stringify(msg)));
    out(msg);
  }
  function uniq(n, id) { const taken = H.ps.filter((p) => p.id !== id).map((p) => p.n); let m = n, i = 2; while (taken.includes(m)) m = n.slice(0, 7) + i++; return m; }
  const blank = () => ({ v: 1, gid: rid(4), ph: 'lobby', host: me, ps: [], ord: [], r: 0, R: 0, dl: 0, ch: [], sub: {}, sh: { c: 0, k: 0 }, lol: [], lk: {}, of: null });
  const snap = () => S && { v: S.v, gid: S.gid, ph: S.ph, host: S.host, ps: S.ps, ord: S.ord, r: S.r, R: S.R, dl: dlLocal, ch: S.ch, sub: {}, sh: S.sh, lol: S.lol || [], lk: S.lk || {}, of: Array.isArray(S.of) ? S.of : null };
  /* 판을 든다. from: 앞 진행 폰에게 받아 둔 상태. 없으면 이 폰에 남은 기록, 그것도 없으면 빈 방. */
  function takeOver(from) {
    if (isHost || ended) return;
    let h = from, how = 'take';
    if (!h) {
      how = 'hold';
      try { const o = JSON.parse(store.get('room:' + code) || 'null'); if (o && Array.isArray(o.ps) && Array.isArray(o.ord) && Array.isArray(o.ch) && o.sh && Date.now() - (+o.at || 0) < 30 * 60000) { h = o; how = 'revive'; } } catch {}
    }
    isHost = true; lastHost = Date.now();
    /* 판 번호를 크게 건너뛴다: 잠깐 멈췄다 돌아온 옛 진행 폰은 자기가 뒤처진 걸 알고 내려온다 */
    H = h ? { ...h, host: me, v: num(h.v) + 100, sub: {}, lol: Array.isArray(h.lol) ? h.lol : [], lk: h.lk && typeof h.lk === 'object' ? h.lk : {} } : blank();
    delete H.at;
    const now = Date.now();
    if (H.ph === 'play') {
      if (subs.key === H.gid + ':' + H.r) for (const [id, s] of Object.entries(subs.m)) if (H.ord.includes(id)) H.sub[id] = s;
      /* 이어받는 사이 시간이 다 갔으면 낸 그림을 다시 받을 틈을 3초 준다. 방이 오래 비었다가 살아났으면 이번 바퀴를 새로 준다. */
      H.dl = now - H.dl > 20000 ? now + ((H.r ? GUESS : PRE + 2) + SEC + 2) * 1000 : Math.max(H.dl, now + 3000);
    }
    if (H.ph === 'show') autoAt = now + 1200 + dwell();
    if (!H.ps.some((p) => p.id === me)) H.ps.push({ id: me, n: uniq(myName(H.ps.map((p) => p.n)), me) });
    track('live-' + how);
    cast();
  }
  function stepDown() { isHost = false; H = null; autoAt = 0; }
  function hostOn(m) {
    if (!m || typeof m.id !== 'string' || m.k === 'ka') return;
    if (m.k === 'hi') {
      const n = String(m.n || '익명').slice(0, 8), p = H.ps.find((x) => x.id === m.id);
      if (p) { p.n = uniq(n, m.id); p.of = !!m.of; }
      else if (H.ps.length < MAX) H.ps.push({ id: m.id, n: uniq(n, m.id), of: !!m.of });
      else { out({ k: 'full', to: m.id }); return; }
      cast();
    } else if (m.k === 'bye') {
      /* 판 도중엔 이름이 결과에 남아야 하니 그 판 사람은 두고, 구경하던 사람만 뺀다 */
      if (m.id === me || ((H.ph === 'play' || H.ph === 'show') && H.ord.includes(m.id))) return;
      const n0 = H.ps.length; H.ps = H.ps.filter((p) => p.id !== m.id); if (H.ps.length !== n0) cast();
    } else if (m.k === 'go') start();
    else if (m.k === 'ag') again();
    else if (m.k === 'sub') {
      if (H.ph !== 'play' || m.r !== H.r || m.gid !== H.gid || !H.ord.includes(m.id) || H.sub[m.id]) return;
      H.sub[m.id] = { g: String(m.g || '').slice(0, 20), s: Array.isArray(m.s) ? m.s.slice(0, 400) : [] };
      const N = H.ord.length, dn = H.ord.filter((id) => H.sub[id]).length;
      if (dn >= N) advance();
      else if (!hurry()) cast(false, { k: 'pg', dn: Object.keys(H.sub) });
    } else if (m.k === 'ik') {
      if (H.ph !== 'play' || m.gid !== H.gid || num(m.r) !== H.r || !H.ord.includes(m.id) || H.sub[m.id]) return;
      const x = { k: 'ik', id: m.id, gid: H.gid, r: H.r, ph: m.ph === 'd' ? 'd' : 'g', n: Math.min(999, Math.max(0, num(m.n))) };
      H.ik = { ...(H.ik && H.ik.key === H.gid + ':' + H.r ? H.ik : { key: H.gid + ':' + H.r }), [m.id]: x.ph };
      liveIn(x); out(x);
      if (x.ph === 'd') hurry();
    } else if (m.k === 'pk') {
      if (H.ph !== 'play' || !H.ord.includes(m.id)) return;
      const x = { k: 'pk', from: m.id, gid: H.gid, r: H.r, n: (H.ps.find((p) => p.id === m.id) || { n: '누군가' }).n };
      liveIn(x); out(x);
    } else if (m.k === 'lol') {
      if (H.ph !== 'show') return;
      const c = H.sh.c, at = c + '.' + H.sh.k; H.lol[c] = (H.lol[c] || 0) + 1; H.lk[at] = (H.lk[at] || 0) + 1;
      autoAt = Math.max(autoAt, Date.now() + 2400);
      cast(false, { k: 'lol', c, n: (H.ps.find((x) => x.id === m.id) || { n: '누군가' }).n, lol: H.lol, lk: H.lk });
    }
  }
  /* 한 명만 남으면 남은 시간을 12초로 줄인다. 3명 이상은 바로. 둘이면 남은 사람이 맞히기를 끝내고 그리기에 들어간 뒤에만
     (맞히는 중에 시간을 자르면 '따라 그리기'로 넘어가 버린다). */
  function hurry() {
    if (H.ph !== 'play') return false;
    const N = H.ord.length, rest = H.ord.filter((id) => !H.sub[id]);
    if (N < 2 || rest.length !== 1 || H.dl - Date.now() <= LAST) return false;
    const ik = H.ik && H.ik.key === H.gid + ':' + H.r ? H.ik : {};
    if (N < 3 && H.r > 0 && ik[rest[0]] !== 'd') return false;
    H.dl = Date.now() + LAST; track('live-hurry'); cast(); return true;
  }
  /* 지금 방에 있는 사람만으로 시작한다(창을 닫고 간 사람 몫까지 기다리지 않게). 모자라면 대기실로. */
  function start() {
    if (H.ph !== 'lobby' && H.ph !== 'end') return false;
    const now = Date.now(); H.ps = H.ps.filter((p) => p.id === me || now - (heard[p.id] || 0) < 20000);
    if (H.ps.length < LIVE_MIN) { if (H.ph === 'lobby') cast(); return false; }
    track('live-start-' + H.ps.length);
    H.gid = rid(4); H.ord = H.ps.map((p) => p.id); H.r = 0; H.sub = {}; H.sh = { c: 0, k: 0 }; H.lol = []; H.lk = {}; autoAt = 0;
    H.R = Math.max(Math.min(H.ord.length, RMAX), Math.min(LEN_MIN, RMAX));
    H.ch = H.ord.map(() => ({ p: rndWord(), t: [] })); H.of = H.ps.every((p) => p.id === me || p.of) ? ROT[H.ord.length] || null : null;
    H.ph = 'play'; H.dl = Date.now() + (PRE + SEC + 4) * 1000;
    cast(); return true;
  }
  function advance() {
    const N = H.ord.length, nm = (id) => (H.ps.find((p) => p.id === id) || { n: '익명' }).n;
    H.ord.forEach((id, p) => {
      const c = (((p - offOf(H.of, H.r)) % N) + N) % N, ch = H.ch[c], prev = ch.t[H.r - 1], got = H.sub[id];
      /* 한 획도 없이 시간이 끝났으면 앞 그림을 그대로 넘긴다(빈 칸이 다음 사람에게 가지 않게) */
      if (got) ch.t.push({ n: nm(id), g: H.r ? got.g || (prev ? prev.g || ch.p : ch.p) : '', ...(got.s.length || !prev ? { s: got.s } : { s: prev.s, cp: 1 }) });
      else ch.t.push({ n: nm(id), g: H.r ? (prev && prev.g) || ch.p : '', s: prev ? prev.s : [], ...(prev ? { cp: 1 } : {}) });
    });
    H.sub = {}; H.r++;
    if (H.r >= H.R) { H.ph = 'show'; H.sh = { c: 0, k: 0 }; autoAt = Date.now() + 1200 + dwell(); track('live-done-' + N); }
    else H.dl = Date.now() + (GUESS + SEC + 2) * 1000;
    cast();
  }
  /* 결과 공개는 저절로 넘어간다: 읽은 말 → 0.9초 뒤 그림 → 잠깐 보고 다음 장. 판 끝 결론은 더 오래.
     누가 ㅋㅋㅋ를 누르면 그 장에 2.4초 더 머문다. 넘기는 버튼은 없다(누구 손에 맡기지 않는다). */
  const DW = (TEST && +Q.get('dwell')) || 0;
  const dwell = () => DW || (H.sh.k >= H.R - 1 ? 5800 : H.sh.k === 0 ? 3800 : 3600);
  let nextAt = 0;
  function next(all) {
    if (Date.now() - nextAt < 300) return; nextAt = Date.now();
    const N = H.ord.length, R = H.R;
    autoAt = 0;
    if (H.sh.k < R - 1) H.sh = { c: H.sh.c, k: all ? R - 1 : H.sh.k + 1 };
    else if (H.sh.c < N - 1) H.sh = { c: H.sh.c + 1, k: 0 };
    else { H.ph = 'end'; cast(); return; }
    autoAt = Date.now() + dwell();
    cast(false, { k: 'sh', sh: H.sh });
  }
  /* 한 판 더: 지금 있는 사람으로 바로 시작. 모자라면 대기실로. */
  function again() {
    if (H.ph !== 'end') return;
    track('live-again');
    if (!start()) { autoAt = 0; H.ph = 'lobby'; H.ord = []; H.ch = []; H.sub = {}; H.r = 0; cast(); }
  }

  /* ---- 모두: 진행 폰이 보낸 상태를 그린다 ---- */
  const send = async (m) => { m.id = me; if (isHost) { hostOn(m); return true; } return conn ? conn.pub(TH, await zip(m)) : false; };
  /* 인사는 1.5초에 한 번까지: 꽉 찬 방이나 놓친 상태 때문에 인사·상태가 끝없이 오가지 않게 */
  let hiAt = 0, hiT = 0, full = false;
  const hello = () => {
    const wait = 1500 - (Date.now() - hiAt); clearTimeout(hiT);
    if (wait > 0) { hiT = setTimeout(hello, wait); return; }
    hiAt = Date.now(); send({ k: 'hi', of: 1, n: myName(S ? S.ps.filter((p) => p.id !== me).map((p) => p.n) : []) });
  };
  /* 낸 그림은 이번 바퀴가 끝날 때까지 쥐고, 진행 폰 목록(dn)에 없으면 다시 보낸다. 공개 중계는 메시지를 잃을 수 있고, 진행 폰이 바뀔 수도 있다. */
  let pend = null, pendAt = 0, mineSt = null;
  function resend() {
    if (!pend || !S) return;
    if (S.gid + ':' + S.r !== pend.key || S.ph !== 'play') { pend = null; return; }
    if ((S.dn || []).includes(me)) return;
    if (Date.now() - pendAt > 1500) { pendAt = Date.now(); send(pend.m); }
  }
  /* 상태 기록은 모든 폰이 2초에 한 번까지 남긴다: 방이 통째로 비었다가 누가 돌아와도 판이 이어지게 */
  let svT = 0;
  const saveSoon = () => { if (svT) return; svT = setTimeout(() => { svT = 0; if (!isHost && S) save(snap()); }, 2000); };
  /* 다음에 판을 들 차례: 방 사람 순서대로, 최근 15초 안에 소식이 있던 사람만 줄 세운다. 앞사람부터 2.5초씩 늦게. */
  const hostWait = () => {
    const now = Date.now(), cand = S.ps.map((p) => p.id).filter((id) => id !== S.host && (id === me || now - (heard[id] || 0) < 15000));
    const i = cand.indexOf(me); return 7000 + (i < 0 ? cand.length : i) * 2500;
  };
  function onH(m) {
    if (!m || typeof m.id !== 'string') return;
    heard[m.id] = Date.now();
    if (m.k === 'sub' && typeof m.gid === 'string') {
      const key = m.gid + ':' + num(m.r); if (subs.key !== key) subs = { key, m: {} };
      if (!subs.m[m.id]) subs.m[m.id] = { g: String(m.g || '').slice(0, 20), s: Array.isArray(m.s) ? m.s.slice(0, 400) : [] };
    }
    if (isHost) hostOn(m);
  }
  function onA(m) {
    if (!m || typeof m !== 'object') return;
    if (isHost) {
      /* 진행 폰이 둘이 되면(동시에 들어왔거나 멈췄던 폰이 돌아오면) 판 번호가 앞선 쪽, 같으면 이름표가 작은 쪽이 남는다 */
      if ((m.k !== 'st' && m.k !== 'hb') || typeof m.host !== 'string' || m.host === me) return;
      if (num(m.v) > H.v || (num(m.v) === H.v && m.host < me)) { track('live-yield'); stepDown(); onState(m); }
      return;
    }
    onState(m);
  }
  function onState(m) {
    if (!m || typeof m !== 'object') return;
    if (m.k === 'full') { if (m.to === me && !isHost) { full = true; spect('방이 꽉 찼어요', `한 방에 ${MAX}명까지예요. 누가 나가면 다시 들어올 수 있어요.`); } return; }
    /* 진행 폰이 창을 닫았다: 다음 차례 폰이 기다리지 않고 바로 든다 */
    if (m.k === 'bye') { if (S && m.host === S.host && m.host !== me) lastHost = Date.now() - 7000; return; }
    if (m.k === 'hb') { if (!S || num(m.v) >= S.v) lastHost = Date.now(); if (!S || num(m.v) > S.v) hello(); resend(); return; }
    if (m.k === 'ik' || m.k === 'pk') { liveIn(m); return; }
    if (!S && m.k !== 'st') { hello(); return; }
    if (S && num(m.v) <= S.v) return;
    lastHost = Date.now();
    if (m.k === 'st') {
      /* 방 코드만 알면 누구나 보낼 수 있으니, 숫자는 숫자로, 목록은 목록으로만 받는다 */
      if (!Array.isArray(m.ps) || !Array.isArray(m.ord) || !Array.isArray(m.ch) || typeof m.host !== 'string') return;
      m.v = num(m.v); m.r = num(m.r); m.R = num(m.R); m.sh = { c: num(m.sh && m.sh.c), k: num(m.sh && m.sh.k) };
      S = m; dlLocal = Date.now() + num(m.left);
    } else {
      if (num(m.b) !== S.v) { hello(); return; }
      if (m.k === 'pg') { S.v = num(m.v); S.dn = Array.isArray(m.dn) ? m.dn : []; }
      else if (m.k === 'sh') { S.v = num(m.v); S.sh = { c: num(m.sh && m.sh.c), k: num(m.sh && m.sh.k) }; }
      else if (m.k === 'lol') { S.v = num(m.v); S.lol = Array.isArray(m.lol) ? m.lol : []; S.lk = m.lk && typeof m.lk === 'object' ? m.lk : {}; saveSoon(); pop(String(m.n || '누군가').slice(0, 8)); return; }
      else return;
    }
    saveSoon();
    /* 방 명단에 없으면(처음 왔거나 판 도중에 왔으면) 인사해서 들어간다. 판 도중이면 구경하다 다음 판에 같이. */
    if (!S.ps.some((p) => p.id === me) && !isHost && !full) hello();
    if (S.ps.some((p) => p.id === me)) full = false;
    resend();
    render();
  }
  let q = Promise.resolve();
  const conn = relay(BROKERS, [TA, TH], (t, b) => {
    q = q.then(() => unzip(b)).then((m) => (t === TH ? onH(m) : onA(m))).catch(() => {});
  }, (first) => { if (first) { upAt = Date.now(); lastHost = Date.now(); } status(''); if (isHost) cast(); else { hello(); pendAt = 0; resend(); } }, () => status('연결이 끊겼어요. 다시 잇는 중…'));
  /* 창을 닫거나 영상 만들러 갈 때 한마디 남긴다: 명단에서 바로 빠지고, 진행 폰이었으면 다음 폰이 바로 든다. 압축 없이 바로 보낸다. */
  const bye = () => { try { if (!conn.up) return; conn.pub(isHost ? TA : TH, te.encode(JSON.stringify(isHost ? { k: 'bye', id: me, host: me, v: H.v } : { k: 'bye', id: me }))); } catch {} };
  window.addEventListener('pagehide', bye);
  let tick = 0;
  ivs.push(setInterval(() => {
    tick++;
    const now = Date.now();
    if (isHost) {
      if (now < holdUntil) return;
      if (H.ph === 'play' && now > H.dl + GRACE) advance();
      if (H.ph === 'show' && !autoAt) autoAt = now + dwell();
      if (tick % 2 === 0 && conn.up) out({ k: 'hb', v: H.v, host: me });
      /* 30초 넘게 소식 없는 사람(창을 닫고 간 사람)은 명단에서 뺀다. 판 도중엔 그 판 사람은 둔다. */
      if (tick % 5 === 0 && conn.up && now - born > 30000) {
        const live = H.ph === 'play' || H.ph === 'show';
        const keep = H.ps.filter((p) => p.id === me || (live && H.ord.includes(p.id)) || now - (heard[p.id] || born) < 30000);
        if (keep.length !== H.ps.length) { H.ps = keep; cast(); }
      }
      return;
    }
    if (S && tick % 4 === 0) send({ k: 'ka' });
    /* 아무도 판을 안 들고 있으면 내가 든다: 들어왔는데 2.5초 동안 소식이 없거나, 진행 폰 소식이 끊겼을 때 */
    if (conn.up && now - upAt > 2500 && !full && document.visibilityState === 'visible') {
      if (!S) takeOver(null);
      else if (now - lastHost > hostWait()) takeOver(snap());
      if (isHost) return;
    }
    if (!S && !conn.up && now - born > 9000) status('연결하는 중… 와이파이나 데이터를 확인해 주세요.');
    else if (S && now - lastHost > 4000) status('잠깐 끊겼어요. 다시 잇는 중…');
    else if (sticky && sticky.startsWith('잠깐')) status('');
  }, 1000));
  ivs.push(setInterval(() => { if (isHost && H.ph === 'show' && autoAt && Date.now() > autoAt && Date.now() >= holdUntil) next(false); }, 200));
  /* 화면이 꺼지지 않게 잡아 둔다. 멈췄다 돌아오면 다시 잇고, 진행 폰이었으면 2.5초 동안 남이 판을 들었는지 먼저 듣는다. */
  let wl = null, hidAt = 0;
  const wake = async () => { try { if ('wakeLock' in navigator && document.visibilityState === 'visible' && !wl) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => (wl = null)); } } catch {} };
  const vis = () => {
    if (document.visibilityState !== 'visible') { hidAt = Date.now(); return; }
    conn.kick(); lastHost = Date.now();
    if (isHost && hidAt && Date.now() - hidAt > 5000) holdUntil = Date.now() + 2500;
    wake();
  };
  wake(); document.addEventListener('visibilitychange', vis);

  /* 상태 줄이 없는 화면(그리기·맞히기)에선 위에 띠로 띄운다. */
  function status(t) {
    /* 방을 떠난 뒤(영상 화면 등) 끊김 알림이 남지 않게 */
    if (ended) return;
    sticky = t; const el = app.querySelector('#cs'); if (el) el.textContent = t;
    let b = document.getElementById('rbn');
    if (!t || el) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'rbn'; b.className = 'rbn'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
    b.textContent = t;
  }
  const csLine = () => `<p class="status" id="cs" role="status">${esc(sticky ?? '')}</p>`;
  const left = () => Math.max(0, (dlLocal - Date.now()) / 1000);
  const nameOf = (id) => (S.ps.find((p) => p.id === id) || { n: '익명' }).n;
  /* 누르고 나서 진행 폰이 못 받았으면 3초 뒤 다시 누를 수 있게 */
  const press = (b, m) => { b.disabled = true; send(m); setTimeout(() => { if (b.isConnected) b.disabled = false; }, 3000); };

  /* 판 도중 '누가 뭐 하는 중'과 재촉: 상태 번호 없이 오가는 가벼운 말. 이번 바퀴 것만 받는다. */
  let ink = { key: '', m: {} }, inkLast = '', inkT = 0, inkAt = 0;
  function liveIn(m) {
    if (!S || S.ph !== 'play' || m.gid !== S.gid || num(m.r) !== S.r) return;
    const key = S.gid + ':' + S.r;
    if (m.k === 'ik') {
      if (typeof m.id !== 'string') return;
      if (ink.key !== key) ink = { key, m: {} };
      ink.m[m.id] = { ph: m.ph === 'd' ? 'd' : 'g', n: Math.min(999, Math.max(0, num(m.n))) };
      if (view.startsWith('wait:')) waitRound();
    } else if (m.k === 'pk') {
      const did = sent === key || (S.dn || []).includes(me);
      if (m.from === me || did || !S.ord.includes(me)) return;
      pop(`${String(m.n || '누군가').slice(0, 8)}: 빨리 해 ㅋㅋ`, true); if (navigator.vibrate) navigator.vibrate([20, 60, 20]);
    }
  }
  /* 내 상태를 알린다: 맞히는 중(g) / 그리는 중(d)과 획 수. 1초에 한 번까지, 마지막 것은 꼭 보낸다. */
  function inkSend(ph, n) {
    if (!S) return; const v = S.gid + ':' + S.r + ':' + ph + ':' + n; if (v === inkLast) return; inkLast = v;
    const go = () => { inkT = 0; inkAt = Date.now(); const [gid, r, p2, n2] = inkLast.split(':'); send({ k: 'ik', gid, r: +r, ph: p2, n: +n2 }); };
    clearTimeout(inkT); const w = 1000 - (Date.now() - inkAt); if (w <= 0) go(); else inkT = setTimeout(go, w);
  }
  const drawInk = () => { draw.ink = (n) => inkSend('d', n); };

  function render() {
    const did = S && (sent === S.gid + ':' + S.r || (S.dn || []).includes(me));
    document.title = S && S.ph === 'play' && S.ord.includes(me) && !did ? '그릴 차례 · 말되냐' : S && S.ph === 'show' ? '결과 공개 중 · 말되냐' : TITLE0;
    if (!S) { if (view !== 'wait') { view = 'wait'; show(`${topPlain('방')}<h1>방에 들어가는 중</h1><p class="lead">친구가 그림 이어그리기 방에 불렀어요.</p>${csLine()}<p class="foot"><a href="${esc(HOME)}">처음으로</a></p>`); } return; }
    const inGame = S.ord.includes(me), key = S.gid + ':' + S.r;
    if (S.ph === 'lobby') return lobby();
    if (S.ph === 'play') {
      if (!inGame) return spect('이미 시작한 판이에요', `지금 ${S.R}바퀴 중 ${S.r + 1}바퀴째. 이번 판이 끝나고 한 판 더 하면 같이 들어가요. 이 화면을 켜 두세요.`);
      if (did) return waitRound();
      return turn(key);
    }
    if (S.ph === 'show') return showTime();
    if (S.ph === 'end') return endList();
  }
  /* 초대 문구: 들어와 있는 친구 이름을 보여 줘야 누르고 싶어진다 */
  const inviteMsg = () => { const ns = S ? S.ps.map((p) => p.n) : []; return ns.length > 1 ? `말되냐 하는 중 ㅋㅋ ${ns.slice(0, 3).join('·')}${ns.length > 3 ? ` 외 ${ns.length - 3}명` : ''} 들어와 있음. 눌러서 같이 그리자` : '말되냐 방 열었다 ㅋㅋ 눌러서 같이 그리자'; };
  /* 보낸 뒤 할 일을 한 상자로: 카톡 안에선 복사 → 붙여 넣기 → 올라간 링크로 다시 들어오기 */
  function told(r) {
    const b = $('#copied'); if (!b || r === 'abort') return;
    if (r === false) { status('아래 글을 길게 눌러 복사해 단톡방에 붙여 넣어 주세요.'); return; }
    if (r !== true) { b.hidden = true; return; }
    b.innerHTML = `<b>방 링크 복사됨</b><span>${inApp ? '단톡방에 붙여 넣고, 올라간 링크를 눌러 다시 들어오면 돼요' : '단톡방에 붙여 넣으면 돼요'}</span>`;
    b.hidden = false;
  }
  /* 대기실: 누구나 같은 화면. 모이면 누구나 시작을 누른다. */
  function lobby() {
    const n = S.ps.length, ok = n >= LIVE_MIN, k = 'lobby:' + S.gid;
    const list = `<ul class="ppl">${S.ps.map((p) => `<li${p.id === me ? ' class="me"' : ''}>${esc(p.n)}${p.id === me ? '<small>나</small>' : ''}</li>`).join('')}${Array.from({ length: Math.max(0, LIVE_MIN - n) }, () => '<li class="empty">빈자리</li>').join('')}</ul>`;
    const h1 = ok ? '다 모였으면 시작' : '친구 부르기', stTxt = `${n}명으로 시작`, needTxt = '';
    const invTxt = inviteLabel(ok);
    if (view === k) {
      $('#ppl').innerHTML = list; $('#cnt').textContent = `방 · ${n}명`; $('#lh').textContent = h1;
      const st = $('#st'); st.hidden = !ok; st.textContent = stTxt; if (!ok) st.disabled = true; else if (!st._t) st.disabled = false;
      $('#need').textContent = needTxt;
      const inv = $('#inv'); inv.className = ok ? 'txt' : 'btn'; if (inv.textContent !== '복사했어요') inv.textContent = invTxt;
      const cp = $('#copied'); if (cp && n > 1) cp.hidden = true;
      return;
    }
    view = k;
    /* 방 안에서는 워드마크를 링크로 두지 않는다(눌러서 방을 잃지 않게). */
    show(`<header class="top"><span class="wm">말되냐</span><span class="turn" id="cnt">방 · ${n}명</span></header>
    <h1 id="lh">${h1}</h1>
    <p class="how">친구 그림만 보고 뭔지 맞혀서 이어 그려요. 둘이면 번갈아 주고받아요. 끝에 다 같이 봐요.</p>
    <div id="ppl">${list}</div>
    <button class="btn" id="st" type="button"${ok ? '' : ' disabled hidden'}>${stTxt}</button><button class="${ok ? 'txt' : 'btn'}" id="inv" type="button">${invTxt}</button><p class="hint c" id="need">${needTxt}</p>
    <div class="copied" id="copied" role="status" hidden></div>
    ${csLine()}<input type="text" class="urlbox" id="urlbox" readonly hidden aria-label="방 링크">
    <p class="namerow"><label for="nm2">내 이름</label><input type="text" id="nm2" maxlength="8" autocomplete="nickname" enterkeyhint="done" value="${esc(myName(S.ps.filter((p) => p.id !== me).map((p) => p.n)))}"></p>`, () => {
      const nm = $('#nm2');
      nm.addEventListener('input', () => { const v = nm.value.trim(); if (v) { store.set('name', v); store.set('autoName', ''); } clearTimeout(nm._t); nm._t = setTimeout(hello, 400); });
      nm.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) nm.blur(); });
      $('#inv').onclick = async () => {
        track('live-invite');
        const r = await invite(code, inviteMsg(), $('#inv')); told(r);
        setTimeout(() => { const b = $('#inv'); if (b && b.textContent !== '복사했어요') b.textContent = inviteLabel(S.ps.length >= LIVE_MIN); }, r === true ? 1700 : 0);
      };
      const r0 = ss.get('invited:' + code); if (r0 && n < 2) told(r0 === 'true' ? true : r0 === 'false' ? false : r0);
      const st = $('#st');
      st.onclick = () => { st._t = 1; setTimeout(() => (st._t = 0), 3000); press(st, { k: 'go' }); };
    });
  }
  function spect(h, p) {
    if (view === 'spect:' + p) return; view = 'spect:' + p;
    show(`${topPlain('방')}<h1>${esc(h)}</h1><p class="lead">${esc(p)}</p>${csLine()}<p class="foot"><a href="${esc(HOME)}">처음으로</a></p>`);
  }
  function submit(key, g, strokes) {
    if (sent === key) return; sent = key; mineSt = { key, strokes };
    const [gid, r] = key.split(':');
    pend = { key, m: { k: 'sub', gid, r: +r, g, s: encS(strokes) } }; pendAt = Date.now();
    send(pend.m);
    render();
  }
  function turn(key) {
    if (view.startsWith(key)) return;
    /* 기다리다 내 차례가 오면 짧게 떨어 준다(안드로이드) */
    if (view.startsWith('wait:') && navigator.vibrate) navigator.vibrate(25);
    view = key;
    const N = S.ord.length, p = S.ord.indexOf(me), c = (((p - offOf(S.of, S.r)) % N) + N) % N, ch = S.ch[c];
    const lim = () => Math.max(3, Math.min(SEC, left() - 1));
    if (S.r === 0) {
      /* 누가 시작을 누르는 순간 다른 앱에 가 있던 친구도 따라올 수 있게 3초 세고, 그동안 제시어를 미리 보여 준다. */
      const pre = Math.min(PRE, Math.floor(left() - SEC - 2));
      const go = () => { if (view !== key) return; view = key + ':draw'; drawInk(); draw(ch.p, (st) => submit(key, '', st), false, lim(), '', null, left); };
      if (pre < 1) { go(); return; }
      show(`${topPlain(`1 / ${S.R}바퀴`)}<div class="ready"><p class="lab">네 제시어 · ${SEC}초</p><div class="word" id="wd">${esc(ch.p)}</div><p class="cd" id="cd" aria-live="assertive">${pre}</p></div>`, () => {
        fitWord($('#wd'));
        const t = setInterval(() => { const cd = $('#cd'); if (!cd || view !== key) { clearInterval(t); return; } const s = Math.ceil(left() - SEC - 2); if (s <= 0) { clearInterval(t); go(); } else if (cd.textContent !== String(Math.min(s, PRE))) { cd.textContent = Math.min(s, PRE); cd.classList.remove('tick'); void cd.offsetWidth; cd.classList.add('tick'); } }, 100);
      });
      return;
    }
    const prev = ch.t[S.r - 1], from = prev.n;
    /* 맞히기와 그리기 시간을 따로 보여 준다. 맞히기가 끝나면 적은 대로(못 적었으면 보이는 대로) 그리기로 넘어간다. */
    const gLeft = () => left() - SEC - 2;
    show(`${topPlain(`${S.r + 1} / ${S.R}바퀴`)}
    <p class="kick">${esc(jo(from, '이', '가'))} 그린 거야</p>
    <figure class="rcv"><div class="frame"><canvas role="img" class="th" data-i="0" aria-label="${esc(from)}의 그림"></canvas></div></figure>
    <div class="gtimer" aria-hidden="true"><i id="gb"></i></div>
    <label class="vh" for="gs">뭐로 보여?</label><input type="text" id="gs" maxlength="16" enterkeyhint="go" placeholder="뭐로 보여? 보이는 대로 한 줄">
    <button class="btn" id="go" type="button">이걸 그리기<span class="bs" id="lt">${Math.max(0, Math.ceil(gLeft()))}</span></button>`, () => {
      paintThumbs([{ strokes: decS(prev.s) }]); keepVisible($('#gs'), $('#go')); inkSend('g', 0);
      const g0 = Math.max(1, gLeft());
      const go = (auto) => {
        let g = $('#gs').value.trim();
        if (!g && !auto) { nag($('#gs'), '뭐로 보이는지 한 줄 적어 주세요'); return; }
        clearInterval(t); view = key + ':draw'; drawInk();
        if (g) draw(g, (st) => submit(key, g, st), false, lim(), '', null, left);
        else draw('보이는 대로 따라 그리기', (st) => submit(key, '뭔지 모르겠음', st), false, lim(), '맞히기 시간 끝\n위 그림을 따라 그려요', decS(prev.s), left);
      };
      $('#go').onclick = () => go(false);
      $('#gs').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); go(false); } });
      const t = setInterval(() => {
        const lt = $('#lt'); if (!lt) { clearInterval(t); return; }
        const gl = gLeft(); lt.textContent = Math.max(0, Math.ceil(gl)); $('#gb').style.width = cl(gl / g0) * 100 + '%';
        if (gl <= 0) go(true);
      }, 200);
    });
  }
  function waitRound() {
    const k = 'wait:' + S.gid + ':' + S.r, done = new Set([...(S.dn || []), me]);
    const dots = S.ord.map((id) => `<li class="${done.has(id) ? 'on' : ''}">${esc(nameOf(id))}</li>`).join('');
    const restId = S.ord.filter((id) => !done.has(id) && id !== me), im = ink.key === S.gid + ':' + S.r ? ink.m : {};
    const doing = (id) => { const x = im[id]; return !x && S.r ? '하는 중' : !x || x.ph === 'd' ? (x && x.n ? `그리는 중 · 획 ${x.n}` : '그리는 중') : '맞히는 중'; };
    const wn = !restId.length ? '' : restId.length <= 2 ? restId.map((id) => `<b>${esc(nameOf(id))}</b> ${doing(id)}`).join('<br>') : `<b>${restId.length}명</b> 아직 하는 중`;
    if (view === k) {
      $('#ppl').innerHTML = `<ul class="ppl">${dots}</ul>`; const w = $('#wn'); if (w) w.innerHTML = wn;
      const pb = $('#pk'); if (pb) pb.hidden = !restId.length; return;
    }
    view = k;
    const N = S.ord.length, p = S.ord.indexOf(me), o0 = offOf(S.of, S.r), o1 = offOf(S.of, S.r + 1);
    const nxt = nameOf(S.ord[(((p - o0 + o1) % N) + N) % N]), prv = nameOf(S.ord[(((p + o0 - o1) % N) + N) % N]);
    /* 방금 그린 그림을 작게 보여 주고 누구한테 가는지 말한다: 결과는 숨긴 채 기대만 */
    const myPic = mineSt && mineSt.key === S.gid + ':' + S.r;
    const say = S.r + 1 < S.R ? `<b>${esc(nxt)}</b>한테 간다<span>다음엔 ${esc(prv)} 그림이 와요</span>` : '<b>마지막 그림</b><span>다 그리면 바로 다 같이 공개</span>';
    show(`${topPlain(`${S.r + 1} / ${S.R}바퀴`)}<h1>다 그렸다</h1>
    <div class="mine wt">${myPic ? '<div class="frame sm"><canvas role="img" class="th" data-i="0" aria-label="방금 그린 그림"></canvas></div>' : ''}<p>${say}</p></div>
    <div id="ppl"><ul class="ppl">${dots}</ul></div><p class="doing" id="wn" aria-live="polite">${wn}</p><p class="hint"><b id="wlt">${Math.ceil(left())}</b>초 남음</p>
    <button class="txt" id="pk" type="button"${restId.length ? '' : ' hidden'}>빨리 하라고 재촉하기</button>${csLine()}`, () => {
      if (myPic) paintThumbs([{ strokes: mineSt.strokes }]);
      const pb = $('#pk'); pb.onclick = () => { send({ k: 'pk' }); pb.disabled = true; pb.textContent = '재촉했다 ㅋㅋ'; if (navigator.vibrate) navigator.vibrate(12); setTimeout(() => { if (pb.isConnected) { pb.disabled = false; pb.textContent = '빨리 하라고 재촉하기'; } }, 4000); };
      const t = setInterval(() => { const lt = $('#wlt'); if (!lt) { clearInterval(t); return; } lt.textContent = Math.ceil(left()); }, 500);
    });
  }
  /* 웃음: 누르면 모두의 화면에 "이름 ㅋㅋㅋ"가 잠깐 떠오른다. 장마다 센 수로 제일 웃긴 순간을 고른다. */
  function pop(n, raw) {
    if (S.ph !== (raw ? 'play' : 'show')) return;
    const el = document.createElement('div'); el.className = 'lol' + (raw ? ' poke' : ''); el.textContent = raw ? n : `${n} ㅋㅋㅋ`;
    el.style.setProperty('--x', Math.round((Math.random() - 0.5) * 140) + 'px');
    document.body.appendChild(el); setTimeout(() => el.remove(), 1700);
    const lc = $('#lc'); if (lc) lc.textContent = S.lol[S.sh.c] || '';
  }
  let lolAt = 0;
  const laugh = () => { const now = Date.now(); if (now - lolAt < 350) return; lolAt = now; send({ k: 'lol' }); if (navigator.vibrate) navigator.vibrate(12); };
  function showTime() {
    const N = S.ord.length, { c, k } = S.sh, ch = S.ch[c], key = 'show:' + S.gid + ':' + c, R = ch.t.length;
    const L = ch.t.map((x) => ({ n: x.n, strokes: decS(x.s) }));
    const reveal = () => {
      app.querySelectorAll('.step').forEach((el) => (el.hidden = +el.dataset.k > k));
      paintThumbs(L);
      const last = app.querySelector(`.step[data-k="${k}"]`), endLine = $('#endl'); if (endLine) endLine.hidden = k < R - 1;
      const lc = $('#lc'); if (lc) lc.textContent = (S.lol || [])[c] || '';
      /* 새로 열린 칸은 "누가 뭐로 봤는지"가 먼저 보이게 위쪽에 맞춘다. */
      if (last && k > 0) last.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    };
    if (view === key) { reveal(); return; }
    view = key;
    const steps = ch.t.map((x, i) => `<div class="step" data-k="${i}"${i > k ? ' hidden' : ''}>${i === 0 ? '' : `<div class="gut"><p><small>${esc(jo(x.n, '이', '가'))} 보기엔</small><b>“${esc(x.g)}”</b></p></div>`}
      <figure class="panel"><div class="frame"><canvas role="img" class="th" data-i="${i}" aria-label="${esc(x.n)}의 그림"></canvas><span class="who"><b>${String(i + 1).padStart(2, '0')}</b>${esc(x.n)}</span></div></figure></div>`).join('');
    show(`${topPlain(`결과 공개 · ${c + 1} / ${N}판`)}
    <div class="toon live rv" aria-live="polite"><p class="gut first"><span><small>${esc(jo(ch.t[0].n, '이', '가'))} 받은 제시어</small><b>${esc(ch.p)}</b></span></p>${steps}${punch(ch.p, (ch.t[R - 1] || {}).g || ch.p, hops(ch.t.map((x) => x.n)), k < R - 1, mids(ch.p, ch.t))}</div>
    <div class="livebar"><div class="lrow"><button class="lolb wide" id="lb" type="button" aria-label="웃겨요, 누르면 이 장을 더 오래 봐요">ㅋㅋㅋ<span id="lc"></span></button></div>${csLine()}</div>`, () => {
      $('#lb').onclick = laugh;
      reveal();
    });
  }
  function endList() {
    const k = 'end:' + S.gid; if (view === k) return; view = k;
    const N = S.ord.length, lol = S.lol || [], best = Math.max(0, ...S.ch.map((_, i) => lol[i] || 0));
    const lastOf = (ch) => ch.t[ch.t.length - 1] || { g: '', s: [] };
    /* 제일 웃긴 순간: ㅋㅋㅋ가 가장 많이 나온 장. 읽은 말 장이면 "그 사람이 본 그림 + 읽은 말", 첫 장이면 "제시어 + 첫 그림". */
    let bm = null;
    for (const [at, v] of Object.entries(S.lk && typeof S.lk === 'object' ? S.lk : {})) {
      const [c, sk] = String(at).split('.').map(num), n = num(v), ch = S.ch[c];
      if (ch && ch.t[sk] && n > (bm ? bm.n : 0)) bm = { c, k: sk, n };
    }
    const Wof = (ch) => [ch.p, ...ch.t.slice(1).map((x) => x.g)];
    /* ㅋㅋㅋ를 아무도 안 눌렀으면 말이 처음 꺾인 장을 고른다(말이 가장 여러 번 바뀐 판에서). 다 맞힌 판뿐이면 없다. */
    if (!bm) {
      let most = 0;
      S.ch.forEach((ch, c) => { const W = Wof(ch), k = twistAt(W); let a0 = k - 1; while (a0 > 0 && ch.t[a0].cp) a0--; if (!decS(ch.t[Math.max(0, a0)].s).length) return; const kinds = new Set(W.filter((w) => w && w !== UNK).map(nrm)).size; if (turned(W, k) && kinds > most) { most = kinds; bm = { c, k, n: 0 }; } });
    }
    let bmHTML = '', bmStrokes = [], ask = null, askCode = '';
    if (bm) {
      const ch = S.ch[bm.c], x = ch.t[bm.k], W = Wof(ch); let a = bm.k ? bm.k - 1 : 0; while (a > 0 && ch.t[a].cp) a--;
      bmStrokes = decS(ch.t[a].s);
      /* 방 밖 친구에게 이 그림 한 장을 문제로 보낸다. 이름은 싣지 않는다. 정답은 그 그림을 그린 사람이 그리려던 말. */
      const o = bm.k ? x.g : W[1] || '';
      ask = bmStrokes.length ? { i: 'q' + rid(5), p: wordAt(W, a), n: '', o: o && o !== UNK ? o : '', strokes: bmStrokes } : null;
      bmHTML = `<section class="best"><p class="bk">${bm.n ? `제일 웃긴 순간<span>ㅋ ${bm.n}</span>` : '제일 꼬인 순간'}</p><div class="bm"><div class="frame"><canvas role="img" class="th" data-i="${N}" aria-label="${esc(ch.t[a].n)}의 그림"></canvas></div>
      <p>${bm.k ? `<small>원래는 “${esc(wordAt(W, a))}”</small><small>${esc(jo(x.n, '이', '가'))} 이걸 보고</small><b>“${esc(x.g)}”</b>` : `<small>${esc(jo(x.n, '이', '가'))} 받은 제시어</small><b>“${esc(ch.p)}”</b>`}</p></div>
      ${ask ? '<button class="btn" id="ask" type="button">이 그림 다른 친구한테 물어보기</button><button class="txt" id="bv" type="button">이 순간 8초 영상으로</button>' : '<button class="btn" id="bv" type="button">이 순간 8초 영상으로</button>'}<p class="status" id="as" role="status"></p></section>`;
    }
    const rows = S.ch.map((ch, i) => `<li role="button" tabindex="0" data-c="${i}" aria-label="${esc(ch.p)} 판 자세히 보기·영상"><div class="frame sm"><canvas role="img" class="th" data-i="${i}" aria-label="마지막 그림"></canvas></div><p><small>${[ch.p, ...mids(ch.p, ch.t)].map(esc).join(' → ')} →</small><b>${esc(lastOf(ch).g || ch.p)}</b>${lol[i] ? `<span class="lolc">ㅋ ${lol[i]}${best && lol[i] === best ? ' · 제일 웃김' : ''}</span>` : ''}</p><i class="go" aria-hidden="true">›</i></li>`).join('');
    show(`${topPlain(`결과 · ${N}판`)}<h1>다 봤다</h1>${bm ? bmHTML : '<p class="lead">다 맞혔다. 한 판 더 하면 꼬일 거야.</p>'}
    <ul class="ends">${rows}</ul>
    <button class="btn${bm ? ' ghost' : ''}" id="ag" type="button">한 판 더</button>
    ${csLine()}<input type="text" class="urlbox" id="urlbox" readonly hidden aria-label="그림 문제 링크"><p class="foot"><a href="${esc(HOME)}">처음으로</a></p>`, () => {
      paintThumbs([...S.ch.map((ch) => ({ strokes: decS(lastOf(ch).s) })), { strokes: bmStrokes }]);
      const toVideo = async (c, sk) => {
        track('live-video');
        const cc = await pack(toChain(S.ch[c])); ss.set('ended', cc); ss.set('backRoom', code + '|' + cc); ss.set('twist', sk ? cc + '|' + sk : '');
        location.hash = '#g=' + cc;
      };
      app.querySelectorAll('.ends li').forEach((b) => { b.onclick = () => toVideo(+b.dataset.c, 0); b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toVideo(+b.dataset.c, 0); } }; });
      if (bm) $('#bv').onclick = () => { track('live-best'); toVideo(bm.c, bm.k); };
      if (ask) {
        /* 누르는 순간 바로 공유 창을 띄우게 미리 묶어 둔다 */
        packQ(ask).then((c) => (askCode = c));
        $('#ask').onclick = async () => {
          track('live-ask');
          const c = askCode || await packQ(ask);
          quiz.mine(ask.i, c, ask.p);
          const r = await shareLink(QLINK(c), '이거 뭐로 보여? ㅋㅋ 우리 방 뒤집어진 그림, 눌러서 맞혀 봐', $('#ask'));
          const as = $('#as');
          if (r === true) as.textContent = '복사했어요. 다른 단톡방이나 DM에 붙여 넣으면 돼요.';
          else if (r === false) { as.textContent = '복사가 안 됐어요. 맨 아래 글을 길게 눌러 복사해 주세요.'; const b = $('#urlbox'); if (b) b.scrollIntoView({ block: 'center' }); }
        };
      }
      $('#ag').onclick = () => press($('#ag'), { k: 'ag' });
    });
  }

  const R = { code, invited(r) { if (view.startsWith('lobby')) told(r); }, end() { bye(); ended = true; clearTimeout(hiT); clearTimeout(svT); const b = document.getElementById('rbn'); if (b) b.remove(); ivs.forEach(clearInterval); window.removeEventListener('pagehide', bye); document.removeEventListener('visibilitychange', vis); if (wl) wl.release().catch(() => {}); document.title = TITLE0; conn.close(); } };
  room = R;
  /* 방을 막 연 폰은 바로 판을 든다. 링크로 온 폰은 진행 폰 소식을 먼저 기다린다. */
  if (fresh) takeOver(null); else render();
  window.__room = { get H() { return H; }, get S() { return S; }, get host() { return isHost; }, me, start: () => isHost && start(), next: () => isHost && next(false) };
  return R;
}

async function route() {
  /* 카톡 공유로 온 링크(?r=방)는 #r= 로 바꿔 둔다 */
  const qr = Q.get('r'); if (qr && /^\d[a-z0-9]{6,12}$/.test(qr) && !location.hash) history.replaceState(null, '', location.pathname + '#r=' + qr);
  const rm = location.hash.match(/^#r=(\d[a-z0-9]{6,12})$/);
  if (rm) { chain = null; liveRoom(rm[1]); return; }
  leaveRoom();
  const broken = (e) => {
    track('link-broken');
    show(`${topPlain('')}<h1>링크가 깨졌어요</h1><p class="lead">${e.message === 'old' ? '이 브라우저가 너무 오래됐어요. 크롬이나 사파리 최신판으로 열어 주세요.' : '주소가 중간에 잘린 것 같아요. 보낸 사람에게 다시 받아 주세요.'}</p><a class="btn" href="${esc(HOME)}">새 판 시작</a>`);
  };
  const qa = location.hash.match(/^#([qa])=([A-Za-z0-9_-]+)$/);
  if (qa) { chain = null; try { if (qa[1] === 'q') quizGot(await unpackQ(qa[2]), qa[2]); else await quizReply(await unpackA(qa[2])); } catch (e) { broken(e); } return; }
  const m = location.hash.match(/^#g=([A-Za-z0-9_-]+)(?:\.\d)?$/);
  if (location.hash === '#my') { chain = null; quizList(); return; }
  if (!m && !/^#[gqar]=/.test(location.hash)) { chain = null; trackOnce('home', 'x'); home(); return; }
  try { if (!m) throw new Error('cut'); chain = await unpack(m[1]); }
  catch (e) { broken(e); return; }
  if (chain.e || chain.t.length >= MAX) { if (ss.get('ended') !== m[1]) trackOnce('result-open', m[1]); reveal(); }
  else if (ss.get('mine') === m[1] || turns.of(chain).includes(chain.t.length - 1)) passed(m[1]);
  else received(m[1]);
}
window.__mdy = { pack, unpack, packQ, unpackQ, packA, unpackA, twistAt, wordAt, cho, hit, ALINK, homeOf, rot: ROT, offOf, relay: start, quizDraw, jo, hops, byWho, mids, scene, SAFE, TWIST, SEASON: SCENE, SCENE, rndWord, record, npts, events, MAX, SEC, T, get chain() { return chain; } };
window.addEventListener('hashchange', route);
route();
}
