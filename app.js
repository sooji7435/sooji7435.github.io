// 툴 목록과 상세. 공개·개인 빌드가 똑같이 쓴다.
import { SITE, TOOLS } from './data.js';
import { $, h, md, svg, ico, U, P, PI, load, save, open, toast, undo, copy } from './core.js';
import { qr } from './qr.js';
import { run, demoActions, demoInput } from './demos.js';

export const S = { q: '', cat: '', plat: '', sort: load('order', 'own') };
let favs = load('favs', []); if (!Array.isArray(favs)) favs = [];

// 확장 지점: 개인 빌드가 채워 넣는다. 공개 빌드에서는 비어 있다.
export const ext = { list: () => TOOLS, shown: () => TOOLS.length, tag: () => '', foot: () => '', extraTile: () => '', linkable: () => true, onDraw: () => {}, actions: {} };
const known = new Set(Object.keys(P)), TITLE = document.title;
export const find = id => ext.list().find(a => a.id === id);

const cmds = a => a.cli_command ?? [];
const size = n => n ? (n >= 1000 ? (n / 1000).toFixed(1) + 'GB' : n + 'MB') : '';
const ua = navigator.userAgent, mobile = /Android|iPhone|iPad/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1);
const OS = mobile ? '' : /Win/.test(ua) ? 'win' : /Mac/.test(ua) ? 'mac' : '';
const files = a => [['mac', 'Mac', a.download_mac_url, a.download_mac_mb], ['win', 'Windows', a.download_win_url, a.download_win_mb]].filter(f => f[2]).sort((x, y) => (y[0] === OS) - (x[0] === OS));
// 버튼 종류: main(검정) 스토어·다운로드, run(주황) 바로 실행, line(테두리) 명령어 복사와 보조 동작
const btn = (a, act, t, c, i) => `<button class="pill ${c}" data-act="${act}" data-id="${h(a.id)}" data-n="0" aria-label="${h(a.name)} ${t}">${svg(U[i])}${t}</button>`;
const link = (a, u, t, c, i) => new URL(u).hostname === 'example.com' ? btn(a, 'sample', t, c, i) : `<a class="pill ${c}" href="${h(u)}" target="_blank" rel="noopener" aria-label="${h(a.name)} ${t}">${svg(U[i])}${t}</a>`;
const storeName = u => ({ 'apps.apple.com': 'App Store', 'testflight.apple.com': 'TestFlight' })[new URL(u).hostname] ?? '열기';
const soon = a => btn(a, 'detail', '준비 중', 'line', 'clock');

// 카드의 메인 버튼
function action(a) {
  const f = files(a);
  if (a.platform === 'web') return a.demo_key ? btn(a, 'run', '바로 실행', 'run', 'play') : a.action_url ? link(a, a.action_url, '바로 실행', 'run', 'play') : soon(a);
  if (a.platform === 'ios') return a.action_url ? link(a, a.action_url, storeName(a.action_url), 'main', 'store') : soon(a);
  if (a.platform === 'cli') return cmds(a).length ? btn(a, 'copy', '명령어 복사', 'line', 'copy') : soon(a);
  if (!f.length) return a.action_url ? link(a, a.action_url, '다운로드', 'main', 'down') : soon(a);
  if (f[0][0] === OS) return link(a, f[0][2], '다운로드', 'main', 'down');
  return f.length > 1 ? btn(a, 'detail', '다운로드', 'main', 'down') : link(a, f[0][2], f[0][1] + '용 받기', 'main', 'down');
}
// 상세의 메인 영역
function mainArea(a) {
  const f = files(a);
  if (a.platform === 'desktop' && f.length) return f.map(([, n, u, m], i) => link(a, u, `${n}용 다운로드${m ? ' · ' + size(m) : ''}`, i && OS ? 'line' : 'main', 'down')).join('') + (a.action_url ? link(a, a.action_url, '모든 버전', 'line', 'out') : '');
  if (a.platform === 'ios') return a.action_url ? link(a, a.action_url, storeName(a.action_url) + '에서 열기', 'main', 'store') : `<p class="dim">App Store 링크를 준비 중입니다.${a.github_url ? ' 아래에서 소스 코드를 먼저 볼 수 있어요.' : ''}</p>`;
  return a.platform === 'cli' ? '' : action(a);
}

const tint = a => a.color === '#26262b' ? '#85858f' : a.color;
const star = (a, c = '') => { const on = favs.includes(a.id); return `<button class="star${on ? ' on' : ''}${c}" data-act="fav" data-id="${h(a.id)}" aria-pressed="${on}" aria-label="${h(a.name)} 즐겨찾기">${svg(U.star)}</button>`; };
const badge = a => `<span class="badge">${svg(PI[a.platform])}${P[a.platform]}</span>`;
const tile = a => `<article class="tile" style="--c:${h(tint(a))}"><div class="tile-top">${ico(a)}${badge(a)}${star(a)}</div><h2><button data-act="detail" data-id="${h(a.id)}">${h(a.name)}</button></h2><p>${h(a.tagline)}</p><div class="meta">${a.category ? `<span class="tag cat">${h(a.category)}</span>` : ''}${a.is_pinned ? `<span class="tag">${svg(U.pin)}고정</span>` : ''}${ext.tag(a)}</div><div class="do">${action(a)}<button class="more" data-act="detail" data-id="${h(a.id)}" aria-label="${h(a.name)} 자세히">자세히</button></div></article>`;

export const sorted = l => [...l].sort((a, b) => !!b.is_pinned - !!a.is_pinned || (S.sort === 'name' ? a.name.localeCompare(b.name, 'ko') : S.sort === 'new' ? (b.releases?.[0]?.date ?? '').localeCompare(a.releases?.[0]?.date ?? '') : 0));
const hit = a => S.q.toLowerCase().trim().split(/\s+/).every(w => [a.name, a.tagline, a.category, a.description, P[a.platform]].join(' ').toLowerCase().includes(w));

export function draw() {
  const all = ext.list(), cats = [...new Set(all.map(a => a.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ko'));
  if (S.cat && S.cat !== '*' && !cats.includes(S.cat)) S.cat = '';
  const chip = (k, v, n, c) => `<button data-act="chip" data-k="${k}" data-id="${h(v)}" aria-pressed="${S[k] === v}">${n}${c == null ? '' : `<span>${c}</span>`}</button>`;
  const found = all.filter(hit), count = p => found.filter(a => a.platform === p).length;
  // 등록된 툴이 하나도 없는 플랫폼은 탭을 만들지 않는다
  const plats = Object.entries(P).filter(([k]) => all.some(a => a.platform === k)); if (S.plat && !plats.some(([k]) => k === S.plat)) S.plat = '';
  $('#c-plat').innerHTML = chip('plat', '', '전체', found.length) + plats.map(([k, n]) => chip('plat', k, n, count(k))).join('');
  $('#c-cat').innerHTML = chip('cat', '*', svg(U.star) + '즐겨찾기') + chip('cat', '', '모든 용도') + cats.map(c => chip('cat', c, h(c))).join('');
  const l = sorted(found.filter(a => (!S.cat || (S.cat === '*' ? favs.includes(a.id) : a.category === S.cat)) && (!S.plat || a.platform === S.plat)));
  const plain = !S.q.trim() && !S.cat && !S.plat, onlyFav = S.cat === '*' && !S.q.trim() && !S.plat, extra = plain ? ext.extraTile() : '';
  $('#n').textContent = `툴 ${l.length}개`; if ($('#pubn')) $('#pubn').textContent = ext.shown();
  const cond = [S.q.trim() && `‘${S.q.trim()}’`, P[S.plat], S.cat === '*' ? '즐겨찾기' : S.cat].filter(Boolean).join(', ');
  $('#list').innerHTML = l.length || extra ? `<div class="tiles">${l.map(tile).join('')}${extra}</div>`
    : `<div class="empty">${svg(onlyFav ? U.star : U.find)}<h2>${plain ? '아직 올린 툴이 없습니다' : onlyFav ? '즐겨찾기한 툴이 없습니다' : '조건에 맞는 툴이 없습니다'}</h2>${onlyFav ? '<p class="dim">카드의 별을 누르면 여기에 모입니다.</p>' : plain ? '' : `<p class="dim">${h(cond)}에 해당하는 툴을 찾지 못했습니다.</p>`}${plain ? '' : `<button class="pill main" data-act="clear">${onlyFav ? '전체 툴 보기' : '필터 초기화'}</button>`}</div>`;
  ext.onDraw(); fade(); clearTimeout(later); later = setTimeout(sync, 200);
}

/* 주소와 화면 맞추기: ?q=검색어&platform=ios&category=생활&tool=pickple
   검색과 필터는 지금 주소를 고쳐 쓰고, 상세를 열 때만 방문 기록을 하나 쌓는다. 그래야 뒤로 가기로 상세가 닫힌다.
   즐겨찾기는 사람마다 다르므로 주소에 넣지 않는다. */
let later;
function sync(push) {
  clearTimeout(later); const p = new URLSearchParams(), put = (k, v) => v && p.set(k, v);
  put('q', S.q.trim()); put('platform', S.plat); put('category', S.cat === '*' ? '' : S.cat); put('tool', cur);
  const url = location.pathname + (p.size ? '?' + p : '') + location.hash; document.title = cur ? `${find(cur)?.name ?? ''} | ${TITLE}` : TITLE;
  if (url === location.pathname + location.search + location.hash) return;
  try { push === true ? history.pushState({ tool: true }, '', url) : history.replaceState(history.state, '', url); } catch {} // 너무 자주 바꾸면 Safari가 막는다
}
function readURL() {
  const p = new URLSearchParams(location.search), get = k => p.get(k) ?? '', cat = get('category');
  const next = { q: get('q'), plat: known.has(get('platform')) ? get('platform') : '', cat: cat === '*' ? '' : cat };
  return { next, tool: get('tool') };
}
const share = id => { const u = new URL(SITE || location.origin + location.pathname); u.searchParams.set('tool', id); return u.href; };

// 용도 줄이 화면보다 길면, 더 볼 것이 남은 쪽 끝을 흐리게 한다
function fade() { const c = $('#c-cat'), rest = c.scrollWidth - c.clientWidth - c.scrollLeft; c.style.setProperty('--l', c.scrollLeft > 2 ? '28px' : '0px'); c.style.setProperty('--r', rest > 2 ? '44px' : '0px'); }

let cur = '', guide = false;
export function detail(id, push = true) {
  const a = find(id); if (!a) return false; const fresh = !$('#detail').open, notes = cur === id && !!$('#detail .notes-d')?.open; cur = id;
  $('#detail').style.setProperty('--c', tint(a));
  const acts = `<div class="acts go-acts">${mainArea(a)}${ext.linkable(a) ? `<button class="pill line" data-act="link" data-id="${h(id)}">${svg(U.link)}링크 복사</button>` : ''}${a.platform === 'web' ? `<button class="pill line" data-act="guide" aria-expanded="${guide}">홈 화면에 추가</button>` : ''}</div>`;
  $('#detail').innerHTML = `<div class="bar"><span class="acts">${badge(a)}${a.category ? `<span class="tag">${h(a.category)}</span>` : ''}${ext.tag(a)}</span><span class="acts">${star(a, ' x')}<button class="x" data-act="close" aria-label="닫기">${svg(U.x)}</button></span></div>
 <div class="body"><div class="id">${ico(a)}<div><h2 tabindex="-1" autofocus>${h(a.name)}</h2><p class="dim">${h(a.tagline)}</p></div></div>
 ${a.platform === 'cli' ? '' : acts}
 ${a.platform === 'web' && guide ? `<div><p class="dim small gap">${a.action_url ? '툴 주소를 iPhone Safari로 연 다음 따라 하세요.' : '이 툴은 툴박스 안에서 열립니다. 이 사이트를 iPhone Safari로 열고 따라 하면 툴박스가 홈 화면에 추가됩니다.'}</p><ol class="steps"><li>${svg(U.share)}<span>공유 버튼을 누릅니다</span></li><li>${svg(U.plus)}<span>‘홈 화면에 추가’를 고릅니다</span></li><li>${svg(U.phone)}<span>‘웹 앱으로 열기’를 켠 채 추가합니다</span></li></ol></div>` : ''}
 ${scan(a)}
 ${cmds(a).length ? `<div>${cmds(a).map((c, i) => `<div class="cmd"><code>${h(c)}</code><button class="pill" data-act="copy" data-id="${h(id)}" data-n="${i}" aria-label="${i + 1}번째 명령어 복사">복사</button></div>`).join('')}</div>` : ''}
 ${a.platform === 'cli' ? acts : ''}
 ${a.description ? `<p class="pre">${h(a.description)}</p>` : ''}
 ${made(a, notes)}
 ${a.releases?.length ? `<div class="vers"><h3>업데이트</h3>${a.releases.map(r => `<div class="ver"><b>${h(r.version)}</b><span class="dim small">${h(r.date.replaceAll('-', '.'))}</span><p class="pre">${h(r.notes) || '변경 내용이 적혀 있지 않습니다.'}</p></div>`).join('')}</div>` : ''}
 ${a.github_url ? `<a class="src" href="${h(a.github_url)}" target="_blank" rel="noopener">${svg(U.code)}<span><b>소스 코드 (GitHub)</b><span class="dim small">${h(a.github_url.replace('https://', ''))}</span></span>${svg(U.out)}</a>` : ''}
 ${ext.foot(a)}</div>`;
  open('#detail'); if (fresh) sync(push); return true;
}
// 아래쪽 포트폴리오 영역. 채운 칸만 나오고, 모두 비어 있으면 영역 자체가 없다
const made = (a, notesOpen) => {
  const facts = [['역할', a.role], ['인원', a.team], ['기간', a.period]].filter(f => f[1]), stack = a.techStack ?? [];
  if (!facts.length && !stack.length && !a.devNotes) return '';
  return `<section class="made"><h3>만든 과정</h3>${facts.length ? `<dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${h(v)}</dd></div>`).join('')}</dl>` : ''}${stack.length ? `<ul class="stack" aria-label="기술 스택">${stack.map(s => `<li>${h(s)}</li>`).join('')}</ul>` : ''}${a.devNotes ? `<details class="notes-d"${notesOpen ? ' open' : ''}><summary><span class="off">개발 노트 보기</span><span class="on">개발 노트 접기</span>${svg(U.down2)}</summary><div class="md">${md(a.devNotes)}</div></details>` : ''}</section>`;
};
// 폰 화면에 뜬 QR은 그 폰으로 찍을 수 없으므로, 마우스를 쓰는 화면에서만 보여 준다
const scan = a => {
  if (a.platform !== 'ios' || !a.action_url || !matchMedia('(hover:hover)').matches) return '';
  const code = qr(a.action_url, `${h(a.name)} ${storeName(a.action_url)} QR 코드`); return code && `<div class="scan">${code}<p><b>iPhone에서 바로 받기</b><span class="dim small">카메라로 비추면 ${storeName(a.action_url)} 페이지가 열립니다.</span></p></div>`;
};
// 복사에 성공했을 때만 누른 버튼이 잠깐 체크 표시로 바뀐다
async function copied(b, text, msg) {
  if (!await copy(text, msg)) return;
  clearTimeout(b.timer); b._html ??= b.innerHTML; b.innerHTML = svg(U.check) + '복사됨'; b.classList.add('done');
  b.timer = setTimeout(() => { b.innerHTML = b._html; b.classList.remove('done'); }, 1800);
}

function drawTheme() { const now = toolboxTheme.get(); $('#theme').innerHTML = [['light', '라이트', 'sun'], ['dark', '다크', 'moon'], ['system', '시스템', 'auto']].map(([k, n, i]) => `<button data-act="theme" data-id="${k}" aria-pressed="${k === now}" aria-label="${n} 테마" title="${n}">${svg(U[i])}<span>${n}</span></button>`).join(''); }

export function start() {
  drawTheme();
  // 키보드가 없는 기기에는 Enter 안내 대신 무엇으로 찾을 수 있는지 알려 준다
  const touch = matchMedia('(hover:none),(max-width:640px)'), hint = () => { $('#q').placeholder = touch.matches ? '툴 이름이나 용도로 검색' : '툴 검색, Enter로 첫 번째 툴 열기'; };
  touch.addEventListener('change', hint); hint();
  $('#c-cat').addEventListener('scroll', fade, { passive: true }); new ResizeObserver(fade).observe($('#c-cat'));
  const actions = {
    clear: () => { S.q = S.cat = S.plat = ''; $('#q').value = ''; draw(); $('.chips [aria-pressed=true]').focus({ preventScroll: true }); },
    chip: (id, n, b) => { const k = b.dataset.k; S[k] = S[k] === id ? '' : id; draw(); [...document.querySelectorAll('.chips button,.tabs button')].find(x => x.dataset.k === k && x.dataset.id === id)?.focus({ preventScroll: true }); },
    detail: id => { guide = false; detail(id); },
    guide: () => { guide = !guide; detail(cur); $('#detail [data-act=guide]').focus(); },
    fav: (id, n, b) => {
      const on = favs.includes(id), inDetail = !!b.closest('#detail'); favs = on ? favs.filter(x => x !== id) : [...favs, id]; save('favs', favs); draw(); if (inDetail) detail(id);
      const s = [...document.querySelectorAll(inDetail ? '#detail .star' : '.tile .star')].find(x => x.dataset.id === id);
      if (!on) s?.classList.add('pop'); (s ?? $('.chips [aria-pressed=true]'))?.focus({ preventScroll: true });
      toast(on ? '즐겨찾기에서 뺐습니다' : '즐겨찾기에 넣었습니다');
    },
    theme: id => { const now = toolboxTheme.get(), l = ['light', 'dark', 'system']; toolboxTheme.set(id === now ? l[(l.indexOf(now) + 1) % 3] : id); drawTheme(); $('#theme [aria-pressed=true]').focus(); },
    copy: (id, n, b) => copied(b, cmds(find(id))[n], '명령어를 복사했습니다'),
    link: (id, n, b) => copied(b, share(id), '링크를 복사했습니다'),
    sample: () => toast('예시 주소라 받을 파일이 없습니다.'),
    run: id => run(find(id)), undo, close: (id, n, b) => b.closest('dialog').close(),
    ...demoActions, ...ext.actions,
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (b) return actions[b.dataset.act]?.(b.dataset.id, +b.dataset.n, b);
    if (e.target.matches('#detail,#ask,#out')) { const r = e.target.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) e.target.close(); }
  });
  document.addEventListener('input', e => { if (e.target.id === 'q') { S.q = e.target.value; draw(); } else demoInput(e.target); });
  $('#detail').addEventListener('close', () => { cur = ''; if (history.state?.tool) history.back(); else sync(); });
  addEventListener('popstate', () => {
    const { next, tool } = readURL();
    if (Object.keys(next).some(k => next[k] !== S[k].trim()) && S.cat !== '*') { Object.assign(S, next); $('#q').value = S.q; draw(); }
    if (tool && tool !== cur) detail(tool, false); else if (!tool && $('#detail').open) $('#detail').close();
  });
  $('#sort').value = S.sort;
  $('#sort').addEventListener('change', e => { S.sort = e.target.value; save('order', S.sort); draw(); });
  document.addEventListener('keydown', e => {
    if (e.target.id === 'q' && e.key === 'Enter' && !e.isComposing && S.q.trim()) { e.preventDefault(); $('#list .do .pill')?.click(); }
    if (e.key === '/' && !e.target.closest('input,textarea,select,dialog') && !$('#v-tools').hidden && !$('dialog[open]')) { e.preventDefault(); $('#q').focus(); }
  });
  const { next, tool } = readURL(); Object.assign(S, next); $('#q').value = S.q;
  draw(); if (tool && !detail(tool, false)) { toast('링크의 툴을 찾을 수 없습니다'); sync(); }
}
