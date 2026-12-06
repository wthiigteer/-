// ===== 공룡 대결: 게임 =====
const FONT='"Galmuri11","Galmuri9","DungGeunMo",monospace';
const $=s=>document.querySelector(s);
const cv=$('#cv'),cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;
const PC=['#ff7a59','#4fb3ff'];
let T=0,MAPNOW=MAPS[1],F=[],INTRO=null,GM={names:['',''],cpu:false,pick:[null,null],ch:[null,null],map:null,prep:[null,null]};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};

// ---------- 저장: 한 캐릭터 = 한 주인 ----------
const DBK='dinoDuel2';
function ensureBase(d){DINOS.forEach(x=>{if(!d.chars[x.id])d.chars[x.id]={id:x.id,base:x.id,owner:null,nick:'',col:null,acc:'none',pers:'none',bond:0,custom:false,battles:0,wins:0}})}
function freshDB(){return{v:2,chars:{},players:{},last:['','']}}
function loadDB(){let d=null;try{d=JSON.parse(localStorage.getItem(DBK))}catch(e){}
  if(!d||!d.chars){d=freshDB();ensureBase(d);let old=null;try{old=JSON.parse(localStorage.getItem('dinoDuel1'))}catch(e){}
    if(old&&old.p){Object.entries(old.p).forEach(([n,ids])=>{d.players[n]={eggs:0};(ids||[]).forEach(id=>{if(d.chars[id]&&!d.chars[id].owner)d.chars[id].owner=n})});d.last=old.last||d.last}}
  ensureBase(d);return d}
let db=loadDB();
const save=()=>{try{localStorage.setItem(DBK,JSON.stringify(db))}catch(e){}};
const mine=n=>Object.values(db.chars).filter(c=>c.owner===n);
const wildBase=()=>DINOS.map(d=>db.chars[d.id]).filter(c=>!c.owner);
function player(n){if(n==='CPU')return{eggs:0};if(!db.players[n]){db.players[n]={eggs:1};shuffle(wildBase()).slice(0,2).forEach(c=>{c.owner=n;c.bond=0});save()}return db.players[n]}
const cname=c=>c.fusion?FUSION.name:(c.nick||DINO[c.base].name);
const cgrade=c=>c.fusion?'S':c.custom?'C':DINO[c.base].grade;
const clook=c=>({base:c.base,col:c.col,acc:c.acc||'none'});
const parts=c=>c.fusion?c.parts:[c];
function fusionOf(n){const r=db.chars.raptor,p=db.chars.ptera;if(r.owner!==n||p.owner!==n)return null;
  return{fusion:true,id:'FUSION',base:'storm',col:null,acc:'none',pers:'none',bond:Math.round(((r.bond||0)+(p.bond||0))/2),parts:[r,p]}}
const bondCount=b=>BOND_LV.filter(l=>b>=l[0]).length;
const hearts=b=>'♥'.repeat(bondCount(b))+'♡'.repeat(4-bondCount(b));
const bondPerks=b=>[`공격·방어 +${(b/10).toFixed(1)}%`,`시작 에너지 +${Math.floor(b/5)}`,b>=50?'쓰러질 공격을 한 번 버팀':'(단짝 50) 쓰러질 공격 한 번 버티기',b>=80?'파이널 어빌리티 ×1.45':'(영혼의 짝 80) 파이널 ×1.45'];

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
 miss:()=>tone(300,.15,'triangle',.05,.6),morph:()=>{tone(200,1.4,'triangle',.06,6);[0,.3,.6,.9].forEach(d=>tone(600+d*800,.1,'square',.03,1,d))},
 crack:()=>{noise(.08,.25,0,4000);tone(900,.05,'square',.03)},pop:()=>[660,880,1320].forEach((f,i)=>tone(f,.12,'triangle',.07,1,i*.08)),love:()=>[784,988,1175].forEach((f,i)=>tone(f,.1,'triangle',.05,1,i*.07))};
$('#mute').onclick=()=>{muted=!muted;$('#mute').textContent=muted?'소리 꺼짐':'소리 켜짐';$('#mute').setAttribute('aria-pressed',muted)};

// ---------- 전투원 ----------
function mkF(p,ch,name,prep,cpu){const d=DINO[ch.base],gm=GRADE[cgrade(ch)].m,bond=cpu?0:(ch.bond||0);
  const f={p,d,ch,name,cpu,cn:cname(ch),grade:cgrade(ch),look:clook(ch),evo:false,x:p?340:140,face:p?-1:1,ox:0,oy:0,sc:1,rot:0,alpha:1,flash:0,
  hp:Math.round(d.hp*gm),maxHp:Math.round(d.hp*gm),atk:d.atk*gm,def:d.def*gm,spd:d.spd,crit:.08+(['quick','tempest'].includes(d.pas.id)?.2:0),en:0,regen:0,skMul:1,st:{},
  load:prep.skills.slice(),used:[],sealed:false,armed:false,items:prep.items.slice(),veil:d.pas.id==='veil',ccImm:0,ko:false,
  bond,endure:bond>=50,endured:false,finMul:bond>=80?1.45:1.3};
  (PERS[ch.pers]||PERS.none).ap(f);f.atk*=1+bond/1000;f.def*=1+bond/1000;f.en+=Math.floor(bond/5);
  f.items.forEach(i=>ITEM[i].ap(f));f.en=Math.min(100,f.en);return f}
const ultCost=f=>f.d.pas.id==='star'?70:100;
const remaining=f=>f.sealed?0:f.load.filter(i=>!f.used.includes(i)).length;
const canUse=(f,i)=>!f.sealed&&!f.used.includes(i)&&(!f.d.sk[i].ult||f.en>=ultCost(f));

// ---------- 메인 루프 ----------
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
  MAPNOW.amb(dt);updateFx(dt);for(const f of F){if(f.flash>0)f.flash-=dt;statusFx(f,dt)}render();requestAnimationFrame(loop)}
function statusFx(f,dt){if(f.ko)return;const x=f.x+f.ox,y=cy(f);
  if(f.st.burn&&Math.random()<dt*14)part({x:x+rnd(-20,20),y:y+rnd(-10,30),vy:-rnd(20,50),life:.6,col:pick(['#ff6a1f','#ffb02e']),sz:2});
  if(f.st.poison&&Math.random()<dt*8)part({x:x+rnd(-20,20),y:y+rnd(-10,30),vy:-rnd(10,30),life:.8,col:'#c05cff',shape:'ring',sz:2});
  if(f.evo&&Math.random()<dt*(f.en>=ultCost(f)?26:7))part({x:x+rnd(-30,30),y:FEET-rnd(0,10)-(f.d.fly?18:0),vy:-rnd(20,60),life:.7,col:pick([ELEM[f.d.el].c,'#ffffff']),sz:f.en>=ultCost(f)?3:2,layer:0})}
function drawF(c,f){const s=sprite(f.look,f.evo),fly=f.d.fly?18+Math.sin(T*3+f.p)*3:0;
  const bob=f.ko?0:Math.round(Math.sin(T*4+f.p*2)*1.2);const x=Math.round(f.x+f.ox),y=Math.round(FEET+f.oy-fly+bob);
  c.globalAlpha=.3*f.alpha;c.fillStyle='#000';c.beginPath();c.ellipse(f.x+f.ox,FEET+2,26*f.sc,5,0,0,7);c.fill();
  c.save();c.globalAlpha=f.alpha;c.translate(x,y);c.rotate(f.rot);c.scale(f.face*f.sc,f.sc);
  if(f.evo&&!f.ko){c.globalAlpha=f.alpha*(.25+.1*Math.sin(T*6));const ac=f.grade==='S'?['#ff5fd2','#ffe066','#7df9ff','#9dff7a'][Math.floor(T*6)%4]:ELEM[f.d.el].c;c.drawImage(tint(f.look,true,ac),-47,SY-3,94,94);c.globalAlpha=f.alpha}
  c.drawImage(s.img,-44,SY,88,88);
  if(f.flash>0){c.globalAlpha=Math.min(1,f.flash*8);c.drawImage(s.white,-44,SY,88,88)}
  c.restore();if(f.ko)return;
  if(f.st.freeze){c.globalAlpha=.55;c.fillStyle='#bff0ff';c.fillRect(x-40,y-70,80,70);c.fillStyle='#ffffff';c.fillRect(x-36,y-66,4,50);c.globalAlpha=1}
  if(f.st.stun){for(let i=0;i<3;i++){const a=T*5+i*2.1;star(c,Math.round(x+Math.cos(a)*16),Math.round(y-74+Math.sin(a)*4),'#ffe066',2)}}
  if(f.st.shield>0){c.globalAlpha=.25+.1*Math.sin(T*5);c.strokeStyle='#bfe3ff';c.lineWidth=2;c.beginPath();c.ellipse(x,y-34,44,42,0,0,7);c.stroke();c.globalAlpha=1}}
function render(){const c=cx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
  const z=SC.cam.z,sx=(Math.random()*2-1)*SC.shake,sy=(Math.random()*2-1)*SC.shake;
  c.setTransform(z,0,0,z,(1-z)*SC.cam.x+sx,(1-z)*SC.cam.y+sy);
  c.drawImage(mapBg(MAPNOW),0,0);MAPNOW.anim(c,T);drawParts(c,0);
  if(SC.dark>0){c.fillStyle=`rgba(${SC.darkCol},${SC.dark})`;c.fillRect(-60,-60,W+120,H+120)}
  drawFxs(c,0);if(INTRO)drawIntro(c);F.forEach(f=>drawF(c,f));drawFxs(c,1);drawParts(c,1);drawTxt(c);
  c.setTransform(1,0,0,1,0,0);drawFxs(c,2);
  if(SC.flash>0){c.fillStyle=`rgba(${SC.flashCol},${Math.min(1,SC.flash)})`;c.fillRect(0,0,W,H)}}
requestAnimationFrame(loop);

// ---------- 인트로: 알에서 아기 공룡이 부화 ----------
let EGG=null;
function eggCanvas(){if(EGG)return EGG;const g=new G(28,34);g.ell(14,18,12,15,'#fff4dc');g.shade();g.outline();
  [[8,12,3,2,'#8fd6ff'],[19,9,2,2,'#ffb4c8'],[17,22,3,3,'#8fd6ff'],[7,24,2,2,'#ffd166'],[12,5,2,1,'#ffb4c8']].forEach(([x,y,rx,ry,col])=>g.ell(x,y,rx,ry,col,0));
  g.p(9,8,'#ffffff',0);g.p(10,7,'#ffffff',0);return EGG=g.canvas()}
function drawIntro(c){const I=INTRO,e=eggCanvas(),X=240;
  c.fillStyle='#8a5a32';c.fillRect(X-44,FEET-6,88,10);c.fillStyle='#b07a42';for(let i=0;i<9;i++)c.fillRect(X-42+i*10,FEET-8+(i%2)*3,12,3);c.fillStyle='#6a4022';c.fillRect(X-36,FEET+4,72,3);
  if(I.baby){const b=I.baby,s=sprite(b.look,false);c.save();c.translate(X+b.ox,FEET-14+b.oy);c.scale(b.sc,b.sc);c.drawImage(s.img,-44,SY,88,88);c.restore()}
  if(!I.open){c.save();c.translate(X,FEET);c.rotate(I.wob);c.drawImage(e,-28,-72,56,68);c.strokeStyle='#2b1d3a';c.lineWidth=2;
    const cr=[[-18,-40,-10,-46],[-10,-46,-4,-38],[-4,-38,4,-47],[4,-47,10,-39],[10,-39,18,-45]];cr.slice(0,I.crack*2-1).forEach(([a,b,d,e2])=>{c.beginPath();c.moveTo(a,b);c.lineTo(d,e2);c.stroke()});c.restore()}
  else{c.drawImage(e,0,15,28,19,X-28,FEET-42,56,38);c.save();c.translate(X+I.top.x,FEET-14+I.baby.oy*(I.top.on?1:0)+I.top.y);c.rotate(I.top.r);c.drawImage(e,0,0,28,15,-28,-26,56,30);c.restore()}}
async function intro(){MAPNOW=MAP.jungle;F=[];showMenu(false);const io=$('#intro');io.hidden=false;io.className='';
  const I=INTRO={wob:0,crack:0,open:false,top:{x:0,y:-28,r:0,on:false},baby:null,skip:false};
  const end=()=>{if(I.skip)return;I.skip=true;document.removeEventListener('keydown',end);io.hidden=true;INTRO=null;SFX.ok();title()};
  io.onclick=end;document.addEventListener('keydown',end);
  const wob=async(a,n)=>{for(let i=0;i<n;i++){await tween(I,'wob',a,.07);await tween(I,'wob',-a,.1)}await tween(I,'wob',0,.07)};
  await sleep(900);if(I.skip)return;txt(240,FEET-90,'…?','#ffffff',16,1.2);await wob(.1,2);await sleep(600);if(I.skip)return;
  I.crack=1;SFX.crack();await wob(.18,3);await sleep(500);if(I.skip)return;I.crack=2;SFX.crack();await wob(.25,4);shake(4);I.crack=3;SFX.crack();await sleep(350);if(I.skip)return;
  const kid=pick(DINOS.filter(d=>!d.fly));I.baby={look:lookOf(kid.id),sc:0,oy:0,ox:0};I.open=true;flash(.9);SFX.pop();
  burst(240,FEET-40,['#fff4dc','#ffffff','#ffd166','#8fd6ff'],40,180);for(let i=0;i<14;i++)part({x:240+rnd(-30,30),y:FEET-50,vy:-rnd(40,90),vx:rnd(-40,40),life:1.4,col:'#ff8fab',shape:'star',sz:2});
  tween(I.top,'y',-170,.35);tween(I.top,'r',4,.5);await tween(I.baby,'sc',1,.5,e=>1+2.7*Math.pow(e-1,3)+1.7*Math.pow(e-1,2));if(I.skip)return;
  txt(240,FEET-110,'뾰옹!','#ffe066',22,1.6);await sleep(300);I.top.r=.15;I.top.x=4;await tween(I.top,'y',-66,.35,e=>e*e);I.top.on=true;SFX.sel();shake(2);
  for(let i=0;i<3;i++){await tween(I.baby,'oy',-16,.14);await tween(I.baby,'oy',0,.14,e=>e*e);if(I.skip)return}
  io.className='show'}

// ---------- HUD · 카드 ----------
const STN={burn:['화상','#ff6a1f'],poison:['중독','#c05cff'],freeze:['빙결','#8fdcff'],stun:['기절','#ffe066'],atkUp:['공격↑','#ff7a59'],defUp:['방어↑','#4fb3ff'],
  atkDown:['공격↓','#a08aa0'],defDown:['방어↓','#a08aa0'],dodge:['회피','#7fe0d8'],counter:['반격','#ffb36b'],guard:['방어 중','#bfe3ff']};
const grB=g=>`<span class="gr g${g}">${g}</span>`;
function cardBody(sk,el,foot=''){const kind=sk.ult?'궁극기':sk.self?'강화':sk.fx==='guard'?'방어':'공격';
  return`<span class="sc-top"><i>${kind}</i>${sk.pow?`<b>위력 ${sk.pow}${sk.hits>1?' ×'+sk.hits:''}</b>`:''}</span><img class="sc-art" src="${cardArt(sk.fx,sk.col,ELEM[el].c)}" alt=""><b class="sc-name">${esc(sk.n)}</b><small class="sc-desc">${esc(sk.d)}</small>${foot?`<span class="sc-foot">${foot}</span>`:''}`}
const cardCls=sk=>`scard ${sk.ult?'ult':''}`;
const cardSty=(sk,el)=>`--c:${ELEM[el].c};--k:${sk.col}`;
function hud(){F.forEach((f,i)=>{const el=$('#h'+i);if(!el)return;const hp=Math.max(0,f.hp);
  el.querySelector('.nm').innerHTML=`${grB(f.grade)}<span class="chip" style="--c:${ELEM[f.d.el].c}">${ELEM[f.d.el].n}</span><b>${esc(f.cn)}</b><i>${esc(f.name)}${f.cpu?'':` <span class="hrt">${hearts(f.bond)}</span>`}</i>`;
  el.querySelector('.hp i').style.width=(hp/f.maxHp*100)+'%';el.querySelector('.hp em').style.width=(hp/f.maxHp*100)+'%';el.querySelector('.hp i').className=hp/f.maxHp<.3?'low':'';
  el.querySelector('.hp span').textContent=`${Math.ceil(hp)} / ${f.maxHp}`;
  el.querySelector('.en i').style.width=Math.min(100,f.en/ultCost(f)*100)+'%';el.querySelector('.en').classList.toggle('full',f.en>=ultCost(f));
  el.querySelector('.en span').textContent=f.en>=ultCost(f)?'궁극기 준비!':`에너지 ${Math.floor(f.en)}`;
  el.querySelector('.pips').innerHTML=f.load.map(i=>`<span class="pip ${f.used.includes(i)?'u':f.sealed?'x':''} ${f.d.sk[i].ult?'g':''}"></span>`).join('')+(f.sealed?'<span class="fin">FINAL 사용</span>':f.armed?'<span class="fin on">FINAL 선언!</span>':'');
  const st=Object.entries(f.st).filter(([k,v])=>v&&STN[k]).map(([k])=>`<span style="--c:${STN[k][1]}">${STN[k][0]}</span>`);
  if(f.st.shield>0)st.unshift(`<span style="--c:#bfe3ff">보호막 ${Math.ceil(f.st.shield)}</span>`);el.querySelector('.sts').innerHTML=st.join('')})}
function log(s){$('#log').textContent=s}
let bannerT;function banner(html,cls='',ms=1100){const b=$('#banner');b.className='';void b.offsetWidth;b.innerHTML=html;b.className='show '+cls;clearTimeout(bannerT);bannerT=setTimeout(()=>b.className='',ms);return sleep(ms*.8)}
async function showCard(f,sk,fin){const pc=$('#pcard');pc.innerHTML=`<div class="${cardCls(sk)} big" style="${cardSty(sk,f.d.el)}">${cardBody(sk,f.d.el,fin?'FINAL ×'+f.finMul:esc(f.cn))}</div>`;
  pc.className='';void pc.offsetWidth;pc.className='show '+(f.p?'r':'l');await sleep(1050);pc.className='out '+(f.p?'r':'l')}
async function cutin(f,sk){const ci=$('#cutin');const pc=ci.querySelector('canvas'),x=pc.getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,pc.width,pc.height);
  x.save();if(f.face<0){x.translate(pc.width,0);x.scale(-1,1)}x.drawImage(sprite(f.look,true).img,0,0,pc.width,pc.height);x.restore();
  ci.style.setProperty('--c',f.grade==='S'?'#ff5fd2':ELEM[f.d.el].c);ci.querySelector('small').textContent=`${f.name} · ${f.cn}의 궁극기${f.cpu?'':' · 유대 '+bondName(f.bond)+' '+hearts(f.bond)}`;ci.querySelector('b').textContent=sk.n;
  ci.className='';void ci.offsetWidth;ci.className='show '+(f.p?'r':'l');SFX.ult();shake(6);await sleep(1500);ci.className=''}
async function finalShout(f){await camTo(1.35,f.x,cy(f)-10,.25);SFX.final();flash(.6,'255,240,160');shake(14);
  txt(f.x,cy(f)-56,f.bond>=80?`${f.cn}, 믿어!!`:'파이널 어빌리티!!','#ffe066',18,1.4);await banner(`<small>${esc(f.name)}의 외침</small>FINAL ABILITY!!`,'final',1500);await camTo(1,240,135,.25)}

// ---------- 전투 계산 ----------
function dmgCalc(a,d,pow,sk,mul){let atk=a.atk*(a.st.atkUp?1.35:1)*(a.st.atkDown?.75:1)*(a.d.pas.id==='rage'&&a.hp<=a.maxHp*.3?1.25:1);
  let def=sk&&sk.eff.pierce?d.def*.75:d.def*(d.st.defUp?1.4:1)*(d.st.defDown?.7:1);
  const tm=typeMult(a.d.el,d.d.el),mm=MAPNOW.el===a.d.el?1.15:1;
  let v=pow*(atk/def)*.85*tm*mm*mul*rnd(.92,1.08);const crit=Math.random()<a.crit+((sk&&sk.eff.crit)||0);if(crit)v*=1.5;
  if(d.st.guard)v*=.5;if(d.d.pas.id==='frill')v*=.9;return{v:Math.max(1,Math.round(v)),crit,tm}}
function healF(f,amt,col='#7dff8a'){amt=Math.round(Math.min(amt,f.maxHp-f.hp));if(amt<=0)return;f.hp+=amt;txt(f.x,cy(f)-44,'+'+amt,col,14);SFX.heal()}
function hurt(d,v,{silent}={}){if(d.st.shield>0&&!silent){const ab=Math.min(d.st.shield,v);d.st.shield-=ab;v-=ab;if(ab)txt(d.x+18,cy(d)-30,'보호막 -'+Math.round(ab),'#bfe3ff',11);if(d.st.shield<=0){d.st.shield=0;burst(d.x,cy(d),'#bfe3ff',16,90)}}
  if(d.hp-v<=0&&d.endure&&!d.endured&&d.hp>1){d.endured=true;v=d.hp-1;d.hp=1;setTimeout(()=>{txt(d.x,cy(d)-80,'유대의 힘! 버텼다!','#ff9ad9',14,1.8);SFX.love();for(let i=0;i<16;i++)part({x:d.x+rnd(-30,30),y:cy(d),vy:-rnd(30,70),life:1.2,col:'#ff8fab',shape:'star',sz:2})},200);return v}
  d.hp=Math.max(0,d.hp-v);return v}
const flyDodge=d=>['fly','tempest'].includes(d.d.pas.id)&&Math.random()<.15;
function hitApply(a,d,sk,mul,ctx,basicHit){
  if(ctx.miss){if(!ctx.shownMiss){ctx.shownMiss=1;txt(d.x,cy(d)-40,'빗나감!','#cfcfe8',16);SFX.miss();tween(d,'ox',-20*d.face,.1).then(()=>tween(d,'ox',0,.2))}return}
  if(d.hp<=0)return;
  if(d.st.dodge){d.st.dodge=0;ctx.dodged=1;txt(d.x,cy(d)-40,'회피!','#7fe0d8',16);SFX.miss();tween(d,'oy',-26,.1).then(()=>tween(d,'oy',0,.2));afterimg(d,'#7fe0d8');return}
  if(flyDodge(d)){ctx.dodged=1;txt(d.x,cy(d)-40,'슝~ 회피!','#7fe0d8',16);SFX.miss();tween(d,'oy',-26,.1).then(()=>tween(d,'oy',0,.2));return}
  if(d.veil){d.veil=false;ctx.dodged=1;txt(d.x,cy(d)-40,'그림자 걸음! 무효','#9d86ff',14);afterimg(d,'#7a5cff');return}
  const n=basicHit?1:sk.hits;const r=dmgCalc(a,d,(basicHit?12:sk.pow)/n,basicHit?null:sk,mul);
  const real=hurt(d,r.v);d.flash=.12;ctx.total+=real;ctx.landed=1;
  if(r.crit){txt(d.x,cy(d)-56,'치명타!','#ff5a5a',14);SFX.crit();shake(6)}else SFX.hit();
  if(!ctx.typeShown&&r.tm!==1){ctx.typeShown=1;txt(d.x,cy(d)-70,r.tm>1?'효과 굉장!':'효과 별로...',r.tm>1?'#ffe066':'#a0a0c0',12,1.4)}
  txt(d.x+rnd(-10,10),cy(d)-30,String(r.v),r.crit?'#ffe066':'#ffffff',r.v>40?24:r.v>20?18:15);d.en=Math.min(100,d.en+8);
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
  if(act.t==='guard'){a.st.guard=1;a.en=Math.min(100,a.en+35);log(`${a.cn}: 방어 자세!`);SFX.sel();await FXL.shield(a,d,{col:'#bfe3ff'},()=>{});txt(a.x,cy(a)-56,'방어!','#bfe3ff',16);hud();return}
  if(act.t==='basic'){log(`${a.cn}의 ${a.d.basic}!`);const ctx={total:0,miss:Math.random()>.95};
    await FXL.basic(a,d,{hits:1},()=>hitApply(a,d,null,1,ctx,true));a.en=Math.min(100,a.en+22);
    if(a.d.pas.id==='venom'&&ctx.landed)applyStatus(d,'poison',.3,4);hud();return}
  const sk=a.d.sk[act.i];const fin=a.armed||remaining(a)===1;a.used.push(act.i);if(fin){a.sealed=true;a.armed=false}
  if(sk.ult)a.en=0;hud();const mul=a.skMul*(fin?a.finMul:1);
  if(fin)await finalShout(a);
  if(sk.ult)await cutin(a,sk);else{SFX.skill();camTo(1.1,a.x,cy(a),.2);await showCard(a,sk,fin);camTo(1,240,135,.3)}
  log(`${a.cn}의 ${sk.n}!${fin?` (FINAL ×${a.finMul})`:''}`);if(sk.ult)SFX.big();
  const ctx={total:0,miss:Math.random()*100>sk.acc};const done=new Set();
  const hit=i=>{if(done.has(i))return;done.add(i);if(sk.self){selfEff(a,sk,mul);hud();return}hitApply(a,d,sk,mul,ctx,false)};
  try{await FXL[sk.fx](a,d,sk,hit)}catch(e){console.error(e)}
  for(let i=0;i<(sk.self?1:sk.hits);i++)hit(i);
  SC.dark=0;SC.cam.z=1;a.ox=0;a.oy=0;a.sc=1;a.alpha=1;d.oy=0;d.ox=0;
  if(!sk.self&&ctx.landed&&d.hp>0){const e=sk.eff;
    if(e.burn)applyStatus(d,'burn',e.burn,3);if(e.poison)applyStatus(d,'poison',e.poison,4);if(e.freeze)applyStatus(d,'freeze',e.freeze,1);if(e.stun)applyStatus(d,'stun',e.stun,1);
    if(e.atkDown)applyStatus(d,'atkDown',e.atkDown,3);if(e.defDown)applyStatus(d,'defDown',e.defDown,3);
    if(e.drain){d.en=Math.max(0,d.en-e.drain);txt(d.x,cy(d)-20,'에너지 -'+e.drain,'#c6a8ff',12)}}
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

// ---------- 행동 선택 (스킬 카드) ----------
function playerAct(f,o){return new Promise(res=>{
  const ct=$('#ctrl');ct.style.setProperty('--pc',PC[f.p]);
  const bsk={n:f.d.basic,d:'기본 공격 · 에너지 +22',fx:'basic',col:'#ffffff',pow:12,hits:1},gsk={n:'방어',d:'받는 피해 절반 · 에너지 +35',fx:'guard',col:'#bfe3ff',hits:1};
  const draw=()=>{const fin=f.armed;
    const sks=f.load.map((i,n)=>{const sk=f.d.sk[i],u=f.used.includes(i),ok=canUse(f,i);
      const tag=u?'사용함':f.sealed?'봉인됨':sk.ult&&!ok?`에너지 ${Math.floor(f.en)}/${ultCost(f)}`:fin?`FINAL ×${f.finMul}`:'한 번만';
      return`<button class="${cardCls(sk)} act ${fin&&ok?'armed':''} ${u?'used':''}" data-k="s${i}" ${ok?'':'disabled'} style="${cardSty(sk,f.d.el)}"><kbd>${n+3}</kbd>${cardBody(sk,f.d.el,tag)}</button>`}).join('');
    ct.innerHTML=`<div class="who"><b style="color:${PC[f.p]}">${esc(f.name)}</b> 차례 — ${esc(f.cn)}에게 낼 카드를 고르세요<span>남은 스킬 카드 ${remaining(f)}장</span></div>
     <div class="acts"><button class="scard act plain" data-k="basic" style="${cardSty(bsk,f.d.el)}"><kbd>1</kbd>${cardBody(bsk,f.d.el,'언제나')}</button>
     <button class="scard act plain" data-k="guard" style="${cardSty(gsk,f.d.el)}"><kbd>2</kbd>${cardBody(gsk,f.d.el,'언제나')}</button>${sks}
     <button class="act final ${fin?'on':''}" data-k="final" ${remaining(f)?'':'disabled'}><kbd>F</kbd><b>파이널 어빌리티 ${fin?'취소':'선언'}</b><small>다음 카드가 마지막! 위력 ×${f.finMul}, 남은 카드는 봉인</small><em>${fin?'선언 중!':'외치기'}</em></button></div>`;
    ct.querySelectorAll('button').forEach(b=>b.onclick=()=>choose(b.dataset.k))};
  const choose=k=>{if(k==='final'){if(!remaining(f))return;f.armed=!f.armed;SFX.sel();if(f.armed){SFX.final();shake(5);txt(f.x,cy(f)-60,'파이널!','#ffe066',14)}hud();draw();return}
    let act;if(k==='basic')act={t:'basic'};else if(k==='guard')act={t:'guard'};else{const i=+k.slice(1);if(!canUse(f,i))return;act={t:'sk',i}}
    SFX.ok();document.removeEventListener('keydown',kd);ct.innerHTML=`<div class="who wait">…</div>`;res(act)};
  const kd=e=>{if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if(k==='1')choose('basic');else if(k==='2')choose('guard');else if(k==='f')choose('final');else{const n=+k-3;if(n>=0&&n<f.load.length)choose('s'+f.load[n])}};
  document.addEventListener('keydown',kd);draw()})}
async function cpuAct(f,o){$('#ctrl').innerHTML=`<div class="who wait"><b style="color:${PC[f.p]}">${esc(f.name)}</b> 카드를 고르는 중…</div>`;await sleep(800);
  const av=f.load.filter(i=>canUse(f,i)),sk=i=>f.d.sk[i];
  const ult=av.find(i=>sk(i).ult);if(ult!==undefined&&Math.random()<.85)return{t:'sk',i:ult};
  const heal=av.find(i=>sk(i).eff.heal&&sk(i).self);if(heal!==undefined&&f.hp<f.maxHp*.45)return{t:'sk',i:heal};
  const atk=av.filter(i=>!sk(i).self&&!sk(i).ult),buff=av.filter(i=>sk(i).self&&!sk(i).eff.heal);
  if(buff.length&&Math.random()<.3)return{t:'sk',i:pick(buff)};
  if(atk.length&&Math.random()<.45){if(remaining(f)>1&&Math.random()<.15)f.armed=true;return{t:'sk',i:pick(atk)}}
  if(Math.random()<.15&&f.en<80)return{t:'guard'};return{t:'basic'}}

// ---------- 전투 진행 ----------
async function battle(){showMenu(false);$('#hud').hidden=false;$('#ctrl').hidden=false;$('#ctrl').innerHTML='';
  F=[0,1].map(p=>mkF(p,GM.ch[p],GM.names[p],GM.prep[p],p===1&&GM.cpu));MAPNOW=MAP[GM.map];
  F[0].ox=-220;F[1].ox=220;hud();log(`${MAPNOW.n} · ${ELEM[MAPNOW.el].n} 속성 공룡은 스킬 위력 +15%`);
  F.forEach(f=>{if(f.ch.fusion)f.alpha=0});
  await Promise.all(F.map(f=>tween(f,'ox',0,.7)));
  for(const f of F.filter(f=>f.ch.fusion)){const prt=f.ch.parts.map(clook);SFX.morph();await darkness(.6,'20,10,40');
    await fx(1.4,(c,k)=>{prt.forEach((lkk,j)=>{const an=k*k*14+j*Math.PI,rad=70*(1-k);c.save();c.translate(f.x+Math.cos(an)*rad,FEET-10+Math.sin(an)*rad*.3);c.scale(f.face,1);c.drawImage(sprite(lkk,false).img,-44,SY,88,88);c.restore()});
      if(Math.random()<.5)part({x:f.x+rnd(-40,40),y:FEET-rnd(0,60),vy:-rnd(20,60),life:.5,col:pick(['#fff27a','#9ff3ff','#ff5fd2']),sz:2})});
    flash(1);shake(14);f.alpha=1;boom(f.x,cy(f),'#fff27a',2);txt(f.x,cy(f)-70,'합체!! 라이토스','#ff5fd2',20,1.8);await sleep(900);await darkness(0)}
  F.forEach(f=>{if(!f.cpu&&f.bond>=20){txt(f.x,FEET-110,`가자, ${f.cn}!`,'#ff9ad9',12,1.8);for(let i=0;i<8;i++)part({x:f.x+rnd(-20,20),y:FEET-60,vy:-rnd(20,50),life:1.2,col:'#ff8fab',shape:'star',sz:2})}});
  await banner('<small>'+esc(MAPNOW.n)+'</small>준비!','',900);
  SFX.morph();await darkness(.55,'10,0,30');
  await Promise.all(F.map(async f=>{const its=f.items.map(id=>iconCanvas(ITEM[id],1));
    if(its.length){await fx(.9,(c,k)=>{its.forEach((ic,j)=>{const an=k*8+j*Math.PI;const r=50*(1-k*k);c.drawImage(ic,Math.round(f.x+Math.cos(an)*r-8),Math.round(cy(f)+Math.sin(an)*r*.5-8),16,16)})});
      f.items.forEach((id,j)=>setTimeout(()=>txt(f.x,cy(f)-50-j*14,ITEM[id].n+'!','#ffe066',11),j*150))}
    for(let i=0;i<10;i++){f.flash=.06;part({x:f.x+rnd(-30,30),y:FEET,vy:-rnd(80,160),life:.6,col:ELEM[f.d.el].c,sz:3});await sleep(60+i*8)}
    column(f.x,26,200,rgba(ELEM[f.d.el].c,.7),'rgba(255,255,255,.7)',.8);tween(f,'sc',1.3,.3);await sleep(400);
    f.evo=true;f.flash=.3;boom(f.x,cy(f),ELEM[f.d.el].c,1.6);tween(f,'sc',1,.3);txt(f.x,cy(f)-60,'변신!',ELEM[f.d.el].c,20)}));
  flash(.8);shake(10);await darkness(0);hud();await banner('FIGHT!','fight',1000);
  let turn=F[0].spd===F[1].spd?(Math.random()<.5?0:1):(F[0].spd>F[1].spd?0:1);log(`${F[turn].cn}이(가) 더 빨라서 먼저 공격!`);
  let win=null;
  for(let n=0;n<200&&!win;n++){const f=F[turn],o=F[1-turn];
    $('#h0').classList.toggle('turn',turn===0);$('#h1').classList.toggle('turn',turn===1);
    const skip=await turnStart(f);if(f.hp<=0){win=o;break}
    if(!skip){const act=f.cpu?await cpuAct(f,o):await playerAct(f,o);await doAct(f,o,act)}
    await sleep(300);if(o.hp<=0){win=f;break}if(f.hp<=0){win=o;break}turn=1-turn}
  if(!win)win=F[0].hp>=F[1].hp?F[0]:F[1];
  await koSeq(win,F[1-win.p]);result(win,F[1-win.p])}
async function koSeq(w,l){$('#ctrl').innerHTML='';SFX.ko();await camTo(1.4,l.x,cy(l),.3);flash(1);shake(16);l.flash=.4;
  await banner('K.O.!','ko',1400);l.ko=true;tween(l,'rot',-1.5*l.face,.6);tween(l,'oy',8,.6);await tween(l,'alpha',.55,.8);await camTo(1,240,135,.4);
  SFX.win();for(let i=0;i<4;i++){tween(w,'oy',-30,.15).then(()=>tween(w,'oy',0,.15));await sleep(320)}
  for(let i=0;i<80;i++)part({x:rnd(0,W),y:-5,vx:rnd(-20,20),vy:rnd(40,100),life:3,col:pick(['#ff7a59','#4fb3ff','#ffe066','#7dff8a','#ff7ad9']),sz:2,shape:'leaf',layer:1})}

// ---------- 메뉴 공통 ----------
function showMenu(on){$('#menu').hidden=!on;if(on){$('#hud').hidden=true;$('#ctrl').hidden=true}}
const URLC={};
function sprURL(look,evo){look=lk(look);const k=JSON.stringify(look)+evo;return URLC[k]||(URLC[k]=sprite(look,evo).img.toDataURL())}
const spr=(look,evo=false,cls='')=>`<img class="spr ${cls}" src="${sprURL(look,evo)}" alt="">`;
const iconURL=id=>URLC['i'+id]||(URLC['i'+id]=iconCanvas(ITEM[id],1).toDataURL());
const eggURL=()=>URLC.egg||(URLC.egg=eggCanvas().toDataURL());
function demo(){MAPNOW=pick(MAPS);const a=pick(DINOS),b=pick(DINOS);F=[mkF(0,db.chars[a.id],'',{skills:[],items:[]},true),mkF(1,db.chars[b.id],'',{skills:[],items:[]},true)];F.forEach(f=>f.evo=true)}
const M=h=>{$('#menu').innerHTML=h;$('#menu').scrollTop=0};
const fusionOwner=()=>{const r=db.chars.raptor.owner;return r&&r===db.chars.ptera.owner?r:null};

// ---------- 타이틀 ----------
function title(){INTRO=null;$('#intro').hidden=true;demo();showMenu(true);const n=db.last||['',''];
  M(`<div class="panel tp">
  <h1>공룡 대결<small>픽셀 공룡 1:1 배틀</small></h1>
  <div class="parade">${DINOS.map((d,i)=>`<span style="animation-delay:${i*-.17}s">${spr(d.id)}</span>`).join('')}</div>
  <div class="pl">${[0,1].map(i=>`<div class="pbox" style="--pc:${PC[i]}"><label for="n${i}">P${i+1} 이름</label><input id="n${i}" maxlength="10" value="${esc(n[i]||('공룡친구'+(i+1)))}" autocomplete="off"><div class="own" id="own${i}"></div><button class="btn sm" data-room="${i}">내 공룡 방</button></div>`).join('')}</div>
  <label class="chk"><input type="checkbox" id="cpu" ${GM.cpu?'checked':''}> P2를 CPU로 (혼자 하기)</label>
  <button class="big" id="go">대결 시작!</button>
  <div class="row"><button class="btn sm" id="dex">공룡 도감 · 주인 보기</button><button class="btn sm" id="replay">인트로 다시 보기</button></div>
  <details><summary>게임 방법</summary><ol>
   <li><b>한 공룡 = 한 주인.</b> 모든 공룡은 딱 한 사람만 가질 수 있어요. 처음 온 플레이어는 주인 없는 야생 공룡 2마리와 알 1개를 받아요. 알은 직접 꾸며서 나만의 공룡으로 부화시켜요.</li>
   <li><b>등급</b> S·A·B·C. S급은 셋뿐이에요: 별똥이, 그리고 번개발과 푸딩. 번개발과 푸딩은 혼자서는 B급이지만, 한 사람이 둘 다 가지면 <b>합체</b>해서 S급 라이토스가 돼요. 직접 만든 공룡은 C급.</li>
   <li><b>유대</b>: 함께 싸우고, 이기고, 쓰다듬으면 유대가 쌓여요. 유대가 높을수록 강해지고, 단짝(50)은 쓰러질 공격을 한 번 버티고, 영혼의 짝(80)은 파이널 어빌리티가 ×1.45가 돼요. 주인이 바뀌면 유대는 0부터.</li>
   <li><b>준비 시간</b>: 스킬 카드 4장 중 3장을 챙기고(금색 카드는 궁극기), 아이템 2개로 강화. 싸움이 시작되면 변신!</li>
   <li><b>대결</b>: 카드는 한 판에 한 번씩. 다 쓸 필요는 없어요. "파이널 어빌리티"를 외치면 다음 카드가 마지막 능력이 되고 남은 카드는 봉인돼요. 궁극기 카드는 에너지가 꽉 차야 써요.</li>
   <li><b>승리</b>: 진 사람의 공룡을 데려가거나, 보내주고 알을 하나 받아요.</li></ol>
   <p>키보드: 1 기본 공격 · 2 방어 · 3~5 스킬 카드 · F 파이널 어빌리티</p></details>
  <button class="link" id="reset">모든 기록 지우기</button></div>`);
  const nm=i=>$('#n'+i).value.trim();
  const upd=()=>{$('#n1').disabled=$('#cpu').checked;[0,1].forEach(i=>{const isCpu=i===1&&$('#cpu').checked,n=nm(i),o=$('#own'+i);$(`[data-room="${i}"]`).hidden=isCpu||!n;
    if(isCpu){o.innerHTML=`<small>CPU는 야생 공룡(${wildBase().length}마리)으로 싸워요</small>`;return}
    if(!n){o.innerHTML='';return}
    if(!db.players[n]){o.innerHTML=`<small>새 플레이어! 야생 공룡 ${Math.min(2,wildBase().length)}마리 + 알 1개를 받아요</small>`;return}
    const m=mine(n),eg=db.players[n].eggs||0;o.innerHTML=m.map(c=>spr(clook(c))).join('')+(eg?`<img class="spr egg" src="${eggURL()}" alt="알">`:'')+`<small>${m.length}마리${eg?` · 알 ${eg}개`:''}</small>`})};
  ['#n0','#n1','#cpu'].forEach(s=>$(s).oninput=upd);upd();
  const ok=()=>{const a=nm(0)||'공룡친구1',b=$('#cpu').checked?'CPU':(nm(1)||'공룡친구2');
    if(a==='CPU'||(!$('#cpu').checked&&b==='CPU')||a===b){const bad=a==='CPU'?'#n0':'#n1';$(bad).classList.add('bad');$(bad).focus();return null}return[a,b]};
  document.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>{const r=ok();if(!r)return;const i=+b.dataset.room;db.last=[r[0],$('#cpu').checked?(db.last[1]||''):r[1]];player(r[i]);save();SFX.ok();room(r[i],title)});
  $('#dex').onclick=()=>{SFX.ok();dex()};$('#replay').onclick=()=>intro();
  $('#reset').onclick=e=>{if(e.target.dataset.sure){try{localStorage.removeItem('dinoDuel1');localStorage.removeItem(DBK)}catch(x){}db=freshDB();ensureBase(db);save();title()}else{e.target.dataset.sure=1;e.target.textContent='정말 지울까요? 한 번 더 누르세요'}};
  $('#go').onclick=()=>{au();const r=ok();if(!r)return;GM.cpu=$('#cpu').checked;GM.names=r;db.last=[r[0],GM.cpu?(db.last[1]||''):r[1]];player(r[0]);player(r[1]);save();SFX.ok();GM.pick=[null,null];select(0)}}

function dex(){const fo=fusionOwner();
  M(`<div class="panel"><h2>공룡 도감</h2><p class="hint">공룡마다 주인은 딱 한 명. 주인이 없으면 야생 공룡이에요.</p>
   <div class="dex">${DINOS.map(d=>{const c=db.chars[d.id];return`<div class="dx" style="--gc:${GRADE[d.grade].c}">${spr(clook(c))}<b>${grB(d.grade)} ${esc(cname(c))}</b><small>${esc(d.sp)}${d.id==='raptor'||d.id==='ptera'?' · 합체 재료':''}</small><span class="${c.owner?'ow':'wild'}">${c.owner?esc(c.owner):'야생'}</span></div>`}).join('')}
   <div class="dx fus" style="--gc:${GRADE.S.c}">${spr('storm',true)}<b>${grB('S')} 라이토스</b><small>번개발 + 푸딩 합체</small><span class="${fo?'ow':'wild'}">${fo?esc(fo)+' · 합체 가능':'한 주인이 둘 다 가져야 해요'}</span></div></div>
   ${Object.values(db.chars).some(c=>c.custom&&c.owner)?`<h3>직접 만든 공룡</h3><div class="dex">${Object.values(db.chars).filter(c=>c.custom&&c.owner).map(c=>`<div class="dx" style="--gc:${GRADE.C.c}">${spr(clook(c))}<b>${grB('C')} ${esc(cname(c))}</b><small>${esc(DINO[c.base].sp)} 모양</small><span class="ow">${esc(c.owner)}</span></div>`).join('')}</div>`:''}
   <button class="big" id="bk">돌아가기</button></div>`);$('#bk').onclick=()=>{SFX.ok();title()}}

// ---------- 내 공룡 방: 꾸미기 · 쓰다듬기 · 알 부화 ----------
function charCard(c,o={}){const g=cgrade(c),d=DINO[c.base];
  return`<div class="cc ${o.on?'on':''}" style="--gc:${GRADE[g].c}">${grB(g)}${spr(clook(c),!!c.fusion)}<b>${esc(cname(c))}</b><small>${c.fusion?'번개발+푸딩':esc(d.name)} · ${ELEM[d.el].n}</small><span class="hrt" title="유대 ${c.bond||0}">${hearts(c.bond||0)} ${bondName(c.bond||0)}</span></div>`}
function room(name,back){const pl=player(name),m=mine(name);
  M(`<div class="panel room" style="--pc:#ff7ad9"><h2><b>${esc(name)}</b>의 공룡 방</h2><p class="hint">${m.length}/${MAX_OWN}마리 · 알 ${pl.eggs||0}개 · 쓰다듬기는 공룡마다 하루 3번(유대 +2)</p>
   <div class="rgrid">${m.map(c=>{const pt=c.pet&&c.pet.d===today()?c.pet.n:0;return`<div class="rc">${charCard(c)}
     <div class="bondbar"><i style="width:${c.bond||0}%"></i></div><small class="perk">유대 ${c.bond||0} · ${c.battles||0}전 ${c.wins||0}승</small>
     <div class="row2"><button class="btn sm" data-edit="${c.id}">꾸미기</button><button class="btn sm pink" data-pet="${c.id}" ${pt>=3?'disabled':''}>쓰다듬기 ${pt}/3</button></div></div>`}).join('')}
    ${pl.eggs&&m.length<MAX_OWN?`<button class="rc eggc" id="hatch"><img class="spr egg" src="${eggURL()}" alt=""><b>알 부화시키기</b><small>나만의 공룡 만들기 (알 ${pl.eggs}개)</small></button>`:''}</div>
   ${!m.length&&!pl.eggs?'<p class="hint">공룡이 없어요. 대결에 나가면 알을 받을 수 있어요.</p>':''}
   <button class="big" id="bk">돌아가기</button></div>`);
  $('#bk').onclick=()=>{SFX.ok();back()};if($('#hatch'))$('#hatch').onclick=()=>{SFX.ok();maker(name,null,()=>room(name,back))};
  document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{SFX.ok();maker(name,db.chars[b.dataset.edit],()=>room(name,back))});
  document.querySelectorAll('[data-pet]').forEach(b=>b.onclick=()=>{const c=db.chars[b.dataset.pet];if(!c.pet||c.pet.d!==today())c.pet={d:today(),n:0};if(c.pet.n>=3)return;
    c.pet.n++;c.bond=Math.min(100,(c.bond||0)+2);save();SFX.love();const card=b.closest('.rc');b.disabled=true;
    for(let i=0;i<6;i++){const h=document.createElement('span');h.className='heart';h.textContent='♥';h.style.left=(15+Math.random()*70)+'%';h.style.animationDelay=i*.08+'s';card.appendChild(h)}
    card.querySelector('.cc').classList.add('wiggle');setTimeout(()=>room(name,back),950)})}

function maker(name,ch,back){const isNew=!ch;const st=ch?{base:ch.base,nick:ch.nick||'',col:Object.assign({},ch.col||DINO[ch.base].col),acc:ch.acc||'none',pers:ch.pers||'none'}:{base:'rex',nick:'',col:Object.assign({},DINO.rex.col),acc:'none',pers:'none'};
  const draw=()=>{const d=DINO[st.base],look={base:st.base,col:st.col,acc:st.acc};
   M(`<div class="panel mk" style="--pc:#5cc8a0"><h2>${isNew?'알 부화시키기 · 나만의 공룡 만들기':`<b>${esc(cname(ch))}</b> 꾸미기`}</h2>
    <div class="mkw"><div class="pv" id="pv"><div class="pvs"><img class="spr lg" src="${sprURL(look,false)}" alt="평소 모습"><img class="spr lg" src="${sprURL(look,true)}" alt="변신 모습"></div><p>${esc(st.nick||d.name)} · ${grB(isNew?'C':cgrade(ch))} ${ELEM[d.el].n} 속성</p><small>왼쪽 평소 · 오른쪽 변신</small></div>
    <div>${isNew?`<h3>모양 고르기</h3><div class="shapes">${DINOS.map(x=>`<button class="shp ${x.id===st.base?'on':''}" data-b="${x.id}" aria-label="${esc(x.sp)}">${spr(x.id)}</button>`).join('')}</div><p class="hint">모양에 따라 속성과 스킬 카드가 정해져요. 직접 만든 공룡은 C급이지만 유대 10으로 시작해요.</p>`:''}
     <h3><label for="nk">이름</label></h3><input id="nk" class="inp" maxlength="8" value="${esc(st.nick)}" placeholder="${isNew?'이름을 지어주세요':esc(d.name)}">
     ${[['c','몸 색'],['b','배 색'],['a','무늬 색']].map(([k,l])=>`<h3>${l}</h3><div class="sw">${SWATCH.map(s=>`<button class="swc ${st.col[k]===s?'on':''}" data-c="${k}" data-v="${s}" style="background:${s}" aria-label="${l} ${s}"></button>`).join('')}</div>`).join('')}
     <h3>액세서리</h3><div class="opts">${Object.entries(ACC).map(([k,v])=>`<button class="opt ${st.acc===k?'on':''}" data-acc="${k}">${v}</button>`).join('')}</div>
     <h3>성격</h3><div class="opts">${Object.entries(PERS).map(([k,v])=>`<button class="opt ${st.pers===k?'on':''}" data-pers="${k}">${v.n}<small>${v.d}</small></button>`).join('')}</div>
     <div class="row"><button class="btn" id="dflt">원래 색으로</button><button class="big" id="sv">${isNew?'부화시키기!':'저장'}</button><button class="btn" id="bk">취소</button></div></div></div></div>`);
   const keep=()=>{st.nick=$('#nk').value.trim()};
   document.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{keep();st.base=b.dataset.b;st.col=Object.assign({},DINO[st.base].col);SFX.sel();draw()});
   document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{keep();st.col[b.dataset.c]=b.dataset.v;SFX.sel();draw()});
   document.querySelectorAll('[data-acc]').forEach(b=>b.onclick=()=>{keep();st.acc=b.dataset.acc;SFX.sel();draw()});
   document.querySelectorAll('[data-pers]').forEach(b=>b.onclick=()=>{keep();st.pers=b.dataset.pers;SFX.sel();draw()});
   $('#dflt').onclick=()=>{keep();st.col=Object.assign({},DINO[st.base].col);SFX.sel();draw()};$('#bk').onclick=()=>{SFX.ok();back()};
   $('#sv').onclick=async()=>{const nick=$('#nk').value.trim();
     if(isNew){if(!nick){$('#nk').classList.add('bad');$('#nk').focus();return}const pl=player(name);if(!pl.eggs||mine(name).length>=MAX_OWN)return back();
       const id='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
       db.chars[id]={id,base:st.base,owner:name,nick,col:st.col,acc:st.acc,pers:st.pers,bond:10,custom:true,battles:0,wins:0};pl.eggs--;save();
       $('#sv').disabled=true;const pv=$('#pv');pv.innerHTML=`<img class="spr lg egg shake" src="${eggURL()}" alt=""><p>두근두근…</p>`;SFX.crack();await sleep(500);SFX.crack();await sleep(500);SFX.pop();
       pv.innerHTML=`<img class="spr lg pop" src="${sprURL({base:st.base,col:st.col,acc:st.acc},false)}" alt=""><p><b>${esc(nick)}</b> 탄생! 유대 10으로 시작해요</p>`;await sleep(1500);back()}
     else{Object.assign(ch,{nick,col:st.col,acc:st.acc,pers:st.pers});save();SFX.ok();back()}}};draw()}

// ---------- 고르기 ----------
function curtain(i,next,what){if(GM.cpu&&i===1)return next();
  M(`<div class="panel curtain" style="--pc:${PC[i]}"><h2><b>${esc(GM.names[i])}</b> 차례!</h2><p>${what}<br>${esc(GM.names[1-i])}은(는) 잠깐 화면을 보지 마세요.</p><button class="big" id="ok">준비됐어요</button></div>`);
  $('#ok').onclick=()=>{SFX.ok();next()};$('#ok').focus()}
function cpuPick(){const w=wildBase(),ids=w.map(c=>c.id);
  if(ids.includes('raptor')&&ids.includes('ptera')&&Math.random()<.3)return{fusion:true,id:'FUSION',base:'storm',col:null,acc:'none',pers:'none',bond:0,parts:[db.chars.raptor,db.chars.ptera]};
  if(w.length)return pick(w);const b=pick(DINOS);
  return{id:'tmp',base:b.id,owner:null,nick:'야생'+b.name,col:{c:pick(SWATCH),b:'#fff4dc',a:pick(SWATCH)},acc:'none',pers:pick(Object.keys(PERS)),bond:0,custom:true,temp:true}}
function select(i){if(GM.cpu&&i===1){GM.ch[1]=cpuPick();return mapSel()}
  const name=GM.names[i];
  curtain(i,()=>{const own=()=>{const m=mine(name),fu=fusionOf(name);return fu?[fu,...m]:m};
   if(!own().length){const pl=player(name);if(!pl.eggs){pl.eggs=1;save()}return maker(name,null,()=>select(i))}
   let cur=own().find(c=>c.id===GM.pick[i])?GM.pick[i]:own()[0].id;
   const draw=()=>{const list=own(),c=list.find(x=>x.id===cur)||list[0],d=DINO[c.base],g=cgrade(c),gm=GRADE[g].m,b=c.bond||0;
    M(`<div class="panel sel" style="--pc:${PC[i]}"><h2><b>${esc(name)}</b>: 대결에 나갈 공룡을 골라요</h2>
     <div class="selw"><div><div class="grid">${list.map(x=>`<button class="pick ${x.fusion?'fus':''}" data-id="${x.id}">${charCard(x,{on:x.id===c.id})}</button>`).join('')}</div>
      <div class="row"><button class="btn sm" id="rm">내 공룡 방 (꾸미기 · 알)</button></div></div>
     <div class="det" style="--gc:${GRADE[g].c}">${spr(clook(c),true,'lg')}<h3>${grB(g)} ${esc(cname(c))} <small>${esc(d.sp)}</small> <span class="chip" style="--c:${ELEM[d.el].c}">${ELEM[d.el].n}</span></h3>
      ${c.fusion?'<p class="pas fusp">번개발과 푸딩이 합체한 S급! 지면 두 마리 모두 상대에게 갈 수 있어요.</p>':''}
      <div class="stats">${[['체력',d.hp*gm,210],['공격',d.atk*gm,19],['방어',d.def*gm,17],['속도',d.spd,14]].map(([n,v,mx])=>`<div><span>${n}</span><i><em style="width:${Math.min(100,v/mx*100)}%"></em></i><b>${Math.round(v)}</b></div>`).join('')}</div>
      <p class="pas"><b>특성 · ${esc(d.pas.n)}</b> ${esc(d.pas.d)}${c.pers&&c.pers!=='none'?`<br><b>성격 · ${PERS[c.pers].n}</b> ${PERS[c.pers].d}`:''}</p>
      <div class="bondbox"><b>유대 ${hearts(b)} ${bondName(b)} (${b})</b><div class="bondbar"><i style="width:${b}%"></i></div><small>${bondPerks(b).join(' · ')}</small></div>
      <h3>스킬 카드</h3><div class="cards4">${d.sk.map(s=>`<div class="${cardCls(s)} mini" style="${cardSty(s,d.el)}">${cardBody(s,d.el)}</div>`).join('')}</div>
      <button class="big" id="ok">${esc(cname(c))}(으)로 결정!</button></div></div></div>`);
    document.querySelectorAll('.pick').forEach(b=>b.onclick=()=>{cur=b.dataset.id;SFX.sel();draw()});
    $('#rm').onclick=()=>{SFX.ok();room(name,()=>select(i))};
    $('#ok').onclick=()=>{GM.pick[i]=c.id;GM.ch[i]=c;SFX.ok();i===0?select(1):mapSel()}};draw()},'공룡을 골라요.')}

function mapSel(){let cur=GM.map||pick(MAPS).id;
  const draw=()=>{M(`<div class="panel maps"><h2>싸울 장소를 골라요</h2><p class="hint">맵과 같은 속성의 공룡은 스킬 위력 +15%</p>
   <div class="mgrid">${MAPS.map(m=>`<button class="mcard ${m.id===cur?'on':''}" data-id="${m.id}"><img src="${URLC['m'+m.id]||(URLC['m'+m.id]=mapBg(m).toDataURL())}" alt=""><b>${esc(m.n)}</b><span class="chip" style="--c:${ELEM[m.el].c}">${ELEM[m.el].n}</span></button>`).join('')}</div>
   <div class="row"><button class="btn" id="rnd">랜덤!</button><button class="big" id="ok">여기서 싸우자!</button></div></div>`);
   document.querySelectorAll('.mcard').forEach(b=>b.onclick=()=>{cur=b.dataset.id;MAPNOW=MAP[cur];SFX.sel();draw()});
   $('#rnd').onclick=()=>{cur=pick(MAPS).id;MAPNOW=MAP[cur];SFX.sel();draw()};
   $('#ok').onclick=()=>{GM.map=cur;MAPNOW=MAP[cur];SFX.ok();prep(0)}};MAPNOW=MAP[cur];draw()}

let prepTimer;
function prep(i){clearInterval(prepTimer);const ch=GM.ch[i],d=DINO[ch.base];
  if(GM.cpu&&i===1){GM.prep[1]={skills:[...shuffle([0,1,2]).slice(0,2),3].sort(),items:shuffle(ITEMS.map(x=>x.id)).slice(0,2)};return battle()}
  curtain(i,()=>{let sel=[0,1,3],its=[],left=40;
   const done=()=>{clearInterval(prepTimer);while(sel.length<3)sel.push([0,1,2,3].find(k=>!sel.includes(k)));GM.prep[i]={skills:sel.slice().sort(),items:its.slice()};SFX.ok();i===0?prep(1):battle()};
   const draw=()=>{M(`<div class="panel prep" style="--pc:${PC[i]}"><h2><b>${esc(GM.names[i])}</b>의 준비 시간 <span class="timer" id="tm">${left}</span></h2>
    <div class="tbar"><i id="tb" style="width:${left/40*100}%"></i></div>
    <div class="prepw"><div class="pv">${spr(clook(ch),!!ch.fusion,'lg')}<div class="pits">${its.map(id=>`<img src="${iconURL(id)}" alt="">`).join('')}</div><p>${esc(cname(ch))} · 싸움이 시작되면 ${ch.fusion?'합체 후 ':''}변신해요!</p></div>
    <div><h3>스킬 카드 3장 챙기기 <small>${sel.length}/3</small></h3><div class="cards4 pk">${d.sk.map((s,k)=>`<button class="${cardCls(s)} mini ${sel.includes(k)?'on':'off'}" data-s="${k}" style="${cardSty(s,d.el)}">${cardBody(s,d.el,sel.includes(k)?'챙김!':'눌러서 챙기기')}</button>`).join('')}</div>
    <h3>강화 아이템 <small>${its.length}/2</small></h3><div class="pk it">${ITEMS.map(t=>`<button class="pc ${its.includes(t.id)?'on':''}" data-t="${t.id}"><img src="${iconURL(t.id)}" alt=""><b>${esc(t.n)}</b><small>${esc(t.d)}</small></button>`).join('')}</div>
    <button class="big" id="ok" ${sel.length===3?'':'disabled'}>준비 완료!</button></div></div></div>`);
    document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const k=+b.dataset.s;if(sel.includes(k))sel=sel.filter(x=>x!==k);else if(sel.length<3)sel.push(k);else{sel.shift();sel.push(k)}SFX.sel();draw()});
    document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;if(its.includes(k))its=its.filter(x=>x!==k);else{if(its.length>=2)its.shift();its.push(k)}SFX.sel();draw()});
    $('#ok').onclick=done};
   draw();prepTimer=setInterval(()=>{left--;const t=$('#tm'),b=$('#tb');if(t){t.textContent=left;b.style.width=(left/40*100)+'%';t.classList.toggle('hurry',left<=10)}if(left<=0)done()},1000)},'준비 시간이에요. 스킬 카드와 아이템을 몰래 골라요.')}

// ---------- 결과 ----------
function result(w,l){showMenu(true);
  const bondMsg=[];[w,l].forEach(f=>{if(f.cpu)return;parts(f.ch).forEach(c=>{if(c.temp)return;c.battles=(c.battles||0)+1;if(f===w)c.wins=(c.wins||0)+1;const add=f===w?12:5;c.bond=Math.min(100,(c.bond||0)+add);bondMsg.push(`${esc(cname(c))} 유대 +${add} (${bondName(c.bond)})`)})});save();
  const lc=parts(l.ch),lname=cname(l.ch);
  const fin=msg=>{M(`<div class="panel res" style="--pc:${PC[w.p]}"><h2><b>${esc(w.name)}</b> 승리!</h2><div class="duo">${spr(w.look,true,'lg hop')}<span>VS</span>${spr(l.look,false,'lg sad')}</div><p class="msg">${msg}</p>
    ${bondMsg.length?`<p class="bondmsg">${bondMsg.join('<br>')}</p>`:''}<div class="row"><button class="big" id="again">다시 대결!</button><button class="btn" id="home">처음으로</button></div></div>`);
    $('#again').onclick=()=>{SFX.ok();GM.prep=[null,null];select(0)};$('#home').onclick=()=>{SFX.ok();title()}};
  const loserCheck=()=>{if(l.cpu)return'';const pl=player(l.name);if(!mine(l.name).length&&!pl.eggs){pl.eggs=1;return`<br>${esc(l.name)}에게 새 알이 생겼어요! 내 공룡 방에서 부화시켜요.`}return''};
  const take=yes=>{let msg;
    if(yes){lc.forEach(c=>{if(c.temp){const id='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);const nc=Object.assign({},c,{id});delete nc.temp;db.chars[id]=nc;c=nc}
        if(w.cpu){if(c.custom)delete db.chars[c.id];else{c.owner=null;c.bond=0}}else{c.owner=w.name;c.bond=0}});
      msg=w.cpu?`CPU가 ${esc(lname)}를 데려갔어요. 야생으로 돌아갔어요…`:`${esc(w.name)}이(가) <b>${esc(lname)}</b>${lc.length>1?'(번개발+푸딩)':''}를 데려갔어요! 새 주인과 유대 0부터 시작해요.`}
    else{if(!w.cpu){const p=player(w.name);p.eggs=(p.eggs||0)+1}msg=w.cpu?`CPU는 ${esc(lname)}를 보내주었어요.`:`${esc(w.name)}은(는) ${esc(lname)}를 보내주고 <b>알 1개</b>를 받았어요!`}
    msg+=loserCheck();save();SFX.ok();fin(msg)};
  if(w.cpu){M(`<div class="panel res"><h2>CPU 승리!</h2><p class="msg">CPU가 ${esc(lname)}를 데려갈지 고민 중…</p></div>`);setTimeout(()=>take(Math.random()<.5),1300);return}
  const full=mine(w.name).length+lc.length>MAX_OWN;
  M(`<div class="panel res" style="--pc:${PC[w.p]}"><h2><b>${esc(w.name)}</b> 승리!</h2><div class="duo">${spr(w.look,true,'lg hop')}<span>VS</span>${spr(l.look,false,'lg sad')}</div>
   <p class="msg">${l.cpu?'야생':esc(l.name)+'의'} <b>${esc(lname)}</b>${lc.length>1?' (번개발+푸딩 두 마리)':''}를 데려갈까요?<br><small>공룡은 한 주인만 가질 수 있어요. 데려가면 ${l.cpu?'야생에서':'상대에게서'} 사라지고, 유대는 0부터 다시 쌓아요. 보내주면 알 1개를 받아요.</small>${full?`<br><small>방이 꽉 찼어요 (최대 ${MAX_OWN}마리)</small>`:''}</p>
   <div class="row"><button class="big" id="y" ${full?'disabled':''}>데려가기</button><button class="btn" id="n">보내주고 알 받기</button></div></div>`);
  $('#y').onclick=()=>take(true);$('#n').onclick=()=>take(false)}

intro();
