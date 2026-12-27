/* ---------- the string's sound: only the visitor plucks it, and it is silent until asked ---------- */
const SND = {
  on: false, ctx: null, bufs: {}, hz: 196,
  /* a plucked string: a burst of noise runs round a delay as long as one period and loses its edge every turn */
  make(at) {
    const c = this.ctx, sr = c.sampleRate, P = Math.round(sr / this.hz), n = Math.round(sr * 2.6), b = c.createBuffer(1, n, sr), y = b.getChannelData(0), x = new Float32Array(P), cut = Math.max(1, Math.round(P * at));
    let lp = 0; for (let i = 0; i < P; i++) { lp += .55 * ((Math.random() * 2 - 1) - lp); x[i] = lp; }
    for (let i = 0; i < P; i++) y[i] = x[i] - x[(i - cut + P) % P];
    for (let i = P + 1; i < n; i++) y[i] = .4985 * (y[i - P] + y[i - P - 1]);
    let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(y[i])); const f = Math.round(sr * .25); for (let i = 0; i < n; i++) y[i] *= .8 / m * Math.min(1, (n - i) / f);
    return b;
  },
  pluck(at, amp) {
    if (!this.on || !this.ctx) return;
    const k = clamp(1, Math.round(Math.min(at, 1 - at) * 16), 8), c = this.ctx, s = c.createBufferSource(), g = c.createGain();
    s.buffer = this.bufs[k] || (this.bufs[k] = this.make(k / 16)); g.gain.value = clamp(.12, amp, 1) * .5; s.connect(g).connect(c.destination); s.start();
    const h = $('.les-h span'); if (h && !h.dataset.hz) { h.dataset.hz = 1; h.textContent = `تردده ${this.hz} هرتز، يعني نغمة صول.`; }
  },
  toggle(b) {
    const AC = W.AudioContext || W.webkitAudioContext; if (!AC) { b.hidden = true; return; }
    this.on = !this.on; b.setAttribute('aria-pressed', this.on); b.innerHTML = ic(this.on ? 'sound' : 'mute') + `<span>${this.on ? 'اسكته' : 'شغّل صوته'}</span>`;
    if (!this.on) { if (this.ctx) this.ctx.suspend(); return; }
    if (!this.ctx) this.ctx = new AC();
    this.ctx.resume().then(() => { this.pluck(.3, .7); if (INK && INK.pluck) INK.pluck(); });
  }
};
