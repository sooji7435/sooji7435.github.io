// 주소를 QR 코드 SVG로 만든다. 외부 서비스에 아무것도 보내지 않는다.
// 바이트 모드, 오류 보정 M, 버전 1~6(최대 106바이트)만 지원한다. 더 길면 null을 돌려준다.
const SPEC = [[16, 10, 1], [28, 16, 1], [44, 26, 1], [32, 18, 2], [43, 24, 2], [27, 16, 4]]; // [블록당 데이터, 블록당 보정, 블록 수]
const mul = (a, b) => { let r = 0; for (; b; b >>= 1) { if (b & 1) r ^= a; a = a << 1 ^ (a & 128 ? 0x11d : 0); } return r; };
function ecc(data, n) {
  let g = [1], root = 1;
  for (let i = 0; i < n; i++) { const next = [...g, 0]; g.forEach((c, k) => { next[k + 1] ^= mul(c, root); }); g = next; root = mul(root, 2); }
  const rem = Array(n).fill(0);
  for (const b of data) { const f = b ^ rem.shift(); rem.push(0); for (let k = 0; k < n; k++) rem[k] ^= mul(g[k + 1], f); }
  return rem;
}

export function matrix(text) {
  const bytes = [...new TextEncoder().encode(text)], v = SPEC.findIndex(([d, , b]) => bytes.length + 2 <= d * b) + 1; if (!v) return null;
  const [len, parity, blocks] = SPEC[v - 1], total = len * blocks, size = 17 + 4 * v;
  let bits = '0100' + bytes.length.toString(2).padStart(8, '0') + bytes.map(b => b.toString(2).padStart(8, '0')).join('') + '0000';
  const data = bits.match(/.{8}/g).map(b => parseInt(b, 2)); for (let pad = 0xec; data.length < total; pad ^= 0xfd) data.push(pad);
  const parts = Array.from({ length: blocks }, (_, i) => data.slice(i * len, (i + 1) * len)), checks = parts.map(p => ecc(p, parity));
  const mix = (l, n) => Array.from({ length: n }, (_, i) => l.map(p => p[i])).flat();
  bits = [...mix(parts, len), ...mix(checks, parity)].map(b => b.toString(2).padStart(8, '0')).join('');

  const m = Array.from({ length: size }, () => Array(size).fill(null));
  const put = (r, c, on) => { if (r >= 0 && c >= 0 && r < size && c < size) m[r][c] = on ? 1 : 0; };
  for (const [r0, c0] of [[3, 3], [3, size - 4], [size - 4, 3]]) for (let r = -4; r <= 4; r++) for (let c = -4; c <= 4; c++) { const d = Math.max(Math.abs(r), Math.abs(c)); put(r0 + r, c0 + c, d !== 2 && d !== 4); }
  if (v > 1) for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) put(size - 7 + r, size - 7 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  for (let i = 8; i < size - 8; i++) { put(6, i, i % 2 === 0); put(i, 6, i % 2 === 0); }
  // 형식 정보: 오류 보정 M(00), 마스크 0
  const f = '101010000010010'; // 15비트, 높은 자리부터
  for (let i = 0; i < 15; i++) {
    const on = f[i] === '1';
    if (i < 6) put(8, i, on); else if (i === 6) put(8, 7, on); else if (i === 7) put(8, 8, on); else if (i === 8) put(7, 8, on); else put(14 - i, 8, on);
    if (i < 7) put(size - 1 - i, 8, on); else put(8, size - 15 + i, on);
  }
  put(size - 8, 8, true);
  // 오른쪽 아래부터 두 줄씩 지그재그로 채운다. 마스크 0은 (행 + 열)이 짝수인 칸을 뒤집는다.
  let i = 0, up = true;
  for (let c = size - 1; c > 0; c -= 2, up = !up) { if (c === 6) c--; for (let k = 0; k < size; k++) { const r = up ? size - 1 - k : k; for (const x of [c, c - 1]) if (m[r][x] === null) m[r][x] = +(bits[i++] ?? 0) ^ ((r + x) % 2 === 0); } }
  return m;
}

export function qr(text, label) {
  const m = matrix(text); if (!m) return ''; const n = m.length + 8; // 둘레 여백 4칸
  const d = m.flatMap((row, r) => row.map((on, c) => on ? `M${c + 4} ${r + 4}h1v1h-1z` : '')).join('');
  return `<svg viewBox="0 0 ${n} ${n}" role="img" aria-label="${label}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#141414" d="${d}"/></svg>`;
}
