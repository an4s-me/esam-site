/* ---------- sprite ---------- */
const ICONS = {
  home: '<path d="M4 11.2 12 4.5l8 6.7V20h-5.2v-5.6H9.2V20H4z"/>',
  stars: '<circle cx="12" cy="7.4" r="2.6"/><path d="M7.6 19.5v-2.7a4.4 4.4 0 0 1 8.8 0v2.7"/><circle cx="5.1" cy="9.7" r="2"/><path d="M1.8 19.5v-1.8a3.4 3.4 0 0 1 4.3-3.3"/><circle cx="18.9" cy="9.7" r="2"/><path d="M22.2 19.5v-1.8a3.4 3.4 0 0 0-4.3-3.3"/>',
  results: '<path d="M6.5 3.5h8l3.5 3.5v13.5H6.5z"/><path d="M14.5 3.5V7H18M9.5 11h6M9.5 14.5h6M9.5 18h3.5"/>',
  lessons: '<rect x="3" y="5" width="18" height="14" rx="4"/><path d="m10.3 9.3 4.5 2.7-4.5 2.7z"/>',
  book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  chat: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.2A8 8 0 1 1 20 12z"/>',
  more: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',
  youtube: '<rect x="2.5" y="5" width="19" height="14" rx="4.5"/><path d="m10 9.2 5 2.8-5 2.8z" fill="currentColor"/>',
  telegram: '<path d="M21 4 3 11.2l6.2 2.3L18 7l-6.8 7.6.3 5.4 3-3.9 4.2 3.1z"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".9" fill="currentColor"/>',
  tiktok: '<path d="M14 3.5v11.3a3.7 3.7 0 1 1-3.7-3.7"/><path d="M14 3.5c.5 2.6 2.4 4.4 5 4.6"/>',
  facebook: '<path d="M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.5V4.4a20 20 0 0 0-2.2-.1c-2.3 0-3.9 1.4-3.9 4v2.2H9v3h2.5V21"/>',
  whatsapp: '<path d="M20.5 11.8a8.6 8.6 0 0 1-12.6 7.6L3.5 20.5l1.2-4.2a8.6 8.6 0 1 1 15.8-4.5z"/><path d="M9 8.4c.2-.5.5-.6.8-.6h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .5-.1.6l-.5.6c-.1.1-.2.3 0 .5a6 6 0 0 0 2.8 2.5c.2.1.4 0 .5-.1l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.5 0 .5-.2 1.2-.8 1.6-.6.4-1.5.6-2.6.2a9.6 9.6 0 0 1-5.2-4.6c-.6-1.2-.4-2.3.2-3.3z" fill="currentColor" stroke="none"/>',
  phone: '<path d="M6.6 3.5h2.6l1.4 4-2 1.4a11 11 0 0 0 6.5 6.5l1.4-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
  app: '<rect x="6.5" y="2.5" width="11" height="19" rx="3"/><path d="M10.5 18.5h3"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  ext: '<path d="M10 4H4.5A1.5 1.5 0 0 0 3 5.5v14A1.5 1.5 0 0 0 4.5 21h14a1.5 1.5 0 0 0 1.5-1.5V14"/><path d="M14 3h7v7M21 3l-9.5 9.5"/>',
  play: '<path d="M8 5.2v13.6L18.8 12z"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  left: '<path d="m14.5 6-6 6 6 6"/>',
  right: '<path d="m9.5 6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 5.6a10 10 0 0 1 1.4-.1c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3.2 3.9M6.6 6.6A16.6 16.6 0 0 0 2.5 12s3.5 6.5 9.5 6.5a9.5 9.5 0 0 0 4.4-1.1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  upload: '<path d="M12 15.5V4M7 8.5l5-5 5 5M4.5 15v3.5A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5V15"/>',
  undo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V5A1.5 1.5 0 0 0 14 3.5H5A1.5 1.5 0 0 0 3.5 5v9A1.5 1.5 0 0 0 5 15.5h3.5"/>',
  pin: '<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  zin: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8M10.5 7.8v5.4M7.8 10.5h5.4"/>',
  zout: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8M7.8 10.5h5.4"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
  ring: '<ellipse cx="12" cy="12" rx="10" ry="3.6" transform="rotate(-18 12 12)"/>',
  idea: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2v.2h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  share: '<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M8 11H5.5v9.5h13V11H16"/>',
  down2: '<path d="M12 4v11.5M7 10.5l5 5 5-5M4.5 20h15"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'
};
const PLANETS = `
<radialGradient id="g-glow"><stop offset="0" stop-color="#FFE34A" stop-opacity=".62"/><stop offset=".42" stop-color="#FCD904" stop-opacity=".17"/><stop offset="1" stop-color="#FCD904" stop-opacity="0"/></radialGradient>
<radialGradient id="g-yel" cx="64%" cy="30%" r="78%"><stop offset="0" stop-color="#FFEB6B"/><stop offset=".55" stop-color="#FCD904"/><stop offset="1" stop-color="#C79F00"/></radialGradient>
<radialGradient id="g-wht" cx="64%" cy="30%" r="78%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#E9EEF6"/><stop offset="1" stop-color="#9FB0CE"/></radialGradient>
<radialGradient id="g-nav" cx="64%" cy="30%" r="78%"><stop offset="0" stop-color="#3468BF"/><stop offset=".6" stop-color="#16428A"/><stop offset="1" stop-color="#08265A"/></radialGradient>
<radialGradient id="g-shd" cx="66%" cy="28%" r="80%"><stop offset=".5" stop-color="#031634" stop-opacity="0"/><stop offset="1" stop-color="#031634" stop-opacity=".5"/></radialGradient>
<clipPath id="c-pl"><circle cx="50" cy="50" r="34"/></clipPath>
<clipPath id="c-pl2"><circle cx="46" cy="54" r="27"/></clipPath>
<pattern id="pt-dots" width="6.5" height="6.5" patternUnits="userSpaceOnUse"><circle cx="3.25" cy="3.25" r="1.2" fill="#FCD904"/></pattern>
<symbol id="pl-about" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="none" stroke="#FCD904" stroke-opacity=".55" stroke-width="1.1" stroke-dasharray="0 3.6" stroke-linecap="round"/><circle cx="50" cy="50" r="34" fill="url(#g-yel)"/><circle cx="50" cy="50" r="34" fill="url(#g-shd)" opacity=".7"/><path d="M58 17.5a34 34 0 0 1 24 22" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/></symbol>
<symbol id="pl-stars" viewBox="0 0 100 100"><ellipse cx="50" cy="50" rx="49" ry="12" transform="rotate(-18 50 50)" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.4"/><circle cx="50" cy="50" r="34" fill="url(#g-yel)"/><circle cx="50" cy="50" r="34" fill="url(#g-shd)"/><path d="M99 50A49 12 0 0 1 1 50" transform="rotate(-18 50 50)" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><path d="M58 17.5a34 34 0 0 1 24 22" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/><circle cx="50" cy="50" r="35" fill="none" stroke="#052046" stroke-width="2.4"/></symbol>
<symbol id="pl-results" viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="url(#g-wht)"/><g clip-path="url(#c-pl)" stroke="#052046" stroke-opacity=".22" stroke-width="1.6"><path d="M10 30h80M10 38h80M10 46h80M10 54h80M10 62h80M10 70h80M10 78h80"/></g><circle cx="50" cy="50" r="34" fill="url(#g-shd)"/><circle cx="79" cy="24" r="7" fill="#FCD904"/><path d="M58 17.5a34 34 0 0 1 24 22" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="50" cy="50" r="35" fill="none" stroke="#052046" stroke-width="2.4"/></symbol>
<symbol id="pl-lessons" viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="url(#g-nav)"/><g clip-path="url(#c-pl)"><rect x="0" y="40" width="100" height="60" fill="url(#pt-dots)"/></g><circle cx="50" cy="50" r="34" fill="url(#g-shd)"/><circle cx="50" cy="50" r="34" fill="none" stroke="#FCD904" stroke-opacity=".6" stroke-width="1.4"/><path d="M58 17.5a34 34 0 0 1 24 22" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/><circle cx="50" cy="50" r="35" fill="none" stroke="#052046" stroke-width="2.4"/></symbol>
<symbol id="pl-booklets" viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="url(#g-yel)"/><g clip-path="url(#c-pl)" fill="#052046" fill-opacity=".3"><path d="M10 33q40 -6 80 0v6q-40 -6 -80 0z"/><path d="M10 50q40 -6 80 0v9q-40 -6 -80 0z"/><path d="M10 70q40 -6 80 0v5q-40 -6 -80 0z"/></g><circle cx="50" cy="50" r="34" fill="url(#g-shd)"/><path d="M58 17.5a34 34 0 0 1 24 22" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/><circle cx="50" cy="50" r="35" fill="none" stroke="#052046" stroke-width="2.4"/></symbol>
<symbol id="pl-honor" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="none" stroke="#FCD904" stroke-opacity=".5" stroke-width="1.2" stroke-dasharray="0 4" stroke-linecap="round"/><circle cx="50" cy="50" r="34" fill="url(#g-nav)"/><circle cx="50" cy="50" r="34" fill="url(#g-shd)" opacity=".6"/><path d="M50 27l6.5 13.4 14.7 2.1-10.6 10.4 2.5 14.7L50 60.7l-13.1 6.9 2.5-14.7-10.6-10.4 14.7-2.1z" fill="#FCD904"/><path d="M58 17.5a34 34 0 0 1 24 22" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/><circle cx="50" cy="50" r="35" fill="none" stroke="#052046" stroke-width="2.4"/></symbol>
<symbol id="pl-privacy" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="none" stroke="#FCD904" stroke-opacity=".5" stroke-width="1.2" stroke-dasharray="0 4" stroke-linecap="round"/><circle cx="50" cy="50" r="34" fill="url(#g-nav)"/><circle cx="50" cy="50" r="34" fill="url(#g-shd)" opacity=".6"/><path d="M50 36a8 8 0 0 1 4.6 14.5L57 65H43l2.4-14.500A8 8 0 0 1 50 36z" fill="#FCD904"/><path d="M58 17.500a34 34 0 0 1 24 22" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/></symbol>
<symbol id="pl-contact" viewBox="0 0 100 100"><ellipse cx="46" cy="54" rx="40" ry="40" fill="none" stroke="#FCD904" stroke-opacity=".55" stroke-width="1.4" stroke-dasharray="0 4.5" stroke-linecap="round"/><circle cx="46" cy="54" r="27" fill="url(#g-wht)"/><circle cx="46" cy="54" r="27" fill="url(#g-shd)"/><circle cx="80" cy="22" r="9" fill="url(#g-yel)"/><path d="M52 28a27 27 0 0 1 20 18" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><circle cx="46" cy="54" r="28" fill="none" stroke="#052046" stroke-width="2.4"/><circle cx="80" cy="22" r="10" fill="none" stroke="#052046" stroke-width="2"/></symbol>
<filter id="lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB" primitiveUnits="objectBoundingBox"><feImage x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3ClinearGradient id='r'%3E%3Cstop offset='0' stop-color='%23000'/%3E%3Cstop offset='1' stop-color='%23f00'/%3E%3C/linearGradient%3E%3ClinearGradient id='b' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%23000'/%3E%3Cstop offset='1' stop-color='%2300f'/%3E%3C/linearGradient%3E%3Crect width='100' height='100' fill='url(%23r)'/%3E%3Crect width='100' height='100' fill='url(%23b)' style='mix-blend-mode:screen'/%3E%3Crect x='14' y='14' width='72' height='72' rx='36' fill='%23808080' style='filter:blur(5px)'/%3E%3C/svg%3E"/><feDisplacementMap in="SourceGraphic" in2="map" scale="0.14" xChannelSelector="R" yChannelSelector="B"/></filter>`;

function sprite() {
  const icons = Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('');
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<symbol id="e-icon" viewBox="0 0 285.67 285.67"><path fill="currentColor" d="${LOGO.icon}"/></symbol>
<symbol id="e-word1" viewBox="0 0 480.64 73.23"><path fill="currentColor" d="${LOGO.word1}"/></symbol>
<symbol id="e-word2" viewBox="0 0 219.12 135.1"><path fill="currentColor" d="${LOGO.word2}"/></symbol>
<symbol id="e-hlock" viewBox="0 0 415.43 164.42"><use href="#e-word2" x="0" y="14.66" width="219.12" height="135.1"/><use href="#e-icon" x="251.01" y="0" width="164.42" height="164.42"/></symbol>
<symbol id="e-vlock" viewBox="0 0 156.28 195.54"><use href="#e-icon" width="156.28" height="156.28"/><use href="#e-word1" x=".27" y="171.81" width="155.75" height="23.73"/></symbol>
${SE_SYM}${PLANETS}${icons}</defs></svg>`;
}

