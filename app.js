'use strict';
/* =========================================================
   아떼꼬떼 양치 교실 — 시험판
   지금은 모든 데이터를 이 기기(브라우저) 안에 저장해요.
   나중에 서버(구글 시트·Supabase 등)로 바꿀 때는 아래 DB 부분만 바꾸면 돼요.
   ========================================================= */

const CONFIG = {
  appName: '아떼꼬떼 양치 교실',
  coinName: '꼬떼코인',
  hospitalLink: '',                                   // [원장님 확인 필요] 병원 예약·상담 링크
  centerLink: 'https://pf.kakao.com/_eCxcvn/chat',    // 유니포즈 카카오톡 채널
  adminCode: 'ATC-ADMIN',
  coins: { watch: 2, firstUpload: 10, pass: 30, certificate: 100, firstPost: 5, firstQuestion: 5 },
};

/* 단계 — [원장님 확인 필요] 제목·미션·영상은 촬영 후 바꿔요. src에 영상 주소를 넣으면 바로 재생돼요. */
const STAGES = [
  { id: 's0', emoji: '🤲', title: '입 주변 터치와 친해지기',
    goal: '입 주변을 만져도 편안하게 있어요',
    videos: [{ id: 'v0a', title: '양치 교육을 시작하기 전에', src: '' }, { id: 'v0b', title: '입 주변 만지기 연습', src: '' }],
    mission: '간식을 주면서 입 주변을 3초 동안 부드럽게 만지는 모습을 찍어 올려주세요.',
    tip: '아이가 고개를 돌리거나 입술을 핥으면 잠깐 쉬어가요. 짧게, 즐겁게 끝내는 게 가장 중요해요.' },
  { id: 's1', emoji: '👄', title: '입술 살짝 들어 올리기',
    goal: '입술을 들어 이빨을 보여줘도 편안해요',
    videos: [{ id: 'v1a', title: '입술 들어 올리는 손 모양', src: '' }],
    mission: '입술을 살짝 들어 올려 앞니와 송곳니가 보이는 모습을 3초 동안 찍어 올려주세요.',
    tip: '한쪽씩 천천히 해요. 성공할 때마다 바로 칭찬과 간식을 주세요.' },
  { id: 's2', emoji: '☝️', title: '손가락으로 이빨 만지기',
    goal: '손가락이나 거즈로 이빨을 만져도 괜찮아요',
    videos: [{ id: 'v2a', title: '거즈·손가락 칫솔 쓰는 법', src: '' }, { id: 'v2b', title: '앞니부터 살살 문지르기', src: '' }],
    mission: '거즈나 손가락 칫솔로 앞니를 살짝 문지르는 모습을 찍어 올려주세요.',
    tip: '처음에는 앞니 몇 개만 해도 충분해요.' },
  { id: 's3', emoji: '🪥', title: '칫솔·치약과 친해지기',
    goal: '칫솔과 치약을 좋은 것으로 기억해요',
    videos: [{ id: 'v3a', title: '칫솔·치약 고르기', src: '' }],
    mission: '아이가 칫솔 냄새를 맡고 치약을 맛보는 모습을 찍어 올려주세요.',
    tip: '칫솔을 보여주기만 해도 꼬리가 흔들리면 성공이에요.' },
  { id: 's4', emoji: '🦷', title: '앞니 닦기',
    goal: '칫솔로 앞니를 닦을 수 있어요',
    videos: [{ id: 'v4a', title: '칫솔 잡는 법과 각도', src: '' }],
    mission: '칫솔로 앞니를 5번 정도 부드럽게 닦는 모습을 찍어 올려주세요.',
    tip: '힘은 빼고, 칫솔은 펜 잡듯이 가볍게 잡아요.' },
  { id: 's5', emoji: '✨', title: '어금니까지 닦기',
    goal: '어금니까지 한 번에 닦을 수 있어요',
    videos: [{ id: 'v5a', title: '어금니 닦는 순서', src: '' }, { id: 'v5b', title: '매일 습관으로 만들기', src: '' }],
    mission: '한쪽 어금니까지 이어서 닦는 모습을 30초 안팎으로 찍어 올려주세요.',
    tip: '매일 같은 시간, 같은 장소에서 하면 습관이 더 빨리 생겨요.' },
];

/* 코인으로 바꿀 수 있는 것 — [원장님 확인 필요] 내용과 코인 수 */
const REWARDS = [
  { id: 'r1', icon: '🦷', title: '구강검진 할인권', desc: '아떼꼬떼 동물병원에서 사용해요', cost: 150 },
  { id: 'r2', icon: '🏥', title: '진료비 할인권', desc: '아떼꼬떼 동물병원에서 사용해요', cost: 250 },
  { id: 'r3', icon: '🐾', title: '트레이닝 할인권', desc: '유니포즈 센터 수업에서 사용해요', cost: 250 },
  { id: 'r4', icon: '🎁', title: '양치 용품 교환권', desc: '칫솔·치약 등 병원에서 받아가요', cost: 100 },
];

const ROLES = { vet: '수의사', trainer: '트레이너', admin: '관리자' };
const REACTIONS = ['편안했어요 😊', '조금 어색해했어요', '거절신호를 보였어요'];
const QUICK_FB = ['아주 잘하고 있어요! 다음 단계로 가볼게요 👏', '조금만 더 짧게, 간식을 더 자주 줘볼까요?', '거절신호가 보여서 한 단계 전으로 돌아가 천천히 해봐요.'];

/* ---------------- 저장소 ---------------- */
const S = {
  get(k, d) { try { const v = localStorage.getItem('atc.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('atc.' + k, JSON.stringify(v)); } catch (e) { toast('저장 공간이 부족해요'); } },
  del(k) { try { localStorage.removeItem('atc.' + k); } catch (e) {} },
};
/* 사진·영상 파일은 IndexedDB에 보관 */
const Files = {
  _db: null, _urls: {},
  open() {
    if (this._db) return Promise.resolve(this._db);
    return new Promise((res, rej) => {
      const r = indexedDB.open('atc-files', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('f');
      r.onsuccess = () => { this._db = r.result; res(r.result); };
      r.onerror = () => rej(r.error);
    });
  },
  async put(blob) {
    const key = uid('f');
    const db = await this.open();
    await new Promise((res, rej) => { const t = db.transaction('f', 'readwrite'); t.objectStore('f').put(blob, key); t.oncomplete = res; t.onerror = () => rej(t.error); });
    return key;
  },
  async url(key) {
    if (!key) return '';
    if (this._urls[key]) return this._urls[key];
    try {
      const db = await this.open();
      const blob = await new Promise((res) => { const g = db.transaction('f').objectStore('f').get(key); g.onsuccess = () => res(g.result); g.onerror = () => res(null); });
      if (!blob) return '';
      return (this._urls[key] = URL.createObjectURL(blob));
    } catch (e) { return ''; }
  },
  async clear() { try { const db = await this.open(); db.transaction('f', 'readwrite').objectStore('f').clear(); } catch (e) {} },
};

/* ---------------- 데이터 ---------------- */
const DB = {
  codes: () => S.get('codes', []),
  users: () => S.get('users', {}),
  progress: (c) => S.get('prog.' + c, { watched: {}, stages: {}, cert: null }),
  saveProgress: (c, p) => S.set('prog.' + c, p),
  subs: () => S.get('subs', []),
  posts: () => S.get('posts', []),
  questions: () => S.get('qs', []),
  notices: () => S.get('notices', []),
  ledger: (c) => S.get('coin.' + c, []),
  coupons: () => S.get('coupons', []),
};

function seed() {
  if (S.get('seeded', false)) return;
  const now = Date.now(), day = 864e5;
  S.set('codes', ['ATC-DEMO-01', 'ATC-DEMO-02', 'ATC-DEMO-03', 'ATC-DEMO-04', 'ATC-DEMO-05'].map((c) => ({ code: c, at: now, usedBy: '' })));
  S.set('users', { 'ATC-SAMPLE': { code: 'ATC-SAMPLE', owner: '보리 보호자', dog: '보리', at: now - 9 * day } });
  S.set('notices', [
    { id: uid('n'), cat: '공지', pin: true, title: '양치 교실에 오신 것을 환영해요 🦷', body: '영상을 보고, 미션 영상을 올리고, 선생님께 합격을 받으면 다음 단계가 열려요.\n단계를 하나씩 넘을 때마다 꼬떼코인이 쌓이고, 모은 코인은 병원·트레이닝 할인으로 바꿀 수 있어요.', at: now - 2 * day },
    { id: uid('n'), cat: '이벤트', pin: false, title: '첫 미션 올리면 코인 2배! (예시)', body: '[예시 공지] 이번 달 첫 미션을 올려주신 분께 코인을 2배로 드려요.', at: now - day },
  ]);
  S.set('posts', [
    { id: uid('p'), by: 'ATC-SAMPLE', name: '보리 보호자', role: '', text: '드디어 입술 들어 올리기 성공했어요! 처음엔 고개를 휙 돌렸는데 간식 덕분에 3초 버텼어요 🥹', media: '', mime: '', at: now - 5 * 36e5, likes: [], cmts: [
      { name: '김수의', role: 'vet', text: '너무 잘하셨어요! 지금처럼 짧게 끝내는 게 정말 좋아요.', at: now - 4 * 36e5 }] },
  ]);
  S.set('qs', [
    { id: uid('q'), by: 'ATC-SAMPLE', name: '보리 보호자', title: '사람 치약을 써도 되나요?', text: '집에 있는 치약으로 해도 될지 궁금해요.', at: now - 2 * day, answers: [
      { name: '김수의', role: 'vet', text: '[예시 답변] 사람 치약은 쓰지 말고, 반려동물 전용 치약을 써주세요. 고르기 어렵다면 병원에서 아이에게 맞는 것을 같이 골라드릴게요.', links: ['hospital'], at: now - day }] },
  ]);
  S.set('seeded', true);
}

/* ---------------- 도우미 ---------------- */
function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function ago(t) {
  const m = Math.floor((Date.now() - t) / 6e4);
  if (m < 1) return '방금'; if (m < 60) return m + '분 전';
  const h = Math.floor(m / 60); if (h < 24) return h + '시간 전';
  const d = Math.floor(h / 24); if (d < 7) return d + '일 전';
  const x = new Date(t); return `${x.getFullYear()}.${x.getMonth() + 1}.${x.getDate()}`;
}
function ymd(t) { const x = new Date(t); return `${x.getFullYear()}년 ${x.getMonth() + 1}월 ${x.getDate()}일`; }
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

function toast(msg) {
  $$('.toast').forEach((t) => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2400);
}
function coinPop(amt, why) {
  const d = document.createElement('div'); d.className = 'coin-pop';
  d.innerHTML = `<div><span class="coin">C</span><b>+${amt} ${CONFIG.coinName}</b><span>${esc(why)}</span></div>`;
  document.body.appendChild(d); setTimeout(() => d.remove(), 2000);
}
function sheet(html, onMount) {
  closeSheet();
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  bg.addEventListener('click', (e) => { if (e.target === bg || e.target.closest('[data-close]')) closeSheet(); });
  document.body.appendChild(bg); document.body.style.overflow = 'hidden';
  onMount && onMount($('.sheet', bg));
}
function closeSheet() { $$('.sheet-bg').forEach((b) => b.remove()); document.body.style.overflow = ''; }
function mediaHtml(key, mime) {
  if (!key) return '';
  return `<div class="media" data-media="${esc(key)}" data-mime="${esc(mime)}"></div>`;
}
async function hydrateMedia(root = document) {
  for (const el of $$('[data-media]', root)) {
    if (el.dataset.done) continue; el.dataset.done = '1';
    const url = await Files.url(el.dataset.media);
    if (!url) { el.innerHTML = '<div class="empty tiny" style="color:#ccc">이 기기에 파일이 없어요</div>'; continue; }
    el.innerHTML = el.dataset.mime.startsWith('video') ? `<video src="${url}" controls playsinline preload="metadata"></video>` : `<img src="${url}" alt="올린 사진">`;
  }
}
function badge(role) { return role ? `<span class="badge ${role}">${ROLES[role]}</span>` : ''; }
function link(kind) {
  if (kind === 'hospital') return CONFIG.hospitalLink ? `<a class="btn sm" href="${CONFIG.hospitalLink}" target="_blank" rel="noopener">🏥 아떼꼬떼 병원 예약·상담</a>` : `<button class="btn sm" data-act="no-link">🏥 아떼꼬떼 병원 예약·상담</button>`;
  return `<a class="btn sm sun" href="${CONFIG.centerLink}" target="_blank" rel="noopener">🐾 유니포즈 센터 안내</a>`;
}

/* ---------------- 세션 ---------------- */
let me = S.get('session', null); // { code, staff: {role, name} | null }
const isStaff = () => !!(me && me.staff);
function myUser() { return DB.users()[me.code]; }
function displayName() { return isStaff() ? me.staff.name : (myUser()?.owner || '보호자'); }

/* ---------------- 코인 ---------------- */
function addCoin(code, amt, why, once) {
  const l = DB.ledger(code);
  if (once && l.some((x) => x.key === once)) return false;
  l.unshift({ amt, why, at: Date.now(), key: once || '' });
  S.set('coin.' + code, l);
  if (me && !isStaff() && code === me.code) {
    coinPop(amt, why);
    const h = $('.top'); if (h) h.outerHTML = header();
  }
  return true;
}
const balance = (code) => DB.ledger(code).reduce((a, x) => a + x.amt, 0);

/* ---------------- 진도 계산 ---------------- */
function stageState(code, i) {
  const p = DB.progress(code);
  const st = p.stages[STAGES[i].id]?.status || 'none';
  if (st !== 'none') return st;
  if (i === 0) return 'open';
  return p.stages[STAGES[i - 1].id]?.status === 'passed' ? 'open' : 'locked';
}
function stats(code) {
  const p = DB.progress(code);
  const totalVid = STAGES.reduce((a, s) => a + s.videos.length, 0);
  const watched = STAGES.reduce((a, s) => a + s.videos.filter((v) => p.watched[v.id]).length, 0);
  const passed = STAGES.filter((s) => p.stages[s.id]?.status === 'passed').length;
  const submitted = STAGES.filter((s) => (p.stages[s.id]?.status || 'none') !== 'none').length;
  // 영상 1점, 미션 제출 1점, 합격 2점
  const pts = watched + submitted + passed * 2, max = totalVid + STAGES.length * 3;
  return { watched, totalVid, passed, submitted, pct: Math.round((pts / max) * 100), current: Math.min(passed, STAGES.length - 1), done: passed === STAGES.length };
}

/* ================= 화면 ================= */
const app = document.getElementById('app');
let tab = 'learn';

function go(h) { location.hash = '#/' + h; }
window.addEventListener('hashchange', render);

function render() {
  closeSheet();
  if (!me) return renderLogin();
  const [page, arg] = (location.hash.slice(2) || (isStaff() ? 'review' : 'learn')).split('/');
  tab = page;
  let body = '';
  if (isStaff()) {
    body = ({ review: viewReview, community: viewCommunity, qna: viewQna, q: () => viewQuestion(arg), news: viewNews, manage: viewManage }[page] || viewReview)();
  } else {
    body = ({ learn: viewLearn, stage: () => viewStage(arg), community: viewCommunity, qna: viewQna, q: () => viewQuestion(arg), news: viewNews, me: viewMe }[page] || viewLearn)();
  }
  app.innerHTML = header() + `<main>${body}</main>` + nav();
  hydrateMedia(app);
  window.scrollTo(0, 0);
}

function header() {
  if (isStaff()) {
    const wait = DB.subs().filter((s) => s.status === 'pending').length;
    return `<header class="top"><div class="top-row">
      <img class="mark" src="img/mark.png" alt="">
      <div class="top-title"><b>양치 교실 관리</b><span>검토 대기 ${wait}건</span></div>
      <span class="staff-chip">${ROLES[me.staff.role]} ${esc(me.staff.name)}</span></div></header>`;
  }
  const st = stats(me.code), u = myUser();
  return `<header class="top"><div class="top-row">
      <img class="mark" src="img/mark.png" alt="">
      <div class="top-title"><b>${esc(u.dog)}의 양치 교실</b><span>Lv.${st.passed} · ${st.done ? '졸업했어요 🎓' : esc(STAGES[st.current].title)}</span></div>
      <a class="coin-chip" href="#/me" style="text-decoration:none"><span class="coin">C</span>${balance(me.code)}</a></div>
    <div class="prog"><div class="prog-label"><span>교육 진행</span><span><b>${st.pct}%</b> · ${STAGES.length}단계 중 ${st.passed}단계 합격</span></div>
      <div class="bar"><i style="width:${st.pct}%"></i></div></div></header>`;
}

function nav() {
  const items = isStaff()
    ? [['review', '✅', '검토'], ['community', '💬', '커뮤니티'], ['qna', '🙋', 'Q&A'], ['news', '📢', '소식'], ['manage', '⚙️', '관리']]
    : [['learn', '🦷', '교육'], ['community', '💬', '커뮤니티'], ['qna', '🙋', 'Q&A'], ['news', '📢', '소식'], ['me', '🪙', '내 정보']];
  const active = { stage: 'learn', q: 'qna' }[tab] || tab;
  const waitQ = DB.questions().filter((q) => !q.answers.length).length;
  const waitS = DB.subs().filter((s) => s.status === 'pending').length;
  return `<nav class="nav">${items.map(([k, ic, t]) => {
    let dot = '';
    if (isStaff() && k === 'review' && waitS) dot = `<span class="dot">${waitS}</span>`;
    if (isStaff() && k === 'qna' && waitQ) dot = `<span class="dot">${waitQ}</span>`;
    return `<a href="#/${k}" class="${active === k ? 'on' : ''}"><span class="ic">${ic}</span>${t}${dot}</a>`;
  }).join('')}</nav>`;
}

/* ---------- 로그인 ---------- */
function renderLogin(step, code) {
  if (step === 'profile') {
    app.innerHTML = `<div class="login"><form class="login-box" id="pf">
      <img src="img/logo-stack.png" alt="아떼꼬떼 동물병원">
      <h1>반가워요! 🐾</h1><p class="sub">함께할 아이를 알려주세요</p>
      <div class="field" style="text-align:left"><label>아이 이름</label><input class="input" name="dog" required maxlength="12" placeholder="예: 보리" style="text-transform:none;letter-spacing:0;text-align:left"></div>
      <div class="field" style="text-align:left"><label>보호자님 별명</label><input class="input" name="owner" required maxlength="12" placeholder="예: 보리 엄마" style="text-transform:none;letter-spacing:0;text-align:left"></div>
      <button class="btn block">양치 교실 시작하기</button></form></div>`;
    $('#pf').onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const users = DB.users(); users[code] = { code, dog: f.get('dog').trim(), owner: f.get('owner').trim(), at: Date.now() }; S.set('users', users);
      const codes = DB.codes(); const c = codes.find((x) => x.code === code); if (c) { c.usedBy = f.get('dog').trim(); S.set('codes', codes); }
      me = { code, staff: null }; S.set('session', me);
      location.hash = '#/learn'; render();
      setTimeout(() => addCoin(code, 10, '양치 교실 입학 선물', 'welcome'), 400);
    };
    return;
  }
  if (step === 'staff') {
    app.innerHTML = `<div class="login"><form class="login-box" id="sf">
      <img src="img/logo-stack.png" alt="아떼꼬떼 동물병원">
      <h1>관리자 로그인</h1><p class="sub">답변과 피드백에 표시될 이름이에요</p>
      <div class="seg" id="rl">${Object.entries(ROLES).map(([k, v], i) => `<button type="button" data-r="${k}" class="${i ? '' : 'on'}">${v}</button>`).join('')}</div>
      <input class="input" name="name" required maxlength="10" placeholder="이름 (예: 김수의)" style="text-transform:none;letter-spacing:0">
      <button class="btn block">들어가기</button></form></div>`;
    let role = 'vet';
    $$('#rl button').forEach((b) => b.onclick = () => { role = b.dataset.r; $$('#rl button').forEach((x) => x.classList.toggle('on', x === b)); });
    $('#sf').onsubmit = (e) => { e.preventDefault(); me = { code: CONFIG.adminCode, staff: { role, name: new FormData(e.target).get('name').trim() } }; S.set('session', me); location.hash = '#/review'; render(); };
    return;
  }
  app.innerHTML = `<div class="login"><form class="login-box" id="lf">
    <img src="img/logo-stack.png" alt="아떼꼬떼 동물병원">
    <h1>양치 교실</h1>
    <p class="sub">영상을 보고 미션을 깨면서<br>우리 아이 양치 습관을 만들어요</p>
    <input class="input" name="code" required autocomplete="off" placeholder="접속 코드 입력" aria-label="접속 코드">
    <div class="err" id="err"></div>
    <button class="btn block">입장하기</button>
    <div class="demo-note">🧪 <b>시험판</b> 코드<br>보호자: <code>ATC-DEMO-01</code> ~ <code>05</code><br>관리자(수의사·트레이너): <code>${CONFIG.adminCode}</code></div>
  </form></div>`;
  $('#lf').onsubmit = (e) => {
    e.preventDefault();
    const code = new FormData(e.target).get('code').trim().toUpperCase();
    if (code === CONFIG.adminCode) return renderLogin('staff');
    if (DB.users()[code] && code !== 'ATC-SAMPLE') { me = { code, staff: null }; S.set('session', me); location.hash = '#/learn'; return render(); }
    if (!DB.codes().some((c) => c.code === code)) { $('#err').textContent = '코드를 다시 확인해 주세요'; return; }
    renderLogin('profile', code);
  };
}

/* ---------- 교육 (보호자) ---------- */
function viewLearn() {
  const st = stats(me.code), u = myUser();
  const hero = st.done
    ? `<div class="hero"><span class="deco">🎓</span><h2>${esc(u.dog)}, 졸업 축하해요!</h2><p>모든 단계를 통과했어요. 이제 매일 양치로 습관을 지켜주세요.</p><a class="btn" href="#/me">수료증 보기</a></div>`
    : `<div class="hero"><span class="deco">🦷</span><p>지금 단계 · Lv.${st.current}</p><h2>${esc(STAGES[st.current].title)}</h2><p>${esc(STAGES[st.current].goal)}</p>
        <div class="streak">${STAGES.map((s, i) => `<i class="${i < st.passed ? 'on' : ''}"></i>`).join('')}</div>
        <a class="btn" href="#/stage/${st.current}">이어서 하기 →</a></div>`;
  const p = DB.progress(me.code);
  const list = STAGES.map((s, i) => {
    const state = stageState(me.code, i);
    const w = s.videos.filter((v) => p.watched[v.id]).length;
    const lab = { locked: '<span class="badge lock">🔒 잠김</span>', open: w ? `<span class="badge">영상 ${w}/${s.videos.length}</span>` : '<span class="badge">시작 전</span>',
      pending: '<span class="badge wait">⏳ 검토 중</span>', retry: '<span class="badge retry">💪 다시 도전</span>', passed: '<span class="badge ok">합격</span>' }[state];
    const cls = state === 'locked' ? 'locked' : state === 'passed' ? 'passed' : (i === st.current ? 'current' : '');
    const inner = `<div class="em">${s.emoji}</div><div class="grow"><div class="lv">Lv.${i}</div><h3>${esc(s.title)}</h3>
      <div class="row" style="margin-top:4px">${lab}</div></div><span class="arrow">${state === 'locked' ? '' : '›'}</span>`;
    return state === 'locked' ? `<div class="stage ${cls}" data-act="locked">${inner}</div>` : `<a class="stage ${cls}" href="#/stage/${i}">${inner}</a>`;
  }).join('');
  setTimeout(() => $$('[data-act=locked]').forEach((el) => el.onclick = () => toast('앞 단계를 합격하면 열려요 🔒')));
  return `${hero}<div class="sec-title"><h2>양치 단계</h2><span>합격하면 다음 단계가 열려요</span></div><div class="path">${list}</div>
    <div class="tip">💡 미션을 올릴 때마다 <b>${CONFIG.coinName}</b>이 쌓여요. 첫 제출 +${CONFIG.coins.firstUpload}, 합격 +${CONFIG.coins.pass}, 졸업 +${CONFIG.coins.certificate}</div>`;
}

function viewStage(arg) {
  const i = Math.max(0, Math.min(STAGES.length - 1, Number(arg) || 0));
  const s = STAGES[i], state = stageState(me.code, i);
  if (state === 'locked') { setTimeout(() => go('learn')); return ''; }
  const p = DB.progress(me.code);
  const allWatched = s.videos.every((v) => p.watched[v.id]);
  const mySubs = DB.subs().filter((x) => x.code === me.code && x.stage === s.id);
  const last = mySubs[mySubs.length - 1];

  const vids = s.videos.map((v, k) => `<div class="card vid">
      <div class="vid-head"><span class="n ${p.watched[v.id] ? 'done' : ''}">${p.watched[v.id] ? '✓' : k + 1}</span><b class="grow">${esc(v.title)}</b></div>
      ${v.src ? `<video src="${esc(v.src)}" controls playsinline data-vid="${v.id}" style="border-radius:14px;width:100%"></video>`
        : `<div class="video-ph"><div><div class="play">▶</div>영상 촬영 후 이 자리에 들어가요<br><small>지금은 시험판이라 아래 버튼으로 시청 완료를 표시해요</small></div></div>`}
      ${p.watched[v.id] ? `<div class="tiny muted">시청 완료 ✓</div>` : `<button class="btn soft block" data-watch="${v.id}">시청 완료 +${CONFIG.coins.watch}</button>`}
    </div>`).join('');

  let missionBody = '';
  if (state === 'passed') {
    missionBody = `<div class="status-box ok"><b>🎉 합격했어요!</b>${last?.fb ? `<div class="fb">${badge(last.fb.role)} <b>${esc(last.fb.name)}</b><br>${esc(last.fb.text)}</div>` : ''}
      ${i < STAGES.length - 1 ? `<a class="btn block" href="#/stage/${i + 1}">다음 단계로 →</a>` : `<a class="btn block" href="#/me">수료증 보기 🎓</a>`}</div>`;
  } else if (state === 'pending') {
    missionBody = `<div class="status-box wait"><b>⏳ 선생님이 영상을 보고 있어요</b><span class="small">합격하면 다음 단계가 열리고 코인이 지급돼요.</span></div>${mediaHtml(last.media, last.mime)}`;
  } else {
    const retry = state === 'retry' && last?.fb ? `<div class="status-box retry"><b>💪 한 번 더 해봐요</b><div class="fb">${badge(last.fb.role)} <b>${esc(last.fb.name)}</b><br>${esc(last.fb.text)}</div></div>` : '';
    missionBody = retry + (allWatched ? uploadForm() : `<div class="upload"><span class="ic">🔒</span><b>영상을 모두 보면 미션을 올릴 수 있어요</b></div>`);
  }

  setTimeout(() => {
    $$('[data-watch]').forEach((b) => b.onclick = () => markWatched(b.dataset.watch, i));
    $$('[data-vid]').forEach((v) => v.addEventListener('ended', () => markWatched(v.dataset.vid, i)));
    bindUpload(s, i, mySubs.length === 0);
  });

  return `<a class="back" href="#/learn">‹ 단계 목록</a>
    <div><div class="tiny" style="color:var(--leaf);font-weight:800">Lv.${i} ${s.emoji}</div><h2 style="font-size:22px">${esc(s.title)}</h2><p class="muted small">목표 · ${esc(s.goal)}</p></div>
    <div class="sec-title"><h2>1. 영상 보기</h2><span>${s.videos.filter((v) => p.watched[v.id]).length}/${s.videos.length}</span></div>${vids}
    <div class="sec-title"><h2>2. 미션 올리기</h2></div>
    <div class="card mission"><h3>🎯 미션</h3><p class="small" style="margin-top:4px">${esc(s.mission)}</p></div>
    <div class="tip">💡 ${esc(s.tip)}</div>${missionBody}`;
}

function uploadForm() {
  return `<form class="card" id="up" style="display:grid;gap:12px">
    <label class="upload" for="file"><span class="ic">📹</span><b>미션 영상·사진 고르기</b><span class="tiny muted">휴대폰 앨범에서 고르거나 바로 찍을 수 있어요</span></label>
    <input id="file" type="file" accept="video/*,image/*" hidden>
    <div id="pv"></div>
    <div class="field"><label>아이 반응은 어땠나요?</label><div class="chips" id="rx">${REACTIONS.map((r) => `<button type="button" class="chip" data-v="${esc(r)}">${esc(r)}</button>`).join('')}</div></div>
    <div class="field"><label>선생님께 남길 말 (선택)</label><textarea class="input" name="note" maxlength="300" placeholder="궁금한 점이나 집에서의 모습을 적어주세요"></textarea></div>
    <button class="btn block" id="send" disabled>미션 제출하기</button></form>`;
}
function bindUpload(s, i, first) {
  const f = $('#up'); if (!f) return;
  let file = null, rx = '';
  $('#file').onchange = (e) => {
    file = e.target.files[0]; if (!file) return;
    if (file.size > 300 * 1024 * 1024) { toast('300MB 이하 파일로 올려주세요'); file = null; return; }
    const url = URL.createObjectURL(file);
    $('#pv').innerHTML = `<div class="media">${file.type.startsWith('video') ? `<video src="${url}" controls playsinline></video>` : `<img src="${url}" alt="미리보기">`}</div>`;
    $('#send').disabled = false;
  };
  $$('#rx .chip').forEach((c) => c.onclick = () => { rx = c.dataset.v; $$('#rx .chip').forEach((x) => x.classList.toggle('on', x === c)); });
  f.onsubmit = async (e) => {
    e.preventDefault(); if (!file) return;
    $('#send').disabled = true; $('#send').textContent = '올리는 중…';
    const key = await Files.put(file);
    const subs = DB.subs();
    subs.push({ id: uid('s'), code: me.code, stage: s.id, media: key, mime: file.type, reaction: rx, note: new FormData(f).get('note').trim(), at: Date.now(), status: 'pending', fb: null });
    S.set('subs', subs);
    const p = DB.progress(me.code); p.stages[s.id] = { status: 'pending' }; DB.saveProgress(me.code, p);
    render();
    if (first) addCoin(me.code, CONFIG.coins.firstUpload, `Lv.${i} 첫 미션 제출`, 'up.' + s.id);
    else toast('다시 올렸어요! 선생님이 곧 확인해요');
  };
}
function markWatched(vid, i) {
  const p = DB.progress(me.code); if (p.watched[vid]) return;
  p.watched[vid] = Date.now(); DB.saveProgress(me.code, p);
  render(); addCoin(me.code, CONFIG.coins.watch, '영상 시청', 'w.' + vid);
}

/* ---------- 검토 (관리자) ---------- */
let reviewTab = 'pending';
function viewReview() {
  const users = DB.users();
  const all = DB.subs().slice().reverse();
  const list = all.filter((s) => reviewTab === 'pending' ? s.status === 'pending' : s.status !== 'pending');
  setTimeout(() => {
    $$('#rt button').forEach((b) => b.onclick = () => { reviewTab = b.dataset.t; render(); });
    $$('[data-qfb]').forEach((b) => b.onclick = () => { const ta = $(`#fb-${b.dataset.id}`); ta.value = b.dataset.qfb; });
    $$('[data-judge]').forEach((b) => b.onclick = () => judge(b.dataset.id, b.dataset.judge));
  });
  const cards = list.map((s) => {
    const u = users[s.code] || { dog: '?', owner: '?' };
    const i = STAGES.findIndex((x) => x.id === s.stage);
    return `<div class="card post">
      <div class="who"><div class="avatar">🐶</div><div class="grow"><b>${esc(u.dog)} · ${esc(u.owner)}</b><span>Lv.${i} ${esc(STAGES[i]?.title)} · ${ago(s.at)}</span></div>
        ${s.status === 'pending' ? '<span class="badge wait">검토 대기</span>' : s.status === 'passed' ? '<span class="badge ok">합격</span>' : '<span class="badge retry">다시</span>'}</div>
      ${mediaHtml(s.media, s.mime)}
      ${s.reaction ? `<div class="small">아이 반응 · <b>${esc(s.reaction)}</b></div>` : ''}
      ${s.note ? `<div class="fb" style="background:var(--cream)">💬 ${esc(s.note)}</div>` : ''}
      ${s.status === 'pending' ? `<div class="chips">${QUICK_FB.map((q) => `<button class="chip" data-id="${s.id}" data-qfb="${esc(q)}">${esc(q.slice(0, 14))}…</button>`).join('')}</div>
        <textarea class="input" id="fb-${s.id}" placeholder="보호자님께 남길 피드백"></textarea>
        <div class="row"><button class="btn line grow" data-id="${s.id}" data-judge="retry">한 번 더 해봐요</button><button class="btn grow" data-id="${s.id}" data-judge="passed">합격 ✓</button></div>`
      : `<div class="fb" style="background:var(--cream)">${badge(s.fb?.role)} <b>${esc(s.fb?.name)}</b> ${esc(s.fb?.text)}</div>`}
    </div>`;
  }).join('');
  return `<div class="seg" id="rt"><button data-t="pending" class="${reviewTab === 'pending' ? 'on' : ''}">검토 대기</button><button data-t="done" class="${reviewTab === 'done' ? 'on' : ''}">검토 완료</button></div>
    ${cards || `<div class="empty"><div class="big">🌿</div>${reviewTab === 'pending' ? '검토할 미션이 없어요' : '아직 검토한 미션이 없어요'}</div>`}`;
}
function judge(id, result) {
  const subs = DB.subs(); const s = subs.find((x) => x.id === id); if (!s) return;
  const text = $(`#fb-${id}`).value.trim() || (result === 'passed' ? '아주 잘했어요! 다음 단계로 가볼게요 👏' : '조금만 더 연습해 볼까요? 천천히 해도 괜찮아요.');
  s.status = result; s.fb = { role: me.staff.role, name: me.staff.name, text, at: Date.now() };
  S.set('subs', subs);
  const p = DB.progress(s.code); p.stages[s.stage] = { status: result };
  const i = STAGES.findIndex((x) => x.id === s.stage);
  if (result === 'passed') {
    addCoin(s.code, CONFIG.coins.pass, `Lv.${i} 합격`, 'pass.' + s.stage);
    if (STAGES.every((x) => p.stages[x.id]?.status === 'passed') && !p.cert) {
      p.cert = { at: Date.now(), no: 'ATC-' + new Date().getFullYear() + '-' + String(Math.floor(Math.random() * 9000) + 1000) };
      addCoin(s.code, CONFIG.coins.certificate, '양치 교실 졸업 🎓', 'cert');
    }
  }
  DB.saveProgress(s.code, p);
  toast(result === 'passed' ? '합격 처리했어요. 다음 단계가 열렸어요' : '다시 도전으로 돌려보냈어요');
  render();
}

/* ---------- 커뮤니티 ---------- */
function viewCommunity() {
  const posts = DB.posts().slice().sort((a, b) => b.at - a.at);
  setTimeout(() => {
    $('#fab').onclick = writePost;
    $$('[data-like]').forEach((b) => b.onclick = () => {
      const ps = DB.posts(); const p = ps.find((x) => x.id === b.dataset.like);
      const k = isStaff() ? 'staff:' + me.staff.name : me.code;
      p.likes = p.likes.includes(k) ? p.likes.filter((x) => x !== k) : [...p.likes, k]; S.set('posts', ps); render();
    });
    $$('form[data-cmt]').forEach((f) => f.onsubmit = (e) => {
      e.preventDefault(); const t = new FormData(f).get('t').trim(); if (!t) return;
      const ps = DB.posts(); const p = ps.find((x) => x.id === f.dataset.cmt);
      p.cmts.push({ name: displayName(), role: isStaff() ? me.staff.role : '', text: t, at: Date.now() }); S.set('posts', ps); render();
    });
  });
  const k = isStaff() ? 'staff:' + me.staff.name : me.code;
  const html = posts.map((p) => `<article class="card post">
      <div class="who"><div class="avatar ${p.role ? 'staff' : ''}">${p.role ? '🩺' : '🐶'}</div><div class="grow"><b>${esc(p.name)} ${badge(p.role)}</b><span>${ago(p.at)}</span></div></div>
      ${p.text ? `<p class="pre small">${esc(p.text)}</p>` : ''}${mediaHtml(p.media, p.mime)}
      <div class="acts"><button data-like="${p.id}" class="${p.likes.includes(k) ? 'liked' : ''}">${p.likes.includes(k) ? '❤️' : '🤍'} ${p.likes.length}</button><span>💬 ${p.cmts.length}</span></div>
      ${p.cmts.length ? `<div class="cmts">${p.cmts.map((c) => `<div class="cmt ${c.role ? 'staff' : ''}"><b>${esc(c.name)}</b>${badge(c.role)} ${esc(c.text)}</div>`).join('')}</div>` : ''}
      <form class="cmt-form" data-cmt="${p.id}"><input class="input" name="t" maxlength="300" placeholder="${isStaff() ? '전문가 피드백 남기기' : '응원 댓글 남기기'}"><button class="btn sm">등록</button></form>
    </article>`).join('');
  return `<div class="sec-title"><h2>우리 아이 자랑하기</h2><span>사진·영상을 함께 나눠요</span></div>
    ${html || '<div class="empty"><div class="big">📷</div>첫 글을 올려주세요!</div>'}<button class="fab" id="fab" aria-label="글쓰기">＋</button>`;
}
function writePost() {
  sheet(`<h2>📷 나의 사진·영상 올리기</h2>
    <form id="wp" style="display:grid;gap:12px">
      <textarea class="input" name="text" maxlength="1000" placeholder="오늘 양치는 어땠나요? 자랑하고 싶은 순간을 적어주세요"></textarea>
      <label class="upload" for="pf2"><span class="ic">🖼️</span><b>사진·영상 고르기 (선택)</b></label><input id="pf2" type="file" accept="image/*,video/*" hidden><div id="pv2"></div>
      <div class="row"><button type="button" class="btn line grow" data-close>취소</button><button class="btn grow">올리기</button></div></form>`, (el) => {
    let file = null;
    $('#pf2', el).onchange = (e) => { file = e.target.files[0]; if (file) { const u = URL.createObjectURL(file); $('#pv2', el).innerHTML = `<div class="media">${file.type.startsWith('video') ? `<video src="${u}" controls playsinline></video>` : `<img src="${u}" alt="">`}</div>`; } };
    $('#wp', el).onsubmit = async (e) => {
      e.preventDefault(); const text = new FormData(e.target).get('text').trim();
      if (!text && !file) return toast('글이나 사진을 넣어주세요');
      const media = file ? await Files.put(file) : '';
      const ps = DB.posts(); ps.push({ id: uid('p'), by: me.code, name: displayName(), role: isStaff() ? me.staff.role : '', text, media, mime: file?.type || '', at: Date.now(), likes: [], cmts: [] }); S.set('posts', ps);
      render(); if (!isStaff()) addCoin(me.code, CONFIG.coins.firstPost, '첫 자랑 글', 'post1');
    };
  });
}

/* ---------- Q&A ---------- */
function viewQna() {
  const qs = DB.questions().slice().sort((a, b) => b.at - a.at);
  setTimeout(() => { const f = $('#fab'); if (f) f.onclick = askQuestion; });
  return `<div class="sec-title"><h2>전문가 Q&A</h2><span>수의사·트레이너가 답해요</span></div>
    ${qs.map((q) => `<a class="card q" href="#/q/${q.id}"><div class="row">${q.answers.length ? '<span class="badge ok">답변 완료</span>' : '<span class="badge wait">답변 대기</span>'}<span class="tiny muted">${esc(q.name)} · ${ago(q.at)}</span></div>
      <h3>Q. ${esc(q.title)}</h3><p class="small muted" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(q.text)}</p></a>`).join('') || '<div class="empty"><div class="big">🙋</div>아직 질문이 없어요</div>'}
    ${isStaff() ? '' : '<button class="fab" id="fab" aria-label="질문하기">？</button>'}`;
}
function viewQuestion(id) {
  const q = DB.questions().find((x) => x.id === id);
  if (!q) { setTimeout(() => go('qna')); return ''; }
  setTimeout(() => {
    const f = $('#ans'); if (!f) return;
    f.onsubmit = (e) => {
      e.preventDefault(); const fd = new FormData(f); const text = fd.get('text').trim(); if (!text) return;
      const qs = DB.questions(); const t = qs.find((x) => x.id === id);
      t.answers.push({ name: me.staff.name, role: me.staff.role, text, links: fd.getAll('links'), at: Date.now() }); S.set('qs', qs); toast('답변을 올렸어요'); render();
    };
  });
  return `<a class="back" href="#/qna">‹ Q&A 목록</a>
    <div class="card" style="display:grid;gap:8px"><span class="tiny muted">${esc(q.name)} · ${ago(q.at)}</span><h2 style="font-size:19px">Q. ${esc(q.title)}</h2><p class="pre small">${esc(q.text)}</p>${mediaHtml(q.media, q.mime)}</div>
    ${q.answers.map((a) => `<div class="answer"><div class="who"><div class="avatar staff">🩺</div><div class="grow"><b>${esc(a.name)} ${badge(a.role)}</b><span>${ago(a.at)}</span></div></div>
      <p class="pre small">${esc(a.text)}</p>${a.links?.length ? `<div class="link-btns">${a.links.map(link).join('')}</div>` : ''}</div>`).join('')
      || '<div class="empty"><div class="big">⏳</div>선생님이 곧 답변해 드릴게요</div>'}
    ${isStaff() ? `<form class="card" id="ans" style="display:grid;gap:10px"><h3 style="font-size:16px">답변하기</h3>
      <textarea class="input" name="text" placeholder="보호자님께 답변을 적어주세요"></textarea>
      <div class="field"><label>바로가기 붙이기</label><div class="chips">
        <label class="chip"><input type="checkbox" name="links" value="hospital"> 🏥 병원 예약·상담</label>
        <label class="chip"><input type="checkbox" name="links" value="center"> 🐾 유니포즈 센터</label></div></div>
      <button class="btn block">답변 올리기</button></form>` : ''}`;
}
function askQuestion() {
  sheet(`<h2>🙋 전문가에게 질문하기</h2><form id="aq" style="display:grid;gap:12px">
    <input class="input" name="title" required maxlength="60" placeholder="질문 제목">
    <textarea class="input" name="text" required maxlength="1500" placeholder="아이 나이, 상황을 함께 적어주시면 더 정확하게 답해 드릴 수 있어요"></textarea>
    <label class="upload" for="qf"><span class="ic">📎</span><b>사진·영상 붙이기 (선택)</b></label><input id="qf" type="file" accept="image/*,video/*" hidden><div id="qpv" class="tiny muted"></div>
    <div class="row"><button type="button" class="btn line grow" data-close>취소</button><button class="btn grow">질문 올리기</button></div></form>`, (el) => {
    let file = null;
    $('#qf', el).onchange = (e) => { file = e.target.files[0]; $('#qpv', el).textContent = file ? '📎 ' + file.name : ''; };
    $('#aq', el).onsubmit = async (e) => {
      e.preventDefault(); const fd = new FormData(e.target);
      const media = file ? await Files.put(file) : '';
      const qs = DB.questions(); const id = uid('q');
      qs.push({ id, by: me.code, name: displayName(), title: fd.get('title').trim(), text: fd.get('text').trim(), media, mime: file?.type || '', at: Date.now(), answers: [] }); S.set('qs', qs);
      go('q/' + id); addCoin(me.code, CONFIG.coins.firstQuestion, '첫 질문', 'q1');
    };
  });
}

/* ---------- 소식 ---------- */
let newsTab = 'notice';
function viewNews() {
  setTimeout(() => {
    $$('#nt button').forEach((b) => b.onclick = () => { newsTab = b.dataset.t; render(); });
    const w = $('#wn'); if (w) w.onclick = writeNotice;
    $$('[data-delnotice]').forEach((b) => b.onclick = () => { if (!confirm('이 공지를 지울까요?')) return; S.set('notices', DB.notices().filter((n) => n.id !== b.dataset.delnotice)); render(); });
  });
  let body = '';
  if (newsTab === 'notice') {
    const ns = DB.notices().slice().sort((a, b) => (b.pin - a.pin) || (b.at - a.at));
    body = (isStaff() ? `<button class="btn block soft" id="wn">＋ 공지·홍보 글 쓰기</button>` : '') +
      (ns.map((n) => `<article class="card notice ${n.pin ? 'pin' : ''}"><div class="row">${n.pin ? '<span class="badge wait">📌 고정</span>' : ''}<span class="badge">${esc(n.cat)}</span><span class="tiny muted grow">${ago(n.at)}</span>
        ${isStaff() ? `<button class="btn sm line" data-delnotice="${n.id}">삭제</button>` : ''}</div><h3 style="font-size:16px">${esc(n.title)}</h3><p class="pre small">${esc(n.body)}</p>${mediaHtml(n.media, n.mime)}</article>`).join('')
      || '<div class="empty"><div class="big">📢</div>아직 소식이 없어요</div>');
  } else if (newsTab === 'atc') {
    body = `<div class="card info-hero"><img src="img/logo-stack.png" alt="아떼꼬떼 동물병원"><p class="small muted">[원장님 확인 필요] 병원 소개 한두 줄</p></div>
      <div class="card info-list"><div><b>📍 주소</b><span class="muted">[원장님 확인 필요]</span></div><div><b>⏰ 진료</b><span class="muted">[원장님 확인 필요]</span></div><div><b>📞 연락처</b><span class="muted">[원장님 확인 필요]</span></div></div>
      ${link('hospital')}`;
  } else {
    body = `<div class="card" style="display:grid;gap:10px"><h2 style="font-size:20px">유니포즈 Unipaws</h2>
      <p class="small">망원동의 반려견 피트니스·행동교육 스튜디오예요. 양치 교실의 트레이닝 파트를 함께 만들고 있어요.</p>
      <div class="info-list"><div><b>🏋️ 24시</b><span>셀프 트레이닝존</span></div><div><b>🐾 1:1</b><span>방문 피트니스 수업</span></div><div><b>🎓 교육</b><span>전문가 교육 과정</span></div></div><hr class="sep">
      <p class="small"><b>이현욱 코치</b> · CCFT · 9,000회 이상 수업 · 600마리 이상 지도 · EBS 출연</p></div>
      ${link('center')}`;
  }
  return `<div class="seg" id="nt"><button data-t="notice" class="${newsTab === 'notice' ? 'on' : ''}">공지·이벤트</button><button data-t="atc" class="${newsTab === 'atc' ? 'on' : ''}">아떼꼬떼</button><button data-t="uni" class="${newsTab === 'uni' ? 'on' : ''}">유니포즈</button></div>${body}`;
}
function writeNotice() {
  sheet(`<h2>📢 공지·홍보 글 쓰기</h2><form id="nf" style="display:grid;gap:12px">
    <select class="input" name="cat"><option>공지</option><option>이벤트</option><option>아떼꼬떼</option><option>유니포즈</option></select>
    <input class="input" name="title" required maxlength="60" placeholder="제목">
    <textarea class="input" name="body" required placeholder="내용"></textarea>
    <label class="upload" for="nimg"><span class="ic">🖼️</span><b>이미지 붙이기 (선택)</b></label><input id="nimg" type="file" accept="image/*,video/*" hidden><div id="npv" class="tiny muted"></div>
    <label class="row small"><input type="checkbox" name="pin"> 맨 위에 고정</label>
    <div class="row"><button type="button" class="btn line grow" data-close>취소</button><button class="btn grow">올리기</button></div></form>`, (el) => {
    let file = null;
    $('#nimg', el).onchange = (e) => { file = e.target.files[0]; $('#npv', el).textContent = file ? '📎 ' + file.name : ''; };
    $('#nf', el).onsubmit = async (e) => {
      e.preventDefault(); const fd = new FormData(e.target); const media = file ? await Files.put(file) : '';
      const ns = DB.notices(); ns.push({ id: uid('n'), cat: fd.get('cat'), title: fd.get('title').trim(), body: fd.get('body').trim(), pin: !!fd.get('pin'), media, mime: file?.type || '', at: Date.now() }); S.set('notices', ns);
      newsTab = 'notice'; toast('올렸어요'); render();
    };
  });
}

/* ---------- 내 정보 (보호자) ---------- */
function viewMe() {
  const u = myUser(), bal = balance(me.code), p = DB.progress(me.code), st = stats(me.code);
  const mine = DB.coupons().filter((c) => c.code === me.code).sort((a, b) => b.at - a.at);
  setTimeout(() => {
    $$('[data-buy]').forEach((b) => b.onclick = () => buy(b.dataset.buy));
    $('#lo').onclick = () => { me = null; S.del('session'); location.hash = ''; render(); };
  });
  const cert = p.cert ? `<div class="cert"><img src="img/mark.png" alt=""><div class="t">CERTIFICATE</div><h2>양치 교실 수료증</h2>
      <div class="name">${esc(u.dog)}</div><p>위 친구는 아떼꼬떼 양치 교실의<br>모든 단계를 훌륭하게 마쳤기에<br>이 수료증을 드립니다.</p>
      <div class="row" style="gap:14px"><div class="seal">ATC<br>졸업</div><div class="tiny muted" style="text-align:left">${ymd(p.cert.at)}<br>No. ${esc(p.cert.no)}<br>아떼꼬떼 동물병원</div></div></div>`
    : `<div class="card"><div class="row"><span style="font-size:30px">🎓</span><div class="grow"><b>수료증</b><p class="small muted">${STAGES.length}단계를 모두 합격하면 받을 수 있어요 (${st.passed}/${STAGES.length})</p></div></div>
      <div class="mini-bar"><i style="width:${st.passed / STAGES.length * 100}%"></i></div></div>`;
  return `<div class="card row"><div class="avatar" style="width:52px;height:52px;font-size:26px">🐶</div><div class="grow"><b style="font-size:17px">${esc(u.dog)}</b><p class="small muted">${esc(u.owner)} · Lv.${st.passed}</p></div><button class="btn sm line" id="lo">로그아웃</button></div>
    <div class="wallet"><small>내 ${CONFIG.coinName}</small><div class="amt"><span class="coin">C</span>${bal}</div><small>미션과 합격으로 모은 코인을 할인권으로 바꿀 수 있어요</small></div>
    ${cert}
    <div class="sec-title"><h2>코인으로 바꾸기</h2><span>[원장님 확인 필요]</span></div>
    ${REWARDS.map((r) => `<div class="card reward"><div class="ic">${r.icon}</div><div class="grow"><b>${esc(r.title)}</b><p class="tiny muted">${esc(r.desc)}</p><p class="small" style="font-weight:700;color:var(--wood)">🪙 ${r.cost}</p></div>
      <button class="btn sm ${bal >= r.cost ? 'sun' : 'line'}" data-buy="${r.id}" ${bal >= r.cost ? '' : 'disabled'}>바꾸기</button></div>`).join('')}
    ${mine.length ? `<div class="sec-title"><h2>내 할인권</h2><span>병원·센터에서 화면을 보여주세요</span></div>${mine.map((c) => `<div class="coupon ${c.used ? 'used' : ''}"><span style="font-size:26px">${REWARDS.find((r) => r.id === c.item)?.icon || '🎟️'}</span><div class="grow"><b>${esc(REWARDS.find((r) => r.id === c.item)?.title)}</b><br><code>${esc(c.no)}</code></div><span class="badge ${c.used ? 'lock' : 'ok'}">${c.used ? '사용 완료' : '사용 가능'}</span></div>`).join('')}` : ''}
    <div class="sec-title"><h2>코인 내역</h2></div>
    <div class="card ledger">${DB.ledger(me.code).map((x) => `<div><span>${esc(x.why)} <span class="tiny muted">${ago(x.at)}</span></span><span class="${x.amt > 0 ? 'plus' : 'minus'}">${x.amt > 0 ? '+' : ''}${x.amt}</span></div>`).join('') || '<span class="muted small">아직 내역이 없어요</span>'}</div>`;
}
function buy(id) {
  const r = REWARDS.find((x) => x.id === id);
  sheet(`<h2>${r.icon} ${esc(r.title)}</h2><p>${r.cost} ${CONFIG.coinName}을 써서 할인권으로 바꿀까요?</p><p class="small muted">바꾼 할인권은 '내 할인권'에서 볼 수 있어요.</p>
    <div class="row"><button class="btn line grow" data-close>취소</button><button class="btn sun grow" id="ok">바꾸기</button></div>`, (el) => {
    $('#ok', el).onclick = () => {
      if (balance(me.code) < r.cost) return toast('코인이 부족해요');
      const l = DB.ledger(me.code); l.unshift({ amt: -r.cost, why: r.title + ' 교환', at: Date.now(), key: '' }); S.set('coin.' + me.code, l);
      const cs = DB.coupons(); cs.push({ id: uid('c'), code: me.code, item: r.id, no: 'ATC' + Math.random().toString(36).slice(2, 8).toUpperCase(), at: Date.now(), used: false }); S.set('coupons', cs);
      toast('할인권으로 바꿨어요 🎟️'); render();
    };
  });
}

/* ---------- 관리 (관리자) ---------- */
function viewManage() {
  const codes = DB.codes(), users = DB.users();
  const cs = DB.coupons().sort((a, b) => b.at - a.at);
  const learners = Object.values(users).filter((u) => u.code !== 'ATC-SAMPLE');
  setTimeout(() => {
    $('#gen').onclick = () => {
      const n = codes.length; const add = Array.from({ length: 5 }, (_, k) => ({ code: 'ATC-' + Math.random().toString(36).slice(2, 6).toUpperCase() + (n + k + 1), at: Date.now(), usedBy: '' }));
      S.set('codes', [...codes, ...add]); toast('접속 코드 5개를 만들었어요'); render();
    };
    $$('[data-use]').forEach((b) => b.onclick = () => { const all = DB.coupons(); all.find((c) => c.id === b.dataset.use).used = true; S.set('coupons', all); toast('사용 처리했어요'); render(); });
    $('#lo').onclick = () => { me = null; S.del('session'); location.hash = ''; render(); };
    $('#reset').onclick = async () => { if (!confirm('시험판의 모든 데이터를 지우고 처음 상태로 돌릴까요?')) return; Object.keys(localStorage).filter((k) => k.startsWith('atc.')).forEach((k) => localStorage.removeItem(k)); await Files.clear(); me = null; seed(); location.hash = ''; render(); };
  });
  return `<div class="card row"><div class="avatar staff" style="width:48px;height:48px">🩺</div><div class="grow"><b>${esc(me.staff.name)}</b> ${badge(me.staff.role)}<p class="tiny muted">관리자 모드</p></div><button class="btn sm line" id="lo">로그아웃</button></div>
    <div class="sec-title"><h2>수강생 진행 현황</h2><span>${learners.length}명</span></div>
    <div class="card ledger">${learners.map((u) => { const s = stats(u.code); return `<div><span><b>${esc(u.dog)}</b> <span class="tiny muted">${esc(u.owner)} · ${esc(u.code)}</span></span><span class="small">Lv.${s.passed} · ${s.pct}% · 🪙${balance(u.code)}</span></div>`; }).join('') || '<span class="small muted">아직 수강생이 없어요</span>'}</div>
    <div class="sec-title"><h2>할인권 사용 처리</h2><span>병원·센터에서 확인 후 눌러요</span></div>
    ${cs.map((c) => `<div class="coupon ${c.used ? 'used' : ''}"><div class="grow"><b>${esc(REWARDS.find((r) => r.id === c.item)?.title)}</b> <span class="tiny muted">${esc(users[c.code]?.dog || '')}</span><br><code>${esc(c.no)}</code></div>${c.used ? '<span class="badge lock">사용 완료</span>' : `<button class="btn sm" data-use="${c.id}">사용 처리</button>`}</div>`).join('') || '<div class="card small muted">아직 바꾼 할인권이 없어요</div>'}
    <div class="sec-title"><h2>접속 코드</h2><button class="btn sm" id="gen">＋ 5개 만들기</button></div>
    <div class="card ledger">${codes.map((c) => `<div><code style="font-weight:700">${esc(c.code)}</code><span class="small ${c.usedBy ? '' : 'muted'}">${c.usedBy ? '사용 중 · ' + esc(c.usedBy) : '미사용'}</span></div>`).join('')}</div>
    <button class="btn line block" id="reset">시험판 데이터 처음으로 되돌리기</button>`;
}

/* ---------------- 시작 ---------------- */
document.addEventListener('click', (e) => { if (e.target.closest('[data-act=no-link]')) toast('병원 예약 링크는 곧 연결돼요'); });
seed();
if (me && !isStaff() && !DB.users()[me.code]) { me = null; S.del('session'); }
render();
