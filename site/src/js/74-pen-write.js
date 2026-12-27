/* the teacher's handwriting: a name becomes pen strokes (font units, y up, x from 0 leftwards) */
const PEN_DUAL = 'بتثجحخسشصضطظعغفقكلمنهيئپچڤگکیێڵھ', PEN_RIGHT = 'اأإآٱدذرزژوؤةىۆەڕ';
function penName(txt, T) {
  const out = [], marks = []; let x = 0, cur = null, prev = false, minX = 0, minY = 0, maxY = 0;
  const abs = (s, ox) => { let px = s[0] + ox, py = s[1]; const p = [[px, py]]; for (let i = 2; i < s.length; i += 6) { const c = []; for (let k = 0; k < 6; k += 2) c.push([px + s[i + k], py + s[i + k + 1]]); p.push(c); [px, py] = c[2]; } return p; };
  const see = p => { for (const q of p) for (const z of (Array.isArray(q[0]) ? q : [q])) { minX = Math.min(minX, z[0]); minY = Math.min(minY, z[1]); maxY = Math.max(maxY, z[1]); } };
  const flush = () => { if (cur) { out.push(cur); cur = null; } if (marks.length) out.push(...marks.splice(0)); };
  const ch = Array.from(txt);
  for (let i = 0; i < ch.length; i++) {
    let c = ch[i];
    if (c === ' ') { flush(); x -= 230; prev = false; continue; }
    let dual = PEN_DUAL.includes(c); const inn = prev;
    if (c === 'ل' && 'اأإآ'.includes(ch[i + 1] || '-')) { c += ch[++i]; dual = false; }
    const nx = ch[i + 1], outJ = dual && !!nx && nx !== ' ' && nx !== 'ء';
    const g = T[c + (inn ? (outJ ? 2 : 3) : (outJ ? 1 : 0))] || T[c + (inn ? 3 : 0)] || T[c + '0']; if (!g) continue;
    const ox = x - g[0], b = abs(g[1], ox); see(b);
    if (inn && cur) { const [s, ...r] = b, e = cur[cur.length - 1], a = Array.isArray(e[0]) ? e[2] : e; cur.push([a, s, s]); cur.push(...r); }
    else { flush(); cur = b; }
    for (let k = 2; k < g.length; k++) { const m = abs(g[k], ox); m.dot = 1; see(m); marks.push(m); }
    x = ox; prev = outJ; if (!outJ) flush();
  }
  flush();
  return { s: out, w: -x, x0: minX, y0: minY, y1: maxY };
}
/* strokes -> svg path strings: k = scale, (X, Y) = where the right end of the baseline sits */
const penD = (st, k, X, Y) => { const f = z => `${(X + z[0] * k).toFixed(1)} ${(Y - z[1] * k).toFixed(1)}`; return 'M' + f(st[0]) + st.slice(1).map(c => 'C' + c.map(f).join(' ')).join(''); };
