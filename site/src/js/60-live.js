/* ---------- living photos: a small, smooth warp of the cut-out; the head only shifts as one piece, the face itself never changes ---------- */
let LIVE = null, rigWait = false;
function stopLive() { rigWait = false; if (LIVE) { LIVE.stop(); LIVE = null; } }
const LV_VS = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const LV_FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D t;uniform vec4 h,c,k;uniform vec3 H;uniform vec2 K;uniform float b,a;
void main(){
 float wh=1.-smoothstep(.78,1.28,length((v-h.xy)/h.zw));
 vec2 q=(v-c.xy)/c.zw;float wc=exp(-dot(q,q))*(1.-smoothstep(.8,1.,v.y));
 float wk=k.z>0.?1.-smoothstep(.78,1.16,length((v-k.xy)/k.zw)):0.;
 vec2 n=(v-vec2(h.x,h.y+h.w*.8))*vec2(1.,a);
 vec2 d=wh*(H.xy+H.z*vec2(-n.y,n.x)/vec2(1.,a));
 d+=wc*(1.-wh)*b*((v-c.xy)*vec2(.02,.012)+vec2(0.,-.0035));
 d+=wk*(1.-wh)*K;
 o=texture(t,v-d,-.7);
}`;
const RIG_VS = `#version 300 es
in vec2 p,q;in vec3 w;out vec2 v;uniform int part;uniform vec2 S;uniform vec3 B,G;uniform vec4 H,A;uniform float F;
vec2 rot(vec2 a,vec2 c,float r){a-=c;float s=sin(r),k=cos(r);return c+vec2(a.x*k-a.y*s,a.x*s+a.y*k);}
vec2 body(vec2 a){float k=1.-smoothstep(620.,1560.,a.y),e=(a.y-930.)/330.,l=pow(clamp((1700.-a.y)/1150.,0.,1.),1.5);return vec2((a.x-760.)*B.x*.0055*exp(-e*e),-B.x*3.6*k)+B.yz*l;}
void main(){
 vec2 P=vec2(395.,985.),Q=vec2(290.,765.),N=vec2(842.,640.),o=p;
 if(part==0)o=p+body(p);
 else if(part==1)o=p+body(p)+w.x*(rot(p,vec2(1165.,1420.),G.z)-p+G.xy);
 else if(part==2)o=rot(p,N,H.z)+body(N)+H.xy;
 else if(part==3)o=p+body(p)+w.x*(rot(p,P,A.z)-p+A.xy);
 else{o+=w.z*(rot(p,vec2(330.,560.),F)-p);o+=w.y*(rot(o,Q,A.w)-o);o=rot(o,P,A.z)+body(Q)+A.xy;}
 v=q;gl_Position=vec4(o.x/S.x*2.-1.,1.-o.y/S.y*2.,0.,1.);
}`;
const RIG_FS = '#version 300 es\nprecision highp float;in vec2 v;out vec4 o;uniform sampler2D t;void main(){o=texture(t,v,-.7);}';
function startLive(root) {
  stopLive();
  if (RM.matches || (navigator.deviceMemory && navigator.deviceMemory < 3)) return;
  const S = [], ac = new AbortController(); const born = performance.now(); let raf = 0, alive = true, fn = 0, sl = 0, lvl = 0, last = 0, last30 = 0, px = 0, py = 0, mx = 0, my = 0, wr = 0;
  const st = data().site, find = src => Object.values(st).find(v => v && v.rig && imgSrc(v) === src);
  /* only as many pixels as this screen can show */
  const layUrl = (it, w) => imgAt(it.lay, w * Math.min(2, devicePixelRatio || 1) * .92);
  const make = (img, flat, tex) => {
    const it = find(img.getAttribute('src')); if (!it) return;
    if (it.lay && !flat && img.closest('#orr')) { rigWait = true; const im = new Image(); im.decoding = 'async'; im.onload = () => { const go = () => { rigWait = false; if (alive && img.isConnected && !makeRig(img, it, im)) make(img, true); }; (im.decode ? im.decode() : Promise.resolve()).then(go, go); }; im.onerror = () => { rigWait = false; if (alive) make(img, true); }; im.src = layUrl(it, img.clientWidth || 600); return; }
    /* a picture picked from a srcset reports its size in page pixels; the texture needs the file itself */
    if (img.srcset && !tex) { const im = new Image(); im.onload = () => { if (alive && img.isConnected) make(img, flat, im); }; im.src = img.currentSrc || img.src; return; }
    const src = tex || img;
    const cv = D.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    const sh = (ty, src) => { const x = gl.createShader(ty); gl.shaderSource(x, src); gl.compileShader(x); return x; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, LV_VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, LV_FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    try {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    } catch (e) { return; }
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    const u = n => gl.getUniformLocation(pr, n), r = it.rig; gl.uniform4fv(u('h'), r.slice(0, 4)); gl.uniform4fv(u('c'), r.slice(4, 8)); gl.uniform4fv(u('k'), r.length > 8 ? r.slice(8, 12) : [0, 0, 0, 0]);
    const nw = src.naturalWidth, nh = src.naturalHeight; gl.uniform1f(u('a'), nh / nw);
    cv.className = img.className + ' lv'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = img.style.cssText;
    const o = { img, cv, gl, u: { H: u('H'), K: u('K'), b: u('b') }, ph: S.length * 1.7, on: false, hand: r.length > 8, a: nh / nw };
    mount(o, nw, nh);
  };
  const draw = (o, t) => {
    if (o.rig) { o.rig(t); return; }
    const g = o.gl, p = t + o.ph, br = .5 - .5 * Math.cos(p * 1.43);
    g.uniform1f(o.u.b, br);
    g.uniform3f(o.u.H, .0062 * Math.sin(p * .83) + .011 * mx, -.0034 * br / o.a + .006 * my, .011 * Math.sin(p * .57 + 1) + .008 * mx);
    let kx = 0, ky = 0;
    if (o.hand) { kx = .0042 * Math.sin(p * 1.1) + wr * .0125 * Math.sin(t * 10.5); ky = .005 * Math.cos(p * .8) + wr * .0095 * Math.sin(t * 13.7 + .8); g.uniform2f(o.u.K, kx, ky); sparkAt(kx, ky * o.a, o.cv.clientWidth); }
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3);
  };
  const sparkAt = (x, y, w) => { const s = $('#orr .spark'); if (s) s.style.translate = `calc(-50% + ${f1(x * w)}px) calc(-50% + ${f1(y * w)}px)`; };
  /* the hero photo is cut into parts (body, head, sleeve, writing hand, other hand) and moved on joints.
     The marker tip stays on the board: the arm is solved backwards from the tip, so the body breathes and leans behind it. */
  const makeRig = (img, it, at) => {
    const L = it.lay, cv = D.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return false;
    const sh = (ty, src) => { const x = gl.createShader(ty); gl.shaderSource(x, src); gl.compileShader(x); return x; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, RIG_VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, RIG_FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    const WT = { body: () => [0, 0, 0], head: () => [0, 0, 0], arm: (x, y) => [1 - ss(815, 1045, y), 0, 0], lh: x => [1 - ss(1070, 1160, x), 0, 0], hand: (x, y) => [1, 1 - ss(690, 812, y), ss(-40, 170, (x - 300) * .8 - (y - 560) * .6)] };
    const V = [], R = []; let n0 = 0;
    [['body', 0, 32], ['lh', 1, 36], ['head', 2, 1e4], ['arm', 3, 22], ['hand', 4, 22]].forEach(([k, id, cell]) => {
      const [X, Y, x, y, w, h] = k === 'body' ? [0, 0, 0, 0, L.w, L.h] : L.p[k], nx = Math.max(1, Math.round(w / cell)), ny = Math.max(1, Math.round(h / cell));
      /* the parts sit in the empty corners of the body picture, so the body mesh leaves those cells out */
      const skip = k === 'body' ? (a, b, c, e) => Object.values(L.p).some(([PX, PY, , , pw, ph]) => a < PX + pw && c > PX && b < PY + ph && e > PY) : () => false;
      const vx = (i, j) => { const u = i / nx, v = j / ny, px = x + u * w, py = y + v * h, q = WT[k](px, py); V.push(px, py, (X + u * w) / L.w, (Y + v * h) / L.h, q[0], q[1], q[2]); };
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        if (skip(i / nx * w, j / ny * h, (i + 1) / nx * w, (j + 1) / ny * h)) continue;
        vx(i, j); vx(i + 1, j); vx(i, j + 1); vx(i, j + 1); vx(i + 1, j); vx(i + 1, j + 1);
      }
      const n1 = V.length / 7; R.push([id, n0, n1 - n0]); n0 = n1;
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
    [['p', 2, 0], ['q', 2, 8], ['w', 3, 16]].forEach(([n, c, o]) => { const l = gl.getAttribLocation(pr, n); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 28, o); });
    try {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, at); gl.generateMipmap(gl.TEXTURE_2D);
    } catch (e) { return false; }
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    const U = {}; ['part', 'S', 'B', 'H', 'A', 'F', 'G'].forEach(n => { U[n] = gl.getUniformLocation(pr, n); }); gl.uniform2f(U.S, L.w, L.h);
    cv.className = img.className + ' lv'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = img.style.cssText;
    /* joints in photo pixels: elbow side, wrist, knuckles; the same numbers as in the shader */
    const P = [395, 985], Q = [290, 765], F = [330, 560], TP = L.tip, rot = (v, c, a) => { const s = Math.sin(a), k = Math.cos(a), x = v[0] - c[0], y = v[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };
    const bodyAt = (p, b, lx, ly) => { const k = 1 - ss(620, 1560, p[1]), e = (p[1] - 930) / 330, l = Math.pow(Math.max(0, Math.min(1, (1700 - p[1]) / 1150)), 1.5); return [(p[0] - 760) * b * .0055 * Math.exp(-e * e) + lx * l, -b * 3.6 * k + ly * l]; };
    const o = { img, cv, gl, ph: 0, on: false, a: L.h / L.w }; let t0 = 0, tl = 0, hx = 0, hy = 0, ha = 0, bx = 0, sx = 0, sy = 0, nextTap = 5, tap = -1, hit = false;
    o.rig = t => {
      if (!t0) { t0 = t; tl = t; nextTap = t + 6; }
      const dt = Math.max(0, Math.min(.05, t - tl)); tl = t; const am = ss(0, 1.4, t - t0), ez = r => 1 - Math.exp(-r * dt), sp = t * 1.42;
      const br = am * (.5 - .5 * Math.cos(sp + .35 * Math.sin(sp)));
      /* a pointer stroke on the board: the hand writes what the visitor draws */
      const s = INK && INK.stroke ? INK.stroke() : null, w = o.cv.clientWidth || 600, u = L.w / w;
      const lim = 30, gx = s ? s[0] * .2 * u : 0, gy = s ? s[1] * .2 * u : 0, gm = Math.hypot(gx, gy), gk = gm > lim ? lim / gm * (1 + .15 * Math.log(gm / lim)) : 1;
      sx += (gx * gk - sx) * ez(s ? 16 : 5); sy += (gy * gk - sy) * ez(s ? 16 : 5);
      /* now and then he taps the board, only when nothing else is going on */
      if (t > nextTap && wr < .02 && !s) { tap = t; hit = false; nextTap = t + 8 + 4 * Math.random(); }
      let tq = 0; if (tap > 0) { const z = t - tap; tq = z < .34 ? ss(0, .34, z) : z < .46 ? 1 - ss(.34, .46, z) : z < .62 ? .35 * ss(.46, .56, z) * (1 - ss(.56, .62, z)) : 0; if (z > .46 && !hit) { hit = true; const e = $('#orr .spark'); if (e) { e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); } } if (z > .8) tap = -1; }
      /* writing: small loops that creep sideways */
      const om = 11.6, wx = wr * (9 * Math.cos(om * t) + 13 * Math.sin(1.9 * t)), wy = wr * 13 * Math.sin(om * t);
      const T = [am * (wx + sx - 13 * tq), am * (wy + sy + 9 * tq)];
      const busy = Math.max(wr, s ? 1 : 0);
      bx += (6 * mx + 4.5 * Math.sin(t * .47) - bx) * ez(2.2); hx += (13 * mx + 4 * Math.sin(t * .83) - 6 * busy - hx) * ez(3.4); hy += (6 * my + 2.5 * busy - hy) * ez(3.4); ha += (.02 * mx + .013 * Math.sin(t * .57 + 1) - .02 * busy - ha) * ez(2.8);
      const lx = am * bx, ly = am * 1.2 * Math.sin(t * .9);
      const aF = am * (.022 * Math.sin(t * 1.1) + wr * .085 * Math.sin(om * t + .5) + .0022 * sy + .05 * tq);
      const aW = am * (.02 * Math.sin(t * .7) + .024 * mx + wr * .035 * Math.sin(om * t + 1.4) + .0014 * sx - .03 * tq);
      const aA = am * (.013 * Math.sin(t * .5 + 2) + .016 * mx + .0009 * (wx + sx));
      /* where would the tip land? shift the arm so that it lands on T instead */
      let q = rot(TP, F, aF); q = rot(q, Q, aW); const bq = bodyAt(Q, br, lx, ly); q = rot(q, P, aA); const ax = TP[0] + T[0] - q[0] - bq[0], ay = TP[1] + T[1] - q[1] - bq[1];
      gl.uniform3f(U.B, br, lx, ly); gl.uniform4f(U.H, am * hx, am * hy + br * .4 + 2.2 * tq, am * ha, 1); gl.uniform4f(U.A, ax, ay, aA, aW); gl.uniform1f(U.F, aF);
      gl.uniform3f(U.G, am * (1.6 * Math.sin(t * .8 + 2) + 2.2 * mx), -br * 1.8, am * (.007 * Math.sin(t * .62) + .004 * mx));
      gl.clear(gl.COLOR_BUFFER_BIT); for (const r of R) { gl.uniform1i(U.part, r[0]); gl.drawArrays(gl.TRIANGLES, r[1], r[2]); }
      sparkAt(T[0] / L.w, T[1] / L.w, w);
    };
    mount(o, L.w, L.h); return true;
  };
  const mount = (o, nw, nh) => {
    const { img, cv, gl } = o;
    const size = () => { const w = Math.min(nw, Math.round((cv.clientWidth || img.clientWidth || 300) * Math.min(lvl ? 1 : 2, devicePixelRatio || 1))); if (Math.abs(w - cv.width) > 2) { cv.width = w; cv.height = Math.round(w * nh / nw); gl.viewport(0, 0, cv.width, cv.height); draw(o, performance.now() / 1000); } };
    cv.width = Math.min(nw, Math.max(300, Math.round((img.clientWidth || 300) * Math.min(2, devicePixelRatio || 1)))); cv.height = Math.round(cv.width * nh / nw); gl.viewport(0, 0, cv.width, cv.height);
    draw(o, performance.now() / 1000); img.after(cv); img.classList.add('lv-src');
    o.ro = new ResizeObserver(size); o.ro.observe(cv); o.io = new IntersectionObserver(e => { o.on = e[0].isIntersecting; if (o.on) wake(); }, { rootMargin: '60px' }); o.io.observe(cv);
    cv.addEventListener('webglcontextlost', () => { cv.remove(); img.classList.remove('lv-src'); o.dead = true; }, { once: true });
    o.size = size; o.drop = () => { cv.remove(); img.classList.remove('lv-src'); o.dead = true; const s = $('#orr .spark'); if (s && img.closest('#orr')) s.style.translate = ''; };
    S.push(o);
  };
  /* a weak device: first fewer pixels, then half the frames, then the photo simply stands still.
     Only a long run of really slow frames counts (under 20 a second, then under 16, then under 11), and only while the page is the one in use:
     loading, battery savers that cap at 30 and windows in the background are not a weak device */
  const pace = now => {
    const d = now - last; if (!last || d > 500 || now - born < 3500 || lvl > 2 || !D.hasFocus()) { fn = sl = 0; return; }
    fn++; if (d > [50, 62, 90][lvl]) sl++; if (fn < 45) return;
    const bad = sl > fn * .75; fn = sl = 0; if (!bad) return;
    lvl++; if (lvl === 1) S.forEach(o => { if (!o.dead) o.size(); }); else if (lvl === 3) S.forEach(o => { if (!o.dead) o.drop(); });
  };
  const tick = now => {
    raf = 0; if (!alive) return; pace(now);
    const dt = Math.min(.1, (now - last) / 1000), slow = now - last30 > 30; last = now; const e = 1 - Math.exp(-3.2 * dt); mx += (px - mx) * e; my += (py - my) * e;
    const w = INK && INK.writing && INK.writing() ? 1 : 0; wr += (w - wr) * (1 - Math.exp(-(w ? 9 : 4) * dt));
    if (slow) last30 = now;
    for (const o of S) if (o.on && !o.dead && ((o.rig && lvl < 2) || slow)) draw(o, now / 1000);
    if (S.some(o => o.on && !o.dead)) raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf && alive) raf = requestAnimationFrame(tick); };
  W.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; } }, { signal: ac.signal, passive: true });
  /* set each photo up when it is about to be seen */
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const im = e.target; io.unobserve(im); if (im.complete && im.naturalWidth) make(im); else im.addEventListener('load', () => { if (alive) make(im); }, { once: true }); }), { rootMargin: '300px' });
  /* the hero is on screen from the first moment, so its layers load right away */
  const hi = $('#orr .fig img', root);
  if (hi && (find(hi.getAttribute('src')) || {}).lay) { rigWait = true; if (hi.complete && hi.naturalWidth) make(hi); else { const pre = new Image(); pre.src = layUrl(find(hi.getAttribute('src')), hi.clientWidth || 600); hi.addEventListener('load', () => { if (alive) make(hi); }, { once: true }); hi.addEventListener('error', () => { rigWait = false; }, { once: true }); } }
  $$('.fig img,.les-fig,.cta-fig,.pop img,.vp img,.vfig', root).forEach(i => { if (i !== hi || !rigWait) io.observe(i); });
  LIVE = { stop() { alive = false; cancelAnimationFrame(raf); io.disconnect(); ac.abort(); S.forEach(o => { o.ro.disconnect(); o.io.disconnect(); const x = o.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }); } };
}

