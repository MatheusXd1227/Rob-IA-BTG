const { chromium } = require('playwright'); const fs = require('fs');
const C = JSON.parse(fs.readFileSync('/home/user/Rob-IA-BTG/teatro/tocador-ao-vivo/deixas.json'));
const esc = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const nar = l => l ? l.map(([n, ps]) => `<div class="nar"><div class="nl">NARRAÇÃO ${n}</div>${ps.map(t => '<p>' + esc(t).replace(/\[(pausa[^\]]*)\]/g, '<i>($1)</i>') + '</p>').join('')}</div>`).join('') : '';
const rows = C.map(c => {
  const b = `<div class="cue"><div class="bt">${c.n}</div><div><div class="dx">${esc(c.deixa)}</div><div class="oq">${esc(c.oque)}</div></div></div>`;
  return c.antes ? nar(c.ler) + b : b + nar(c.ler);
}).join('');
const html = `<html><head><meta charset="utf-8"><style>
@page{size:A4;margin:12mm 13mm}
body{font-family:Arial,Helvetica,sans-serif;color:#000;font-size:11pt}
h1{font-size:18pt;margin:0}.sub{margin:2px 0 10px;font-size:10pt}
.cue{display:grid;grid-template-columns:34px 1fr;gap:8px;align-items:start;border:2px solid #000;border-radius:8px;padding:6px 8px;margin:8px 0;break-inside:avoid;background:#eee}
.bt{background:#000;color:#fff;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13pt}
.dx{font-weight:800}.oq{font-size:10pt}
.intro p{font-size:14pt;line-height:1.4;margin:0 0 8px}.ora{margin-left:16px!important}.nar{margin:4px 0 4px 42px;break-inside:avoid}.nl{font-size:9pt;font-weight:800;letter-spacing:1px}
.nar p{font-size:14pt;line-height:1.35;margin:2px 0 5px}.nar i{font-size:10pt}
</style></head><body><section class="intro"><h1>Introdução</h1><div class="sub">Luzes da igreja acesas · lida ao vivo antes do toque 1 · cerca de 2 min</div>
<p>Boa noite, igreja!</p>
<p>Que alegria ter você aqui, na Igreja Batista em Jardim São Bernardino, nesta noite tão especial. Seja muito bem-vindo, você que é da casa, e seja especialmente bem-vindo você que veio pela primeira vez, que veio a convite de alguém ou que simplesmente sentiu vontade de estar aqui hoje. Esta noite também é para você.</p>
<p>Nós preparamos com muito carinho a cantata <b>"Do Princípio à Manjedoura"</b>: uma noite de teatro e louvores para lembrar o verdadeiro sentido do Natal.</p>
<p>Durante esta noite, você vai perceber que a história do Natal não começa numa estrebaria em Belém. Ela começa muito antes. É a história de um Deus que fez uma promessa… e que nunca desistiu de cumprir.</p>
<p>Antes de começarmos, quero agradecer a cada pessoa que se dedicou a esta noite: ao nosso elenco, às nossas crianças, à equipe de louvor, a quem cuidou da decoração, dos figurinos, do som e de cada detalhe. Foram semanas de ensaio, de esforço e de oração. Que Deus abençoe a vida de cada um de vocês!</p>
<p>E alguns pedidos para que todos aproveitem bem: coloque o seu <b>celular no silencioso</b>; se quiser fotografar ou filmar, <b>sem flash</b>, por favor; e, durante as cenas, vamos fazer silêncio juntos, para que cada palavra chegue ao coração.</p>
<p>Em alguns momentos, você vai ser convidado a cantar com a gente. Então, prepare a sua voz!</p>
<p>Vamos orar.</p>
<p class="ora"><i>Senhor, obrigado por esta noite e por cada vida que está aqui. Que esta cantata não seja apenas uma apresentação, mas um momento de encontro contigo. Fala ao coração de cada um de nós, e que todos possam lembrar que Jesus é o maior presente que o mundo já recebeu. Em nome de Jesus, amém.</i></p>
<p>Então, prepare o seu coração. Vamos voltar ao começo de tudo…</p>
<div class="cue"><div class="bt">→</div><div><div class="dx">Luzes se apagam. Silêncio.</div><div class="oq">Agora começa o roteiro abaixo, no toque 1.</div></div></div></section><h1 style="break-before:page">Roteiro do narrador · ao vivo</h1>
<div class="sub">Do Princípio à Manjedoura · ● = aperte o botão (passador ou espaço). O texto grande é o que você lê.</div>${rows}</body></html>`;
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.setContent(html);
  await p.pdf({ path: '/home/user/Rob-IA-BTG/teatro/impressao/Roteiro-do-narrador-ao-vivo.pdf', format: 'A4', printBackground: true }); await b.close(); })();
