// ===== 공룡 대결: 게임 =====
const FONT='"Galmuri11","Galmuri9","DungGeunMo",monospace';
const $=s=>document.querySelector(s);
const cv=$('#cv'),cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;
const PC=['#ff7a59','#4fb3ff'];
let T=0,MAPNOW=MAPS[0],F=[],GM={names:['',''],cpu:false,pick:[null,null],map:null,prep:[null,null]};

// ---------- 저장 ----------
let db;try{db=JSON.parse(localStorage.getItem('dinoDuel1'))||{p:{},last:['','']}}catch(e){db={p:{},last:['','']}}
const save=()=>{try{localStorage.setItem('dinoDuel1',JSON.stringify(db))}catch(e){}};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function owned(name){if(name==='CPU')return DINOS.map(d=>d.id);if(!db.p[name]||!db.p[name].length){db.p[name]=shuffle(DINOS.map(d=>d.id)).slice(0,3);save()}return db.p[name]}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ---------- 사운드 ----------
let AC=null,muted=false;
function au(){if(muted)return null;if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}if(AC.state==='suspended')AC.resume();return AC}
function tone(f,d,type='square',v=.06,slide=1,delay=0){const a=au();if(!a)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide!==1)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)}
function noise(d,v=.15,delay=0,fq=1800){const a=au();if(!a)return;const b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*(1-i/ch.length);
  const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=fq;g.gain.value=v;s.connect(f).connect(g).connect(a.destination);s.start(a.currentTime+delay)}
const SFX={sel:()=>tone(720,.07,'square',.04),ok:()=>{tone(520,.08,'square',.05);tone(780,.12,'square',.05,1,.07)},
 hit:()=>{noise(.12,.22);tone(200,.12,'square',.06,.5)},crit:()=>{noise(.2,.3);tone(300,.2,'sawtooth',.07,.3)},
 big:()=>{noise(.7,.4,0,700);tone(80,.7,'sawtooth',.1,.4)},heal:()=>[523,659,784,1046].forEach((f,i)=>tone(f,.14,'triangle',.06,1,i*.06)),
 skill:()=>{tone(400,.1,'square',.05,2);tone(800,.15,'square',.04,1.5,.08)},
 ult:()=>{tone(110,1.2,'sawtooth',.08,4);tone(220,1.2,'square',.04,4,.1);noise(1.2,.12,0,3000)},
 final:()=>{[392,523,659,784,1046].forEach((f,i)=>tone(f,.25,'square',.07,1,i*.08));noise(.6,.2,.4,2500)},
 ko:()=>{tone(400,1,'sawtooth',.09,.15);noise(1,.3,0,600)},win:()=>[523,659,784,659,784,1046].forEach((f,i)=>tone(f,.2,'square',.06,1,i*.13)),
 miss:()=>tone(300,.15,'triangle',.05,.6),morph:()=>{tone(200,1.4,'triangle',.06,6);[0,.3,.6,.9].forEach(d=>tone(600+d*800,.1,'square',.03,1,d))}};
$('#mute').onclick=()=>{muted=!muted;$('#mute').textContent=muted?'소리 꺼짐':'소리 켜짐';$('#mute').setAttribute('aria-pressed',muted)};

// ---------- 전투원 ----------
function mkF(p,id,name,prep,cpu){const d=DINO[id];const f={p,d,name,cpu,evo:false,x:p?340:140,face:p?-1:1,ox:0,oy:0,sc:1,rot:0,alpha:1,flash:0,
  hp:d.hp,maxHp:d.hp,atk:d.atk,def:d.def,spd:d.spd,crit:.08+(d.pas.id==='quick'?.2:0),en:0,regen:0,skMul:1,st:{},
  load:prep.skills.slice(),used:[],sealed:false,armed:false,items:prep.items.slice(),veil:d.pas.id==='veil',ccImm:0,ko:false};
  f.items.forEach(i=>ITEM[i].ap(f));f.en=Math.min(100,f.en);return f}
const ultCost=f=>f.d.pas.id==='star'?70:100;
const remaining=f=>f.sealed?0:f.load.filter(i=>!f.used.includes(i)).length;
const canUse=(f,i)=>!f.sealed&&!f.used.includes(i)&&(!f.d.sk[i].ult||f.en>=ultCost(f));

// ---------- 메인 루프 ----------
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
  MAPNOW.amb(dt);updateFx(dt);
  for(const f of F){if(f.flash>0)f.flash-=dt;statusFx(f,dt)}
  render();requestAnimationFrame(loop)}
function statusFx(f,dt){if(f.ko)return;const x=f.x+f.ox,y=cy(f);
  if(f.st.burn&&Math.random()<dt*14)part({x:x+rnd(-20,20),y:y+rnd(-10,30),vy:-rnd(20,50),life:.6,col:pick(['#ff6a1f','#ffb02e']),sz:2});
  if(f.st.poison&&Math.random()<dt*8)part({x:x+rnd(-20,20),y:y+rnd(-10,30),vy:-rnd(10,30),life:.8,col:'#c05cff',shape:'ring',sz:2});
  if(f.evo&&Math.random()<dt*(f.en>=ultCost(f)?26:7))part({x:x+rnd(-30,30),y:FEET-rnd(0,10)-(f.d.fly?18:0),vy:-rnd(20,60),life:.7,col:pick([ELEM[f.d.el].c,'#ffffff']),sz:f.en>=ultCost(f)?3:2,layer:0})}
function drawF(c,f){const s=sprite(f.d.id,f.evo),fly=f.d.fly?18+Math.sin(T*3+f.p)*3:0;
  const bob=f.ko?0:Math.round(Math.sin(T*4+f.p*2)*1.2);const x=Math.round(f.x+f.ox),y=Math.round(FEET+f.oy-fly+bob);
  c.globalAlpha=.3*f.alpha;c.fillStyle='#000';c.beginPath();c.ellipse(f.x+f.ox,FEET+2,26*f.sc,5,0,0,7);c.fill();
  c.save();c.globalAlpha=f.alpha;c.translate(x,y);c.rotate(f.rot);c.scale(f.face*f.sc,f.sc);
  if(f.evo&&!f.ko){c.globalAlpha=f.alpha*(.25+.1*Math.sin(T*6));c.drawImage(tint(f.d.id,true,ELEM[f.d.el].c),-47,-75,94,82);c.globalAlpha=f.alpha}
  c.drawImage(s.img,-44,-72,88,76);
  if(f.flash>0){c.globalAlpha=Math.min(1,f.flash*8);c.drawImage(s.white,-44,-72,88,76)}
  c.restore();
  if(f.ko)return;
  if(f.st.freeze){c.globalAlpha=.55;c.fillStyle='#bff0ff';c.fillRect(x-40,y-70,80,70);c.fillStyle='#ffffff';c.fillRect(x-36,y-66,4,50);c.globalAlpha=1}
  if(f.st.stun){for(let i=0;i<3;i++){const a=T*5+i*2.1;star(c,Math.round(x+Math.cos(a)*16),Math.round(y-74+Math.sin(a)*4),'#ffe066',2)}}
  if(f.st.shield>0){c.globalAlpha=.25+.1*Math.sin(T*5);c.strokeStyle='#bfe3ff';c.lineWidth=2;c.beginPath();c.ellipse(x,y-34,44,42,0,0,7);c.stroke();c.globalAlpha=1}}
function render(){const c=cx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
  const z=SC.cam.z,sx=(Math.random()*2-1)*SC.shake,sy=(Math.random()*2-1)*SC.shake;
  c.setTransform(z,0,0,z,(1-z)*SC.cam.x+sx+(z-1)*(W/2-SC.cam.x)*0,(1-z)*SC.cam.y+sy);
  c.drawImage(mapBg(MAPNOW),0,0);MAPNOW.anim(c,T);drawParts(c,0);
  if(SC.dark>0){c.fillStyle=`rgba(${SC.darkCol},${SC.dark})`;c.fillRect(-60,-60,W+120,H+120)}
  drawFxs(c,0);F.forEach(f=>drawF(c,f));drawFxs(c,1);drawParts(c,1);drawTxt(c);
  c.setTransform(1,0,0,1,0,0);drawFxs(c,2);
  if(SC.flash>0){c.fillStyle=`rgba(${SC.flashCol},${Math.min(1,SC.flash)})`;c.fillRect(0,0,W,H)}}
requestAnimationFrame(loop);

// ---------- HUD ----------
const STN={burn:['화상','#ff6a1f'],poison:['중독','#c05cff'],freeze:['빙결','#8fdcff'],stun:['기절','#ffe066'],atkUp:['공격↑','#ff7a59'],defUp:['방어↑','#4fb3ff'],
  atkDown:['공격↓','#a08aa0'],defDown:['방어↓','#a08aa0'],dodge:['회피','#7fe0d8'],counter:['반격','#ffb36b'],guard:['방어 중','#bfe3ff']};
function hud(){F.forEach((f,i)=>{const el=$('#h'+i);if(!el)return;const hp=Math.max(0,f.hp);
  el.querySelector('.nm').innerHTML=`<span class="chip" style="--c:${ELEM[f.d.el].c}">${ELEM[f.d.el].n}</span><b>${esc(f.d.name)}</b><i>${esc(f.name)}</i>`;
  el.querySelector('.hp i').style.width=(hp/f.maxHp*100)+'%';el.querySelector('.hp em').style.width=(hp/f.maxHp*100)+'%';
  el.querySelector('.hp i').className=hp/f.maxHp<.3?'low':'';
  el.querySelector('.hp span').textContent=`${Math.ceil(hp)} / ${f.maxHp}`;
  el.querySelector('.en i').style.width=Math.min(100,f.en/ultCost(f)*100)+'%';el.querySelector('.en').classList.toggle('full',f.en>=ultCost(f));
  el.querySelector('.en span').textContent=f.en>=ultCost(f)?'궁극기 준비!':`에너지 ${Math.floor(f.en)}`;
  const pips=f.load.map(i=>{const sk=f.d.sk[i],u=f.used.includes(i);return`<span class="pip ${u?'u':f.sealed?'x':''} ${sk.ult?'g':''}"></span>`}).join('');
  el.querySelector('.pips').innerHTML=pips+(f.sealed?'<span class="fin">FINAL 사용</span>':f.armed?'<span class="fin on">FINAL 선언!</span>':'');
  const st=Object.entries(f.st).filter(([k,v])=>v&&STN[k]).map(([k,v])=>`<span style="--c:${STN[k][1]}">${STN[k][0]}</span>`);
  if(f.st.shield>0)st.unshift(`<span style="--c:#bfe3ff">보호막 ${Math.ceil(f.st.shield)}</span>`);
  el.querySelector('.sts').innerHTML=st.join('')})}
function log(s){$('#log').textContent=s}
let bannerT;function banner(html,cls='',ms=1100){const b=$('#banner');b.className='';void b.offsetWidth;b.innerHTML=html;b.className='show '+cls;clearTimeout(bannerT);bannerT=setTimeout(()=>b.className='',ms);return sleep(ms*.8)}
async function cutin(f,sk){const ci=$('#cutin');const pc=ci.querySelector('canvas'),x=pc.getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,pc.width,pc.height);
  x.save();if(f.face<0){x.translate(pc.width,0);x.scale(-1,1)}x.drawImage(sprite(f.d.id,true).img,0,0,pc.width,pc.height);x.restore();
  ci.style.setProperty('--c',ELEM[f.d.el].c);ci.querySelector('small').textContent=`${f.name} · ${f.d.name}의 궁극기`;ci.querySelector('b').textContent=sk.n;
  ci.className='';void ci.offsetWidth;ci.className='show '+(f.p?'r':'l');SFX.ult();shake(6);await sleep(1500);ci.className=''}
async function finalShout(f){await camTo(1.35,f.x,cy(f)-10,.25);SFX.final();flash(.6,'255,240,160');shake(14);
  txt(f.x,cy(f)-56,'파이널 어빌리티!!','#ffe066',18,1.4);await banner(`<small>${esc(f.name)}의 외침</small>FINAL ABILITY!!`,'final',1500);await camTo(1,240,135,.25)}

// ---------- 전투 계산 ----------
function dmgCalc(a,d,pow,sk,mul){let atk=a.atk*(a.st.atkUp?1.35:1)*(a.st.atkDown?.75:1)*(a.d.pas.id==='rage'&&a.hp<=a.maxHp*.3?1.25:1);
  let def=sk&&sk.eff.pierce?d.def*.75:d.def*(d.st.defUp?1.4:1)*(d.st.defDown?.7:1);
  const tm=typeMult(a.d.el,d.d.el),mm=MAPNOW.el===a.d.el?1.15:1;
  let v=pow*(atk/def)*.85*tm*mm*mul*rnd(.92,1.08);const crit=Math.random()<a.crit+((sk&&sk.eff.crit)||0);if(crit)v*=1.5;
  if(d.st.guard)v*=.5;if(d.d.pas.id==='frill')v*=.9;return{v:Math.max(1,Math.round(v)),crit,tm}}
function healF(f,amt,col='#7dff8a'){amt=Math.round(Math.min(amt,f.maxHp-f.hp));if(amt<=0)return;f.hp+=amt;txt(f.x,cy(f)-44,'+'+amt,col,14);SFX.heal()}
function hurt(d,v,{silent,col='#ffffff'}={}){if(d.st.shield>0&&!silent){const ab=Math.min(d.st.shield,v);d.st.shield-=ab;v-=ab;if(ab)txt(d.x+18,cy(d)-30,'보호막 -'+Math.round(ab),'#bfe3ff',11);if(d.st.shield<=0){d.st.shield=0;burst(d.x,cy(d),'#bfe3ff',16,90)}}
  d.hp=Math.max(0,d.hp-v);return v}
function hitApply(a,d,sk,mul,ctx,basicHit){
  if(ctx.miss){if(!ctx.shownMiss){ctx.shownMiss=1;txt(d.x,cy(d)-40,'빗나감!','#cfcfe8',16);SFX.miss();tween(d,'ox',-20*d.face,.1).then(()=>tween(d,'ox',0,.2))}return}
  if(d.hp<=0)return;
  if(d.st.dodge){d.st.dodge=0;ctx.dodged=1;txt(d.x,cy(d)-40,'회피!','#7fe0d8',16);SFX.miss();tween(d,'oy',-26,.1).then(()=>tween(d,'oy',0,.2));afterimg(d,'#7fe0d8');return}
  if(d.d.pas.id==='fly'&&Math.random()<.15){ctx.dodged=1;txt(d.x,cy(d)-40,'슝~ 회피!','#7fe0d8',16);SFX.miss();tween(d,'oy',-26,.1).then(()=>tween(d,'oy',0,.2));return}
  if(d.veil){d.veil=false;ctx.dodged=1;txt(d.x,cy(d)-40,'그림자 걸음! 무효','#9d86ff',14);afterimg(d,'#7a5cff');return}
  const n=basicHit?1:sk.hits;const r=dmgCalc(a,d,(basicHit?12:sk.pow)/n,basicHit?null:sk,mul);
  const real=hurt(d,r.v);d.flash=.12;ctx.total+=real;ctx.landed=1;
  if(r.crit){txt(d.x,cy(d)-56,'치명타!','#ff5a5a',14);SFX.crit();shake(6)}else SFX.hit();
  if(!ctx.typeShown&&r.tm!==1){ctx.typeShown=1;txt(d.x,cy(d)-70,r.tm>1?'효과 굉장!':'효과 별로...',r.tm>1?'#ffe066':'#a0a0c0',12,1.4)}
  txt(d.x+rnd(-10,10),cy(d)-30,String(r.v),r.crit?'#ffe066':'#ffffff',r.v>40?24:r.v>20?18:15);
  d.en=Math.min(100,d.en+8);
  const ls=((sk&&sk.eff.lifesteal)||0)+(a.d.pas.id==='absorb'?.1:0);if(ls&&real)healF(a,real*ls);
  if(d.d.pas.id==='thorn'&&real){const t=Math.max(1,Math.round(real*.15));hurt(a,t,{silent:1});a.flash=.1;txt(a.x,cy(a)-40,'가시 -'+t,'#bff0ff',11)}
  if(d.st.counter&&real&&!ctx.countered){ctx.countered=1;d.st.counter=0;const t=Math.round(real*.5);setTimeout(()=>{hurt(a,t,{silent:1});a.flash=.12;txt(a.x,cy(a)-44,'반격! -'+t,'#ffb36b',16);hitHere(a,'#ffb36b',.8);hud()},250)}
  hud()}
function applyStatus(d,k,chance,val){if(!(Math.random()<chance))return;
  if((k==='stun'||k==='freeze')&&d.ccImm>0){txt(d.x,cy(d)-60,'저항!','#ffffff',12);return}
  d.st[k]=val;txt(d.x,cy(d)-62-Math.random()*10,STN[k][0]+'!',STN[k][1],14,1.3)}
function selfEff(a,sk,mul){const e=sk.eff;
  if(e.heal)healF(a,a.maxHp*e.heal*mul);if(e.shield){a.st.shield=(a.st.shield||0)+Math.round(e.shield*mul);txt(a.x,cy(a)-56,'보호막 +'+Math.round(e.shield*mul),'#bfe3ff',13)}
  if(e.atkUp){a.st.atkUp=4;txt(a.x,cy(a)-70,'공격력 UP!','#ff7a59',14)}if(e.defUp){a.st.defUp=4;txt(a.x,cy(a)-84,'방어력 UP!','#4fb3ff',14)}
  if(e.dodge)a.st.dodge=1;if(e.counter)a.st.counter=1;
  if(e.cleanse){['burn','poison','freeze','stun','atkDown','defDown'].forEach(k=>delete a.st[k]);txt(a.x,cy(a)-40,'깨끗!','#ffffff',12)}
  if(e.energy){a.en=Math.min(100,a.en+e.energy);txt(a.x+20,cy(a)-20,'에너지 +'+e.energy,'#ffe066',12)}}

async function doAct(a,d,act){a.ox=0;
  if(act.t==='guard'){a.st.guard=1;a.en=Math.min(100,a.en+35);log(`${a.d.name}: 방어 자세!`);SFX.sel();await FXL.shield(a,d,{col:'#bfe3ff'},()=>{});txt(a.x,cy(a)-56,'방어!','#bfe3ff',16);hud();return}
  if(act.t==='basic'){log(`${a.d.name}의 ${a.d.basic}!`);const ctx={total:0,miss:Math.random()>.95};
    await FXL.basic(a,d,{hits:1},()=>hitApply(a,d,null,1,ctx,true));a.en=Math.min(100,a.en+22);
    if(a.d.pas.id==='venom'&&ctx.landed)applyStatus(d,'poison',.3,4);hud();return}
  const sk=a.d.sk[act.i];const fin=a.armed||remaining(a)===1;a.used.push(act.i);if(fin){a.sealed=true;a.armed=false}
  if(sk.ult)a.en=0;hud();
  const mul=a.skMul*(fin?1.3:1);
  if(fin)await finalShout(a);
  if(sk.ult)await cutin(a,sk);else{SFX.skill();camTo(1.1,a.x,cy(a),.2);await banner(`<small>${esc(a.d.name)}</small>${esc(sk.n)}`,'sk',900);camTo(1,240,135,.3)}
  log(`${a.d.name}의 ${sk.n}!${fin?' (FINAL ×1.3)':''}`);
  if(sk.ult)SFX.big();
  const ctx={total:0,miss:Math.random()*100>sk.acc};const done=new Set();
  const hit=i=>{if(done.has(i))return;done.add(i);if(sk.self){selfEff(a,sk,mul);hud();return}hitApply(a,d,sk,mul,ctx,false)};
  try{await FXL[sk.fx](a,d,sk,hit)}catch(e){console.error(e)}
  for(let i=0;i<(sk.self?1:sk.hits);i++)hit(i);
  SC.dark=0;SC.cam.z=1;a.ox=0;a.oy=0;a.sc=1;a.alpha=1;d.oy=0;d.ox=0;
  if(!sk.self&&ctx.landed&&d.hp>0){const e=sk.eff;
    if(e.burn)applyStatus(d,'burn',e.burn,3);if(e.poison)applyStatus(d,'poison',e.poison,4);if(e.freeze)applyStatus(d,'freeze',e.freeze,1);if(e.stun)applyStatus(d,'stun',e.stun,1);
    if(e.atkDown)applyStatus(d,'atkDown',e.atkDown,3);if(e.defDown)applyStatus(d,'defDown',e.defDown,3);
    if(e.drain){d.en=Math.max(0,d.en-e.drain);txt(d.x,cy(d)-20,'에너지 -'+e.drain,'#c6a8ff',12)}
}
  if(!sk.self&&(sk.eff.heal||sk.eff.energy))selfEff(a,{eff:{heal:sk.eff.heal,energy:sk.eff.energy}},mul);
  if(a.d.pas.id==='echo'){a.en=Math.min(100,a.en+20);txt(a.x,cy(a)-20,'메아리 +20','#ff7ad9',11)}
  hud();await sleep(350)}

async function turnStart(f){f.st.guard=0;['atkUp','defUp','atkDown','defDown'].forEach(k=>{if(f.st[k]){f.st[k]--;if(!f.st[k])delete f.st[k]}});if(f.ccImm)f.ccImm--;
  const rg=(f.d.pas.id==='photo'?.03:0)+f.regen;if(rg&&f.hp<f.maxHp)healF(f,f.maxHp*rg);
  if(f.st.burn){const v=Math.round(f.maxHp*.05);hurt(f,v,{silent:1});f.flash=.1;txt(f.x,cy(f)-30,'화상 -'+v,'#ff6a1f',14);burst(f.x,cy(f),['#ff6a1f','#ffb02e'],12,60);if(!--f.st.burn)delete f.st.burn;await sleep(450)}
  if(f.st.poison){const v=Math.round(f.maxHp*.06);hurt(f,v,{silent:1});f.flash=.1;txt(f.x,cy(f)-30,'중독 -'+v,'#c05cff',14);burst(f.x,cy(f),['#c05cff','#80ed99'],12,60);if(!--f.st.poison)delete f.st.poison;await sleep(450)}
  f.en=Math.min(100,f.en+12+(f.d.pas.id==='calm'?10:0));hud();
  if(f.hp<=0)return true;
  if(f.st.freeze){delete f.st.freeze;f.ccImm=2;txt(f.x,cy(f)-50,'꽁꽁 얼어서 못 움직여!','#8fdcff',13,1.4);burst(f.x,cy(f),['#bff0ff','#ffffff'],20,90);await sleep(900);hud();return true}
  if(f.st.stun){delete f.st.stun;f.ccImm=2;txt(f.x,cy(f)-50,'어질어질~ 못 움직여!','#ffe066',13,1.4);await sleep(900);hud();return true}
  return false}

// ---------- 행동 선택 ----------
function playerAct(f,o){return new Promise(res=>{
  const ct=$('#ctrl');ct.style.setProperty('--pc',PC[f.p]);
  const draw=()=>{const fin=f.armed;
    const sks=f.load.map((i,n)=>{const sk=f.d.sk[i],u=f.used.includes(i),ok=canUse(f,i);
      const tag=u?'사용함':f.sealed?'봉인됨':sk.ult&&!ok?`에너지 ${Math.floor(f.en)}/${ultCost(f)}`:sk.ult?'궁극기!':sk.self?'강화':'공격';
      return`<button class="act sk ${sk.ult?'ult':''} ${fin&&ok?'armed':''}" data-k="s${i}" ${ok?'':'disabled'} style="--c:${sk.col}"><kbd>${n+3}</kbd><b>${esc(sk.n)}</b><small>${esc(sk.d)}</small><em>${tag}${fin&&ok?' · ×1.3':''}</em></button>`}).join('');
    ct.innerHTML=`<div class="who"><b style="color:${PC[f.p]}">${esc(f.name)}</b> 차례 — ${esc(f.d.name)}의 행동을 고르세요<span>남은 스킬 ${remaining(f)}개</span></div>
     <div class="acts"><button class="act" data-k="basic"><kbd>1</kbd><b>${esc(f.d.basic)}</b><small>기본 공격 · 에너지 +22</small><em>언제나</em></button>
     <button class="act" data-k="guard"><kbd>2</kbd><b>방어</b><small>이번 턴 받는 피해 절반 · 에너지 +35</small><em>언제나</em></button>${sks}
     <button class="act final ${fin?'on':''}" data-k="final" ${remaining(f)?'':'disabled'}><kbd>F</kbd><b>파이널 어빌리티 ${fin?'취소':'선언'}</b><small>다음 스킬이 마지막! 위력 ×1.3, 남은 스킬은 봉인</small><em>${fin?'선언 중!':'외치기'}</em></button></div>`;
    ct.querySelectorAll('button').forEach(b=>b.onclick=()=>choose(b.dataset.k))};
  const choose=k=>{if(k==='final'){if(!remaining(f))return;f.armed=!f.armed;SFX.sel();if(f.armed){SFX.final();shake(5);txt(f.x,cy(f)-60,'파이널!','#ffe066',14)}hud();draw();return}
    let act;if(k==='basic')act={t:'basic'};else if(k==='guard')act={t:'guard'};else{const i=+k.slice(1);if(!canUse(f,i))return;act={t:'sk',i}}
    SFX.ok();document.removeEventListener('keydown',kd);ct.innerHTML=`<div class="who wait">…</div>`;res(act)};
  const kd=e=>{if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if(k==='1')choose('basic');else if(k==='2')choose('guard');else if(k==='f')choose('final');else{const n=+k-3;if(n>=0&&n<f.load.length)choose('s'+f.load[n])}};
  document.addEventListener('keydown',kd);draw()})}
async function cpuAct(f,o){$('#ctrl').innerHTML=`<div class="who wait"><b style="color:${PC[f.p]}">${esc(f.name)}</b> 생각 중…</div>`;await sleep(800);
  const av=f.load.filter(i=>canUse(f,i)),sk=i=>f.d.sk[i];
  const ult=av.find(i=>sk(i).ult);if(ult!==undefined&&Math.random()<.85)return{t:'sk',i:ult};
  const heal=av.find(i=>sk(i).eff.heal&&sk(i).self);if(heal!==undefined&&f.hp<f.maxHp*.45)return{t:'sk',i:heal};
  const atk=av.filter(i=>!sk(i).self&&!sk(i).ult);const buff=av.filter(i=>sk(i).self&&!sk(i).eff.heal);
  if(buff.length&&Math.random()<.3)return{t:'sk',i:pick(buff)};
  if(atk.length&&Math.random()<.45){if(remaining(f)>1&&Math.random()<.15)f.armed=true;return{t:'sk',i:pick(atk)}}
  if(Math.random()<.15&&f.en<80)return{t:'guard'};return{t:'basic'}}

// ---------- 전투 진행 ----------
async function battle(){showMenu(false);$('#hud').hidden=false;$('#ctrl').hidden=false;$('#ctrl').innerHTML='';
  F=[0,1].map(p=>mkF(p,GM.pick[p],GM.names[p],GM.prep[p],p===1&&GM.cpu));MAPNOW=MAP[GM.map];
  F[0].ox=-220;F[1].ox=220;hud();log(`${MAPNOW.n} · ${ELEM[MAPNOW.el].n} 속성 공룡은 스킬 위력 +15%`);
  await Promise.all(F.map(f=>tween(f,'ox',0,.7)));await banner('<small>'+esc(MAPNOW.n)+'</small>준비!','',900);
  // 변신
  SFX.morph();await darkness(.55,'10,0,30');
  await Promise.all(F.map(async f=>{const its=f.items.map(id=>iconCanvas(ITEM[id],1));
    if(its.length){await fx(.9,(c,k)=>{its.forEach((ic,j)=>{const an=k*8+j*Math.PI;const r=50*(1-k*k);c.drawImage(ic,Math.round(f.x+Math.cos(an)*r-8),Math.round(cy(f)+Math.sin(an)*r*.5-8),16,16)})});
      f.items.forEach((id,j)=>setTimeout(()=>txt(f.x,cy(f)-50-j*14,ITEM[id].n+'!','#ffe066',11),j*150));}
    for(let i=0;i<10;i++){f.flash=.06;part({x:f.x+rnd(-30,30),y:FEET,vy:-rnd(80,160),life:.6,col:ELEM[f.d.el].c,sz:3});await sleep(60+i*8)}
    column(f.x,26,200,rgba(ELEM[f.d.el].c,.7),'rgba(255,255,255,.7)',.8);tween(f,'sc',1.3,.3);await sleep(400);
    f.evo=true;f.flash=.3;boom(f.x,cy(f),ELEM[f.d.el].c,1.6);tween(f,'sc',1,.3);txt(f.x,cy(f)-60,'변신!',ELEM[f.d.el].c,20)}));
  flash(.8);shake(10);await darkness(0);hud();await banner('FIGHT!','fight',1000);
  let turn=F[0].spd===F[1].spd?(Math.random()<.5?0:1):(F[0].spd>F[1].spd?0:1);log(`${F[turn].d.name}이(가) 더 빨라서 먼저 공격!`);
  let win=null;
  for(let n=0;n<200&&!win;n++){const f=F[turn],o=F[1-turn];
    $('#h0').classList.toggle('turn',turn===0);$('#h1').classList.toggle('turn',turn===1);
    const skip=await turnStart(f);
    if(f.hp<=0){win=o;break}
    if(!skip){const act=f.cpu?await cpuAct(f,o):await playerAct(f,o);await doAct(f,o,act)}
    await sleep(300);
    if(o.hp<=0){win=f;break}if(f.hp<=0){win=o;break}
    turn=1-turn}
  if(!win)win=F[0].hp>=F[1].hp?F[0]:F[1];
  await koSeq(win,F[1-win.p]);result(win,F[1-win.p])}
async function koSeq(w,l){$('#ctrl').innerHTML='';SFX.ko();await camTo(1.4,l.x,cy(l),.3);flash(1);shake(16);l.flash=.4;
  await banner('K.O.!','ko',1400);l.ko=true;tween(l,'rot',-1.5*l.face,.6);tween(l,'oy',8,.6);await tween(l,'alpha',.55,.8);await camTo(1,240,135,.4);
  SFX.win();for(let i=0;i<4;i++){tween(w,'oy',-30,.15).then(()=>tween(w,'oy',0,.15));await sleep(320)}
  for(let i=0;i<80;i++)part({x:rnd(0,W),y:-5,vx:rnd(-20,20),vy:rnd(40,100),life:3,col:pick(['#ff7a59','#4fb3ff','#ffe066','#7dff8a','#ff7ad9']),sz:2,shape:'leaf',layer:1})}

// ---------- 메뉴 ----------
function showMenu(on){$('#menu').hidden=!on;if(on){$('#hud').hidden=true;$('#ctrl').hidden=true}}
function sprImg(id,evo=false,cls=''){const c=sprite(id,evo).img;return`<img class="spr ${cls}" src="${c.toDataURL()}" alt="">`}
const URL_CACHE={};function sprURL(id,evo){const k=id+evo;return URL_CACHE[k]||(URL_CACHE[k]=sprite(id,evo).img.toDataURL())}
function spr(id,evo=false,cls=''){return`<img class="spr ${cls}" src="${sprURL(id,evo)}" alt="">`}
function iconURL(id){return URL_CACHE['i'+id]||(URL_CACHE['i'+id]=iconCanvas(ITEM[id],1).toDataURL())}
function demo(){MAPNOW=pick(MAPS);const a=pick(DINOS),b=pick(DINOS);F=[mkF(0,a.id,'',{skills:[],items:[]}),mkF(1,b.id,'',{skills:[],items:[]})];F.forEach(f=>f.evo=true)}

function title(){demo();showMenu(true);const n=db.last||['',''];
  $('#menu').innerHTML=`<div class="panel tp">
  <h1>공룡 대결<small>픽셀 공룡 1:1 배틀</small></h1>
  <div class="parade">${DINOS.map((d,i)=>`<span style="animation-delay:${i*-.17}s">${spr(d.id,false)}</span>`).join('')}</div>
  <div class="pl">${[0,1].map(i=>`<div class="pbox" style="--pc:${PC[i]}"><label for="n${i}">P${i+1} 이름</label><input id="n${i}" maxlength="10" value="${esc(n[i]||('공룡친구'+(i+1)))}" autocomplete="off"><div class="own" id="own${i}"></div></div>`).join('')}</div>
  <label class="chk"><input type="checkbox" id="cpu" ${GM.cpu?'checked':''}> P2를 CPU로 (혼자 하기)</label>
  <button class="big" id="go">대결 시작!</button>
  <details><summary>게임 방법</summary><ol>
   <li>두 플레이어가 가진 공룡 중 하나씩 고르고, 맵을 정해요. 처음 온 플레이어는 공룡 3마리를 받아요.</li>
   <li>준비 시간: 4개 스킬 중 3개를 챙기고(금색은 가장 강한 궁극기), 아이템 2개로 미리 강화해요. 싸움이 시작되면 변신!</li>
   <li>스킬은 한 판에 한 번씩만. 다 쓸 필요는 없어요. "파이널 어빌리티"를 외치면 다음 스킬이 마지막 능력이 되어 위력 ×1.3, 나머지는 봉인돼요. 마지막 남은 스킬도 자동으로 외쳐요.</li>
   <li>궁극기는 에너지가 꽉 차야 써요. 기본 공격·방어·피격으로 에너지가 차요.</li>
   <li>이긴 사람은 진 사람의 공룡을 데려갈 수 있어요. 안 데려가도 돼요.</li></ol>
   <p>키보드: 1 기본 공격 · 2 방어 · 3~5 스킬 · F 파이널 어빌리티</p></details>
  <button class="link" id="reset">모든 기록 지우기</button></div>`;
  const upd=()=>{[0,1].forEach(i=>{const nm=$('#n'+i).value.trim();const isCpu=i===1&&$('#cpu').checked;$('#n1').disabled=$('#cpu').checked;
    $('#own'+i).innerHTML=isCpu?'<small>CPU는 모든 공룡을 써요</small>':nm?(db.p[nm]?db.p[nm].map(id=>spr(id)).join('')+`<small>${db.p[nm].length}마리</small>`:'<small>새 플레이어! 공룡 3마리를 받아요</small>'):''})};
  ['#n0','#n1','#cpu'].forEach(s=>$(s).oninput=upd);upd();
  $('#reset').onclick=e=>{if(e.target.dataset.sure){db={p:{},last:['','']};save();title()}else{e.target.dataset.sure=1;e.target.textContent='정말 지울까요? 한 번 더 누르세요'}};
  $('#go').onclick=()=>{au();GM.cpu=$('#cpu').checked;const a=$('#n0').value.trim()||'공룡친구1',b=GM.cpu?'CPU':($('#n1').value.trim()||'공룡친구2');
    if(a===b||(!GM.cpu&&(a==='CPU'||b==='CPU'))||a==='CPU'){$(a==='CPU'?'#n0':'#n1').focus();$(a==='CPU'?'#n0':'#n1').classList.add('bad');return}
    GM.names=[a,b];db.last=[a,GM.cpu?(db.last[1]||''):b];owned(a);owned(b);save();SFX.ok();select(0)}}

function curtain(i,next,what){if(GM.cpu&&i===1)return next();
  $('#menu').innerHTML=`<div class="panel curtain" style="--pc:${PC[i]}"><h2><b>${esc(GM.names[i])}</b> 차례!</h2><p>${what}<br>${GM.cpu?'':`${esc(GM.names[1-i])}은(는) 잠깐 화면을 보지 마세요.`}</p><button class="big" id="ok">준비됐어요</button></div>`;
  $('#ok').onclick=()=>{SFX.ok();next()};$('#ok').focus()}

function select(i){if(GM.cpu&&i===1){GM.pick[1]=pick(DINOS).id;return mapSel()}
  curtain(i,()=>{const own=owned(GM.names[i]);let cur=GM.pick[i]&&own.includes(GM.pick[i])?GM.pick[i]:own[0];
   const draw=()=>{const d=DINO[cur];
    $('#menu').innerHTML=`<div class="panel sel" style="--pc:${PC[i]}"><h2><b>${esc(GM.names[i])}</b>: 대결에 나갈 공룡을 골라요</h2>
     <div class="selw"><div class="grid">${DINOS.map(x=>{const o=own.includes(x.id);return`<button class="card ${x.id===cur?'on':''} ${o?'':'lock'}" data-id="${x.id}" ${o?'':'disabled'} aria-label="${esc(x.name)}">${spr(x.id)}<b>${o?esc(x.name):'???'}</b><span class="chip" style="--c:${ELEM[x.el].c}">${ELEM[x.el].n}</span></button>`}).join('')}</div>
     <div class="det">${spr(d.id,true,'lg')}<h3>${esc(d.name)} <small>${esc(d.sp)}</small> <span class="chip" style="--c:${ELEM[d.el].c}">${ELEM[d.el].n}</span></h3>
      <div class="stats">${[['체력',d.hp,180],['공격',d.atk,15],['방어',d.def,15],['속도',d.spd,12]].map(([n,v,m])=>`<div><span>${n}</span><i><em style="width:${v/m*100}%"></em></i><b>${v}</b></div>`).join('')}</div>
      <p class="pas"><b>특성 · ${esc(d.pas.n)}</b> ${esc(d.pas.d)}</p>
      <ul class="sks">${d.sk.map(s=>`<li class="${s.ult?'ult':''}"><b>${esc(s.n)}</b>${s.ult?' <em>궁극기</em>':''}<br><small>${esc(s.d)}${s.pow?` · 위력 ${s.pow}${s.hits>1?' ('+s.hits+'연타)':''}`:''}</small></li>`).join('')}</ul>
      <button class="big" id="ok">${esc(d.name)}(으)로 결정!</button></div></div></div>`;
    $('#menu').querySelectorAll('.card').forEach(b=>b.onclick=()=>{cur=b.dataset.id;SFX.sel();draw()});
    $('#ok').onclick=()=>{GM.pick[i]=cur;SFX.ok();i===0?select(1):mapSel()}};draw()},'공룡을 골라요.')}

function mapSel(){let cur=GM.map||pick(MAPS).id;
  const draw=()=>{$('#menu').innerHTML=`<div class="panel maps"><h2>싸울 장소를 골라요</h2><p class="hint">맵과 같은 속성의 공룡은 스킬 위력 +15%</p>
   <div class="mgrid">${MAPS.map(m=>`<button class="mcard ${m.id===cur?'on':''}" data-id="${m.id}"><img src="${URL_CACHE['m'+m.id]||(URL_CACHE['m'+m.id]=mapBg(m).toDataURL())}" alt=""><b>${esc(m.n)}</b><span class="chip" style="--c:${ELEM[m.el].c}">${ELEM[m.el].n}</span></button>`).join('')}</div>
   <div class="row"><button class="btn" id="rnd">랜덤!</button><button class="big" id="ok">여기서 싸우자!</button></div></div>`;
   $('#menu').querySelectorAll('.mcard').forEach(b=>b.onclick=()=>{cur=b.dataset.id;MAPNOW=MAP[cur];SFX.sel();draw()});
   $('#rnd').onclick=()=>{cur=pick(MAPS).id;MAPNOW=MAP[cur];SFX.sel();draw()};
   $('#ok').onclick=()=>{GM.map=cur;MAPNOW=MAP[cur];SFX.ok();prep(0)}};MAPNOW=MAP[cur];draw()}

let prepTimer;
function prep(i){clearInterval(prepTimer);const d=DINO[GM.pick[i]];
  if(GM.cpu&&i===1){const ult=3,oth=shuffle([0,1,2]).slice(0,2);GM.prep[1]={skills:[...oth,ult].sort(),items:shuffle(ITEMS.map(x=>x.id)).slice(0,2)};return battle()}
  curtain(i,()=>{let sel=[0,1,3],its=[],left=40;
   const done=()=>{clearInterval(prepTimer);while(sel.length<3)sel.push([0,1,2,3].find(k=>!sel.includes(k)));GM.prep[i]={skills:sel.slice().sort(),items:its.slice()};SFX.ok();i===0?prep(1):battle()};
   const draw=()=>{$('#menu').innerHTML=`<div class="panel prep" style="--pc:${PC[i]}"><h2><b>${esc(GM.names[i])}</b>의 준비 시간 <span class="timer" id="tm">${left}</span></h2>
    <div class="tbar"><i id="tb" style="width:${left/40*100}%"></i></div>
    <div class="prepw"><div class="pv">${spr(d.id,false,'lg')}<div class="pits">${its.map(id=>`<img src="${iconURL(id)}" alt="">`).join('')}</div><p>${esc(d.name)} · 싸움이 시작되면 변신해요!</p></div>
    <div><h3>스킬 3개 챙기기 <small>${sel.length}/3</small></h3><div class="pk">${d.sk.map((s,k)=>`<button class="pc ${sel.includes(k)?'on':''} ${s.ult?'ult':''}" data-s="${k}"><b>${esc(s.n)}</b>${s.ult?'<em>궁극기</em>':''}<small>${esc(s.d)}</small></button>`).join('')}</div>
    <h3>강화 아이템 <small>${its.length}/2</small></h3><div class="pk it">${ITEMS.map(t=>`<button class="pc ${its.includes(t.id)?'on':''}" data-t="${t.id}"><img src="${iconURL(t.id)}" alt=""><b>${esc(t.n)}</b><small>${esc(t.d)}</small></button>`).join('')}</div>
    <button class="big" id="ok" ${sel.length===3?'':'disabled'}>준비 완료!</button></div></div></div>`;
    $('#menu').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const k=+b.dataset.s;if(sel.includes(k))sel=sel.filter(x=>x!==k);else if(sel.length<3)sel.push(k);else{sel.shift();sel.push(k)}SFX.sel();draw()});
    $('#menu').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;if(its.includes(k))its=its.filter(x=>x!==k);else{if(its.length>=2)its.shift();its.push(k)}SFX.sel();draw()});
    $('#ok').onclick=done};
   draw();prepTimer=setInterval(()=>{left--;const t=$('#tm'),b=$('#tb');if(t){t.textContent=left;b.style.width=(left/40*100)+'%';t.classList.toggle('hurry',left<=10)}if(left<=0)done()},1000)},'준비 시간이에요. 스킬과 아이템을 몰래 골라요.')}

function result(w,l){showMenu(true);const human=!w.cpu,ld=l.d;
  const fin=(msg)=>{$('#menu').innerHTML=`<div class="panel res" style="--pc:${PC[w.p]}"><h2><b>${esc(w.name)}</b> 승리!</h2><div class="duo">${spr(w.d.id,true,'lg hop')}<span>VS</span>${spr(l.d.id,false,'lg sad')}</div><p class="msg">${msg}</p>
    <div class="row"><button class="big" id="again">다시 대결!</button><button class="btn" id="home">처음으로</button></div></div>`;
    $('#again').onclick=()=>{SFX.ok();GM.prep=[null,null];select(0)};$('#home').onclick=()=>{SFX.ok();title()}};
  const take=(yes)=>{let msg;
    if(yes){if(w.name!=='CPU'){const o=owned(w.name);if(!o.includes(ld.id))o.push(ld.id)}
      if(l.name!=='CPU'){db.p[l.name]=owned(l.name).filter(x=>x!==ld.id)}
      msg=`${esc(w.name)}이(가) <b>${esc(ld.name)}</b>를 데려갔어요!`;
      if(l.name!=='CPU'&&!db.p[l.name].length){const nid=pick(DINOS.filter(x=>x.id!==ld.id)).id;db.p[l.name]=[nid];msg+=`<br>${esc(l.name)}에게 새 알이 부화했어요! <b>${esc(DINO[nid].name)}</b> 등장!`}}
    else msg=`${esc(w.name)}은(는) ${esc(ld.name)}를 보내주었어요. 멋진 승부였어요!`;
    save();SFX.ok();fin(msg)};
  if(!human){$('#menu').innerHTML=`<div class="panel res"><h2>CPU 승리!</h2><p class="msg">CPU가 ${esc(ld.name)}를 데려갈지 고민 중…</p></div>`;setTimeout(()=>take(Math.random()<.5),1300);return}
  const has=w.name==='CPU'?false:owned(w.name).includes(ld.id);
  $('#menu').innerHTML=`<div class="panel res" style="--pc:${PC[w.p]}"><h2><b>${esc(w.name)}</b> 승리!</h2><div class="duo">${spr(w.d.id,true,'lg hop')}<span>VS</span>${spr(ld.id,false,'lg sad')}</div>
   <p class="msg">${esc(l.name)}의 <b>${esc(ld.name)}</b>를 데려갈까요?${has?'<br><small>이미 같은 공룡이 있어요. 데려가면 상대에게서만 사라져요.</small>':''}${l.name==='CPU'?'<br><small>CPU를 이겼으니 새 공룡을 얻을 기회!</small>':''}</p>
   <div class="row"><button class="big" id="y">데려가기</button><button class="btn" id="n">보내주기</button></div></div>`;
  $('#y').onclick=()=>take(true);$('#n').onclick=()=>take(false)}

title();
