// Vinheta vertical (1080x1920): gera as legendas em PNG transparente e monta o vídeo com ffmpeg
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execSync } = require('child_process');
const D = __dirname; const W = 1920, H = 1080, FPS = 30, OFF = 1.0; // 1 s de abertura antes da voz
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(D, 'logo.png')).toString('base64');
// [início, fim] em segundos da voz, imagem, foco horizontal (0-1), html do texto
const SEG = [
  [-OFF, 3.0, 'anuncio.png', 0.5, `<div class="mid"><div class="s1">Uma promessa feita no princípio…</div></div>`],
  [3.0, 5.5, 'belem.png', 0.5, `<div class="mid"><div class="s1">…cumprida numa manjedoura.</div></div>`],
  [5.5, 10.05, 'lugar.png', 0.5, `<div class="mid"><img class="logo" src="${logo}"><div class="s2">convida você e sua família</div></div>`],
  [10.05, 13.8, 'belem.png', 0.5, `<div class="mid"><div class="k">CANTATA DE NATAL</div><div class="sc">Do Princípio à Manjedoura</div></div>`],
  [13.8, 16.45, 'anuncio.png', 0.5, `<div class="mid"><div class="s2">Uma noite de <b>teatro e louvores</b></div></div>`],
  [16.45, 19.7, 'belem.png', 0.5, `<div class="mid"><div class="row"><div class="k">DOMINGO</div><div class="day">20</div><div class="k">DEZEMBRO · 18H</div></div></div>`],
  [19.7, 26.4, 'belem.png', 0.5, `<div class="end"><div class="s2">Venha celebrar o <b>verdadeiro sentido do Natal!</b></div><div class="info"><img class="logo2" src="${logo}"><div><div class="k" style="font-size:44px;letter-spacing:6px">DOMINGO · 20/12 · 18H</div><div class="addr">Rua Manoel Bispo de Freitas, 45 · Jardim São Bernardino · Suzano</div></div></div></div>`],
];
const CSS = `@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&family=Pinyon+Script&family=Montserrat:wght@600;700;800&family=Cormorant+Garamond:ital,wght@1,600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;background:transparent;overflow:hidden;color:#fff;font-family:Montserrat}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,6,15,.15) 0%,rgba(5,6,15,0) 40%,rgba(5,6,15,.6) 68%,rgba(5,6,15,.92) 100%)}
.mid{position:absolute;left:100px;right:100px;bottom:90px;text-align:center;display:flex;flex-direction:column;align-items:center}
.s1{font-family:'Cormorant Garamond';font-style:italic;font-weight:600;font-size:96px;line-height:1.1;text-shadow:0 6px 30px rgba(0,0,0,.9)}
.s2{font-family:'Cormorant Garamond';font-style:italic;font-weight:600;font-size:80px;line-height:1.15;text-shadow:0 6px 30px rgba(0,0,0,.9)}
.s2 b{font-family:Cinzel;font-style:normal;font-weight:900;font-size:66px;color:#fbe9b0}
.k{font-family:Cinzel;font-weight:900;letter-spacing:12px;font-size:86px;color:#fbe9b0;text-shadow:0 4px 20px rgba(0,0,0,.9)}
.sc{font-family:'Pinyon Script';font-size:120px;line-height:1.1;color:#fbe9b0;text-shadow:0 6px 30px rgba(0,0,0,.9)}
.row{display:flex;align-items:center;gap:50px}.row .k{font-size:60px;letter-spacing:8px}
.day{font-family:Cinzel;font-weight:900;font-size:230px;line-height:1;color:#fbe9b0;text-shadow:0 8px 40px rgba(0,0,0,.9)}
.logo{width:380px;margin-bottom:20px;filter:drop-shadow(0 6px 24px rgba(0,0,0,.9))}
.end{position:absolute;left:100px;right:100px;bottom:80px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:34px}
.info{background:rgba(8,10,24,.85);border:3px solid #d4a648;border-radius:28px;padding:28px 44px;display:flex;align-items:center;gap:44px;text-align:left}
.addr{font-size:34px;font-weight:600;margin-top:10px}
.logo2{width:260px}
`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
  fs.mkdirSync(path.join(D, 'ov'), { recursive: true }); fs.mkdirSync(path.join(D, 'cl'), { recursive: true });
  for (let i = 0; i < SEG.length; i++) {
    await p.setContent(`<html><head><style>${CSS}</style></head><body><div class="shade"></div>${SEG[i][4]}</body></html>`);
    await p.waitForTimeout(i === 0 ? 1800 : 300);
    await p.screenshot({ path: path.join(D, 'ov', `h${i}.png`), omitBackground: true });
  }
  await b.close();
  const list = [];
  SEG.forEach(([a, z, img, fx], i) => {
    const dur = z - a; const n = Math.round(dur * FPS);
    const out = path.join(D, 'cl', `h${i}.mp4`);
    const isPoster = img === 'poster.png';
    const bg = isPoster
      ? `[0]scale=${W}:-2,crop=${W}:${H}:0:0,boxblur=0:0,zoompan=z='min(1+0.0006*on,1.08)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${n}:s=${W}x${H}:fps=${FPS}[bg]`
      : `[0]scale=-2:${Math.round(H * 1.12)},crop=${Math.round(W * 1.12)}:${Math.round(H * 1.12)}:(iw-${Math.round(W * 1.12)})*${fx}:0,zoompan=z='min(1+0.0009*on,1.12)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${n}:s=${W}x${H}:fps=${FPS}[bg]`;
    const pre = isPoster ? `-loop 1 -i ${path.join(D, img)}` : `-loop 1 -i ${path.join(D, img)}`;
    const fin = `fade=t=in:st=0:d=0.35,fade=t=out:st=${(dur - 0.35).toFixed(2)}:d=0.35`;
    // texto entra com um leve atraso e fade próprio
    const fc = `${bg};[1]format=rgba,fade=t=in:st=0.25:d=0.5:alpha=1[t];[bg][t]overlay=0:0,format=yuv420p,${fin}[v]`;
    execSync(`ffmpeg -y -v error ${pre} -loop 1 -i ${path.join(D, 'ov', `h${i}.png`)} -filter_complex "${fc}" -map "[v]" -frames:v ${n} -r ${FPS} -c:v libx264 -preset veryfast -crf 19 ${out}`);
    list.push(`file '${out}'`);
  });
  fs.writeFileSync(path.join(D, 'list16.txt'), list.join('\n'));
  execSync(`ffmpeg -y -v error -f concat -safe 0 -i ${path.join(D, 'list16.txt')} -c copy ${path.join(D, 'video16.mp4')}`);
  console.log('ok');
})();
