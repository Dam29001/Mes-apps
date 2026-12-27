/* Le dessin d’accueil : le pont Oberbaum à Berlin, la nuit. Le métro avance avec la progression. */
'use strict';
function scene(p) {
  const L = 1600, tab = 472, eau = 574;
  const R = n => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
  let ville = '', fen = '', arcs = '', gal = '', refl = '';
  for (let i = 0, x = -10; x < L; i++) {
    const w = 44 + R(i) * 58, h = 40 + R(i + 50) * 74; ville += `<path d="M${x.toFixed()} ${tab + 30}v-${h.toFixed()}h${w.toFixed()}v${h.toFixed()}z"/>`;
    for (let k = 0; k < 4; k++) if (R(i * 7 + k) > .45) fen += `<path d="M${(x + 8 + k * 11).toFixed()} ${(tab + 38 - h + R(i * 3 + k) * 26).toFixed()}h4v5h-4z"/>`;
    x += w + R(i + 9) * 10;
  }
  for (let x = -40; x < L; x += 116) arcs += `M${x + 12} ${eau + 4}v-28a46 40 0 0192 0v28z`;
  for (let x = -40; x < L; x += 29) gal += `M${x + 6} ${tab + 36}v-16a8.5 9 0 0117 0v16z`;
  for (let i = 0; i < 34; i++) { const y = eau + 10 + R(i + 3) * 74, x = 470 + R(i + 77) * 660; refl += `<path d="M${x.toFixed()} ${y.toFixed()}h${(18 + R(i) * 60).toFixed()}"/>`; }
  const tour = x => `<g transform="translate(${x} 0)"><path d="M-25 ${tab + 8}V362h50v${tab + 8 - 362}z" fill="#5a3a30"/><path d="M6 ${tab + 8}V362h19v${tab + 8 - 362}z" fill="#472d27"/><path d="M-30 362v-12h9v6h7v-6h9v6h10v-6h9v6h7v-6h9v12z" fill="#6b463a"/><path d="M-20 350L0 296l20 54z" fill="#33424c"/><path d="M0 296l20 54H6z" fill="#28343d"/><path d="M0 296v-12" stroke="#8a949b" stroke-width="1.500"/><g fill="#f4c873"><path d="M-12 390v-10a5 5 0 0110 0v10zM3 390v-10a5 5 0 0110 0v10z"/><path d="M-4 422v-9a4 4 0 018 0v9z" opacity=".75"/></g></g>`;
  const voit = (x, tete) => `<g transform="translate(${x} 0)"><rect width="78" height="32" rx="${tete ? 5 : 3}" fill="#f2b632"/><rect y="24" width="78" height="8" rx="2" fill="#d19520"/><g fill="#fff3cf"><rect x="7" y="6" width="13" height="12" rx="1.500"/><rect x="24" y="6" width="13" height="12" rx="1.500"/><rect x="41" y="6" width="13" height="12" rx="1.500"/>${tete ? '<path d="M59 6h11a4 4 0 014 4v8H59z"/>' : '<rect x="58" y="6" width="13" height="12" rx="1.500"/>'}</g><path d="M22 5v25M56.500 5v25" stroke="#b98217"/>${tete ? '<circle cx="74" cy="25" r="2.500" fill="#fff"/>' : ''}</g>`;
  const train = 566 + Math.min(1, Math.max(0, p)) * 236;
  return `<svg class="scene" viewBox="0 0 ${L} 640" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Le pont Oberbaum à Berlin, la nuit, avec un métro jaune"><defs><linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1013"/><stop offset=".5" stop-color="#18222c"/><stop offset=".78" stop-color="#34404b"/><stop offset=".9" stop-color="#57494a"/></linearGradient><linearGradient id="spree" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2a33"/><stop offset="1" stop-color="#0e1013"/></linearGradient><radialGradient id="lueur" cx=".5" cy="0" r=".5"><stop offset="0" stop-color="#f2b632" stop-opacity=".55"/><stop offset="1" stop-color="#f2b632" stop-opacity="0"/></radialGradient></defs>
<rect width="${L}" height="${eau}" fill="url(#ciel)"/>
<g fill="#cfd8dd"><circle cx="612" cy="70" r="1.300"/><circle cx="960" cy="52" r="1.500"/><circle cx="1018" cy="188" r="1.200"/><circle cx="742" cy="34" r="1.200"/><circle cx="560" cy="212" r="1.300"/><circle cx="1210" cy="96" r="1.400"/><circle cx="380" cy="120" r="1.400"/><circle cx="868" cy="214" r="1.100"/></g>
<g fill="#1d262e">${ville}</g><g fill="#e9c27a" opacity=".55">${fen}</g>
<g transform="translate(1010 0)"><path d="M-3 ${tab}L-1.500 302h3L3 ${tab}z" fill="#27323b"/><path d="M0 302V244" stroke="#27323b" stroke-width="2.500"/><circle cy="306" r="13" fill="#2e3b45"/><path d="M-12 308h24" stroke="#e9c27a" stroke-width="1.500" stroke-dasharray="2 3"/><circle cy="244" r="2" fill="#e08a7a"/></g>
<rect y="${eau}" width="${L}" height="${640 - eau}" fill="url(#spree)"/>
<path d="M0 ${tab + 36}h${L}v${eau - tab - 32}H0z" fill="#4d332b"/><path d="${arcs}" fill="#141b21"/><path d="M0 ${tab + 36}h${L}v5H0z" fill="#7a5243"/>
<g class="metro" style="transform:translate(${train}px,${tab - 35}px)">${voit(-160)}${voit(-80)}${voit(0, 1)}</g>
<path d="M0 ${tab - 3}h${L}v39H0z" fill="#5e3f34"/><path d="${gal}" fill="#1a1f24"/><path d="M0 ${tab - 3}h${L}v4H0z" fill="#8a6050"/>
${tour(752)}${tour(864)}
<path class="metro" style="transform:translate(${train}px,0)" d="M-210 ${eau}a170 62 0 00340 0z" fill="url(#lueur)" opacity=".5"/>
<g stroke="#f2cf8a" stroke-width="1.500" stroke-linecap="round" opacity=".28">${refl}</g></svg>`;
}
