(()=>{'use strict';
const $=id=>document.getElementById(id),$$=s=>document.querySelectorAll(s);
// Verified dhikr text. Do not edit without checking spelling and tashkeel.
const D=[
{ar:'سُبْحَانَ اللّٰهِ',en:'SubhanAllah',c:['#8ff5cb','#12b886','#06553d']},
{ar:'الْحَمْدُ لِلّٰهِ',en:'Alhamdulillah',c:['#ffe58a','#f0a500','#8a5a00']},
{ar:'اللّٰهُ أَكْبَرُ',en:'Allahu Akbar',c:['#b4c0ff','#4c6ef5','#1b2a8a']},
{ar:'لَا إِلٰهَ إِلَّا اللّٰهُ',en:'La ilaha illallah',c:['#ecc2ff','#9c36e0','#47157a']},
{ar:'أَسْتَغْفِرُ اللّٰهَ',en:'Astaghfirullah',c:['#a0e8ff','#1c9ad6','#0a4a7a']},
{ar:'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',en:'Durood',c:['#ffffff','#efe2b0','#b09440'],dk:1}];
const DIFF={easy:{v:95,gap:1.5,max:4},medium:{v:150,gap:1.05,max:6},hard:{v:230,gap:.62,max:10}};
const KEY='zikr-game-v1';
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const z=()=>[0,0,0,0,0,0];
const defaults=()=>({best:0,games:0,total:0,counts:z(),targets:[100,100,100,0,0,0],daily:{d:today(),game:z(),rec:z()},
 set:{sound:true,vib:true,music:false,theme:'dark',diff:'medium',speed:1,lives:false,lifeCount:5,size:1,last:{mode:'time',secs:60}}});
let S,G=null,raf=0;
const arrOk=a=>Array.isArray(a)&&a.length===6&&a.every(Number.isFinite);
function load(){let r=null;try{r=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 const d=defaults();S=Object.assign(d,r&&typeof r==='object'?r:{});S.set=Object.assign(defaults().set,(r&&r.set)||{});
 ['counts','targets'].forEach(k=>{if(!arrOk(S[k]))S[k]=defaults()[k]});rollDaily()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function rollDaily(){const d=S.daily;if(!d||d.d!==today()||!arrOk(d.game)||!arrOk(d.rec))S.daily={d:today(),game:z(),rec:z()}}
// audio
const snd={tap:new Audio('assets/sounds/tap.wav'),done:new Audio('assets/sounds/finish.wav')};
const music=new Audio('assets/sounds/calm.wav');music.loop=true;music.volume=.25;
const play=n=>{if(!S.set.sound)return;try{const a=snd[n].cloneNode();a.volume=.5;a.play().catch(()=>{})}catch(e){}};
const buzz=ms=>{if(S.set.vib&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};
const syncMusic=()=>{try{S.set.music?music.play().catch(()=>{}):music.pause()}catch(e){}};
let tt;function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2200)}
function show(n){$$('.screen').forEach(s=>s.classList.toggle('on',s.id===n));const s=$(n);if(s)s.scrollTop=0}
function sync(){document.body.dataset.theme=S.set.theme;document.documentElement.style.setProperty('--as',S.set.size);
 document.querySelector('meta[name=theme-color]').content=S.set.theme==='light'?'#e3f1e6':'#052e22';
 $$('.seg').forEach(s=>{const v=String(S.set[s.dataset.seg]);s.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)))});
 $$('.tg').forEach(b=>b.setAttribute('aria-pressed',String(!!S.set[b.dataset.set])));
 $('hBest').textContent=S.best;$('hGames').textContent=S.games;$('hTotal').textContent=S.total}
// game
const field=$('field');
function begin(mode,secs){cancelAnimationFrame(raf);S.set.last={mode,secs};save();
 G={mode,secs,t:secs,score:0,n:0,cnt:z(),balls:[],el:0,sp:.3,over:false,paused:false,last:performance.now(),
  life:mode==='endless'&&S.set.lives,lives:S.set.lifeCount};
 field.innerHTML='';$('pauseOv').hidden=true;
 $('pChips').innerHTML=D.map(d=>`<div class="chip"><i style="background:${d.c[1]}"></i><b>0</b></div>`).join('');
 show('play');hud();raf=requestAnimationFrame(loop)}
function hud(){$('pScore').textContent=G.score;
 if(G.mode==='time')$('pMid').textContent=Math.ceil(G.t);else $('pMid').textContent=G.life?'♥'.repeat(Math.max(0,G.lives)):'∞';
 $$('#pChips b').forEach((b,i)=>b.textContent=G.cnt[i])}
function place(b){b.el.style.transform=`translate3d(${b.x+Math.sin(G.el*b.w+b.ph)*8}px,${b.y}px,0)`}
function spawn(){const W=field.clientWidth,i=Math.random()*6|0,long=i===3||i===5;
 const sz=Math.round(Math.max(84,Math.min(W*.25,120))*(long?1.14:1));let x=8;
 for(let k=0;k<5;k++){x=8+Math.random()*Math.max(1,W-sz-16);if(!G.balls.some(b=>b.y<sz*1.1&&Math.abs(b.x-x)<sz*.95))break}
 const d=D[i],el=document.createElement('div');el.className='ball';el.style.cssText=`width:${sz}px;height:${sz}px;--s:${sz}px`;
 el.innerHTML=`<div class="b${d.dk?' dk':''}${long?' l':''}" style="--c1:${d.c[0]};--c2:${d.c[1]};--c3:${d.c[2]}"><span lang="ar" dir="rtl">${d.ar}</span></div>`;
 const b={el,x,y:-sz,sz,i,f:.85+Math.random()*.3,w:1+Math.random(),ph:Math.random()*6};el.__b=b;field.appendChild(el);G.balls.push(b);place(b)}
function loop(t){if(!G||G.over)return;raf=requestAnimationFrame(loop);
 if(G.paused){G.last=t;return}
 const dt=Math.min(.05,(t-G.last)/1000);G.last=t;G.el+=dt;
 const P=DIFF[S.set.diff]||DIFF.medium,ramp=G.mode==='endless'?1+Math.min(1.6,G.el/100):1,sp=P.v*S.set.speed*ramp;
 G.sp-=dt;if(G.sp<=0&&G.balls.length<P.max){spawn();G.sp=P.gap/ramp*(.7+Math.random()*.6)/Math.sqrt(S.set.speed)}
 const H=field.clientHeight;
 for(let i=G.balls.length-1;i>=0;i--){const b=G.balls[i];b.y+=sp*b.f*dt;
  if(b.y>H){G.balls.splice(i,1);b.el.remove();if(G.life){G.lives--;hud();if(G.lives<=0){finish();return}}}else place(b)}
 if(G.mode==='time'){const before=Math.ceil(G.t);G.t-=dt;$('pBar').style.width=Math.max(0,G.t/G.secs*100)+'%';
  if(G.t<=0){G.t=0;hud();finish();return}if(Math.ceil(G.t)!==before)hud()}else $('pBar').style.width='100%'}
function fx(cx,cy){const f=document.createElement('div');f.className='fl';f.textContent='+10';f.style.left=(cx-18)+'px';f.style.top=(cy-14)+'px';field.appendChild(f);setTimeout(()=>f.remove(),720);
 for(let k=0;k<6;k++){const s=document.createElement('i'),a=k/6*6.283;s.className='sp';s.style.left=cx+'px';s.style.top=cy+'px';
  s.style.setProperty('--dx',Math.cos(a)*38+'px');s.style.setProperty('--dy',Math.sin(a)*38+'px');field.appendChild(s);setTimeout(()=>s.remove(),520)}}
function hit(b){const k=G.balls.indexOf(b);if(k<0)return;G.balls.splice(k,1);G.score+=10;G.n++;G.cnt[b.i]++;
 b.el.firstChild.classList.add('pop');setTimeout(()=>b.el.remove(),260);fx(b.x+b.sz/2,b.y+b.sz/2);play('tap');buzz(12);hud()}
field.addEventListener('pointerdown',e=>{if(!G||G.over||G.paused)return;const el=e.target.closest('.ball');if(el&&el.__b){e.preventDefault();hit(el.__b)}});
function pause(p){if(!G||G.over)return;G.paused=p;$('pauseOv').hidden=!p;
 if(p)$('pInfo').textContent=G.mode==='endless'?`Collected so far: ${G.n} balls`:`${Math.ceil(G.t)} seconds left`;else G.last=performance.now()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!G.over&&$('play').classList.contains('on'))pause(true)});
function countUp(el,to){const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/900);el.textContent=Math.round(to*p);if(p<1)requestAnimationFrame(f)})(t0)}
function finish(silent){if(!G||G.over)return;G.over=true;cancelAnimationFrame(raf);rollDaily();
 const nb=G.score>S.best&&G.score>0;S.games++;S.total+=G.n;if(nb)S.best=G.score;
 G.cnt.forEach((c,i)=>{S.counts[i]+=c;S.daily.game[i]+=c});save();sync();if(silent)return;
 $('rTitle').textContent=G.mode==='time'&&G.t<=0?'Time is up':(G.life&&G.lives<=0?'No lives left':'Game over');
 countUp($('rScore'),G.score);$('rNew').hidden=!nb;$('rBalls').textContent=G.n;$('rBest').textContent=S.best;
 $('rList').innerHTML=D.map((d,i)=>`<li style="animation-delay:${i*80}ms"><span class="dot" style="background:${d.c[1]}"></span><small>${d.en}</small><span class="ar" lang="ar" dir="rtl">${d.ar}</span><b>${G.cnt[i]}</b></li>`).join('');
 show('result');play('done');buzz([30,40,30])}
// daily
const bar=(n,t,cls='')=>{const p=t>0?Math.min(100,n/t*100):0;return `<div class="bar ${cls}"><i style="width:${p}%"></i></div><div class="cap"><span>${n}${t>0?' / '+t:''}</span><span>${t>0?(n>=t?'Target reached':Math.round(p)+'%'):'No target set'}</span></div>`};
function renderDaily(){rollDaily();
 $('dGame').innerHTML=D.map((d,i)=>`<div class="row"><div class="ar" lang="ar" dir="rtl">${d.ar}</div>${bar(S.daily.game[i],S.targets[i])}</div>`).join('');
 $('dRec').innerHTML=D.map((d,i)=>`<div class="rc"><div class="ar" lang="ar" dir="rtl">${d.ar}</div><div class="rcb"><button class="ibtn" data-act="rec" data-i="${i}" data-d="-1" aria-label="Minus one">−</button><b>${S.daily.rec[i]}</b><button class="ibtn pl" data-act="rec" data-i="${i}" data-d="1" aria-label="Plus one">+</button></div>${bar(S.daily.rec[i],S.targets[i],'rec')}</div>`).join('');
 $('dTarget').innerHTML=D.map((d,i)=>`<label class="ti"><span>${d.en}</span><input type="number" inputmode="numeric" min="0" max="9999" value="${S.targets[i]}" data-ti="${i}"></label>`).join('');
 $('dAll').innerHTML=D.map((d,i)=>`<div class="row"><div class="rcb" style="justify-content:space-between"><span class="ar" lang="ar" dir="rtl">${d.ar}</span><b>${S.counts[i]}</b></div></div>`).join('')}
async function share(){const t=`ZIKR GAME ذکر گیم: I scored ${G.score} points and collected ${G.n} balls. (Game points only, not recitation.)`;
 try{if(navigator.share){await navigator.share({title:'ZIKR GAME',text:t});return}await navigator.clipboard.writeText(t);toast('Score copied')}catch(e){toast('Could not share')}}
const A={
 home(){if(G&&!G.over&&$('play').classList.contains('on'))finish(true);sync();show('home')},
 start(){const l=S.set.last;begin(l.mode,l.secs)},
 timeopen(){$('timeSheet').hidden=!$('timeSheet').hidden},
 time(b){begin('time',Number(b.dataset.secs))},
 endless(){begin('endless',0)},
 daily(){renderDaily();show('daily')},how(){show('how')},settings(){sync();show('settings')},
 pause(){pause(true)},resume(){pause(false)},restart(){begin(G.mode,G.secs)},end(){finish()},
 quit(){finish(true);A.home()},
 again(){const l=S.set.last;begin(l.mode,l.secs)},share,
 rec(b){const i=+b.dataset.i;rollDaily();S.daily.rec[i]=Math.max(0,S.daily.rec[i]+Number(b.dataset.d));save();renderDaily();buzz(8)},
 resetrec(){if(confirm("Reset today's recitation counter?")){S.daily.rec=z();save();renderDaily()}},
 wipe(){if(confirm('Erase all scores, counts and targets?')){const s=S.set;S=defaults();S.set=s;save();sync();toast('Records erased')}}};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(b&&A[b.dataset.act]){A[b.dataset.act](b);return}
 const sg=e.target.closest('.seg button');if(sg){const k=sg.parentNode.dataset.seg,v=sg.dataset.v;S.set[k]=isNaN(v)?v:Number(v);save();sync();return}
 const tg=e.target.closest('.tg');if(tg){const k=tg.dataset.set;S.set[k]=!S.set[k];save();sync();if(k==='music')syncMusic()}});
document.addEventListener('change',e=>{const i=e.target.dataset&&e.target.dataset.ti;if(i===undefined)return;
 S.targets[+i]=Math.max(0,Math.min(9999,parseInt(e.target.value,10)||0));save();renderDaily()});
let first=true;document.addEventListener('pointerdown',()=>{if(first){first=false;if(S.set.music)syncMusic()}});
window.addEventListener('error',()=>toast('Something went wrong. Please restart the game.'));
load();sync();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
