// Gera teatro/figurinos/catalogo-figurinos.png com o elenco atual (bonecos desenhados em SVG).
// Uso: NODE_PATH=<node_modules com playwright> node figurinos.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'logo-escura.png')).toString('base64');
const C = { bege: '#d9c7a5', bege2: '#c4ae86', branco: '#f6f3ec', branco2: '#dcd6ca', azul: '#3d6fbf', azul2: '#2f589c',
  marrom: '#7a4a2a', marrom2: '#5e3820', pele: '#c99b74', cabelo: '#3a2a1f', ouro: '#d9a53a', cinto: '#8a6a45' };

// um boneco: túnica + peças por cima
function fig(o) {
  const robe = C[o.tunica], robe2 = C[o.tunica + '2'];
  let s = '<svg viewBox="0 0 120 240" width="120" height="240">';
  s += '<ellipse cx="60" cy="226" rx="40" ry="6" fill="#00000018"/>';
  if (o.asas) s += `<path d="M44 78 C10 70 6 120 26 140 C34 120 40 100 46 92Z M76 78 C110 70 114 120 94 140 C86 120 80 100 74 92Z" fill="#ffffff" stroke="${C.branco2}" stroke-width="2"/>`;
  // braços
  if (o.bracos) s += `<path d="M42 72 L22 30 M78 72 L98 30" stroke="${robe2}" stroke-width="11" stroke-linecap="round"/><circle cx="21" cy="27" r="6" fill="${C.pele}"/><circle cx="99" cy="27" r="6" fill="${C.pele}"/>`;
  // túnica
  s += `<path d="M44 62 Q60 56 76 62 L92 218 Q60 224 28 218 Z" fill="${robe}"/>`;
  s += `<path d="M60 64 L60 220" stroke="${robe2}" stroke-width="1.5" opacity=".6"/>`;
  if (o.avental) s += `<path d="M46 112 L74 112 L80 196 L40 196 Z" fill="#ffffff" stroke="${C.branco2}" stroke-width="2"/>`;
  s += `<rect x="41" y="104" width="38" height="6" rx="3" fill="${C.cinto}"/>`;
  // manto (azul ou marrom) por cima, aberto na frente
  if (o.manto) { const m = C[o.manto], m2 = C[o.manto + '2'];
    s += `<path d="M44 34 Q60 14 76 34 L80 60 L96 218 Q84 222 74 220 L66 66 L54 66 L46 220 Q36 222 24 218 L40 60 Z" fill="${m}"/>`;
    s += `<path d="M46 220 L54 66 M74 220 L66 66" stroke="${m2}" stroke-width="2"/>`; }
  if (o.faixa) s += `<path d="M46 64 L78 150" stroke="${C.ouro}" stroke-width="9" stroke-linecap="round"/>`;
  if (o.listrado) s += `<path d="M42 62 L80 62 L78 74 L44 74Z" fill="#e9e1cf"/><path d="M43 66 L79 66 M44 71 L78 71" stroke="${o.listrado}" stroke-width="2.5"/>`;
  // cabeça
  s += `<circle cx="60" cy="42" r="15" fill="${C.pele}"/>`;
  if (o.pano) s += `<path d="M42 48 Q40 22 60 22 Q80 22 78 48 L82 66 L72 60 Q60 50 48 60 L38 66 Z" fill="${C[o.pano]}"/>`;
  else if (!o.manto) s += `<path d="M45 40 Q46 24 60 24 Q74 24 75 40 Q68 32 60 32 Q52 32 45 40Z" fill="${C.cabelo}"/>`;
  if (o.aureola) s += `<ellipse cx="60" cy="21" rx="14" ry="4" fill="none" stroke="${C.ouro}" stroke-width="3.5"/>`;
  // objetos
  if (o.cajado) s += `<path d="M98 40 L98 222" stroke="${C.marrom}" stroke-width="4" stroke-linecap="round"/><path d="M98 40 Q98 28 90 30" stroke="${C.marrom}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if (o.vassoura) s += `<path d="M94 70 L94 200" stroke="#a07a4a" stroke-width="3"/><path d="M86 200 L102 200 L106 222 L82 222Z" fill="#d6b25e"/>`;
  if (o.cesto) s += `<path d="M84 150 L104 150 L100 168 L88 168Z" fill="#a87a45"/><path d="M86 150 Q94 136 102 150" stroke="#a87a45" stroke-width="2.5" fill="none"/><path d="M86 156 L102 156 M87 162 L101 162" stroke="#7c5630" stroke-width="1.2"/>`;
  if (o.trouxa) s += `<path d="M78 64 L104 34" stroke="${C.marrom}" stroke-width="3"/><circle cx="104" cy="40" r="12" fill="#b9a27a"/><path d="M96 34 Q104 28 112 34" stroke="#8d7653" stroke-width="2" fill="none"/>`;
  if (o.maca) s += `<circle cx="84" cy="116" r="6" fill="#d9302b"/><path d="M84 110 L86 105" stroke="#3b6b2a" stroke-width="2"/>`;
  if (o.bebe) s += `<ellipse cx="60" cy="100" rx="20" ry="11" fill="#ffffff" stroke="${C.branco2}" stroke-width="2"/><circle cx="72" cy="97" r="6" fill="${C.pele}"/>`;
  return s + '</svg>';
}
const P = [
  ['Naldo', 'Adão / José', [{ tunica: 'bege', maca: 1 }, { tunica: 'bege', manto: 'marrom', pano: 'marrom' }], ['Adão', 'José']],
  ['Rute', 'Eva / Moradora de Belém', [{ tunica: 'branco' }, { tunica: 'branco', pano: 'marrom', cesto: 1 }], ['Eva', 'Moradora']],
  ['Lúcia', 'Maria: anúncio, sonho e nascimento', [{ tunica: 'branco', manto: 'azul', vassoura: 1 }, { tunica: 'branco', manto: 'azul', bebe: 1 }], ['Anúncio', 'Nascimento']],
  ['Chris', 'Maria grávida (só na viagem a Belém)', [{ tunica: 'branco', manto: 'azul' }], ['Sem barriga falsa']],
  ['Douglas', 'Gabriel / Anjo do Senhor', [{ tunica: 'branco', faixa: 1, bracos: 1 }], ['Único anjo adulto']],
  ['Walcyr', 'Viajante / Pastor 1', [{ tunica: 'bege', trouxa: 1 }, { tunica: 'bege', pano: 'bege', listrado: '#7b4f9e', cajado: 1 }], ['Viajante', 'Pastor']],
  ['Haroldo', 'Hospedeiro / Pastor 2', [{ tunica: 'bege', avental: 1 }, { tunica: 'bege', pano: 'bege', listrado: '#2f7f73', cajado: 1 }], ['Hospedeiro', 'Pastor']],
  ['Toninho', 'Viajante / Pastor 3', [{ tunica: 'bege', cesto: 1 }, { tunica: 'bege', pano: 'bege', listrado: '#b23a3a', cajado: 1 }], ['Viajante', 'Pastor']],
  ['5 crianças', 'Anjos', [{ tunica: 'branco', aureola: 1, asas: 1 }], ['Asas, se tiver']],
];
const cards = P.map(([n, r, fs_, labs]) => `<div class="card"><div class="figs">${fs_.map((f, i) => `<div class="f">${fig(f)}<span>${labs[i]}</span></div>`).join('')}</div><b>${n}</b><small>${r}</small></div>`).join('');
const html = `<html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Roboto+Slab:wght@700&family=Montserrat:wght@500;600;700&display=swap" rel="stylesheet"><style>
*{box-sizing:border-box}body{margin:0;width:1200px;background:#fff;font-family:Montserrat,Arial,sans-serif;color:#1d2440}
.top{display:flex;align-items:center;justify-content:space-between;padding:14px 28px;border-bottom:2px solid #1d2440}
.top img{height:54px}.top .r{text-align:right}.top .r b{color:#c8202f;letter-spacing:3px;font-size:17px}.top .r div{font-size:15px;font-weight:600;color:#555}
h1{font:700 36px 'Roboto Slab',Georgia,serif;margin:22px 28px 4px}.sub{margin:0 28px 18px;color:#555;font-size:16px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding:0 28px}
.card{background:#efe6d8;border-radius:16px;padding:10px 10px 14px;text-align:center}
.figs{display:flex;justify-content:center;gap:18px}.f{display:flex;flex-direction:column;align-items:center}.f span{font-size:13px;font-weight:600;color:#6b5a44;margin-top:-4px}
.card b{display:block;font:700 24px 'Roboto Slab',Georgia,serif;margin-top:6px}.card small{font-size:15px;color:#555}
.foot{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:16px 28px 26px}
.box{background:#f1f2f7;border-radius:14px;padding:14px 18px;font-size:15.5px;line-height:1.55}.box b{color:#c8202f;letter-spacing:2px;font-size:15px;display:block;margin-bottom:6px}
</style></head><body>
<div class="top"><img src="${logo}"><div class="r"><b>CANTATA DE NATAL</b><div>Do Princípio à Manjedoura · Figurinos</div></div></div>
<h1>Os figurinos de todo o elenco</h1><p class="sub">8 adultos e 5 crianças. Cada um usa uma túnica-base (bege ou branca) e muda de personagem acrescentando uma peça por cima.</p>
<div class="grid">${cards}</div>
<div class="foot"><div class="box"><b>TÚNICA-BASE</b>Bege: Naldo, Walcyr, Haroldo e Toninho.<br>Branca: Rute, Lúcia, Chris e Douglas.<br>Roupa branca de casa: as 5 crianças.</div>
<div class="box"><b>PEÇAS QUE MUDAM O PERSONAGEM</b>2 mantos azuis (Lúcia e Chris) · faixa dourada (anjo) · manto e pano marrom (José) · pano marrom + cesto (moradora) · avental (hospedeiro) · trouxa e cesto (viajantes) · pano listrado e cajado (pastores) · auréola (crianças)</div></div>
</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 2 });
  await p.setContent(html); await p.waitForTimeout(1500);
  await p.screenshot({ path: path.join(__dirname, '..', 'figurinos', 'catalogo-figurinos.png'), fullPage: true });
  await b.close();
})();
