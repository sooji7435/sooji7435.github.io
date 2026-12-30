// 툴 목록과 상세. 공개·개인 빌드가 똑같이 쓴다.
import { TOOLS } from './data.js';
import { $, h, svg, ico, G, U, P, load, save, open, toast, undo, copy } from './core.js';
import { run, demoActions, demoInput } from './demos.js';

export const S = { q: '', cat: '', plat: '', sort: load('order', 'own') };
let favs = load('favs', []); if (!Array.isArray(favs)) favs = [];

// 확장 지점: 개인 빌드가 채워 넣는다. 공개 빌드에서는 비어 있다.
export const ext = { list: () => TOOLS, tag: () => '', foot: () => '', extraTile: () => '', onDraw: () => {}, actions: {} };
export const find = id => ext.list().find(a => a.id === id);

const cmds = a => a.cli_command ?? [];
const size = n => n ? (n >= 1000 ? (n / 1000).toFixed(1) + 'GB' : n + 'MB') : '';
const ua = navigator.userAgent, mobile = /Android|iPhone|iPad/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1);
const OS = mobile ? '' : /Win/.test(ua) ? 'win' : /Mac/.test(ua) ? 'mac' : '';
const files = a => [['mac', 'Mac', a.download_mac_url, a.download_mac_mb], ['win', 'Windows', a.download_win_url, a.download_win_mb]].filter(f => f[2]).sort((x, y) => (y[0] === OS) - (x[0] === OS));
const btn = (a, act, t, c = 'pill main') => `<button class="${c}" data-act="${act}" data-id="${h(a.id)}" data-n="0" aria-label="${h(a.name)} ${t}">${t}</button>`;
const link = (a, u, t, c = 'pill main') => new URL(u).hostname === 'example.com' ? btn(a, 'sample', t, c) : `<a class="${c}" href="${h(u)}" target="_blank" rel="noopener" aria-label="${h(a.name)} ${t}">${t}</a>`;
const storeName = u => ({ 'apps.apple.com': 'App Store', 'testflight.apple.com': 'TestFlight' })[new URL(u).hostname] ?? '열기';
const soon = a => btn(a, 'detail', '준비 중', 'pill big');

// 카드의 메인 버튼
function action(a) {
  const f = files(a);
  if (a.platform === 'web') return a.demo_key ? btn(a, 'run', '바로 실행') : a.action_url ? link(a, a.action_url, '바로 실행') : soon(a);
  if (a.platform === 'ios') return a.action_url ? link(a, a.action_url, storeName(a.action_url)) : soon(a);
  if (a.platform === 'cli') return cmds(a).length ? btn(a, 'copy', '명령어 복사') : soon(a);
  if (!f.length) return a.action_url ? link(a, a.action_url, '다운로드') : soon(a);
  if (f[0][0] === OS) return link(a, f[0][2], '다운로드');
  return f.length > 1 ? btn(a, 'detail', '다운로드') : link(a, f[0][2], f[0][1] + '용 받기');
}
// 상세의 메인 영역
function mainArea(a) {
  const f = files(a);
  if (a.platform === 'desktop' && f.length) return f.map(([, n, u, m], i) => link(a, u, `${n}용 다운로드${m ? ' · ' + size(m) : ''}`, i && OS ? 'pill big' : 'pill main')).join('') + (a.action_url ? link(a, a.action_url, '모든 버전', 'pill big') : '');
  if (a.platform === 'ios') return a.action_url ? link(a, a.action_url, storeName(a.action_url) + '에서 열기') : `<p class="dim">App Store 링크를 준비 중입니다.${a.github_url ? ' 아래에서 소스 코드를 먼저 볼 수 있어요.' : ''}</p>`;
  return a.platform === 'cli' ? '' : action(a);
}

const tint = a => a.color === '#26262b' ? '#85858f' : a.color;
const tile = a => `<article class="tile" style="--c:${h(tint(a))}">${ico(a)}<div class="marks"><span class="tag">${P[a.platform]}</span><span class="duo">${a.is_pinned ? `<span class="tag" title="상단 고정">${svg(U.pin)}<span class="pt">고정</span></span>` : ''}${ext.tag(a)}</span></div><h2><button data-act="detail" data-id="${h(a.id)}">${h(a.name)}</button></h2><p>${h(a.tagline)}</p><div class="do">${action(a)}<button class="more" data-act="detail" data-id="${h(a.id)}" aria-label="${h(a.name)} 자세히">자세히</button></div></article>`;

export const sorted = l => [...l].sort((a, b) => !!b.is_pinned - !!a.is_pinned || (S.sort === 'name' ? a.name.localeCompare(b.name, 'ko') : S.sort === 'new' ? (b.releases?.[0]?.date ?? '').localeCompare(a.releases?.[0]?.date ?? '') : 0));
const hit = a => S.q.toLowerCase().trim().split(/\s+/).every(w => [a.name, a.tagline, a.category, a.description, P[a.platform]].join(' ').toLowerCase().includes(w));

export function draw() {
  const all = ext.list(), cats = [...new Set(all.map(a => a.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ko'));
  if (S.cat && S.cat !== '*' && !cats.includes(S.cat)) S.cat = '';
  const chip = (k, v, n) => `<button data-act="chip" data-k="${k}" data-id="${h(v)}" aria-pressed="${S[k] === v}">${h(n)}</button>`;
  $('#c-cat').innerHTML = '<span>용도</span>' + chip('cat', '', '전체') + cats.map(c => chip('cat', c, c)).join('') + chip('cat', '*', '즐겨찾기');
  $('#c-plat').innerHTML = '<span>플랫폼</span>' + chip('plat', '', '전체') + Object.entries(P).map(([k, n]) => chip('plat', k, n)).join('');
  const l = sorted(all.filter(a => hit(a) && (!S.cat || (S.cat === '*' ? favs.includes(a.id) : a.category === S.cat)) && (!S.plat || a.platform === S.plat)));
  const plain = !S.q.trim() && !S.cat && !S.plat, onlyFav = S.cat === '*' && !S.q.trim() && !S.plat, extra = plain ? ext.extraTile() : '';
  $('#n').textContent = `툴 ${l.length}개`;
  $('#list').innerHTML = l.length || extra ? `<div class="tiles">${l.map(tile).join('')}${extra}</div>`
    : `<div class="empty"><h2>${plain ? '아직 올린 툴이 없습니다' : onlyFav ? '즐겨찾기한 툴이 없습니다' : '조건에 맞는 툴이 없습니다'}</h2>${onlyFav ? '<p class="dim">상세 창에서 하트를 누르면 여기에 모입니다.</p>' : ''}${plain ? '' : '<button class="pill" data-act="clear">검색과 필터 지우기</button>'}</div>`;
  ext.onDraw();
}

let cur = '', guide = false;
export function detail(id) {
  const a = find(id); if (!a) return; cur = id;
  const f = favs.includes(id);
  $('#detail').style.setProperty('--c', tint(a));
  $('#detail').innerHTML = `<div class="bar"><span class="acts"><span class="tag">${P[a.platform]}</span><span class="dim small">${h(a.category)}</span>${ext.tag(a)}</span><span class="acts"><button class="x${f ? ' on' : ''}" data-act="fav" data-id="${h(id)}" aria-pressed="${f}" aria-label="즐겨찾기">${svg(U.heart)}</button><button class="x" data-act="close" aria-label="닫기">${svg(U.x)}</button></span></div>
 <div class="body"><div class="id">${ico(a)}<div><h2>${h(a.name)}</h2><p class="dim">${h(a.tagline)}</p></div></div>
 <div class="acts">${mainArea(a)}${a.platform === 'web' ? `<button class="pill big" data-act="guide" aria-expanded="${guide}">홈 화면에 추가</button>` : ''}</div>
 ${a.platform === 'web' && guide ? `<div><p class="dim small gap">${a.action_url ? '툴 주소를 iPhone Safari로 연 다음 따라 하세요.' : '이 툴은 툴박스 안에서 열립니다. 이 사이트를 iPhone Safari로 열고 따라 하면 툴박스가 홈 화면에 추가됩니다.'}</p><ol class="steps"><li>${svg(U.share)}<span>공유 버튼을 누릅니다</span></li><li>${svg(U.plus)}<span>‘홈 화면에 추가’를 고릅니다</span></li><li>${svg(U.phone)}<span>‘웹 앱으로 열기’를 켠 채 추가합니다</span></li></ol></div>` : ''}
 ${cmds(a).length ? `<div>${cmds(a).map((c, i) => `<div class="cmd"><code>${h(c)}</code><button class="pill" data-act="copy" data-id="${h(id)}" data-n="${i}" aria-label="${i + 1}번째 명령어 복사">복사</button></div>`).join('')}</div>` : ''}
 ${a.description ? `<p class="pre">${h(a.description)}</p>` : ''}
 ${a.releases?.length ? `<div>${a.releases.map(r => `<div class="ver"><b>${h(r.version)}</b><span class="dim small">${h(r.date.replaceAll('-', '.'))}</span><p class="pre">${h(r.notes) || '변경 내용이 적혀 있지 않습니다.'}</p></div>`).join('')}</div>` : ''}
 ${a.github_url ? `<a class="src" href="${h(a.github_url)}" target="_blank" rel="noopener">${svg(U.code)}<span><b>소스 코드 (GitHub)</b><span class="dim small">${h(a.github_url.replace('https://', ''))}</span></span>${svg(U.out)}</a>` : ''}
 ${ext.foot(a)}</div>`;
  open('#detail');
}

export function start() {
  const actions = {
    clear: () => { S.q = S.cat = S.plat = ''; $('#q').value = ''; draw(); },
    chip: (id, n, b) => { const k = b.dataset.k; S[k] = S[k] === id ? '' : id; draw(); [...document.querySelectorAll('.chips button')].find(x => x.dataset.k === k && x.dataset.id === id)?.focus({ preventScroll: true }); },
    detail: id => { guide = false; detail(id); },
    guide: () => { guide = !guide; detail(cur); $('#detail [data-act=guide]').focus(); },
    fav: id => { const on = favs.includes(id); favs = on ? favs.filter(x => x !== id) : [...favs, id]; save('favs', favs); draw(); detail(id); $('#detail .x').focus(); toast(on ? '즐겨찾기에서 뺐습니다' : '즐겨찾기에 넣었습니다'); },
    copy: (id, n) => copy(cmds(find(id))[n], '명령어를 복사했습니다'),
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
  $('#sort').value = S.sort;
  $('#sort').addEventListener('change', e => { S.sort = e.target.value; save('order', S.sort); draw(); });
  document.addEventListener('keydown', e => {
    if (e.target.id === 'q' && e.key === 'Enter' && !e.isComposing && S.q.trim()) { e.preventDefault(); $('#list .do .pill')?.click(); }
    if (e.key === '/' && !e.target.closest('input,textarea,select,dialog') && !$('#v-tools').hidden && !$('dialog[open]')) { e.preventDefault(); $('#q').focus(); }
  });
  draw();
}
