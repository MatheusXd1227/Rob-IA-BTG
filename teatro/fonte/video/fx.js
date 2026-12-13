// Camada de efeitos (partículas douradas + luzes suaves) sobre fundo preto, para misturar em "screen"
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const D = __dirname, DUR = 28.5;
const html = `<html><body style="margin:0;background:#000;overflow:hidden"><canvas id="c" width="1280" height="720"></canvas><script>
const c=document.getElementById('c'),x=c.getContext('2d');let t0=performance.now();
const R=(a,b)=>a+Math.random()*(b-a);
const P=[...Array(140)].map(()=>({x:R(0,1280),y:R(0,720),r:R(.6,2.6),vy:R(-.35,-.08),vx:R(-.12,.12),ph:R(0,6.28),sp:R(1,3)}));
const leaks=[{x:200,y:120,r:420,c:'255,190,90',ph:0},{x:1100,y:600,r:520,c:'255,140,60',ph:2},{x:700,y:-100,r:600,c:'255,220,150',ph:4}];
function f(){const t=(performance.now()-t0)/1000;x.fillStyle='#000';x.fillRect(0,0,1280,720);
 x.globalCompositeOperation='lighter';
 for(const L of leaks){const a=.10+.08*Math.sin(t*.35+L.ph);const lx=L.x+80*Math.sin(t*.12+L.ph),ly=L.y+50*Math.cos(t*.1+L.ph);
  const g=x.createRadialGradient(lx,ly,0,lx,ly,L.r);g.addColorStop(0,'rgba('+L.c+','+a+')');g.addColorStop(1,'rgba('+L.c+',0)');x.fillStyle=g;x.fillRect(0,0,1280,720);}
 for(const p of P){p.x+=p.vx;p.y+=p.vy;if(p.y<-10){p.y=730;p.x=R(0,1280);}
  const a=.35+.65*Math.abs(Math.sin(t*p.sp+p.ph));const g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*5);
  g.addColorStop(0,'rgba(255,240,200,'+a+')');g.addColorStop(.3,'rgba(255,210,120,'+(a*.5)+')');g.addColorStop(1,'rgba(255,200,100,0)');x.fillStyle=g;x.beginPath();x.arc(p.x,p.y,p.r*5,0,6.28);x.fill();}
 x.globalCompositeOperation='source-over';requestAnimationFrame(f);}f();
</script></body></html>`;
(async () => { fs.writeFileSync(path.join(D, 'fx.html'), html);
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: D, size: { width: 1280, height: 720 } } });
  const p = await ctx.newPage(); await p.goto('file://' + path.join(D, 'fx.html')); await p.waitForTimeout(DUR * 1000);
  const v = await p.video().path(); await ctx.close(); await b.close(); fs.renameSync(v, path.join(D, 'fx.webm')); console.log('ok'); })();
