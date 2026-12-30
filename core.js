// 여러 화면이 함께 쓰는 작은 도구들
export const $ = s => document.querySelector(s);
export const h = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// 개발 노트용 아주 작은 마크다운: ## 제목, - 목록, **굵게**, `코드`, 빈 줄로 나눈 문단. 나머지는 글자 그대로 보여 준다
const inline = s => h(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>');
export function md(text) {
  const out = []; let kind = '', rows = [];
  const flush = () => { if (rows.length) out.push(kind === 'ul' ? `<ul>${rows.map(r => `<li>${r}</li>`).join('')}</ul>` : `<p>${rows.join('<br>')}</p>`); rows = []; };
  for (const line of text.split('\n')) {
    const s = line.trim(), head = s.match(/^#{1,4} (.+)$/), item = s.match(/^[-*] (.+)$/), next = item ? 'ul' : 'p';
    if (!s || head || next !== kind) flush();
    if (head) out.push(`<h4>${inline(head[1])}</h4>`); else if (s) { kind = next; rows.push(inline(item ? item[1] : s)); }
  }
  flush(); return out.join('');
}
export const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const load = (k, d) => { try { return JSON.parse(localStorage.getItem('toolbox.' + k)) ?? d; } catch { return d; } };
export const save = (k, v) => { try { localStorage.setItem('toolbox.' + k, JSON.stringify(v)); return true; } catch { return false; } };

export const P = { web: '웹앱', ios: 'iOS', desktop: '데스크톱', cli: 'CLI' };
// 플랫폼 배지에 붙는 작은 아이콘
export const PI = {
  web: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>',
  ios: '<rect x="6.500" y="2.500" width="11" height="19" rx="3"/><path d="M10.500 18.500h3"/>',
  desktop: '<rect x="3" y="4.500" width="18" height="12" rx="2.500"/><path d="M9 20h6M12 16.500V20"/>',
  cli: '<path d="M5 7l5 5-5 5M12.500 17.500H19"/>',
};
export const G = {
  timer: ['타이머', '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 2M9.500 2.500h5"/>'],
  note: ['메모', '<path d="M5 3h10l4 4v14H5zM9 11h6M9 15h6"/>'],
  pill: ['알약', '<rect x="2.500" y="7.500" width="19" height="9" rx="4.500" transform="rotate(-45 12 12)"/><path d="M8.800 8.800l6.400 6.400"/>'],
  window: ['창', '<rect x="3" y="4" width="18" height="14" rx="2.500"/><path d="M3 8.500h18M8 21.500h8"/>'],
  term: ['터미널', '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9l3 3-3 3M13 15h4"/>'],
  pin: ['지도', '<path d="M12 21s7-6.500 7-11a7 7 0 1 0-14 0c0 4.500 7 11 7 11z"/><circle cx="12" cy="10" r="2.500"/>'],
  game: ['게임', '<rect x="2" y="6.500" width="20" height="12" rx="6"/><path d="M8 10.500v4M6 12.500h4M15 11.500h.01M17.500 14h.01"/>'],
  chart: ['차트', '<path d="M4 20h16M7 16v-5M12 16V5M17 16V8"/>'],
  cam: ['카메라', '<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.500" r="3.500"/><path d="M8 7l1.500-3h5L16 7"/>'],
  bolt: ['번개', '<path d="M13 2.500 5.500 13.500H11l-1 8 8-11.500h-5.500z"/>'],
};
export const U = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500 21 21"/>',
  pin: '<path d="M8 3h8M9.500 3v6L6 13.500h12L14.500 9V3M12 13.500V21"/>',
  star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>',
  play: '<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>',
  store: '<path d="M5.500 8.500h13l1 12h-15zM8.500 8.500V7a3.500 3.500 0 0 1 7 0v1.500"/>',
  down: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  find: '<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500 21 21"/>',
  copy: '<rect x="8.500" y="8.500" width="11.500" height="11.500" rx="2.500"/><path d="M15.500 8.500V6A2.500 2.500 0 0 0 13 3.500H6A2.500 2.500 0 0 0 3.500 6v7A2.500 2.500 0 0 0 6 15.500h2.500"/>',
  clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1.100 1.100M17.300 17.300l1.100 1.100M18.400 5.600l-1.100 1.100M6.700 17.300l-1.100 1.100"/>',
  moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/>',
  auto: '<rect x="3" y="4.500" width="18" height="12" rx="2.500"/><path d="M9 20h6M12 16.500V20"/>',
  down2: '<path d="M7 10l5 5 5-5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1.200 1.200M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1.200-1.200"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  share: '<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>',
  plus: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>',
  phone: '<rect x="6" y="2.500" width="12" height="19" rx="3"/><path d="M9 8h2v2H9zM13 8h2v2h-2zM9 13h2v2H9z"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"/>',
  out: '<path d="M8 16 17 7M9 7h8v8"/>',
};
export const svg = p => `<svg class="g" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const fg = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) > 150 ? '#141414' : '#fff'; };
export const ico = a => a.icon_image ? `<span class="ico"><img src="${h(a.icon_image)}" alt="" width="88" height="88"></span>` : `<span class="ico" style="background:${h(a.color)};color:${fg(a.color)}">${svg(G[a.icon][1])}</span>`;

// 창(dialog)과 알림. 알림은 맨 위에 열린 창 안에 띄워야 버튼이 눌린다.
const stack = [];
export function open(s) { const d = $(s); if (d.open) return; d.showModal(); d.scrollTop = 0; stack.push(d); }
const toastEl = $('#toast'); let timer, undoFn;
const hide = () => { if (toastEl.isConnected && toastEl.matches(':popover-open')) toastEl.hidePopover(); };
export function toast(msg, undo) {
  hide(); undoFn = undo;
  (stack.findLast(d => d.open) ?? document.body).append(toastEl);
  toastEl.innerHTML = `<span>${h(msg)}</span>${undo ? '<button data-act="undo">되돌리기</button>' : ''}`;
  toastEl.style.paddingRight = undo ? '' : '20px';
  toastEl.showPopover(); clearTimeout(timer); timer = setTimeout(hide, undo ? 7000 : 2600);
}
export const undo = () => { const f = undoFn; hide(); f?.(); };
export async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); return true; }
  catch { toast('복사하지 못했습니다. 글자를 직접 선택해 복사해 주세요.'); return false; }
}
