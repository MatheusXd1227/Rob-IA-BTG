// Gera os PDFs de impressão da peça a partir de data.js.
// Uso: NODE_PATH=/opt/node22/lib/node_modules node build.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { NAR, PEOPLE, ORDER, PARTS, EV, CREW, LETRAS } = require('./data.js');

const OUT = path.join(__dirname, '..', 'impressao');
const TMP = path.join(__dirname, '.tmp'); fs.mkdirSync(TMP, { recursive: true });
const LOGO = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'logo-escura.png')).toString('base64');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pz = s => esc(s).replace(/\[(pausa[^\]]*)\]/g, '<span class="pausa">[$1]</span>');
const lastWords = (t, n = 7) => { const w = t.replace(/\[[^\]]*\]/g, '').trim().split(/\s+/); return (w.length > n ? '…' : '') + w.slice(-n).join(' '); };
const partName = Object.fromEntries(PARTS);
const partLabel = p => p === 'AB' ? 'Abertura' : (p.startsWith('B') ? `Bloco ${p[1]} · ${partName[p]}` : `${p} · ${partName[p]}`);
const pname = id => id === 'C' ? 'Crianças' : id;
const role = id => id === 'C' ? '5 crianças: Anjos' : PEOPLE[id].title.split(' · ')[1];

// parte e deixa de cada evento
let part = 'AB', prev = null;
for (const e of EV) {
  if (e.h) { const m = e.h.match(/BLOCO (\d)/); if (m && m[1] !== '1') part = 'B' + m[1]; }
  if (e.s) part = e.s;
  e.part = part;
  if (e.f) e.deixa = e.cue || (!prev ? '' : prev.f ? `${prev.c}: "${lastWords(prev.t)}"` : prev.n ? `Narração ${prev.n} termina: "${lastWords(NAR[prev.n].at(-1))}"` : `Fim da música ${prev.m}`);
  if (e.f || e.n || e.m) prev = e;
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&family=Roboto+Slab:wght@600;800&display=swap');
:root{--navy:#14254f;--red:#c8102e;--gold:#a87a1c;--ink:#1d2233;--muted:#5d6478;--line:#d9dce5;--tint:#f3f5fa;--gtint:#fbf5e6}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Montserrat,Arial,sans-serif;color:var(--ink);font-size:10.5pt;line-height:1.45}
h1,h2,h3{font-family:'Roboto Slab',Georgia,serif;color:var(--navy)}
.page{page-break-after:always}.page:last-child{page-break-after:auto}
.top{display:flex;align-items:center;justify-content:space-between;border-bottom:1.5px solid var(--navy);padding-bottom:6px;margin-bottom:14px}
.top img{height:34px}.top .t{font-size:9pt;color:var(--muted);text-align:right;font-weight:600}.top .t b{color:var(--red);letter-spacing:2px}
.role{font-size:24pt;line-height:1.1}
.nome{margin-top:6px;font-size:12pt;color:var(--muted)}.nome span{display:inline-block;border-bottom:1px solid var(--muted);width:300px;margin-left:6px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}
.box{background:var(--tint);border-radius:10px;padding:10px 12px}.box h4{font-size:8.5pt;letter-spacing:1.5px;color:var(--red);margin-bottom:4px}.box.wide{grid-column:1/-1}
.chips{display:flex;flex-wrap:wrap;gap:6px}.chip{background:#fff;border:1px solid var(--line);border-radius:20px;padding:2px 10px;font-size:9pt}.chip b{color:var(--navy)}
h3.sec{font-size:13pt;margin:16px 0 8px}
table{width:100%;border-collapse:collapse}
td,th{border-bottom:1px solid var(--line);padding:6px 8px;vertical-align:top;text-align:left}
th{font-size:8pt;letter-spacing:1px;color:#fff;background:var(--navy)}
tr{page-break-inside:avoid}
.f td{padding:4px 7px}.f td.mom{width:78px;font-size:8pt;color:var(--muted);font-weight:600}.f td.dx{width:170px;font-size:8.5pt;color:var(--muted)}
.tag{display:inline-block;font-size:7.5pt;font-weight:800;letter-spacing:1px;border-radius:4px;padding:1px 6px;margin-bottom:1px}
.tag.fala{background:var(--red);color:#fff}.tag.acao{background:#e3e7f2;color:var(--navy)}.tag.mus{background:var(--gold);color:#fff}
.falatxt{font-size:11pt;font-weight:600}.falatxt .who{color:var(--red);font-weight:800}.acaotxt{font-size:9pt}
.dir{font-style:italic;color:var(--muted);font-size:9.5pt}
.tips{margin-top:14px;font-size:9pt;color:var(--muted)}.tips li{margin-left:16px}
.compact td{font-size:8.6pt;padding:4px 6px}.compact th{font-size:7.5pt;padding:4px 6px}
.cover{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;height:250mm}
.cover img{width:260px}.cover .k{margin-top:40px;letter-spacing:6px;color:var(--red);font-weight:800}
.cover h1{font-size:40pt;margin-top:8px}.cover p{margin-top:12px;color:var(--muted);font-size:13pt}
.cover .sum{margin-top:40px;display:flex;gap:14px}.cover .sum div{background:var(--tint);border-radius:12px;padding:12px 18px;font-size:10pt}
.cover .sum b{display:block;font-family:'Roboto Slab';font-size:20pt;color:var(--navy)}
h2.big{font-size:18pt;margin-bottom:10px}
.map td,.map th{text-align:center;font-size:8pt;padding:3px 2px;border:1px solid var(--line)}.map th{font-size:7.5pt}
.map td.n{text-align:left;font-weight:700;color:var(--navy);white-space:nowrap}.map td.on{background:#eaf0ff;font-weight:600}
.blk{background:var(--navy);color:#fff;padding:8px 12px;border-radius:8px;font-family:'Roboto Slab';font-size:14pt;margin:18px 0 8px;page-break-after:avoid}
.sub{font-family:'Roboto Slab';font-size:12pt;color:var(--red);margin:14px 0 6px;page-break-after:avoid}
.ev{margin:6px 0;page-break-inside:avoid}
.nar{background:var(--tint);border-radius:8px;padding:8px 12px}.nar .h{font-size:8.5pt;font-weight:800;letter-spacing:1px;color:var(--navy)}.nar p{font-style:italic}
.pausa{color:var(--red);font-style:normal;font-size:8.5pt;font-weight:700}
.act .txt{font-style:italic}
.badge{display:inline-block;background:#e3e7f2;color:var(--navy);font-weight:700;font-size:7.5pt;border-radius:4px;padding:0 5px;margin-right:3px}
.tech{font-size:8.5pt;color:#7a5a12;margin-top:2px}
.fl{padding-left:12px}.fl .c{font-weight:800;color:var(--red)}.fl .p{font-size:8pt;color:var(--muted);font-weight:700}
.mus{background:var(--gtint);border:1px solid #ecd9a6;border-radius:8px;padding:8px 12px}.mus .h{font-weight:800;color:var(--gold);letter-spacing:1px}.mus ul{margin:4px 0 0 18px}
.divi{height:250mm;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding-left:10mm}
.divi .n{font-family:'Roboto Slab';font-size:80pt;color:var(--red);line-height:1}.divi h1{font-size:34pt;margin-top:6px}.divi p{font-size:13pt;color:var(--muted);margin-top:8px;max-width:140mm}
.sum2 .it{display:flex;gap:14px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}.sum2 .n{font-family:'Roboto Slab';font-size:24pt;color:var(--red);width:40px}.sum2 span{color:var(--muted);font-size:10pt}
.narr .t{page-break-inside:avoid;margin:0 0 12px;border:1px solid var(--line);border-radius:12px;padding:12px 16px}
.narr .hd{display:flex;gap:12px;align-items:center;margin-bottom:6px}.narr .num{font-family:'Roboto Slab';font-size:22pt;color:var(--red);font-weight:800;line-height:1}
.narr .tt{font-family:'Roboto Slab';font-size:13pt;color:var(--navy)}.narr .du{font-size:8.5pt;color:var(--muted)}
.narr .cue{font-size:8.5pt;color:#7a5a12;background:var(--gtint);border-radius:6px;padding:4px 8px;margin-bottom:6px}
.narr .t p{font-family:Georgia,serif;font-size:13pt;line-height:1.5}
.song{page-break-inside:avoid;margin-bottom:16px;border:1px solid var(--line);border-radius:12px;padding:12px 16px}
.song h3{font-size:15pt;display:inline}.song .sb{display:block;font-size:8pt;font-weight:800;letter-spacing:1.5px;color:var(--red)}.song .sa{color:var(--muted);font-size:9pt;margin-left:8px}
.song .cols{column-count:2;column-gap:18px;margin-top:6px}.song .cols p{break-inside:avoid;margin-bottom:8px;font-size:10pt}
`;
const top = sub => `<div class="top"><img src="${LOGO}"><div class="t"><b>CANTATA DE NATAL</b><br>Do Princípio à Manjedoura · ${sub}</div></div>`;
const divider = (n, t, d) => `<section class="page"><div class="divi"><div class="n">${n}</div><h1>${t}</h1><p>${d}</p></div></section>`;
const cover = sub => `<section class="page"><div class="cover"><img src="${LOGO}"><div class="k">CANTATA DE NATAL</div><h1>Do Princípio<br>à Manjedoura</h1><p>${sub}</p>
<div class="sum"><div><b>13</b>no palco<br>(8 adultos + 5 crianças)</div><div><b>4</b>blocos<br>e 4 louvores</div><div><b>≈30</b>minutos</div></div>
<p style="margin-top:36px;font-size:11pt">Domingo, 20 de dezembro · 18h</p></div></section>`;

// ---------- fichas ----------
function ficha(id, label) {
  const P = PEOPLE[id];
  const mine = EV.filter(e => (e.who && e.who.includes(id)) || (e.f && e.f.includes(id)));
  const rows = mine.map(e => {
    const mom = partLabel(e.part);
    if (e.f) return `<tr><td class="mom">${mom}</td><td class="dx">${esc(e.deixa)}</td><td><span class="tag fala">SUA FALA</span>${e.d ? `<div class="dir">(${esc(e.d)})</div>` : ''}<div class="falatxt"><span class="who">${esc(e.c)}:</span> ${esc(e.t)}</div></td></tr>`;
    if (e.m) return `<tr><td class="mom">${mom}</td><td class="dx">—</td><td><span class="tag mus">LOUVOR</span><div class="acaotxt"><b>${esc(e.m)}</b>: ${esc(e.q)}</div></td></tr>`;
    return `<tr><td class="mom">${mom}</td><td class="dx">—</td><td><span class="tag acao">O QUE FAZER</span><div class="acaotxt">${esc(e.a)}</div></td></tr>`;
  }).join('');
  const nF = mine.filter(e => e.f).length;
  const chips = PARTS.filter(([k]) => P.parts[k]).map(([k]) => `<span class="chip">${k.startsWith('B') ? 'Bloco ' + k[1] : k}: <b>${esc(P.parts[k])}</b></span>`).join('');
  const kid = P.kids ? '<li>Um adulto vai ficar com você atrás do palco e te levar para o lugar certo.</li><li>Quando o adulto levantar a mão, todos falam juntos e bem alto: <b>"Glória a Deus nas alturas, e paz na terra!"</b></li>' : '';
  return `<section class="page">${top('Ficha do participante')}<h1 class="role">${esc(label)}</h1>${P.kids ? '<div class="nome">Nome:<span></span></div>' : ''}
  <div class="grid"><div class="box wide"><h4>SEUS PERSONAGENS EM CADA PARTE</h4><div class="chips">${chips}</div></div>
  <div class="box"><h4>FIGURINO</h4>${esc(P.figurino)}</div><div class="box"><h4>LOUVORES</h4>${esc(P.canta)}</div></div>
  <h3 class="sec">Sua parte, na ordem${nF ? ` · ${nF} ${nF > 1 ? 'falas' : 'fala'}` : ''}</h3>
  <table class="f"><tr><th>MOMENTO</th><th>DEIXA (o que acontece antes)</th><th>O QUE VOCÊ FAZ OU FALA</th></tr>${rows}</table>
  <ul class="tips"><li>A <b>deixa</b> é a frase ou o momento que vem logo antes: quando ouvir, é a sua vez.</li><li>Se esquecer uma palavra, diga a ideia com as suas palavras. O importante é a mensagem.</li>${kid}<li>Ouça os 4 louvores todos os dias até a apresentação.</li></ul></section>`;
}
const fichaList = [];
for (const id of ORDER) {
  if (id === 'C') for (let i = 1; i <= 5; i++) fichaList.push(['Criancas', ficha('C', `Criança ${i}: Anjo`), i]);
  else fichaList.push([id.normalize('NFD').replace(/[̀-ͯ]/g, ''), ficha(id, PEOPLE[id].title), 1]);
}
const fichas = fichaList.map(x => x[1]).join('');

// ---------- peça completa ----------
let script = '';
for (const e of EV) {
  if (e.h) { script += `<div class="blk">${esc(e.h)}</div>`; continue; }
  if (e.s) { script += `<div class="sub">${esc(e.s)}. ${esc(e.t)}</div>`; continue; }
  const tech = e.tech ? `<div class="tech">🎛 ${esc(e.tech)}</div>` : '';
  if (e.n) script += `<div class="ev nar"><div class="h">🔊 NARRAÇÃO ${String(e.n).padStart(2, '0')} (gravada)</div>${NAR[e.n].map(l => `<p>${pz(l)}</p>`).join('')}${tech}</div>`;
  else if (e.a) script += `<div class="ev act"><div>${e.who.map(w => `<span class="badge">${pname(w)}</span>`).join('')}</div><div class="txt">${esc(e.a)}</div>${tech}</div>`;
  else if (e.f) script += `<div class="ev fl"><span class="c">${esc(e.c)}</span> <span class="p">(${e.f.map(pname).join(', ')})</span>${e.d ? ` <span class="dir">(${esc(e.d)})</span>` : ''}<div>${esc(e.t)}</div></div>`;
  else if (e.m) script += `<div class="ev mus"><div class="h">🎵 LOUVOR: ${esc(e.m)}</div><div><b>Quem canta:</b> ${esc(e.q)}</div><ul>${e.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>${tech}</div>`;
}
const peca = sub => `<section class="page">${top(sub)}<h2 class="big">A peça completa</h2>
<p class="tips" style="margin:0 0 6px">Legenda: <span class="badge">Lúcia</span> pessoas na ação · <b style="color:#c8102e">NOME</b> fala ao vivo · 🔊 narração gravada · 🎵 louvor · <span style="color:#7a5a12">🎛 indicação para som, luz e contrarregra</span></p>${script}</section>`;

// ---------- narração ----------
const TIT = { 1: 'Abertura', 2: 'A Criação', 3: 'A queda', 4: 'A promessa', 5: 'Os profetas e Nazaré', 6: 'O sonho de José', 7: 'A viagem a Belém', 8: 'Não há lugar', 9: 'O nascimento', 10: 'Os pastores no campo', 11: 'Os pastores em Belém', 12: 'Da manjedoura à cruz' };
const DUR = { 1: 20, 2: 35, 3: 25, 4: 25, 5: 35, 6: 20, 7: 25, 8: 15, 9: 35, 10: 25, 11: 25, 12: 45 };
const CUE = { 1: 'Igreja em silêncio, palco escuro.', 2: 'A luz sobe devagar e Adão (Naldo) e Eva (Rute) entram pelo fundo.', 3: 'Eva: "E Ele fez tudo isso… para nós."', 4: 'Adão: "O que foi que nós fizemos?"', 5: 'Blackout depois de Eva: "Um Redentor… Ele vai vir."', 6: 'José (Naldo) se deita num canto, como quem dorme.', 7: 'Maria (Lúcia) e José saem de mãos dadas pela lateral.', 8: 'José: "Muito obrigado. Deus te abençoe."', 9: 'Luz acende na manjedoura (depois de 3 segundos de silêncio).', 10: 'Luz baixa nos pastores sentados em volta da fogueira (depois de Noite de Paz).', 11: 'Maria: "Ele é. A promessa se cumpriu."', 12: 'Fim do Medley, elenco em volta da manjedoura.' };
const narrBlocks = Object.keys(NAR).map(n => `<div class="t"><div class="hd"><span class="num">${String(n).padStart(2, '0')}</span><div><div class="tt">${TIT[n]}</div><div class="du">≈ ${DUR[n]} segundos · arquivo: ${String(n).padStart(2, '0')}-narracao.mp3</div></div></div><div class="cue"><b>Toca quando:</b> ${esc(CUE[n])}</div>${NAR[n].map(l => `<p>${pz(l)}</p>`).join('')}</div>`).join('');
const narr = sub => `<section class="page narr">${top(sub)}<h2 class="big">A história narrada</h2>
<div class="box" style="margin-bottom:14px"><h4>PARA QUEM VAI GRAVAR</h4>Voz calma e acolhedora, mais devagar do que parece natural. <span class="pausa">[pausa]</span> = uns 2 segundos; <span class="pausa">[pausa longa]</span> = uns 4 segundos. Grave cada faixa num arquivo separado. Total: cerca de 5 min 30 s.</div>${narrBlocks}</section>`;

// ---------- visão geral ----------
const estrutura = sub => `<section class="page">${top(sub)}<h2 class="big">Estrutura da peça</h2>
<table class="compact"><tr><th>BLOCO</th><th>CENA</th><th>LOUVOR</th><th>QUEM CANTA</th></tr>
<tr><td><b>1</b></td><td>A promessa e o nascimento (1a a 1e): criação, anúncio a Maria, sonho de José, "não há lugar", nascimento</td><td><b>Noite de Paz / Jesus, Te Amamos</b></td><td>Crianças + equipe de louvor</td></tr>
<tr><td><b>2</b></td><td>O anúncio aos pastores</td><td><b>Gênesis</b> ("Trago boas notícias…")</td><td>Equipe de louvor</td></tr>
<tr><td><b>3</b></td><td>Os pastores em Belém</td><td><b>Medley Natal</b></td><td>Equipe de louvor (crianças no "Glória")</td></tr>
<tr><td><b>4</b></td><td>Da manjedoura à cruz</td><td><b>Nasceu o Redentor</b></td><td>Toda a igreja</td></tr></table>
<h3 class="sec">Elenco</h3><table class="compact"><tr><th>PESSOA</th><th>PAPEL</th><th>FIGURINO</th></tr>${ORDER.map(id => `<tr><td><b>${pname(id)}</b></td><td>${esc(role(id))}</td><td>${esc(PEOPLE[id].figurino)}</td></tr>`).join('')}</table>
<div class="box" style="margin-top:12px"><h4>DUAS MARIAS</h4>A <b>Lúcia</b> é Maria no anúncio e no sonho de José. A <b>Chris</b> é Maria grávida na viagem a Belém ("não há lugar"). No blackout antes do nascimento, a Chris sai e a <b>Lúcia volta como Maria</b>, já com o bebê, e fica até o fim.</div></section>`;
const mapa = sub => `<section class="page">${top(sub)}<h2 class="big">Mapa de cena: quem está em cada parte</h2>
<table class="map"><tr><th></th>${PARTS.map(([k, n]) => `<th>${k.startsWith('B') ? 'Bloco ' + k[1] : k}<br>${n}</th>`).join('')}</tr>
${ORDER.map(id => `<tr><td class="n">${pname(id)}</td>${PARTS.map(([k]) => PEOPLE[id].parts[k] ? `<td class="on">${esc(PEOPLE[id].parts[k])}</td>` : '<td>—</td>').join('')}</tr>`).join('')}</table>
<h3 class="sec">Equipe de bastidores (além dos 13 do palco)</h3>
<table class="compact"><tr><th>FUNÇÃO</th><th style="width:110px">QUEM</th><th>O QUE FAZ</th></tr>${CREW.map(([a, n, b]) => `<tr><td><b>${esc(a)}</b></td><td style="font-weight:700;${n === 'a definir' ? 'color:#c8102e' : ''}">${esc(n)}</td><td>${esc(b)}</td></tr>`).join('')}</table></section>`;
const faixas = []; let fx = 0; for (const e of EV) { if (e.n) faixas.push([++fx, `🔊 Narração ${String(e.n).padStart(2, '0')}`]); if (e.m) faixas.push([++fx, `🎵 ${e.m}`]); }
const somMat = sub => `<section class="page">${top(sub)}<h2 class="big">Lista de faixas (para o som)</h2>
<table class="compact"><tr><th style="width:60px">ORDEM</th><th>FAIXA</th></tr>${faixas.map(([n, t]) => `<tr><td>${n}</td><td>${esc(t)}</td></tr>`).join('')}</table>
<h3 class="sec">Materiais de cena</h3><ul class="tips" style="font-size:10pt;color:var(--ink)">
<li>8 túnicas adultas (TNT ou lençóis): bege para Naldo, Walcyr, Haroldo e Toninho; branca para Rute, Lúcia, Chris e Douglas.</li>
<li>2 mantos azuis (Lúcia e Chris) · manto e pano de cabeça marrons (Naldo como José) · 1 faixa ou capa dourada (Douglas).</li>
<li>1 avental (Haroldo) · pano de cabeça e cesto (Rute) · trouxa e cesto (Walcyr e Toninho) · 3 panos listrados e 3 cajados (pastores).</li>
<li>5 auréolas (crianças) · manjedoura · boneco-bebê · maçã · vassoura · fogueira (lanterna + celofane).</li>
<li><b>Não é mais preciso:</b> os tecidos azul, verde e amarelo da Criação.</li></ul></section>`;
const letras = sub => `<section class="page">${top(sub)}<h2 class="big">Letras dos louvores</h2>${LETRAS.map(l => `<div class="song"><span class="sb">${esc(l.b)}</span><h3>${esc(l.t)}</h3><span class="sa">${esc(l.a)}</span><div class="cols">${l.s.map(x => `<p>${esc(x).replace(/\n/g, '<br>')}</p>`).join('')}</div></div>`).join('')}</section>`;
const sumario = `<section class="page">${top('Sumário')}<h2 class="big">O que tem neste documento</h2><div class="sum2">${[
  ['1', 'Visão geral', 'Estrutura, elenco, mapa de cena e bastidores'], ['2', 'A peça completa', 'A história do começo ao fim, com a cena de cada pessoa e as falas'],
  ['3', 'A história narrada', 'As 12 narrações'], ['4', 'Letras dos louvores', 'Os 4 louvores, na ordem'], ['5', 'Fichas de cada participante', 'O que cada um faz e fala, na ordem'], ['6', 'Som e materiais', 'Faixas para o som e materiais de cena']]
  .map(([n, t, d]) => `<div class="it"><div class="n">${n}</div><div><b>${t}</b><br><span>${d}</span></div></div>`).join('')}</div></section>`;

// ---------- versão do elenco (preto e branco, sem indicações técnicas) ----------
const ECSS = `
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Roboto+Slab:wght@700;800&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Georgia,'Times New Roman',serif;color:#111;font-size:9pt;line-height:1.26}
.head{display:flex;align-items:center;gap:14px;border-bottom:1.5px solid #111;padding-bottom:6px;margin-bottom:6px}
.head img{height:40px;filter:grayscale(1)}
.head h1{font-family:'Roboto Slab';font-size:17pt;line-height:1}
.head p{font-family:Montserrat;font-size:8pt;color:#333;margin-top:2px}
.cast{display:flex;flex-wrap:wrap;gap:3px 12px;font-family:Montserrat;font-size:7.8pt;margin-bottom:5px}
.cast span b{font-weight:800}
.leg{font-family:Montserrat;font-size:7.3pt;color:#333;border:1px solid #999;border-radius:5px;padding:3px 8px;margin-bottom:6px}
.cols{column-count:2;column-gap:16px;column-rule:1px solid #ccc}
.blk{font-family:'Roboto Slab';font-size:10pt;font-weight:800;border-top:1.5px solid #111;border-bottom:1.5px solid #111;padding:1px 0;margin:6px 0 2px;text-align:center;break-after:avoid}
.sub{font-family:Montserrat;font-weight:800;font-size:8.3pt;margin:5px 0 1px;break-after:avoid;text-transform:uppercase;letter-spacing:.5px}
.ac{font-style:italic;color:#333;margin:2px 0;padding-left:6px;border-left:2px solid #999;font-size:8.3pt}
.nar{margin:2px 0;padding:2px 6px;background:#efefef;border-radius:3px}
.nar b{font-family:Montserrat;font-size:7pt;letter-spacing:1px;display:block}
.nar p{font-style:italic;display:inline}
.pa{font-family:Montserrat;font-size:6.8pt;font-weight:700;color:#555}
.fl{margin:2px 0;break-inside:avoid}
.fl .c{font-family:Montserrat;font-weight:800;font-size:8.4pt}
.fl .c small{font-weight:600;font-size:7.4pt;color:#555}
.fl .d{font-style:italic;color:#444;font-size:8.2pt}
.fl .t{font-size:9.5pt}
.mu{margin:3px 0;padding:2px 6px;border:1.2px solid #111;border-radius:4px;break-inside:avoid;font-size:8.6pt}
.mu b{font-family:Montserrat;font-size:8pt;letter-spacing:.5px}
`;
let ebody = '';
for (const e of EV) {
  if (e.h) { ebody += `<div class="blk">${esc(e.h)}</div>`; continue; }
  if (e.s) { ebody += `<div class="sub">${esc(e.s)}. ${esc(e.t)}</div>`; continue; }
  if (e.n) ebody += `<div class="nar"><b>🔊 NARRAÇÃO ${String(e.n).padStart(2, '0')}</b>${NAR[e.n].map(l => `<p>${esc(l).replace(/\[(pausa[^\]]*)\]/g, '<span class="pa">[$1]</span>')}</p>`).join(' ')}</div>`;
  else if (e.a) ebody += `<div class="ac">${esc(e.a)}</div>`;
  else if (e.f) ebody += `<div class="fl"><span class="c">${esc(e.c.replace(/ \(.*\)$/, ''))} <small>(${e.f.map(pname).join(', ')})</small>:</span> ${e.d ? `<span class="d">(${esc(e.d)})</span> ` : ''}<span class="t">${esc(e.t)}</span></div>`;
  else if (e.m) ebody += `<div class="mu"><b>♪ LOUVOR: ${esc(e.m)}</b> · ${esc(e.q)}</div>`;
}
const elencoHTML = `<div class="head"><img src="${LOGO}"><div><h1>Cantata de Natal · Do Princípio à Manjedoura</h1><p>Texto completo do elenco · Domingo, 20 de dezembro, 18h · Igreja Batista em Jardim São Bernardino</p></div></div>
<div class="cast">${ORDER.map(id => `<span><b>${pname(id)}:</b> ${esc(role(id))}</span>`).join('')}</div>
<div class="leg"><b>NOME (quem faz):</b> fala · <i>itálico com barra</i> = o que acontece em cena · fundo cinza = narração gravada · caixa = louvor. Marque as suas falas com marca-texto.</div>
<div class="cols">${ebody}</div>`;

// ---------- narração em sequência, com os momentos de entrada ----------
const firstSentence = t => { const m = t.match(/^.*?[.!?…](\s|$)/); return (m ? m[0] : t).trim(); };
const evText = e => e.n ? `Fim da Narração ${String(e.n).padStart(2, '0')}` : e.f ? `${e.c.replace(/ \(.*\)$/, '')} (${e.f.map(pname).join(', ')}): "${e.t}"` : e.a ? firstSentence(e.a) : e.m ? `Fim do louvor ${e.m}` : '';
let seq = '', k = 0, blocoAtual = '';
EV.forEach((e, i) => {
  if (e.h) { blocoAtual = e.h; seq += `<div class="sb">${esc(e.h)}</div>`; return; }
  if (!e.n && !e.m) return;
  k++;
  // o que acontece logo antes (a deixa)
  let j = i - 1; while (j >= 0 && (EV[j].h || EV[j].s)) j--;
  const antes = e.n ? CUE[e.n] : (j >= 0 ? evText(EV[j]) : 'Igreja em silêncio, palco escuro.');
  // o que acontece logo depois
  let q = i + 1; while (q < EV.length && (EV[q].h || EV[q].s)) q++;
  const depois = q < EV.length ? (EV[q].n ? `Narração ${String(EV[q].n).padStart(2, '0')}` : EV[q].m ? `Louvor ${EV[q].m}` : evText(EV[q])) : 'Fim da peça.';
  if (e.n) seq += `<div class="it"><div class="hd"><span class="num">${k}</span><span class="ti">🔊 NARRAÇÃO ${String(e.n).padStart(2, '0')}</span><span class="ar">arquivo ${String(e.n).padStart(2, '0')}-narracao.mp3</span></div>
    <div class="cue in"><b>ENTRA QUANDO:</b> ${esc(antes)}</div>
    <div class="txt">${NAR[e.n].map(l => esc(l).replace(/\[(pausa[^\]]*)\]/g, '<span class="pa">[$1]</span>')).join(' ')}</div>
    <div class="cue out"><b>DEPOIS:</b> ${esc(depois)}</div></div>`;
  else seq += `<div class="it mu"><div class="hd"><span class="num">${k}</span><span class="ti">🎵 LOUVOR: ${esc(e.m)}</span></div>
    <div class="cue in"><b>ENTRA QUANDO:</b> ${esc(antes)}</div><div class="cue"><b>QUEM CANTA:</b> ${esc(e.q)}</div>
    <div class="cue out"><b>DEPOIS:</b> ${esc(depois)}</div></div>`;
});
const SCSS = `
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Roboto+Slab:wght@700;800&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Montserrat,Arial,sans-serif;color:#111;font-size:9.5pt;line-height:1.35}
.head{display:flex;align-items:center;gap:14px;border-bottom:1.5px solid #111;padding-bottom:6px;margin-bottom:8px}
.head img{height:40px;filter:grayscale(1)}.head h1{font-family:'Roboto Slab';font-size:17pt;line-height:1}.head p{font-size:8.5pt;color:#333;margin-top:2px}
.leg{font-size:8pt;color:#333;border:1px solid #999;border-radius:5px;padding:4px 8px;margin-bottom:8px}
.sb{font-family:'Roboto Slab';font-weight:800;font-size:11pt;border-top:1.5px solid #111;border-bottom:1.5px solid #111;padding:2px 0;margin:10px 0 6px;text-align:center;break-after:avoid}
.it{border:1px solid #bbb;border-radius:6px;padding:6px 9px;margin-bottom:6px;break-inside:avoid}
.it.mu{border:1.5px dashed #555;background:#f6f6f6}
.hd{display:flex;align-items:center;gap:8px;margin-bottom:4px}
.num{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:#111;color:#fff;font-weight:800;font-size:9pt}
.ti{font-weight:800;font-size:10pt;letter-spacing:.5px}.ar{margin-left:auto;font-size:7.5pt;color:#666}
.cue{font-size:8.6pt;color:#222;margin:2px 0}.cue b{font-size:7.6pt;letter-spacing:1px}
.cue.in{background:#ececec;border-radius:4px;padding:2px 6px}.cue.out{color:#444}
.txt{font-family:Georgia,serif;font-size:11pt;line-height:1.4;margin:4px 0;font-style:italic}
.pa{font-family:Montserrat;font-style:normal;font-size:7.5pt;font-weight:700;color:#555}
`;
const seqHTML = `<div class="head"><img src="${LOGO}"><div><h1>Narração em sequência</h1><p>Cantata de Natal · Do Princípio à Manjedoura · para quem narra e para quem cuida do som</p></div></div>
<div class="leg"><b>ENTRA QUANDO</b> = a deixa: o que acontece logo antes, avisando que é a hora de tocar (ou ler) · <b>DEPOIS</b> = o que vem em seguida · <span class="pa">[pausa]</span> ≈ 2 s · <span class="pa">[pausa longa]</span> ≈ 4 s · 12 narrações e 4 louvores, na ordem (16 itens).</div>${seq}`;

const DOCS = {
  'Cantata-de-Natal-peca-e-historia.pdf': cover('A peça completa e a história narrada') + divider('1', 'A peça completa', 'A história do começo ao fim, com a cena de cada pessoa, as falas e as indicações de som e luz.') + peca('A peça completa') + divider('2', 'A história narrada', 'As 12 narrações gravadas, na ordem, com o momento em que cada uma toca.') + narr('A história narrada'),
  'Roteiro-completo-do-diretor.pdf': cover('Roteiro completo do diretor') + estrutura('Roteiro do diretor') + mapa('Roteiro do diretor') + peca('Roteiro do diretor') + somMat('Roteiro do diretor'),
  'Falas-e-funcoes-de-cada-participante.pdf': fichas,
  'Historia-narrada.pdf': narr('A história narrada'),
  'Cantata-de-Natal-documento-completo.pdf': cover('Documento completo') + sumario + divider('1', 'Visão geral', 'Estrutura, elenco, mapa de cena e bastidores.') + estrutura('Visão geral') + mapa('Visão geral') + divider('2', 'A peça completa', 'A história do começo ao fim.') + peca('A peça completa') + divider('3', 'A história narrada', 'As 12 narrações.') + narr('A história narrada') + divider('4', 'Letras dos louvores', 'Os 4 louvores na ordem da peça.') + letras('Letras') + divider('5', 'Fichas de cada participante', 'Procure o seu nome (ou Criança).') + fichas + divider('6', 'Som e materiais', 'Faixas para o som e materiais de cena.') + somMat('Som e materiais'),
};
const footer = '<div style="font-size:8px;color:#888;width:100%;text-align:center;font-family:Arial">Cantata de Natal · Igreja Batista em Jardim São Bernardino · página <span class="pageNumber"></span> de <span class="totalPages"></span></div>';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const render = async (html, out, css = CSS) => {
    const f = path.join(TMP, 'doc.html'); fs.writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${html}</body></html>`);
    await p.goto('file://' + f); await p.waitForTimeout(1200);
    await p.pdf({ path: out, format: 'A4', printBackground: true, margin: css === CSS ? { top: '14mm', bottom: '16mm', left: '14mm', right: '14mm' } : { top: '8mm', bottom: '10mm', left: '9mm', right: '9mm' }, displayHeaderFooter: true, headerTemplate: '<div></div>', footerTemplate: footer });
  };
  for (const [name, html] of Object.entries(DOCS)) { await render(html, path.join(OUT, name)); console.log('ok', name); }
  await render(elencoHTML, path.join(OUT, 'Peca-completa-para-o-elenco.pdf'), ECSS); console.log('ok elenco');
  await render(seqHTML, path.join(OUT, 'Narracao-em-sequencia.pdf'), SCSS); console.log('ok sequencia');
  // fichas individuais
  const FD = path.join(OUT, 'fichas'); fs.mkdirSync(FD, { recursive: true });
  for (const [n, html, i] of fichaList) { if (n === 'Criancas' && i > 1) continue; await render(html, path.join(FD, `Ficha-${n}.pdf`)); }
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true }); console.log('fichas ok');
})();
