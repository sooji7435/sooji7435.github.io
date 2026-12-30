// 여러 화면이 함께 쓰는 작은 도구들
export const $ = s => document.querySelector(s);
export const h = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const load = (k, d) => { try { return JSON.parse(localStorage.getItem('toolbox.' + k)) ?? d; } catch { return d; } };
export const save = (k, v) => { try { localStorage.setItem('toolbox.' + k, JSON.stringify(v)); return true; } catch { return false; } };

export const P = { web: '웹앱', ios: 'iOS', desktop: '데스크톱', cli: 'CLI' };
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
  heart: '<path d="M12 20.500S3.500 15.500 3.500 9.300A4.600 4.600 0 0 1 12 7a4.600 4.600 0 0 1 8.500 2.300c0 6.200-8.500 11.200-8.500 11.200z"/>',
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
