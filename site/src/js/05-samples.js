/* ---------- editor-only samples (never published, never shown to visitors) ---------- */
function sampleStar(i) {
  const hue = ['#0A2B5C', '#123B7A', '#0B3168', '#16428A', '#0A2B5C', '#123B7A'][i % 6];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 500 800'><defs><linearGradient id='a' x2='0' y2='1'><stop offset='0' stop-color='${hue}'/><stop offset='1' stop-color='#031634'/></linearGradient></defs><rect width='500' height='800' fill='url(#a)'/><circle cx='250' cy='250' r='170' fill='#FCD904' fill-opacity='.16'/><g fill='#FFFFFF'><circle cx='250' cy='330' r='58' fill-opacity='.92'/><path d='M120 720v-90a130 130 0 0 1 260 0v90z' fill-opacity='.92'/><circle cx='112' cy='420' r='42' fill-opacity='.55'/><path d='M20 740v-80a92 92 0 0 1 184 0v80z' fill-opacity='.55'/><circle cx='388' cy='420' r='42' fill-opacity='.55'/><path d='M296 740v-80a92 92 0 0 1 184 0v80z' fill-opacity='.55'/></g><rect x='200' y='560' width='100' height='70' rx='8' fill='#FCD904'/></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}
function sampleSheet(i) {
  let rows = '';
  for (let k = 0; k < 16; k++) { const y = 210 + k * 34; rows += `<rect x='60' y='${y}' width='${180 + (k * 37 % 120)}' height='12' rx='6' fill='#C8D1E0'/><rect x='420' y='${y}' width='70' height='12' rx='6' fill='${k % 4 === 0 ? '#FCD904' : '#C8D1E0'}'/>`; }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 800'><rect width='600' height='800' fill='#fff'/><rect width='600' height='120' fill='#052046'/><rect x='60' y='44' width='260' height='16' rx='8' fill='#fff'/><rect x='60' y='72' width='160' height='12' rx='6' fill='#FCD904'/><circle cx='520' cy='60' r='34' fill='#FCD904'/><rect x='40' y='170' width='520' height='2' fill='#052046' fill-opacity='.3'/>${rows}<circle cx='480' cy='${640 + i * 10}' r='62' fill='none' stroke='#FCD904' stroke-width='8'/><text x='480' y='${660 + i * 10}' font-family='sans-serif' font-size='48' font-weight='700' text-anchor='middle' fill='#052046'>100</text></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}
const SAMPLE_CAPS = ['ويا الأوائل بحفل التكريم', 'ويا صاحبة الـ100', 'دفعة الدور الأول', 'ويا أوائل المتميزين', 'تكريم نهاية السنة', 'ويا الأول على القسم'];
const samplesFor = col => col === 'stars'
  ? SAMPLE_CAPS.map((c, i) => ({ id: 'smp' + i, _s: 1, caption: c, year: i < 4 ? 2026 : 2025, badge: i % 2 ? '' : '100', img: { src: sampleStar(i), w: 500, h: 800 } }))
  : [0, 1].map(i => ({ id: 'smr' + i, _s: 1, title: i ? 'نتائج المتميزين، الدور الأول' : 'نتائج السادس العلمي، الدور الأول', year: 2026, round: 'الدور الأول', n100: 12 - i * 5, total: 140 - i * 60, img: { src: sampleSheet(i), w: 600, h: 800 } }));
const showSamples = () => ED.on && !ED.visitor && ED.samples;
