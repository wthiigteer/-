// ===== 공룡 대결: 게임 (저장 · 전투) =====
const FONT='"Galmuri11","Galmuri9","DungGeunMo",monospace';
const $=s=>document.querySelector(s);
const cv=$('#cv'),cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;
const PC=['#3fae5a','#f2b705'];
let T=0,MAPNOW=MAPS[1],F=[],INTRO=null,GM={mode:'duel',size:1,team:[[],[]],ctl:{},ch:{},prep:{},pick:{},map:null,order:[],npcSel:'',allySel:''};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
// 한국어 조사 자동 맞춤: '첨벙이이(가)' → '첨벙이가'
const josa=s=>String(s).replace(/([가-힣A-Za-z0-9])((?:<\/b>)?)(이\(가\)|을\(를\)|은\(는\)|와\(과\)|\(으\)로)/g,(m,ch,tag,j)=>{const c=ch.charCodeAt(0)-0xAC00,hg=c>=0&&c<11172,fin=hg?c%28:/[013678]/.test(ch)?1:0;
  const r={'이(가)':fin?'이':'가','을(를)':fin?'을':'를','은(는)':fin?'은':'는','와(과)':fin?'과':'와','(으)로':fin&&fin!==8?'으로':'로'};return ch+tag+r[j]});
const uid=()=>'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

// ---------- 저장: 한 캐릭터 = 한 주인 ----------
const DBK='dinoDuel3',BK='dinoDuelBattle';
const NPCS=[
 ['꼬마 대장 루루','동네 공룡 대장! 지는 걸 제일 싫어해요',{k:'p',i:0}],
 ['보랏빛 리나','보라 리본을 단 조용한 소녀. 그림자 공룡을 아껴요',{k:'p',i:1}],
 ['탐험가 하늘','지도 한 장 들고 온 세상을 누비는 탐험가',{k:'p',i:2}],
 ['아이돌 별님','무대 위에서 공룡과 함께 노래해요',{k:'p',i:3}],
 ['그림자 닌자 카게','밤에만 나타나는 조용한 트레이너',{k:'p',i:4}],
 ['바다소녀 미오','파도랑 같이 자란 바닷가 소녀',{k:'p',i:5}],
 ['공룡박사 모모','공룡이라면 뭐든 아는 꼬마 박사',{k:'p',i:6}],
 ['번개 소녀 빵빵','번개처럼 빠른 걸 좋아하는 소녀',{k:'p',i:7}],
 ['화석 사냥꾼 도치','협곡에서 화석을 캐다 공룡 친구를 만났대요',{k:'p',i:8}],
 ['벚꽃 소녀 하루','꽃밭에서 공룡과 낮잠 자는 걸 좋아해요',{k:'p',i:9}]];
// 최종 보스: 달의 여왕 → 숨은 보스: 별의 왕
const BOSS='달의 여왕 셀레나',BOSS2='별의 왕 노바',BOSSES=[[BOSS,'달빛 아래 공룡들을 다스리는 여왕',{k:'p',i:10}],[BOSS2,'별바다를 다스리는 여왕의 짝, 숨은 최종 보스',{k:'p',i:11}]];
const NPCLOOK=Object.fromEntries([...NPCS,...BOSSES].map(x=>[x[0],x[2]]));
// 트레이너 대사: [시작, 파이널, 이김, 짐]
const LINES={'꼬마 대장 루루':['좋아, 한판 붙자!','이걸로 끝낼게!','내가 이겼다!','아, 졌다… 다음엔 안 져!'],
 '보랏빛 리나':['…시작할게.','이걸로 끝이야.','…내가 이겼네.','…졌네. 다음엔 잘할게.'],
 '탐험가 하늘':['재밌겠다. 가 보자!','여기서 결판내자!','좋았어, 이겼다!','길을 잘못 들었나 봐.'],
 '아이돌 별님':['잘 부탁해! 재밌게 하자.','이번 한 방, 잘 봐!','이겼다! 고마워.','아쉽다… 다음엔 꼭!'],
 '그림자 닌자 카게':['…간다.','…끝내겠다.','…내가 이겼군.','…더 수련해야겠군.'],
 '바다소녀 미오':['파도처럼 밀고 갈게!','지금이야!','이겼다!','아쉽다… 다시 하자!'],
 '공룡박사 모모':['상성은 다 알아 뒀어.','계산대로면 이걸로 끝!','예상대로야.','이상하네… 다시 연구해야지.'],
 '번개 소녀 빵빵':['빨리 끝내자!','한 방에 간다!','내가 더 빨랐지!','너무 빨리 끝났어…'],
 '화석 사냥꾼 도치':['버티기라면 자신 있어.','이걸로 끝내 주지!','버티면 이기는 거야.','내가 밀렸군.'],
 '벚꽃 소녀 하루':['살살 해 줘~','이번엔 진심이야!','헤헤, 이겼다!','아, 졌다…'],
 [BOSS]:['여기까지 왔구나. 시작하자.','이걸로 정리할게.','아직은 내가 한 수 위야.','잘 싸웠어. 인정할게.'],
 [BOSS2]:['여왕을 이겼다고? 상대해 주지.','이걸로 끝이다.','아직 멀었다.','강하군. 내가 졌다.']};
const PLINES=[['가자!','잘 부탁해!','이번엔 이긴다!'],['지금이야!','이걸로 끝내자!'],['이겼다!','잘했어!'],['아깝다… 다음엔 이길게.','괜찮아, 다시 하자.']];
const lineOf=(n,i)=>(LINES[n]&&LINES[n][i])||pick(PLINES[i]);
const NPCN=NPCS.map(x=>x[0]);
const VPRE=['얼룩','반짝','몽글','털복','꼬마','별빛','바람','솜사탕','방울','콩떡','보들','말랑'];
function ensureBase(d){DINOS.forEach(x=>{if(!d.chars[x.id])d.chars[x.id]={id:x.id,base:x.id,owner:null,nick:'',col:null,acc:'none',pers:'none',bond:0,custom:false,battles:0,wins:0}})}
const freshDB=()=>({v:3,chars:{},players:{},last:['','']});
const freeBase=d=>DINOS.filter(x=>!x.explore&&!d.chars[x.id].owner);
// 같은 종이지만 색·이름·성격이 다른 '변종' 공룡 (등급은 정해서 만듦)
function makeVariant(grade,owner,bond=0,sp){const pool=DINOS.filter(x=>!x.explore&&x.grade===grade);sp=sp||pick(pool.length?pool:DINOS.filter(x=>!x.explore));
  return{id:uid(),base:sp.id,owner,nick:pick(VPRE)+sp.name,col:{c:pick(SWATCH),b:pick(['#fff4dc','#ffffff','#fff0f5','#eaffd8','#e8f6ff']),a:pick(SWATCH)},
   acc:Math.random()<.4?pick(Object.keys(ACC).slice(1)):'none',pers:pick(Object.keys(PERS)),bond,custom:true,variant:true,grade,battles:0,wins:0}}
const addVariant=(d,grade,owner,bond)=>{const c=makeVariant(grade,owner,bond);d.chars[c.id]=c;return c};
// 새 플레이어: 모두 같은 균형(A1 B2 C2)으로 5마리
function giveStarter(d,n){const got=[];STARTER.forEach(gr=>{const has=id=>got.some(c=>c.base===id);
  const pool=freeBase(d).filter(x=>x.grade===gr&&!(x.id==='raptor'&&has('ptera'))&&!(x.id==='ptera'&&has('raptor')));
  let c;if(pool.length){c=d.chars[pick(pool).id];c.owner=n;c.bond=5}else c=addVariant(d,gr,n,5);got.push(c)});return got}
function initNPC(d){Object.keys(d.players).forEach(n=>{if(d.players[n].boss&&!BOSSES.some(b=>b[0]===n))delete d.players[n]});BOSSES.forEach(([n,desc])=>{if(!d.players[n])d.players[n]={npc:true,boss:true,desc}});
  Object.keys(d.players).forEach(n=>{const p=d.players[n];if(!p.npc||p.boss||NPCS.some(x=>x[0]===n))return;
  Object.values(d.chars).forEach(c=>{if(c.owner===n){if(c.variant)delete d.chars[c.id];else{c.owner=null;c.bond=0}}});delete d.players[n];
  Object.values(d.players).forEach(q=>{if(q.met)q.met=q.met.filter(x=>x!==n);if(q.ally)q.ally=q.ally.filter(x=>x!==n)})});
  NPCS.forEach(([n,desc])=>{if(d.players[n]){d.players[n].desc=desc;return}d.players[n]={npc:true,desc};
  const pool=freeBase(d).filter(x=>x.grade==='B'&&x.id!=='raptor'&&x.id!=='ptera');if(pool.length){const c=d.chars[pick(pool).id];c.owner=n;c.bond=20}
  addVariant(d,pick(['B','C']),n,20);addVariant(d,pick(['A','B','C']),n,20)});d.npcInit=true}
const hashS=t=>[...String(t)].reduce((a,c)=>(a*31+c.charCodeAt(0))%2147483646,7)+1;
const ownerLook=n=>!n?null:NPCLOOK[n]||(db.players[n]&&db.players[n].av)||{k:'p',i:hashS(n)%10};
function fixDB(d){d.chars=d.chars||{};d.players=d.players||{};d.last=d.last||['',''];d.v=3;ensureBase(d);
  Object.values(d.players).forEach(p=>{if(p.npc)return;p.met=p.met||[];p.ally=p.ally||[];p.coin=p.coin==null?100:p.coin;p.inv=p.inv||{};p.cos=p.cos||[];p.exp=p.exp||0;p.snack=p.snack||0;if(!p.av)p.av=null;
  p.badge=p.badge||0;p.dexs=p.dexs||[];p.dexr=p.dexr||[];p.aff=p.aff||{};p.affr=p.affr||{};p.rec=Object.assign({w:0,l:0,cur:0,best:0,fin:0,ko:0},p.rec||{});p.furn=p.furn||[];p.deco=Object.assign({wall:'w0',floor:'f0',items:[]},p.deco||{})});d.music=d.music!==false;initNPC(d);return d}
function loadDB(){let d=null;try{d=JSON.parse(localStorage.getItem(DBK))}catch(e){}
  if(!d||!d.chars){let o=null;try{o=JSON.parse(localStorage.getItem('dinoDuel2'))}catch(e){}d=o&&o.chars?o:freshDB()}
  return fixDB(d)}
let db=loadDB();
const save=()=>{try{localStorage.setItem(DBK,JSON.stringify(db))}catch(e){}};save();
const mine=n=>Object.values(db.chars).filter(c=>c.owner===n);
const isNPC=n=>!!(db.players[n]&&db.players[n].npc);
function player(n){if(!db.players[n]){db.players[n]={eggs:0,met:[],ally:[],coin:100,inv:{},cos:[],exp:0,snack:0};giveStarter(db,n);fixDB(db);save()}return db.players[n]}
// 탐험 레벨: 탐험·승리로 경험치가 쌓이면 높은 등급 공룡이 나타나기 시작해요
const lvOf=p=>Math.min(5,1+Math.floor((p.exp||0)/6));
const ownsCos=(p,k)=>k==='none'||(COS[k]&&COS[k].free)||(p.cos||[]).includes(k);
const cname=c=>c.fusion?(c.nick||FUSION.name):(c.nick||DINO[c.base].name);
// 공룡 레벨: 대결로 경험치를 얻어요. Lv.10 · Lv.20에 진화 단계가 올라 무늬가 바뀌고 몸이 커져요
const LVMAX=30,xpNeed=l=>10+l*5,stageOf=l=>(l|0)>=20?2:(l|0)>=10?1:0,STN2=['','성장','완전체'];
const clv=c=>c.fusion&&c.parts&&!c.temp?Math.max(1,Math.round(c.parts.reduce((a,x)=>a+(x.lv||1),0)/c.parts.length)):c.lv||1;
function giveXP(c,n){if(c.temp)return null;c.lv=c.lv||1;c.xp=(c.xp||0)+n;const s0=stageOf(c.lv),l0=c.lv;while(c.lv<LVMAX&&c.xp>=xpNeed(c.lv)){c.xp-=xpNeed(c.lv);c.lv++}if(c.lv>=LVMAX)c.xp=0;
  return c.lv>l0?{from:l0,to:c.lv,evo:stageOf(c.lv)>s0}:null}
const cgrade=c=>c.fusion?'S':c.grade||(c.custom?'C':DINO[c.base].grade);
const clook=c=>({base:c.base,col:c.col,acc:c.acc||'none',cos:c.cos||'none',st:stageOf(clv(c))});
const parts=c=>c.fusion?c.parts:[c];
function fusionOf(n){const r=db.chars.raptor,p=db.chars.ptera;if(!n||r.owner!==n||p.owner!==n)return null;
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
 crack:()=>{noise(.08,.25,0,4000);tone(900,.05,'square',.03)},pop:()=>[660,880,1320].forEach((f,i)=>tone(f,.12,'triangle',.07,1,i*.08)),love:()=>[784,988,1175].forEach((f,i)=>tone(f,.1,'triangle',.05,1,i*.07)),
 pad:i=>tone([523,659,784,988][i],.22,'triangle',.07),step:()=>tone(180,.05,'triangle',.03)};
$('#mute').onclick=()=>{muted=!muted;if(muted)bgmStop();else setTimeout(()=>bgm(),50);$('#mute').textContent=muted?'소리 꺼짐':'소리 켜짐';$('#mute').setAttribute('aria-pressed',muted)};

// ---------- 전투원 ----------
// 특성(m)은 데이터로: hp atk def spd crit dodge regen en enTurn life thorn taken low veil basic ult skEn skHeal resist shield critX heal bpow dotX
const MAXSK=3;
function mkF(p,ch,name,prep,cpu,lvO){const d=DINO[ch.base],m=d.pas.m||{},gm=GRADE[cgrade(ch)].m,bond=ch.bond||0,adv=mapAdv(GM.map,d.el),lv=lvO||clv(ch),lm=1+(lv-1)*.012,look=clook(ch);look.st=stageOf(lv);
  const f={p,d,m,ch,name,cpu,lv,cn:cname(ch),grade:cgrade(ch),look,own:name?ownerLook(name):null,evo:false,x:p?340:140,face:p?-1:1,ox:0,oy:0,sc:1,size:(d.size||1)*(1+look.st*.07)*(ch.big||1),rot:0,alpha:1,flash:0,
   maxHp:Math.round((d.hp*gm+(m.hp||0))*lm),atk:d.atk*gm*(1+(m.atk||0)),def:d.def*gm*(1+(m.def||0))*(adv<0?.9:1),spd:d.spd+(m.spd||0),crit:.08+(m.crit||0),dodge:m.dodge||0,
   en:m.en||0,regen:m.regen||0,skMul:1,st:{},used:[],armed:false,items:(prep&&prep.items||[]).slice(),veil:!!m.veil,ccImm:0,ko:false,adv,
   bond,endure:bond>=50,endured:false,finMul:bond>=80?1.45:1.3};
  f.hp=f.maxHp;if(d.fly&&GM.map==='sky')f.dodge+=.1;
  (PERS[ch.pers]||PERS.none).ap(f);f.atk*=(1+bond/1000)*lm;f.def*=(1+bond/1000)*lm;f.en+=Math.floor(bond/5);
  if(m.shield)f.st.shield=m.shield;f.items.forEach(i=>ITEM[i].ap(f));(prep&&prep.pitems||[]).forEach(i=>{PITEM[i].ap(f);f.items.push(i)});f.en=Math.min(100,f.en);return f}
// 팀 만들기: 1:1 또는 2:2 (한 주인당 공룡 하나)
const POS={1:[[140],[340]],2:[[180,92],[300,388]]};
// 컴퓨터 공룡은 내 공룡 레벨에 맞춰 조금 따라와요 (스토리는 정해진 레벨)
const lvAssist=(n,ch)=>{if(GM.ctl[n]!=='c'||ch.temp)return 0;const hl=Math.max(1,...GM.team.flat().filter(x=>GM.ctl[x]==='h'&&GM.ch[x]).map(x=>clv(GM.ch[x])));return Math.max(clv(ch),hl-2)};
function makeFighters(){F=[];GM.team.forEach((tm,p)=>tm.forEach((n,slot)=>{const f=mkF(p,GM.ch[n],n,GM.prep[n],GM.ctl[n]==='c',lvAssist(n,GM.ch[n]));f.slot=slot;f.x=POS[GM.size][p][slot];F.push(f)}));F.forEach((f,k)=>f.k=k);F.forEach(underdogF);return F}
// 도전자 보너스: 등급·레벨이 낮은 공룡은 능력치를 보정받고, 위기 때 '역전 찬스'가 와요
const GSTEP={C:0,B:1,A:2,S:3},powOf=f=>GRADE[f.grade].m*(1+(f.lv-1)*.012);
function underdogF(f){const fo=F.filter(x=>x.p!==f.p);if(!fo.length||f.under!=null)return;const top=Math.max(...fo.map(powOf)),r=top/powOf(f),gap=Math.max(...fo.map(x=>GSTEP[x.grade]))-GSTEP[f.grade];f.under=0;
  if(r<1.03&&gap<=0)return;const k=1+Math.max(0,r-1)*.7+Math.max(0,gap)*.04;f.atk*=k;f.def*=k;f.maxHp=Math.round(f.maxHp*(1+Math.max(0,r-1)*.5));f.hp=f.maxHp;
  f.en=Math.min(100,f.en+10*Math.max(1,gap));f.crit+=.03*Math.max(1,gap);f.under=Math.max(1,gap)}
const foes=f=>F.filter(x=>x.p!==f.p&&x.hp>0);
const teamR=p=>{const t=F.filter(x=>x.p===p);return t.reduce((a,x)=>a+Math.max(0,x.hp),0)/t.reduce((a,x)=>a+x.maxHp,0)};
const ultCost=f=>f.m.ult||100;
const canUse=(f,i)=>!f.used.includes(i)&&f.used.length<MAXSK&&(!f.d.sk[i].ult||f.en>=ultCost(f));
const lastNext=f=>f.armed||f.used.length===MAXSK-1;

// ---------- 메인 루프 ----------
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;F.forEach(f=>{if(f.cheer>0&&f.cheer<50)f.cheer-=dt;if(f.say)f.say.life-=dt});
  MAPNOW.amb(dt);if(INBATTLE)wxFx(dt);updateFx(dt);for(const f of F){if(f.flash>0)f.flash-=dt;statusFx(f,dt)}render();requestAnimationFrame(loop)}
function statusFx(f,dt){if(f.ko)return;const x=f.x+f.ox,y=cy(f);
  if(f.st.burn&&Math.random()<dt*14)part({x:x+rnd(-20,20),y:y+rnd(-10,30),vy:-rnd(20,50),life:.6,col:pick(['#ff6a1f','#ffb02e']),sz:2});
  if(f.st.poison&&Math.random()<dt*8)part({x:x+rnd(-20,20),y:y+rnd(-10,30),vy:-rnd(10,30),life:.8,col:'#c05cff',shape:'ring',sz:2});
  if(f.evo&&Math.random()<dt*(f.en>=ultCost(f)?26:7))part({x:x+rnd(-30,30),y:FEET-rnd(0,10)-(f.d.fly?18:0),vy:-rnd(20,60),life:.7,col:pick([ELEM[f.d.el].c,'#ffffff']),sz:f.en>=ultCost(f)?3:2,layer:0})}
function drawF(c,f){const s=sprite(f.look,f.evo),fly=f.d.fly?18+Math.sin(T*3+f.p)*3:0,z=f.size||1;
  const bob=f.ko?0:Math.round(Math.sin(T*4+f.p*2)*1.2);const x=Math.round(f.x+f.ox),y=Math.round(FEET+f.oy-fly+bob);
  c.globalAlpha=.3*f.alpha;c.fillStyle='#000';c.beginPath();c.ellipse(f.x+f.ox,FEET+2,26*f.sc*z,5,0,0,7);c.fill();
  c.save();c.globalAlpha=f.alpha;c.translate(x,y);c.rotate(f.rot);c.scale(f.face*f.sc*z,f.sc*z);
  if(f.evo&&!f.ko){c.globalAlpha=f.alpha*(.25+.1*Math.sin(T*6));const ac=f.grade==='S'?['#ff5fd2','#ffe066','#7df9ff','#9dff7a'][Math.floor(T*6)%4]:ELEM[f.d.el].c;c.drawImage(tint(f.look,true,ac),-47,SY-3,94,94);c.globalAlpha=f.alpha}
  c.drawImage(s.img,-44,SY,88,88);
  if(f.flash>0){c.globalAlpha=Math.min(1,f.flash*8);c.drawImage(s.white,-44,SY,88,88)}
  c.restore();if(f.ko)return;
  if(f.st.freeze){c.globalAlpha=.55;c.fillStyle='#bff0ff';c.fillRect(x-40,y-70,80,70);c.fillStyle='#ffffff';c.fillRect(x-36,y-66,4,50);c.globalAlpha=1}
  if(f.st.stun){for(let i=0;i<3;i++){const a=T*5+i*2.1;star(c,Math.round(x+Math.cos(a)*16),Math.round(y-74+Math.sin(a)*4),'#ffe066',2)}}
  if(f.st.shield>0){c.globalAlpha=.25+.1*Math.sin(T*5);c.strokeStyle='#bfe3ff';c.lineWidth=2;c.beginPath();c.ellipse(x,y-34,44,42,0,0,7);c.stroke();c.globalAlpha=1}}
// 소유자는 자기 공룡 뒤쪽, 무대 가장자리에 서서 응원해요
function drawOwners(c){F.forEach(f=>{if(!f.own)return;const s=f.slot||0,x=f.trip?f.x-38:f.p?W-28-s*36:28+s*36,hop=f.trip?Math.abs(Math.sin(T*7))*3:f.cheer>0?Math.abs(Math.sin(T*14))*6:Math.sin(T*2+f.p+s)*1;
  c.globalAlpha=.3;c.fillStyle='#000';c.beginPath();c.ellipse(x,FEET+1,16,4,0,0,7);c.fill();c.globalAlpha=f.ko?.55:1;
  const pic=f.own.k==='p',lost=f.ko&&!F.some(o=>o.p===f.p&&!o.ko),r=f.trip?'walk':f.cheer>=50?'cheer':lost?'down':f.cheer>0?'act':'idle';
  let im=ownerPose(f.own,r,f.trip?(T*5|0):0);if(pic&&!(im.complete&&im.naturalWidth))im=ownerCanvas(f.own);
  const k=pic?((f.own.i|0)>=10?90:76)/150:1.5,w=pic?(im.naturalWidth||im.width)*k:48,h=pic?(im.naturalHeight||im.height)*k:66,fade=lost&&!TPOSE[(f.own.i|0)%TRALL].down;
  c.globalAlpha=f.ko&&(fade||!pic)?.55:1;c.imageSmoothingEnabled=pic;
  if(!pic||im.complete){const fl=f.p===0;c.save();c.translate(Math.round(x),0);if(fl)c.scale(-1,1);c.drawImage(im,-Math.round(w/2),Math.round(FEET+2-h-(r==='down'?0:hop)),Math.round(w),Math.round(h));c.restore()}c.imageSmoothingEnabled=false;c.globalAlpha=1})}
function render(){const c=cx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
  const z=SC.cam.z,sx=(Math.random()*2-1)*SC.shake,sy=(Math.random()*2-1)*SC.shake;
  c.setTransform(z,0,0,z,(1-z)*SC.cam.x+sx,(1-z)*SC.cam.y+sy);
  c.drawImage(mapBg(MAPNOW),0,0);MAPNOW.anim(c,T);drawParts(c,0);
  if(SC.dark>0){c.fillStyle=`rgba(${SC.darkCol},${SC.dark})`;c.fillRect(-60,-60,W+120,H+120)}
  drawFxs(c,0);if(INTRO)drawIntro(c);drawOwners(c);F.forEach(f=>drawF(c,f));drawFxs(c,1);drawParts(c,1);drawSay(c);drawTxt(c);
  c.setTransform(1,0,0,1,0,0);drawFxs(c,2);
  if(SC.flash>0){c.fillStyle=`rgba(${SC.flashCol},${Math.min(1,SC.flash)})`;c.fillRect(0,0,W,H)}}
requestAnimationFrame(loop);

// ---------- 인트로: 세 가지 중 하나가 랜덤으로 (각각 다른 공룡이 부화) ----------
const INTROS=[
 {id:'nest',map:'jungle',baby:'rex',egg:['#fff4dc','#8fd6ff','#ffb4c8','#ffd166'],sub:'정글 둥지에서 띠노가 태어났어요!'},
 {id:'star',map:'moon',baby:'cosmo',egg:['#ece6ff','#7d8bff','#ffe066','#ff9ff3'],sub:'별똥별을 타고 온 알에서 별똥이가!'},
 {id:'cloud',map:'sky',baby:'ptera',egg:['#ffffff','#8ecae6','#ffb703','#bde0fe'],sub:'구름 둥지에서 푸딩이 날아올라요!'}];
const EGGS={};
function eggCanvas(cols=INTROS[0].egg){const k=cols.join();if(EGGS[k])return EGGS[k];const g=new G(28,34);g.ell(14,18,12,15,cols[0]);g.shade();g.outline();
  [[8,12,3,2,cols[1]],[19,9,2,2,cols[2]],[17,22,3,3,cols[1]],[7,24,2,2,cols[3]],[12,5,2,1,cols[2]]].forEach(([x,y,rx,ry,col])=>g.ell(x,y,rx,ry,col,0));
  g.p(9,8,'#ffffff',0);g.p(10,7,'#ffffff',0);return EGGS[k]=g.canvas()}
function drawNest(c,id,X){
  if(id==='nest'){c.fillStyle='#8a5a32';c.fillRect(X-44,FEET-6,88,10);c.fillStyle='#b07a42';for(let i=0;i<9;i++)c.fillRect(X-42+i*10,FEET-8+(i%2)*3,12,3);c.fillStyle='#6a4022';c.fillRect(X-36,FEET+4,72,3)}
  if(id==='star'){c.fillStyle='#7a7a90';c.fillRect(X-46,FEET-2,92,8);c.fillStyle='#b0b0c2';c.fillRect(X-50,FEET-6,10,6);c.fillRect(X+40,FEET-6,10,6);c.fillStyle='#5a5a70';c.fillRect(X-38,FEET+2,76,3)}
  if(id==='cloud'){[[-34,0,12],[-14,-4,14],[10,-3,14],[32,1,11]].forEach(([dx,dy,r])=>disc(c,X+dx,FEET+dy,r,'#ffffff'));c.fillStyle='#dceefc';c.fillRect(X-44,FEET+6,88,4)}}
function drawIntro(c){const I=INTRO,e=eggCanvas(I.v.egg),X=240;
  if(I.streak>0){const k=1-I.streak;c.strokeStyle='#fff6a0';c.lineWidth=3;c.beginPath();c.moveTo(X+300*I.streak,FEET-260*I.streak-40);c.lineTo(X+300*I.streak+40,FEET-260*I.streak-80);c.stroke()}
  drawNest(c,I.v.id,X);
  if(I.baby){const b=I.baby,s=sprite(b.look,false);c.save();c.translate(X+b.ox,FEET-14+b.oy);c.scale(b.sc*(b.face||1),b.sc);c.drawImage(s.img,-44,SY,88,88);c.restore()}
  if(!I.show)return;
  if(!I.open){c.save();c.translate(X,FEET+I.ey);c.rotate(I.wob);if(I.glow){c.globalAlpha=.35+.2*Math.sin(T*8);disc(c,0,-38,40,I.v.egg[1]);c.globalAlpha=1}c.drawImage(e,-28,-72,56,68);c.strokeStyle='#2b1d3a';c.lineWidth=2;
    const cr=[[-18,-40,-10,-46],[-10,-46,-4,-38],[-4,-38,4,-47],[4,-47,10,-39],[10,-39,18,-45]];cr.slice(0,I.crack*2-1).forEach(([a,b,d,e2])=>{c.beginPath();c.moveTo(a,b);c.lineTo(d,e2);c.stroke()});c.restore()}
  else{c.drawImage(e,0,15,28,19,X-28,FEET-42,56,38);c.save();c.translate(X+I.top.x+(I.top.on?I.baby.ox:0),FEET-14+(I.top.on?I.baby.oy:0)+I.top.y);c.rotate(I.top.r);c.drawImage(e,0,0,28,15,-28,-26,56,30);c.restore()}}
async function intro(){const v=pick(INTROS);MAPNOW=MAP[v.map];F=[];showMenu(false);const io=$('#intro');io.hidden=false;io.className='';$('#isub').textContent='';
  const I=INTRO={v,wob:0,crack:0,open:false,show:v.id!=='star',ey:0,streak:0,glow:false,top:{x:0,y:-28,r:0,on:false},baby:null,skip:false};
  const end=()=>{if(I.skip)return;I.skip=true;io.hidden=true;INTRO=null;SFX.ok();title()};
  $('#iskip').onclick=end;$('#istart').onclick=end;
  const wob=async(a,n)=>{for(let i=0;i<n;i++){await tween(I,'wob',a,.07);await tween(I,'wob',-a,.1)}await tween(I,'wob',0,.07)};
  const gone=()=>I.skip;
  if(v.id==='star'){await sleep(500);I.streak=1;tone(1200,.6,'triangle',.05,.3);await tween(I,'streak',0,.7,e=>e);if(gone())return;
    I.show=true;I.ey=-6;flash(.9);shake(6);SFX.pop();burst(240,FEET-30,['#ffe066','#ffffff','#7d8bff'],40,160);I.glow=true;await tween(I,'ey',0,.3);await sleep(500)}
  else await sleep(900);
  if(gone())return;txt(240,FEET-90,'…?','#ffffff',16,1.2);await wob(.1,2);await sleep(600);if(gone())return;
  I.crack=1;SFX.crack();await wob(.18,3);await sleep(500);if(gone())return;I.crack=2;SFX.crack();await wob(.25,4);shake(4);I.crack=3;SFX.crack();await sleep(350);if(gone())return;
  I.baby={look:lookOf(v.baby),sc:0,oy:0,ox:0,face:1};I.open=true;I.glow=false;flash(.9);SFX.pop();
  burst(240,FEET-40,[v.egg[0],'#ffffff','#ffd166',v.egg[1]],40,180);for(let i=0;i<14;i++)part({x:240+rnd(-30,30),y:FEET-50,vy:-rnd(40,90),vx:rnd(-40,40),life:1.4,col:'#ff8fab',shape:'star',sz:2});
  tween(I.top,'y',-170,.35);tween(I.top,'r',4,.5);await tween(I.baby,'sc',1,.5,e=>1+2.7*Math.pow(e-1,3)+1.7*Math.pow(e-1,2));if(gone())return;
  txt(240,FEET-110,v.id==='star'?'반짝!':v.id==='cloud'?'퍼덕퍼덕!':'뾰옹!','#ffe066',22,1.6);await sleep(300);I.top.r=.15;I.top.x=4;await tween(I.top,'y',-66,.35,e=>e*e);I.top.on=true;SFX.sel();shake(2);
  if(v.id==='cloud'){for(let i=0;i<3;i++){I.baby.face=i%2?-1:1;tween(I.baby,'ox',i%2?-40:40,.4);await tween(I.baby,'oy',-50-i*8,.4);for(let j=0;j<6;j++)part({x:240+I.baby.ox,y:FEET-40+I.baby.oy,vx:rnd(-30,30),vy:rnd(10,30),life:.8,col:'#ffffff',shape:'leaf',sz:2});if(gone())return}
    I.baby.face=1;tween(I.baby,'ox',0,.4);await tween(I.baby,'oy',0,.5,e=>e*e)}
  else if(v.id==='star'){for(let i=0;i<20;i++)part({x:240+rnd(-60,60),y:FEET-rnd(20,90),vy:-rnd(5,20),life:1.5,col:pick(['#ffe066','#ffffff','#9fb4ff']),shape:'star',sz:2});await tween(I.baby,'oy',-30,.4);await tween(I.baby,'oy',0,.4,e=>e*e)}
  else for(let i=0;i<3;i++){await tween(I.baby,'oy',-16,.14);await tween(I.baby,'oy',0,.14,e=>e*e);if(gone())return}
  if(gone())return;$('#isub').textContent=v.sub;io.className='show'}

// ---------- HUD · 카드 ----------
const STN={burn:['화상','#ff6a1f'],poison:['중독','#c05cff'],freeze:['빙결','#8fdcff'],stun:['기절','#ffe066'],atkUp:['공격↑','#ff7a59'],defUp:['방어↑','#4fb3ff'],
  atkDown:['공격↓','#a08aa0'],defDown:['방어↓','#a08aa0'],dodge:['회피','#7fe0d8'],counter:['반격','#ffb36b'],guard:['방어 중','#bfe3ff']};
const grB=g=>`<span class="gr g${g}">${g}</span>`;
const advB=a=>a>0?'<span class="adv g">맵 유리</span>':a<0?'<span class="adv b">맵 불리</span>':'';
function cardBody(sk,el,foot=''){const kind=sk.ult?'궁극기':sk.self?'강화':sk.fx==='guard'?'방어':'공격';
  return`<span class="sc-top"><i>${kind}</i>${sk.pow?`<b>위력 ${sk.pow}${sk.hits>1?' ×'+sk.hits:''}</b>`:''}</span><img class="sc-art" src="${cardArt(sk.fx,sk.col,ELEM[el].c)}" alt=""><b class="sc-name">${esc(sk.n)}</b><small class="sc-desc">${esc(sk.d)}</small>${foot?`<span class="sc-foot">${foot}</span>`:''}`}
const cardCls=sk=>`scard ${sk.ult?'ult':''}`;
const cardSty=(sk,el)=>`--c:${ELEM[el].c};--k:${sk.col}`;
function buildHud(){document.querySelectorAll('#hud .hb').forEach(e=>e.remove());const lg=$('#log');const wx=WEATHER[GM.weather||'clear'];$('#wx').innerHTML=`${wx.ic} ${wx.n}`;$('#wx').title=wxDesc(GM.weather);
  F.forEach(f=>{const e=document.createElement('div');e.className=`hb ${f.p?'r':'l'} ${GM.size>1?'sm':''}`;e.id='hb'+f.k;e.style.setProperty('--pc',PC[f.p]);if(GM.size>1)e.style.top=(1.5+f.slot*13)+'cqw';
    e.innerHTML='<div class="nm"></div><div class="bar hp"><em></em><i></i><span></span></div><div class="bar en"><i></i><span></span></div><div class="pips"></div><div class="sts"></div>';$('#hud').insertBefore(e,lg)})}
const hiTurn=f=>F.forEach(x=>{const e=$('#hb'+x.k);if(e){e.classList.toggle('turn',x===f);e.classList.toggle('down',x.hp<=0)}});
function hud(){F.forEach(f=>{const el=$('#hb'+f.k);if(!el)return;const hp=Math.max(0,f.hp);
  el.querySelector('.nm').innerHTML=`${grB(f.grade)}<span class="chip" style="--c:${ELEM[f.d.el].c}">${ELEM[f.d.el].n}</span>${advB(f.adv)}<b>${esc(f.cn)}</b><em class="lvb">Lv.${f.lv}</em>${f.under?'<em class="und" title="등급·레벨이 낮아서 능력치 보정 + 위기 때 역전 찬스">도전자</em>':''}<i>${esc(f.name)} <span class="hrt">${hearts(f.bond)}</span></i>`;
  el.querySelector('.hp i').style.width=(hp/f.maxHp*100)+'%';el.querySelector('.hp em').style.width=(hp/f.maxHp*100)+'%';el.querySelector('.hp i').className=hp/f.maxHp<.3?'low':'';
  el.querySelector('.hp span').textContent=`${Math.ceil(hp)} / ${f.maxHp}`;
  el.querySelector('.en i').style.width=Math.min(100,f.en/ultCost(f)*100)+'%';el.querySelector('.en').classList.toggle('full',f.en>=ultCost(f));
  el.querySelector('.en span').textContent=f.en>=ultCost(f)?'궁극기 준비!':`에너지 ${Math.floor(f.en)}`;
  el.querySelector('.pips').innerHTML=[0,1,2].map(k=>`<span class="pip ${k<f.used.length?'u':''} ${k<f.used.length&&f.d.sk[f.used[k]].ult?'g':''}"></span>`).join('')+
   (f.armed?'<span class="fin on">FINAL 선언!</span>':`<span class="fin">스킬 ${f.used.length}/${MAXSK}</span>`);
  const st=Object.entries(f.st).filter(([k,v])=>v&&STN[k]).map(([k])=>`<span style="--c:${STN[k][1]}">${STN[k][0]}</span>`);
  if(f.st.shield>0)st.unshift(`<span style="--c:#bfe3ff">보호막 ${Math.ceil(f.st.shield)}</span>`);el.querySelector('.sts').innerHTML=st.join('')})}
function log(s){$('#log').textContent=josa(s)}
let bannerT;function banner(html,cls='',ms=1100){const b=$('#banner');b.className='';void b.offsetWidth;b.innerHTML=josa(html);b.className='show '+cls;clearTimeout(bannerT);bannerT=setTimeout(()=>b.className='',ms);return sleep(ms*.8)}
async function showCard(f,sk,fin){const pc=$('#pcard');pc.innerHTML=`<div class="${cardCls(sk)} big" style="${cardSty(sk,f.d.el)}">${cardBody(sk,f.d.el,fin?'FINAL ×'+f.finMul:esc(f.cn))}</div>`;
  pc.className='';void pc.offsetWidth;pc.className='show '+(f.p?'r':'l');await sleep(1050);pc.className='out '+(f.p?'r':'l')}
async function cutin(f,sk){const ci=$('#cutin');const pc=ci.querySelector('canvas'),x=pc.getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,pc.width,pc.height);
  x.save();if(f.face<0){x.translate(pc.width,0);x.scale(-1,1)}x.drawImage(sprite(f.look,true).img,0,0,pc.width,pc.height);x.restore();
  ci.style.setProperty('--c',f.grade==='S'?'#ff5fd2':ELEM[f.d.el].c);ci.querySelector('small').textContent=`${f.name} · ${f.cn}의 궁극기 · 유대 ${bondName(f.bond)} ${hearts(f.bond)}`;ci.querySelector('b').textContent=sk.n;
  ci.className='';void ci.offsetWidth;ci.className='show '+(f.p?'r':'l');SFX.ult();shake(6);await sleep(1500);ci.className=''}
async function finalShout(f){if(f.own)await talk(f,1,1200);await camTo(1.35,f.x,cy(f)-10,.25);SFX.final();flash(.6,'255,240,160');shake(14);
await banner(`<small>${esc(f.name)}의 외침 · 마지막 스킬!</small>FINAL ABILITY!!`,'final',1500);await camTo(1,240,135,.25)}

// ---------- 날씨: 맵마다 랜덤으로 비 · 눈 · 폭염 · 강풍 · 별빛 ----------
const WEATHER={clear:{n:'맑음',ic:'☀',up:[],down:[]},
 rain:{n:'비',ic:'☔',up:['water','elec'],down:['fire']},snow:{n:'눈',ic:'❄',up:['ice','light'],down:['grass','fire']},
 heat:{n:'폭염',ic:'♨',up:['fire','rock'],down:['ice','water']},wind:{n:'강풍',ic:'≋',up:['wind','sound'],down:['poison','rock']},
 night:{n:'별빛 밤',ic:'★',up:['cosmic','shadow'],down:['light']}};
const wxDesc=k=>{const w=WEATHER[k||'clear'];return w.up.length?`${w.up.map(e=>ELEM[e].n).join('·')} +10% / ${w.down.map(e=>ELEM[e].n).join('·')} −10%`:'날씨 효과 없음'};
function rollWeather(map){const fx=MAPFX[map]||{g:[],b:[]};if(Math.random()<.3)return'clear';
  return pick(Object.keys(WEATHER).filter(k=>k!=='clear'&&!(k==='snow'&&fx.g.includes('fire'))&&!(k==='heat'&&fx.g.includes('ice'))))}
const wMul=el=>{const w=WEATHER[GM.weather||'clear']||WEATHER.clear;return w.up.includes(el)?1.1:w.down.includes(el)?.9:1};
let INBATTLE=false;
function wxFx(dt){const k=GM.weather;if(!k||k==='clear')return;
  if(k==='rain')for(let i=0;i<dt*70;i++)part({x:rnd(-20,W+20),y:-6,vx:-40,vy:rnd(280,340),life:1,col:'#a8d8ff',shape:'rain',sz:1,layer:1});
  if(k==='snow'&&Math.random()<dt*30)part({x:rnd(-10,W+10),y:-4,vx:rnd(-12,12),vy:rnd(18,36),life:8,col:'#ffffff',sz:2,layer:1});
  if(k==='heat'&&Math.random()<dt*14)part({x:rnd(0,W),y:FEET+10,vy:-rnd(20,40),life:2.2,col:pick(['#ffb02e','#ff7a3a']),shape:'glow',sz:2,layer:0});
  if(k==='wind'&&Math.random()<dt*20)part({x:-10,y:rnd(40,FEET),vx:rnd(260,360),vy:rnd(-10,10),life:2,col:pick(['#ffffff','#cfeedd','#9be15d']),shape:Math.random()<.6?'streak':'leaf',sz:2,layer:1});
  if(k==='night'&&Math.random()<dt*6)part({x:rnd(0,W),y:rnd(5,90),life:1.4,col:'#fff8c0',shape:'star',sz:2,layer:0})}

// ---------- 트레이너 대사 컷인 · 말풍선 ----------
async function talk(f,i,ms=1500){if(!f||!f.own)return;const t=$('#talk');if(!t)return;const r=['act','act','cheer','down'][i];
  const bi=f.own.k==='p'&&(f.own.i|0)>=10,src=bi&&i<2?`img/t${f.own.i|0}_big.png`:posePath(f.own,r)||lookURL(f.own),line=lineOf(f.name,i);
  t.querySelector('img').src=src;t.querySelector('img').className=f.own.k==='p'?'':'px';t.querySelector('small').textContent=f.name;t.querySelector('b').textContent=line;
  t.style.setProperty('--pc',PC[f.p]);t.className='';void t.offsetWidth;t.className='show '+(f.p?'r':'l');SFX.sel();await sleep(ms);t.className='';f.say={t:line,life:1.8}}
function sayAll(fs,i){fs.forEach(f=>{if(f.own)f.say={t:lineOf(f.name,i),life:3.2}})}
// 말풍선: 글자는 항상 풍선 안에서 줄바꿈돼요
function wrapT(c,t,mw){const out=[];let cur='';const put=w=>{for(const ch of [...w]){if(cur&&c.measureText(cur+ch).width>mw){out.push(cur);cur=ch===' '?'':ch}else cur+=ch}};
  String(t).split(' ').forEach((w,i)=>{const nx=cur?cur+' '+w:w;if(c.measureText(nx).width<=mw)cur=nx;else{if(cur)out.push(cur);cur='';put(w)}});if(cur)out.push(cur);return out}
function drawSay(c){if(SC.cam.z>1.05)return;c.save();c.font='9px '+FONT;c.textBaseline='middle';c.textAlign='left';F.forEach(f=>{if(!f.say||f.say.life<=0||!f.own)return;const s=f.slot||0,x0=f.trip?f.x-38:f.p?W-28-s*36:28+s*36;
  const L=wrapT(c,f.say.t,100),tw=Math.max(...L.map(l=>c.measureText(l).width)),w=Math.ceil(tw)+10,h=L.length*11+5,x=Math.round(Math.max(3,Math.min(W-w-3,x0-w/2))),y=Math.round(Math.max(3,FEET-90-s*14-h));
  c.globalAlpha=Math.min(1,f.say.life*2);c.fillStyle='#fff';c.fillRect(x,y,w,h);c.fillStyle=OUT;c.fillRect(x,y-1,w,1);c.fillRect(x,y+h,w,1);c.fillRect(x-1,y,1,h);c.fillRect(x+w,y,1,h);
  const tx=Math.max(x+3,Math.min(x+w-8,x0-2));c.fillStyle='#fff';c.fillRect(tx,y+h,5,3);c.fillStyle=OUT;c.fillRect(tx-1,y+h,1,3);c.fillRect(tx+5,y+h,1,3);c.fillRect(tx,y+h+3,5,1);
  c.fillStyle=OUT;L.forEach((l,i)=>c.fillText(l,x+5,y+3+i*11+5));c.globalAlpha=1});c.restore()}

// ---------- 2:2 합동기 · 1:1 교체 ----------
const COMBO={'fire+wind':'불꽃 회오리','fire+grass':'들불 폭풍','water+elec':'감전 해일','water+ice':'빙하 쓰나미','fire+rock':'용암 대분화','light+shadow':'일식 대폭발',
 'grass+water':'정글 대홍수','elec+wind':'뇌운 폭풍','ice+wind':'눈보라 강림','sound+light':'오로라 콘서트','poison+shadow':'독안개 습격','cosmic+light':'은하수 섬광',
 'rock+grass':'대지의 분노','cosmic+shadow':'블랙홀','fire+water':'증기 대폭발','elec+light':'천둥 번개 쇼','ice+rock':'빙산 낙하','sound+wind':'폭풍의 노래','poison+grass':'독꽃 폭풍','cosmic+elec':'우주 플라즈마'};
const comboName=(a,b)=>COMBO[a+'+'+b]||COMBO[b+'+'+a]||(a===b?ELEM[a].n+' 이중 폭발':ELEM[a].n+'·'+ELEM[b].n+' 합동기');
const COMBOEN=50;
const mateOf=f=>F.find(x=>x.p===f.p&&x!==f&&x.hp>0);
const comboOK=f=>GM.size>1&&GM.combo&&!GM.combo[f.p]&&!!mateOf(f)&&f.en>=COMBOEN&&mateOf(f).en>=COMBOEN;
async function doCombo(a){const m=mateOf(a),nm=comboName(a.d.el,m.d.el);GM.combo[a.p]=1;a.en-=COMBOEN;m.en-=COMBOEN;a.cheer=m.cheer=1.5;hud();
  log(`${a.cn} & ${m.cn}의 합동기 · ${nm}!`);SFX.ult();await darkness(.6,'10,0,30');
  await Promise.all([a,m].map(x=>tween(x,'oy',-30,.25).then(()=>tween(x,'oy',0,.2))));[a,m].forEach(x=>column(x.x,22,200,rgba(ELEM[x.d.el].c,.7),'rgba(255,255,255,.7)',.7));
  await banner(`<small>${esc(a.cn)} + ${esc(m.cn)}</small>${esc(nm)}!!`,'final',1300);
  const sk={pow:24,hits:1,eff:{}};for(const d of foes(a)){boom(d.x,cy(d),ELEM[a.d.el].c,1.4);setTimeout(()=>boom(d.x,cy(d),ELEM[m.d.el].c,1.2),150);shake(12);
    for(const x of [a,m]){const ctx={total:0};hitApply(x,d,sk,1,ctx,false);await sleep(220)}}
  flash(.6);await darkness(0);hud();await sleep(300)}
const fromRef=r=>r.temp?r.temp:r.fusion?fusionOf(r.owner):db.chars[r.id];
const swapOK=f=>GM.size===1&&GM.bench&&(GM.bench[f.name]||[]).some(r=>fromRef(r))&&!(GM.swapped||{})[f.name];
async function doSwap(f,j){const ref=(GM.bench[f.name]||[])[j],ch=ref&&fromRef(ref);if(!ch)return;(GM.swapped=GM.swapped||{})[f.name]=1;GM.ch[f.name]=ch;
  f.say={t:`돌아와, ${f.cn}.`,life:1.2};SFX.morph();await tween(f,'ox',-260*f.face,.45);
  const nf=mkF(f.p,ch,f.name,null,f.cpu,lvAssist(f.name,ch));Object.assign(nf,{k:f.k,slot:f.slot,x:f.x,used:f.used.slice(),en:Math.round(f.en/2),tgt:f.tgt,ox:-260*f.face,cheer:1.5,say:null});
  F[f.k]=nf;hud();buildHud();hud();await tween(nf,'ox',0,.45);nf.evo=true;boom(nf.x,cy(nf),ELEM[nf.d.el].c,1.4);nf.flash=.3;
  nf.say={t:`부탁해, ${nf.cn}!`,life:1.8};underdogF(nf);hud();log(`${f.name}: ${f.cn} 대신 ${nf.cn} 등장! (교체는 한 번만)`);await sleep(600);hud()}

// ---------- 8비트 배경 음악 ----------
const BGM={id:null,timer:null};const SONGS={};
const MINOR=new Set(['volcano','cave','moon','storm','swamp','temple','boss','boss2','planet','firefly']);
function song(id){if(SONGS[id])return SONGS[id];const r=rng(hashS(id)),pk=a=>a[Math.floor(r()*a.length)];
  const minor=MINOR.has(id),sc=minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],root=pk([57,60,62,55]),bpm=id==='boss'?168:id==='boss2'?176:id==='title'?126:id==='res'?112:100+Math.floor(r()*50);
  const prog=minor?pk([[0,5,3,4],[0,3,4,0],[0,6,5,4]]):pk([[0,3,4,0],[0,5,3,4],[0,4,5,3]]),mel=[],bass=[],len=64;
  let deg=0;for(let i=0;i<len;i++){const bar=(i/16|0)%4,beat=i%4===0;if(r()<(beat?.15:.42)){mel.push(null);continue}
    deg=Math.max(-2,Math.min(9,deg+pk([-2,-1,-1,0,1,1,2,3,-3])));if(beat&&r()<.5)deg=prog[bar]+pk([0,2,4]);
    const o=Math.floor(deg/7),n=sc[((deg%7)+7)%7]+12*o;mel.push(root+12+n)}
  for(let i=0;i<len;i++){const bar=(i/16|0)%4,ch=prog[bar];bass.push(i%4===0?root-12+sc[ch%7]:i%4===2?root-12+sc[ch%7]+12:null)}
  return SONGS[id]={mel,bass,len,dt:60/bpm/2,drum:id.startsWith('boss')||id==='title'||r()<.6}}
const mfreq=n=>440*Math.pow(2,(n-69)/12);
function mnote(a,f,t,d,type,v){const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)}
function bgmStop(){clearInterval(BGM.timer);BGM.timer=null}
function bgm(id){if(id)BGM.id=id;if(BGM.timer&&BGM.cur===BGM.id)return;bgmStop();if(muted||!db.music||!BGM.id)return;const a=au();if(!a)return;
  const s=song(BGM.id);BGM.cur=BGM.id;let step=0,next=a.currentTime+.08;
  BGM.timer=setInterval(()=>{if(!AC||AC.state!=='running')return;if(next<AC.currentTime-.5)next=AC.currentTime+.05;
    while(next<AC.currentTime+.25){const i=step%s.len,m=s.mel[i],b=s.bass[i];if(m)mnote(AC,mfreq(m),next,s.dt*1.6,'square',.018);if(b)mnote(AC,mfreq(b),next,s.dt*1.8,'triangle',.05);
      if(s.drum&&i%8===4)noise(.05,.05,next-AC.currentTime,5000);next+=s.dt;step++}},60)}
$('#music').onclick=()=>{db.music=!db.music;save();$('#music').textContent=db.music?'음악 켜짐':'음악 꺼짐';$('#music').setAttribute('aria-pressed',!db.music);if(db.music)bgm();else bgmStop()};
$('#music').textContent=db.music?'음악 켜짐':'음악 꺼짐';

// ---------- 전투 계산 ----------
function dmgCalc(a,d,pow,sk,mul){const low=a.m.low&&a.hp<=a.maxHp*.3?1+a.m.low:1;
  let atk=a.atk*(a.st.atkUp?1.35:1)*(a.st.atkDown?.75:1)*low;
  let def=sk&&sk.eff.pierce?d.def*.75:d.def*(d.st.defUp?1.4:1)*(d.st.defDown?.7:1);
  const tm=typeMult(a.d.el,d.d.el),mm=(a.adv>0?1.15:a.adv<0?.88:1)*wMul(a.d.el);
  let v=pow*(atk/def)*.85*tm*mm*mul*rnd(.92,1.08);const crit=Math.random()<a.crit+((sk&&sk.eff.crit)||0);if(crit)v*=1.5+(a.m.critX||0);
  if(d.st.guard)v*=.5;v*=d.m.taken||1;return{v:Math.max(1,Math.round(v)),crit,tm}}
function healF(f,amt,col='#7dff8a'){amt=Math.round(Math.min(amt,f.maxHp-f.hp));if(amt<=0)return;f.hp+=amt;txt(f.x,cy(f)-44,'+'+amt,col,14);SFX.heal()}
function hurt(d,v,{silent}={}){if(d.st.shield>0&&!silent){const ab=Math.min(d.st.shield,v);d.st.shield-=ab;v-=ab;if(ab)txt(d.x+18,cy(d)-30,'보호막 -'+Math.round(ab),'#bfe3ff',11);if(d.st.shield<=0){d.st.shield=0;burst(d.x,cy(d),'#bfe3ff',16,90)}}
  if(d.hp-v<=0&&d.endure&&!d.endured&&d.hp>1){d.endured=true;v=d.hp-1;d.hp=1;setTimeout(()=>{txt(d.x,cy(d)-80,'버텼다!','#ff9ad9',14,1.8);SFX.love();for(let i=0;i<16;i++)part({x:d.x+rnd(-30,30),y:cy(d),vy:-rnd(30,70),life:1.2,col:'#ff8fab',shape:'star',sz:2})},200);return v}
  d.hp=Math.max(0,d.hp-v);return v}
function hitApply(a,d,sk,mul,ctx,basicHit){
  if(ctx.miss){if(!ctx.shownMiss){ctx.shownMiss=1;txt(d.x,cy(d)-40,'빗나감!','#cfcfe8',16);SFX.miss();tween(d,'ox',-20*d.face,.1).then(()=>tween(d,'ox',0,.2))}return}
  if(d.hp<=0)return;
  if(d.st.dodge){d.st.dodge=0;ctx.dodged=1;txt(d.x,cy(d)-40,'회피!','#7fe0d8',16);SFX.miss();tween(d,'oy',-26,.1).then(()=>tween(d,'oy',0,.2));afterimg(d,'#7fe0d8');return}
  if(d.dodge&&Math.random()<d.dodge){ctx.dodged=1;txt(d.x,cy(d)-40,'슝~ 회피!','#7fe0d8',16);SFX.miss();tween(d,'oy',-26,.1).then(()=>tween(d,'oy',0,.2));return}
  if(d.veil){d.veil=false;ctx.dodged=1;txt(d.x,cy(d)-40,'그림자 걸음! 무효','#9d86ff',14);afterimg(d,'#7a5cff');return}
  const n=basicHit?1:sk.hits;const r=dmgCalc(a,d,(basicHit?12*(a.m.bpow||1):sk.pow)/n,basicHit?null:sk,mul);
  const real=hurt(d,r.v);d.flash=.12;ctx.total+=real;ctx.landed=1;
  if(r.crit){txt(d.x,cy(d)-56,'치명타!','#ff5a5a',14);SFX.crit();shake(6)}else SFX.hit();
  if(!ctx.typeShown&&r.tm!==1){ctx.typeShown=1;txt(d.x,cy(d)-70,r.tm>1?'효과 굉장!':'효과 별로...',r.tm>1?'#ffe066':'#a0a0c0',12,1.4)}
  txt(d.x+rnd(-10,10),cy(d)-30,String(r.v),r.crit?'#ffe066':'#ffffff',r.v>40?24:r.v>20?18:15);d.en=Math.min(100,d.en+8);
  const ls=((sk&&sk.eff.lifesteal)||0)+(a.m.life||0);if(ls&&real)healF(a,real*ls);
  if(d.m.thorn&&real){const t=Math.max(1,Math.round(real*d.m.thorn));hurt(a,t,{silent:1});a.flash=.1;txt(a.x,cy(a)-40,'가시 -'+t,'#bff0ff',11)}
  if(d.st.counter&&real&&!ctx.countered){ctx.countered=1;d.st.counter=0;const t=Math.round(real*.5);setTimeout(()=>{hurt(a,t,{silent:1});a.flash=.12;txt(a.x,cy(a)-44,'반격! -'+t,'#ffb36b',16);hitHere(a,'#ffb36b',.8);hud()},250)}
  hud()}
const STV={burn:3,poison:4,freeze:1,stun:1,atkDown:3,defDown:3};
function applyStatus(d,k,chance,val=STV[k]){if(!(Math.random()<chance))return;
  if((k==='stun'||k==='freeze')&&(d.ccImm>0||(d.m.resist&&Math.random()<d.m.resist))){txt(d.x,cy(d)-60,'저항!','#ffffff',12);return}
  d.st[k]=val;txt(d.x,cy(d)-62-Math.random()*10,STN[k][0]+'!',STN[k][1],14,1.3)}
function selfEff(a,sk,mul){const e=sk.eff;
  if(e.heal)healF(a,a.maxHp*e.heal*mul*(1+(a.m.heal||0)));if(e.shield){a.st.shield=(a.st.shield||0)+Math.round(e.shield*mul);txt(a.x,cy(a)-56,'보호막 +'+Math.round(e.shield*mul),'#bfe3ff',13)}
  if(e.atkUp){a.st.atkUp=4;txt(a.x,cy(a)-70,'공격력 UP!','#ff7a59',14)}if(e.defUp){a.st.defUp=4;txt(a.x,cy(a)-84,'방어력 UP!','#4fb3ff',14)}
  if(e.dodge)a.st.dodge=1;if(e.counter)a.st.counter=1;
  if(e.cleanse){['burn','poison','freeze','stun','atkDown','defDown'].forEach(k=>delete a.st[k]);txt(a.x,cy(a)-40,'깨끗!','#ffffff',12)}
  if(e.energy){a.en=Math.min(100,a.en+e.energy);txt(a.x+20,cy(a)-20,'에너지 +'+e.energy,'#ffe066',12)}}

// 스킬은 한 판에 최대 3장. 3장째 또는 '파이널 어빌리티'로 선언한 스킬을 쓰면 게임이 끝나요 → 'end'
async function doAct(a,d,act){a.ox=0;a.cheer=1.2;
  if(act.t==='guard'){a.st.guard=1;a.en=Math.min(100,a.en+35);log(`${a.cn}: 방어 자세!`);SFX.sel();await FXL.shield(a,d,{col:'#bfe3ff'},()=>{});txt(a.x,cy(a)-56,'방어!','#bfe3ff',16);hud();return}
  if(act.t==='basic'){log(`${a.cn}의 ${a.d.basic}!`);const ctx={total:0,miss:Math.random()>.95};
    await FXL.basic(a,d,{hits:1},()=>hitApply(a,d,null,1,ctx,true));a.en=Math.min(100,a.en+22);
    if(a.m.basic&&ctx.landed&&d.hp>0)Object.entries(a.m.basic).forEach(([k,ch])=>applyStatus(d,k,ch));hud();return}
  const sk=a.d.sk[act.i];const fin=lastNext(a);if(fin)a.finUsed=1;a.used.push(act.i);a.armed=false;
  if(sk.ult)a.en=0;hud();const mul=a.skMul*(fin?a.finMul:1);
  if(fin)await finalShout(a);
  if(sk.ult)await cutin(a,sk);else{SFX.skill();camTo(1.1,a.x,cy(a),.2);await showCard(a,sk,fin);camTo(1,240,135,.3)}
  log(`${a.cn}의 ${sk.n}!${fin?` (FINAL ×${a.finMul})`:''}`);if(sk.ult)SFX.big();
  const ctx={total:0,miss:Math.random()*100>sk.acc};const done=new Set();
  const hit=i=>{if(done.has(i))return;done.add(i);if(sk.self){selfEff(a,sk,mul);hud();return}hitApply(a,d,sk,mul,ctx,false)};
  try{await FXL[sk.fx](a,d,sk,hit)}catch(e){console.error(e)}
  for(let i=0;i<(sk.self?1:sk.hits);i++)hit(i);
  SC.dark=0;SC.cam.z=1;a.ox=0;a.oy=0;a.sc=1;a.alpha=1;d.oy=0;d.ox=0;
  if(!sk.self&&ctx.landed&&d.hp>0){const e=sk.eff;['burn','poison','freeze','stun','atkDown','defDown'].forEach(k=>{if(e[k])applyStatus(d,k,e[k])});
    if(e.drain){d.en=Math.max(0,d.en-e.drain);txt(d.x,cy(d)-20,'에너지 -'+e.drain,'#c6a8ff',12)}}
  if(a.m.skEn){a.en=Math.min(100,a.en+a.m.skEn);txt(a.x,cy(a)-20,'에너지 +'+a.m.skEn,'#ff7ad9',11)}
  if(a.m.skHeal&&a.hp>0)healF(a,a.maxHp*a.m.skHeal,'#ffd08a');
  hud();await sleep(350);return fin?'end':undefined}

async function turnStart(f){if(f.under&&!f.rally&&f.hp>0&&f.hp<f.maxHp*.35){f.rally=1;f.en=Math.min(100,f.en+40);f.st.atkUp=3;txt(f.x,cy(f)-70,'역전 찬스! 에너지 +40 · 공격 UP','#ffe066',13,1.8);SFX.final();f.flash=.2;hud();await sleep(600)}f.st.guard=0;['atkUp','defUp','atkDown','defDown'].forEach(k=>{if(f.st[k]){f.st[k]--;if(!f.st[k])delete f.st[k]}});if(f.ccImm)f.ccImm--;
  if(f.regen&&f.hp<f.maxHp)healF(f,f.maxHp*f.regen);const dx=f.m.dotX||1;
  if(f.st.burn){const v=Math.round(f.maxHp*.05*dx);hurt(f,v,{silent:1});f.flash=.1;txt(f.x,cy(f)-30,'화상 -'+v,'#ff6a1f',14);burst(f.x,cy(f),['#ff6a1f','#ffb02e'],12,60);if(!--f.st.burn)delete f.st.burn;await sleep(450)}
  if(f.st.poison){const v=Math.round(f.maxHp*.06*dx);hurt(f,v,{silent:1});f.flash=.1;txt(f.x,cy(f)-30,'중독 -'+v,'#c05cff',14);burst(f.x,cy(f),['#c05cff','#80ed99'],12,60);if(!--f.st.poison)delete f.st.poison;await sleep(450)}
  f.en=Math.min(100,f.en+12+(f.m.enTurn||0)+(f.adv>0?5:0));hud();
  if(f.hp<=0)return true;
  if(f.st.freeze){delete f.st.freeze;f.ccImm=2;txt(f.x,cy(f)-50,'꽁꽁 얼어서 못 움직여!','#8fdcff',13,1.4);burst(f.x,cy(f),['#bff0ff','#ffffff'],20,90);await sleep(900);hud();return true}
  if(f.st.stun){delete f.st.stun;f.ccImm=2;txt(f.x,cy(f)-50,'어질어질~ 못 움직여!','#ffe066',13,1.4);await sleep(900);hud();return true}
  return false}

// ---------- 행동 선택: 스킬 카드는 싸우는 도중에 골라요 ----------
function playerAct(f){return new Promise(res=>{const fs=()=>foes(f);if(!fs().some(x=>x.k===f.tgt))f.tgt=fs().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0].k;
  const ct=$('#ctrl');ct.style.setProperty('--pc',PC[f.p]);
  const bsk={n:f.d.basic,d:'기본 공격 · 에너지 +22',fx:'basic',col:'#ffffff',pow:Math.round(12*(f.m.bpow||1)),hits:1},gsk={n:'방어',d:'받는 피해 절반 · 에너지 +35',fx:'guard',col:'#bfe3ff',hits:1};
  const draw=()=>{const ln=lastNext(f),canArm=f.used.length<MAXSK-1&&[0,1,2,3].some(i=>canUse(f,i));
    const sks=[0,1,2,3].map((i,n)=>{const sk=f.d.sk[i],u=f.used.includes(i),ok=canUse(f,i);
      const tag=u?'사용함':sk.ult&&!ok&&f.en<ultCost(f)?`에너지 ${Math.floor(f.en)}/${ultCost(f)}`:ln?`쓰면 게임 끝! ×${f.finMul}`:'한 번만';
      return`<button class="${cardCls(sk)} act ${ln&&ok?'armed':''} ${u?'used':''}" data-k="s${i}" ${ok?'':'disabled'} style="${cardSty(sk,f.d.el)}"><kbd>${n+3}</kbd>${cardBody(sk,f.d.el,tag)}</button>`}).join('');
    ct.innerHTML=`<div class="who"><b style="color:${PC[f.p]}">${esc(f.name)}</b> 차례 — ${esc(f.cn)}에게 낼 카드를 고르세요<span>스킬 ${f.used.length}/${MAXSK} · ${ln?'<em class="warn">다음 스킬이 마지막! 쓰면 게임이 끝나요</em>':'3장째나 파이널 선언 스킬을 쓰면 게임 끝'}</span>${fs().length>1?`<span class="tgt">대상 ${fs().map(x=>`<button class="${x.k===f.tgt?'on':''}" data-k="t${x.k}" style="--c:${PC[x.p]}">${esc(x.cn)}</button>`).join('')}</span>`:''}<button class="btn sm quit" data-k="quit">저장하고 나가기</button></div>
     <div class="acts"><button class="scard act plain" data-k="basic" style="${cardSty(bsk,f.d.el)}"><kbd>1</kbd>${cardBody(bsk,f.d.el,'언제나')}</button>
     <button class="scard act plain" data-k="guard" style="${cardSty(gsk,f.d.el)}"><kbd>2</kbd>${cardBody(gsk,f.d.el,'언제나')}</button>${sks}
     ${comboOK(f)?`<button class="act combo" data-k="combo"><kbd>C</kbd><b>합동기 · ${esc(mateOf(f)?comboName(f.d.el,mateOf(f).d.el):'동료 없음')}</b><small>상대 전원 공격 · 팀당 한 번 · 둘 다 에너지 −${COMBOEN}</small></button>`:''}
     ${swapOK(f)?`<button class="act swap" data-k="swap"><kbd>S</kbd><b>공룡 교체</b><small>한 번만 · 턴을 써요</small></button>`:''}
     <button class="act final ${f.armed?'on':''}" data-k="final" ${canArm||f.armed?'':'disabled'}><kbd>F</kbd><b>파이널 어빌리티 ${f.armed?'취소':'선언'}</b><small>${f.used.length>=MAXSK-1?'이미 다음 스킬이 마지막이에요':`다음 스킬이 마지막! 위력 ×${f.finMul}, 쓰고 나면 게임 끝`}</small><em>${f.armed?'선언 중!':'외치기'}</em></button></div>`;
    ct.querySelectorAll('button').forEach(b=>b.onclick=()=>choose(b.dataset.k))};
  const benchUI=()=>{const l=GM.bench[f.name]||[];ct.querySelector('.acts').innerHTML=l.map((r,j)=>{const c=fromRef(r);return c?`<button class="act swc2" data-k="w${j}">${spr(clook(c))}<b>${esc(cname(c))}</b><small>${grB(cgrade(c))} Lv.${clv(c)} · ${ELEM[DINO[c.base].el].n}</small></button>`:''}).join('')+`<button class="act" data-k="back"><b>취소</b></button>`;
    ct.querySelectorAll('.acts button').forEach(b=>b.onclick=()=>choose(b.dataset.k))};
  const choose=k=>{if(k==='back'){SFX.sel();draw();return}if(k==='swap'){if(!swapOK(f))return;SFX.sel();benchUI();return}
    if(k==='combo'&&!comboOK(f))return;if(k==='final'){if(!f.armed&&f.used.length>=MAXSK-1)return;f.armed=!f.armed;SFX.sel();if(f.armed){SFX.final();shake(5);txt(f.x,cy(f)-60,'파이널!','#ffe066',14)}hud();draw();return}
    if(k[0]==='t'){f.tgt=+k.slice(1);SFX.sel();F.forEach(x=>x.flash=x.k===f.tgt?.15:0);draw();return}
    let act;if(k==='quit')act={t:'quit'};else if(k==='combo')act={t:'combo'};else if(k[0]==='w')act={t:'swap',to:+k.slice(1)};else if(k==='basic')act={t:'basic'};else if(k==='guard')act={t:'guard'};else{const i=+k.slice(1);if(!canUse(f,i))return;act={t:'sk',i}}
    if(act.t!=='quit')act.tg=f.tgt;SFX.ok();document.removeEventListener('keydown',kd);ct.innerHTML=`<div class="who wait">…</div>`;res(act)};
  const kd=e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')return;const k=e.key.toLowerCase();if(k==='1')choose('basic');else if(k==='2')choose('guard');else if(k==='f')choose('final');else if(k==='c')choose('combo');else if(k==='s')choose('swap');else if(k==='t'){const l=fs();if(l.length>1)choose('t'+l[(l.findIndex(x=>x.k===f.tgt)+1)%l.length].k)}else{const n=+k-3;if(n>=0&&n<4)choose('s'+n)}};
  document.addEventListener('keydown',kd);draw()})}
// 컴퓨터: HP가 앞설 때 게임을 끝내고, 뒤질 때는 끝내지 않아요
async function cpuAct(f){const fl=foes(f),o=Math.random()<.75?fl.slice().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0]:pick(fl),R=a=>Object.assign(a,{tg:o.k});$('#ctrl').innerHTML=`<div class="who wait"><b style="color:${PC[f.p]}">${esc(f.name)}</b> 카드를 고르는 중…</div>`;await sleep(800);
  if(comboOK(f)&&Math.random()<.55)return R({t:'combo'});
  if(swapOK(f)&&f.hp<f.maxHp*.4&&f.used.length<MAXSK-1&&Math.random()<.5)return R({t:'swap',to:0});
  const av=[0,1,2,3].filter(i=>canUse(f,i)),sk=i=>f.d.sk[i],lead=teamR(f.p)-teamR(1-f.p),tmax=F.filter(x=>x.p===o.p).reduce((a,x)=>a+x.maxHp,0);
  const est=(i,fin)=>sk(i).self?0:sk(i).pow*(f.atk/o.def)*.85*typeMult(f.d.el,o.d.el)*(fin?f.finMul:1);
  const atk=av.filter(i=>!sk(i).self).sort((x,y)=>est(y,1)-est(x,1));
  if(lastNext(f)){if(atk.length&&(est(atk[0],1)>=o.hp+(o.st.shield||0)||lead+est(atk[0],1)/tmax>.06))return R({t:'sk',i:atk[0]});
    return R(f.hp<f.maxHp*.35&&Math.random()<.4?{t:'guard'}:{t:'basic'})}
  if(atk.length&&f.used.length>=1&&(lead>.2||est(atk[0],1)>=o.hp)&&Math.random()<.6){f.armed=true;hud();txt(f.x,cy(f)-60,'파이널!','#ffe066',14);SFX.final();await sleep(500);return R({t:'sk',i:atk[0]})}
  const ult=av.find(i=>sk(i).ult);if(ult!==undefined&&Math.random()<.85)return R({t:'sk',i:ult});
  const heal=av.find(i=>sk(i).eff.heal&&sk(i).self);if(heal!==undefined&&f.hp<f.maxHp*.45)return R({t:'sk',i:heal});
  const buff=av.filter(i=>sk(i).self&&!sk(i).eff.heal);if(buff.length&&Math.random()<.3)return R({t:'sk',i:pick(buff)});
  const nu=atk.filter(i=>!sk(i).ult);if(nu.length&&Math.random()<.4)return R({t:'sk',i:pick(nu)});
  if(Math.random()<.15&&f.en<80)return R({t:'guard'});return R({t:'basic'})}

// ---------- 전투 진행 (1:1 · 2:2) ----------
function enterBattleUI(){showMenu(false);INBATTLE=true;bgm(GM.story&&GM.story.boss?'boss'+(GM.story.boss>1?2:''):GM.map);$('#hud').hidden=false;$('#ctrl').hidden=false;$('#ctrl').innerHTML='';buildHud();hud()}
async function battle(){MAPNOW=MAP[GM.map];GM.swapped={};GM.combo=[0,0];GM.bench=GM.bench||{};GM.weather=GM.story&&GM.story.wx||rollWeather(GM.map);makeFighters();enterBattleUI();
  F.forEach(f=>f.ox=f.p?240:-240);const mf=MAPFX[GM.map];log(`${MAPNOW.n} · 유리: ${mf.g.map(e=>ELEM[e].n).join('·')} / 불리: ${mf.b.map(e=>ELEM[e].n).join('·')} · 날씨 ${WEATHER[GM.weather].n}`);
  F.forEach(f=>{if(f.ch.fusion)f.alpha=0});
  await Promise.all(F.map((f,j)=>sleep(j*120).then(()=>tween(f,'ox',0,.7))));
  if(GM.story)await banner(`<small>${esc(GM.story.title)}</small>${esc(GM.story.boss?'최종 보스전!':'관장 도전!')}`,'final',1400);
  else if(GM.size>1)await banner(`<small>${GM.team.map(t=>t.map(esc).join(' & ')).join('  VS  ')}</small>2 : 2 팀 대결!`,'',1300);
  {const me=F.find(x=>x.p===0&&x.own),op=F.find(x=>x.p===1&&x.own);if(op&&op.cpu)await talk(op,0,1300);else if(op)op.say={t:lineOf(op.name,0),life:2.4};if(me)me.say={t:lineOf(me.name,0),life:2.4}}
  for(const f of F.filter(f=>f.ch.fusion)){const prt=f.ch.parts.map(clook);SFX.morph();await darkness(.6,'20,10,40');
    await fx(1.4,(c,k)=>{prt.forEach((lkk,j)=>{const an=k*k*14+j*Math.PI,rad=70*(1-k);c.save();c.translate(f.x+Math.cos(an)*rad,FEET-10+Math.sin(an)*rad*.3);c.scale(f.face,1);c.drawImage(sprite(lkk,false).img,-44,SY,88,88);c.restore()});
      if(Math.random()<.5)part({x:f.x+rnd(-40,40),y:FEET-rnd(0,60),vy:-rnd(20,60),life:.5,col:pick(['#fff27a','#9ff3ff','#ff5fd2']),sz:2})});
    flash(1);shake(14);f.alpha=1;boom(f.x,cy(f),'#fff27a',2);txt(f.x,cy(f)-70,'합체!! '+f.cn,'#ff5fd2',20,1.8);await sleep(900);await darkness(0)}
  F.forEach(f=>{if(f.under)setTimeout(()=>txt(f.x,FEET-128,'도전자 보너스!','#ffe066',13,1.8),600);if(f.bond>=20){for(let i=0;i<8;i++)part({x:f.x+rnd(-20,20),y:FEET-60,vy:-rnd(20,50),life:1.2,col:'#ff8fab',shape:'star',sz:2})}});
  F.forEach(f=>{if(f.adv)setTimeout(()=>txt(f.x,FEET-112,f.adv>0?'맵 유리!':'맵 불리…',f.adv>0?'#9dff7a':'#a0a0c0',13,1.6),400)});
  await banner(`<small>${esc(MAPNOW.n)} · 날씨 ${WEATHER[GM.weather].ic} ${WEATHER[GM.weather].n}${GM.weather!=='clear'?' ('+wxDesc(GM.weather)+')':''}</small>준비!`,'',1300);
  SFX.morph();await darkness(.55,'10,0,30');
  await Promise.all(F.map(async f=>{const its=f.items.map(id=>iconCanvas(ITEM[id]||PITEM[id],1));
    if(its.length){await fx(.9,(c,k)=>{its.forEach((ic,j)=>{const an=k*8+j*Math.PI*2/its.length;const r=50*(1-k*k);c.drawImage(ic,Math.round(f.x+Math.cos(an)*r-8),Math.round(cy(f)+Math.sin(an)*r*.5-8),16,16)})});
      f.items.forEach((id,j)=>setTimeout(()=>txt(f.x,cy(f)-50-j*14,(ITEM[id]||PITEM[id]).n+'!','#ffe066',11),j*150))}
    for(let i=0;i<10;i++){f.flash=.06;part({x:f.x+rnd(-30,30),y:FEET,vy:-rnd(80,160),life:.6,col:ELEM[f.d.el].c,sz:3});await sleep(60+i*8)}
    column(f.x,26,200,rgba(ELEM[f.d.el].c,.7),'rgba(255,255,255,.7)',.8);tween(f,'sc',1.3,.3);await sleep(400);
    f.evo=true;f.flash=.3;boom(f.x,cy(f),ELEM[f.d.el].c,1.6);tween(f,'sc',1,.3);txt(f.x,cy(f)-60,'변신!',ELEM[f.d.el].c,20)}));
  flash(.8);shake(10);await darkness(0);hud();await banner('FIGHT!','fight',1000);
  GM.order=F.map(f=>f.k).sort((a,b)=>F[b].spd-F[a].spd||Math.random()-.5);log(`${F[GM.order[0]].cn}이(가) 제일 빨라서 먼저 공격!`);
  battleLoop(0,false)}
const winTeam=()=>{const a=[0,1].map(p=>F.some(x=>x.p===p&&x.hp>0));return!a[1]?0:!a[0]?1:null};
// 2:2에서 한 마리가 먼저 쓰러지면 그 자리에서 쓰러져요 (팀이 전멸하면 K.O. 연출)
async function downs(){for(const f of F){if(f.hp>0||f.ko)continue;if(!F.some(x=>x.p===f.p&&x.hp>0))continue;f.ko=true;SFX.ko();f.flash=.3;
  txt(f.x,cy(f)-50,`${f.cn} 쓰러짐!`,'#ff8a8a',14,1.6);tween(f,'rot',-1.4*f.face,.5);tween(f,'oy',8,.5);await tween(f,'alpha',.5,.6);hiTurn(null);hud()}}
async function battleLoop(ptr,mid){let win=null,ender=null;const L=GM.order.length;
  for(let n=0;n<240&&win===null&&!ender;n++,ptr=(ptr+1)%L){const f=F[GM.order[ptr]];if(f.hp<=0)continue;hiTurn(f);
    let skip=false;if(!mid){skip=await turnStart(f);if(f.hp<=0){await downs();win=winTeam();continue}}mid=false;
    if(!skip){saveBattle(ptr);const act=f.cpu?await cpuAct(f):await playerAct(f);
      if(act.t==='quit')return quitBattle();
      if(act.t==='swap'){await doSwap(f,act.to);await sleep(200);continue}
      if(act.t==='combo'){await doCombo(f);await sleep(300);await downs();win=winTeam();if(win!==null)break;continue}
      const d=F[act.tg]&&F[act.tg].hp>0&&F[act.tg].p!==f.p?F[act.tg]:foes(f)[0];
      if(await doAct(f,d,act)==='end')ender=f}
    await sleep(300);await downs();win=winTeam()}
  clearBattle();hiTurn(null);
  if(win!==null)await koSeq(win);else win=await judge(ender);
  result(win)}
async function judge(ender){$('#ctrl').innerHTML='';const r=[0,1].map(p=>Math.round(teamR(p)*1000)/10);
  await banner(`<small>${ender?esc(ender.name)+'의 마지막 스킬! 게임 끝':'시간 끝'}</small>판정!`,'final',1600);
  [0,1].forEach(p=>{const t=F.filter(x=>x.p===p);txt(t.reduce((a,x)=>a+x.x,0)/t.length,FEET-130,r[p]+'%','#ffffff',22,2.2)});await sleep(1300);
  const w=r[0]>r[1]?0:r[1]>r[0]?1:ender?1-ender.p:0;
  F.forEach(f=>{if(f.p===w)f.cheer=99});sayAll(F.filter(f=>f.p===w&&f.slot===0),2);sayAll(F.filter(f=>f.p!==w&&f.slot===0),3);F.filter(x=>x.p!==w).forEach(l=>{l.ko=true;tween(l,'alpha',.6,.6);tween(l,'oy',4,.4)});SFX.win();
  await banner(`<small>남은 체력 ${r[w]}% vs ${r[1-w]}%${r[0]===r[1]?' · 동점이면 끝내지 않은 쪽 승리':''}</small>${GM.team[w].map(esc).join(' & ')} 판정승!`,'ko',1600);
  for(let i=0;i<3;i++){F.filter(x=>x.p===w&&x.hp>0).forEach(x=>tween(x,'oy',-26,.15).then(()=>tween(x,'oy',0,.15)));await sleep(320)}
  confetti(60);return w}
function confetti(n){for(let i=0;i<n;i++)part({x:rnd(0,W),y:-5,vx:rnd(-20,20),vy:rnd(40,100),life:3,col:pick(['#3fae5a','#ffd23f','#ffffff','#9be15d','#ffe066']),sz:2,shape:'leaf',layer:1})}
async function koSeq(w){$('#ctrl').innerHTML='';F.forEach(f=>{if(f.p===w)f.cheer=99});const ls=F.filter(x=>x.p!==w&&!x.ko),l=ls[0]||F.find(x=>x.p!==w);SFX.ko();await camTo(1.4,l.x,cy(l),.3);flash(1);shake(16);ls.forEach(x=>x.flash=.4);
  await banner('K.O.!','ko',1400);ls.forEach(x=>{x.ko=true;tween(x,'rot',-1.5*x.face,.6);tween(x,'oy',8,.6);tween(x,'alpha',.55,.8)});await sleep(800);await camTo(1,240,135,.4);
  sayAll(F.filter(f=>f.p===w&&f.slot===0),2);sayAll(F.filter(f=>f.p!==w&&f.slot===0),3);SFX.win();for(let i=0;i<4;i++){F.filter(x=>x.p===w&&x.hp>0).forEach(x=>tween(x,'oy',-30,.15).then(()=>tween(x,'oy',0,.15)));await sleep(320)}confetti(80)}

// ---------- 대결 저장 · 이어하기 ----------
const chRef=c=>c.temp?{temp:c}:c.fusion?{fusion:1,owner:c.parts[0].owner}:{id:c.id};
const gmSave=()=>({mode:GM.mode,size:GM.size,team:GM.team,ctl:GM.ctl,map:GM.map,prep:GM.prep,order:GM.order,weather:GM.weather,story:GM.story,bench:GM.bench,swapped:GM.swapped,combo:GM.combo});
function saveBattle(ptr){try{localStorage.setItem(BK,JSON.stringify({v:4,t:Date.now(),ptr,GM:gmSave(),ch:Object.fromEntries(Object.entries(GM.ch).map(([n,c])=>[n,chRef(c)])),
  F:F.map(f=>({hp:f.hp,en:f.en,st:f.st,used:f.used,armed:f.armed,veil:f.veil,endured:f.endured,ccImm:f.ccImm,ko:f.ko,tgt:f.tgt,rally:f.rally}))}))}catch(e){}}
function loadBattle(){try{return JSON.parse(localStorage.getItem(BK))}catch(e){return null}}
function clearBattle(){try{localStorage.removeItem(BK)}catch(e){}}
function battleOK(s){if(!s||s.v!==4||!s.ch||!s.GM||!MAP[s.GM.map])return false;return Object.entries(s.ch).every(([n,r])=>r.temp?true:r.fusion?!!fusionOf(r.owner)&&r.owner===n:db.chars[r.id]&&db.chars[r.id].owner===n)}
const battleLabel=s=>s.GM.team.map(t=>t.join(' & ')).join(' vs ');
async function resumeBattle(){const s=loadBattle();if(!battleOK(s)){clearBattle();return title()}
  Object.assign(GM,s.GM);GM.ch=Object.fromEntries(Object.entries(s.ch).map(([n,r])=>[n,fromRef(r)]));GM.bench=GM.bench||{};GM.swapped=GM.swapped||{};GM.combo=GM.combo||[0,0];GM.weather=GM.weather||'clear';INTRO=null;$('#intro').hidden=true;
  MAPNOW=MAP[GM.map];makeFighters();F.forEach((f,k)=>{Object.assign(f,s.F[k],{evo:true});if(f.ko){f.rot=-1.4*f.face;f.oy=8;f.alpha=.5}});enterBattleUI();
  log(`저장된 대결을 이어서 해요 · ${MAPNOW.n} · 날씨 ${WEATHER[GM.weather].n}`);await banner('<small>저장된 대결</small>이어서!','',1000);battleLoop(s.ptr,true)}
async function quitBattle(){$('#ctrl').innerHTML='';await banner('<small>대결이 저장됐어요</small>다음에 또!','',900);F=[];title()}
