// ===== 공룡 대결: 도장 깨기 · 하루 미션 · 도감 보상 · 친밀도 · 기록 · 방 꾸미기 =====
function toast(h){const t=$('#toast');t.innerHTML=josa(h);t.className='';void t.offsetWidth;t.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>t.className='',2800)}
const sRng=seed=>rng(hashS(seed));
const rShuffle=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// ---------- 도장 깨기: 트레이너 10명을 차례로 이기고 배지를 모아요 ----------
// [관장, 맵, 공룡 등급, 레벨, 배지 이름, 배지 색, 교체 공룡 수]
const GYMS=[
 ['꼬마 대장 루루','park','C',3,'새싹 배지','#9be15d',0],
 ['바다소녀 미오','beach','B',5,'물결 배지','#5cc8f0',0],
 ['벚꽃 소녀 하루','sakura','B',7,'벚꽃 배지','#ffb3c7',1],
 ['번개 소녀 빵빵','storm','B',9,'번개 배지','#ffe066',1],
 ['아이돌 별님','stage','B',11,'별빛 배지','#ff9fd0',1],
 ['화석 사냥꾼 도치','fossil','A',13,'화석 배지','#c9a26a',1],
 ['탐험가 하늘','sky','A',15,'바람 배지','#9fd8ff',1],
 ['보랏빛 리나','moon','A',17,'달빛 배지','#b79cff',2],
 ['그림자 닌자 카게','temple','A',19,'그림자 배지','#6a5a8a',2],
 ['공룡박사 모모','canyon','A',21,'박사 배지','#ff7a59',2]];
const GYMCOIN=i=>i>=11?2500:i>=10?1500:150+i*40;
const BOSSCOL={c:'#4a2c78',b:'#d9c8ff',a:'#ff5fd2'},KINGCOL={c:'#1e2a6a',b:'#bfe3ff',a:'#7df9ff'};
// [보스 이름, 맵, 추천 레벨, 무늬색, 합체 공룡 이름, 교체 공룡들]
const BOSSD=[[BOSS,'moon',24,BOSSCOL,'달빛 라이토스',[['cosmo','초승달 코스모',{c:'#3a2a6a',b:'#e8d8ff',a:'#ffe066'},'S'],['mosa','심연의 모사',null,'A']]],
 [BOSS2,'planet',28,KINGCOL,'별빛 라이토스',[['cosmo','은하 코스모',{c:'#2a2a5a',b:'#9fd8ff',a:'#ffe066'},'S'],['plesio','별바다 플레시오',{c:'#2a4a9a',b:'#dff3ff',a:'#ffe066'},'A'],['quetz','유성 케찰',null,'A']]]];
function gymTeam(i){const [npc,map,gr,lv,, ,nb]=GYMS[i],r=sRng('gym'+i),fx=MAPFX[map];
  let pool=DINOS.filter(d=>fx.g.includes(d.el));if(pool.length<3)pool=DINOS.slice();
  const pickSp=used=>{const ok=pool.filter(d=>!used.includes(d.id)),g=ok.filter(d=>d.grade===gr);const l=g.length?g:ok.length?ok:DINOS;return l[Math.floor(r()*l.length)]};
  const used=[],acc=['crown','star','party','flower','ribbon','glasses','sprout','none'];
  return Array.from({length:1+nb},(_,j)=>{const d=pickSp(used);used.push(d.id);
    return{id:'g'+i+'_'+j,temp:true,base:d.id,owner:npc,nick:'',col:null,acc:acc[Math.floor(r()*acc.length)],cos:'none',pers:'none',bond:30+i*5,custom:false,grade:gr,lv:lv-j,battles:0,wins:0}})}
function bossTeam(k=0){const [npc,,lv,col,fn,bn]=BOSSD[k],L=lv+2,part=b=>({base:b,col,acc:'none',cos:'none',lv:L});
  return[{id:'boss'+k,temp:true,fusion:true,base:'storm',owner:npc,nick:fn,col,acc:'galaxy',cos:k?'aurora':'none',pers:'none',bond:90,grade:'S',lv:L,big:1.12,parts:[part('raptor'),part('ptera')]},
   ...bn.map(([b,n,c,g],j)=>({id:'boss'+k+'_'+j,temp:true,base:b,owner:npc,nick:n,col:c,acc:'none',cos:'none',pers:'none',bond:80,grade:g,lv:L-1}))]}
const gymName=i=>i>=11?'숨은 보스 · '+BOSS2:i>=10?'최종 보스 · '+BOSS:`${i+1}관 · ${GYMS[i][0]}`;
function storyPage(name,back){const p=player(name),b=p.badge||0;
  const card=i=>{const bk=i-10,boss=i>=10,g=GYMS[i],bd=BOSSD[bk],npc=boss?bd[0]:g[0],done=bk===1?!!p.boss2:boss?!!p.boss:i<b,next=bk===1?!!p.boss&&!p.boss2:boss?b>=10&&!p.boss:i===b,lock=!done&&!next,map=boss?bd[1]:g[1];
    return`<div class="gym ${done?'done':''} ${next?'next':''} ${lock?'lock':''} ${boss?'boss b'+bk:''}">${lock&&boss?'<div class="qm">?</div>':boss?`<img class="ava pic big" src="img/t${10+bk}_big.png" alt="">`:ownImg(npc,'md')}
      <div class="gi"><b>${boss?(lock?(bk?'??? 숨은 보스':'??? 최종 보스'):esc(gymName(i))):esc(gymName(i))}</b><small>${esc(MAP[map].n)} · 추천 Lv.${boss?bd[2]:g[3]} · ${boss?`S급 합체 공룡 + 교체 ${bd[5].length}마리`:grB(g[2])+'급 공룡 '+(1+g[6])+'마리'}</small>
      ${boss?`<small>${lock?(bk?'최종 보스를 이기면 나타나요':'배지 10개를 모으면 나타나요'):esc(db.players[npc].desc)}${done?' · 캐릭터 해금!':''}</small>`:`<span class="badge" style="--bc:${g[5]}">${done?'★':''}</span><small>${esc(g[4])}</small>`}</div>
      ${lock?'<span class="lk">🔒</span>':`<button class="btn sm ${next?'gold':''}" data-gym="${i}">${done?'다시 도전':'도전!'}</button>`}</div>`};
  M(`<div class="panel story" style="--pc:#ffd23f"><h2><b>${esc(name)}</b>의 도장 깨기</h2>
   <p class="hint">트레이너 10명을 순서대로 이기면 배지를 받아요. 배지 10개를 모으면 <b>최종 보스</b>, 그다음엔 <b>숨은 보스</b>까지! 보스를 이기면 그 보스를 내 캐릭터로 쓸 수 있어요. 공룡을 빼앗기지 않아요.</p>
   <div class="badges">${GYMS.map((g,i)=>`<span class="badge ${i<b?'on':''}" style="--bc:${g[5]}" title="${esc(g[4])}">${i<b?'★':i+1}</span>`).join('')}<span class="badge boss ${p.boss?'on':''}" title="최종 보스">${p.boss?'🌙':'?'}</span>${p.boss?`<span class="badge boss k ${p.boss2?'on':''}" title="숨은 보스">${p.boss2?'⭐':'?'}</span>`:''}</div>
   <div class="gyms">${[...Array(12).keys()].map(card).join('')}</div>
   <button class="big" id="bk">돌아가기</button></div>`);
  $('#bk').onclick=()=>{SFX.ok();back()};
  on('[data-gym]',x=>{SFX.ok();au();storyStart(name,+x.dataset.gym)})}
function storyStart(name,i){const bk=i-10,boss=i>=10,npc=boss?BOSSD[bk][0]:GYMS[i][0],team=boss?bossTeam(bk):gymTeam(i);
  Object.assign(GM,{mode:'cpu',size:1,team:[[name],[npc]],ctl:{[name]:'h',[npc]:'c'},ch:{[npc]:team[0]},prep:{},bench:{[npc]:team.slice(1).map(chRef)},map:boss?BOSSD[bk][1]:GYMS[i][1],
    story:{i,boss:boss?bk+1:0,title:gymName(i),wx:boss?'night':null},npcSel:''});db.last[0]=name;save();MAPNOW=MAP[GM.map];selectAll(0)}
function storyResult(w,notes){const st=GM.story,me=GM.team[0][0],p=player(me),won=w===0,i=st.i,npc=GM.team[1][0];let msg='';
  if(won){const first=st.boss===2?!p.boss2:st.boss?!p.boss:i===(p.badge||0);const c=first?GYMCOIN(i):40;p.coin+=c;
    if(first){if(st.boss===1){p.boss=true;if(!p.cos.includes('galaxy'))p.cos.push('galaxy');msg=`<b>최종 보스 ${esc(BOSS)}를 물리쳤어요!</b> 전설 코스튬 <b>은하 왕관</b>과 ${c} 코인!<br>이제 여왕을 내 캐릭터로 쓸 수 있어요.<br><b class="warn">숨은 보스가 나타났어요!</b>`}
      else if(st.boss===2){p.boss2=true;msg=`<b>숨은 보스 ${esc(BOSS2)}까지 물리쳤어요! 완전 정복!</b> +${c} 코인<br>이제 별의 왕을 내 캐릭터로 쓸 수 있어요.`}
      else{p.badge=i+1;msg=`<span class="badge on big" style="--bc:${GYMS[i][5]}">★</span><b>${esc(GYMS[i][4])}</b>을(를) 받았어요! +${c} 코인${p.badge>=10?'<br><b class="warn">배지 10개! 최종 보스가 나타났어요!</b>':''}`}}
    else msg=`다시 이겼어요! +${c} 코인`}
  else{p.coin+=COIN.lose;msg=`아쉽게 졌어요… 공룡 레벨을 올리고 다시 도전해요! (+${COIN.lose} 코인)`}
  save();const head=`<div class="owns">${poseImg(me,won?'cheer':'down','md '+(won?'hop':'sad2'))}<span>VS</span>${poseImg(npc,won?'down':'cheer','md '+(won?'sad2':'hop'))}</div>`;
  M(`<div class="panel res story" style="--pc:${PC[w]}">${head}<h2>${esc(st.title)} · <b>${won?'승리!':'패배'}</b></h2><p class="say">"${esc(lineOf(npc,won?3:2))}"</p>
    <div class="duo">${F.filter(f=>f.p===w).map(f=>spr(f.look,true,'lg hop')).join('')}<span>VS</span>${F.filter(f=>f.p!==w).map(f=>spr(f.look,false,'lg sad')).join('')}</div>
    <p class="msg">${msg}</p>${notes.length?`<p class="bondmsg">${notes.join('<br>')}</p>`:''}
    <div class="row">${!won||st.boss||i+1<10||p.badge>=10?`<button class="big" id="nx">${won?(st.boss?'도장 목록':'다음 도장으로'):'다시 도전!'}</button>`:''}<button class="btn" id="home">처음으로</button></div></div>`);
  if($('#nx'))$('#nx').onclick=()=>{SFX.ok();won?storyPage(me,title):storyStart(me,i)};$('#home').onclick=()=>{SFX.ok();title()}}

// ---------- 하루 미션: 날마다 3개, 다 하면 코인 ----------
const MISP=[{id:'battle',n:'대결 3번 하기',need:3,coin:60},{id:'win',n:'대결에서 2번 이기기',need:2,coin:80},{id:'win2',n:'2:2 대결에서 이기기',need:1,coin:90},
 {id:'final',n:'파이널 어빌리티 쓰기',need:1,coin:60},{id:'adv',n:'맵이 유리한 공룡으로 이기기',need:1,coin:70},{id:'explore',n:'탐험 2번 떠나기',need:2,coin:60},
 {id:'catch',n:'탐험에서 공룡 데려오기',need:1,coin:90},{id:'pet',n:'공룡 쓰다듬기 5번',need:5,coin:40},{id:'gacha',n:'뽑기 1번 돌리기',need:1,coin:40},
 {id:'story',n:'도장 깨기 도전하기',need:1,coin:70},{id:'combo',n:'2:2 합동기 쓰기',need:1,coin:70},{id:'wx',n:'비나 눈 오는 날 이기기',need:1,coin:70},{id:'swap',n:'1:1에서 공룡 교체하기',need:1,coin:50}];
const MIS=Object.fromEntries(MISP.map(m=>[m.id,m]));
function misToday(p,name){if(!p.mis||p.mis.d!==today())p.mis={d:today(),list:rShuffle(MISP.map(m=>m.id),sRng(today()+name)).slice(0,3).map(id=>({id,got:0,ok:0}))};return p.mis}
function mis(name,id,n=1){if(!name||isNPC(name)||!db.players[name])return;const p=db.players[name],m=misToday(p,name).list.find(x=>x.id===id);if(!m||m.got>=MIS[id].need)return;
  m.got=Math.min(MIS[id].need,m.got+n);if(m.got>=MIS[id].need)setTimeout(()=>toast(`<b>미션 완료!</b> ${esc(MIS[id].n)}<br><small>${esc(name)} · 수첩에서 보상 받기</small>`),300);save()}
const misReady=name=>{const p=db.players[name];return p&&!p.npc?misToday(p,name).list.filter(m=>m.got>=MIS[m.id].need&&!m.ok).length:0};

// ---------- 도감 보상: 가져 본 공룡 종류 10 · 20 · 30 ----------
const DEXR=[{n:10,coin:300},{n:20,coin:500,cos:'dragon'},{n:30,coin:1000,cos:'aurora'}];
function dexSync(name){const p=db.players[name];if(!p||p.npc)return;mine(name).forEach(c=>parts(c).forEach(x=>{if(DINO[x.base]&&x.base!=='storm'&&!p.dexs.includes(x.base))p.dexs.push(x.base)}))}

// ---------- 트레이너 친밀도: 2:2에서 같이 싸우면 올라가요 ----------
const AFFR=[{n:30,t:'coin',v:200,d:'200 코인'},{n:60,t:'egg',d:'공룡 알'},{n:100,t:'cos',v:'friend',d:'전용 코스튬 우정 스카프'}];
function affGrant(name,npc,out){const p=player(name);p.affr[npc]=p.affr[npc]||0;while(p.affr[npc]<AFFR.length&&(p.aff[npc]||0)>=AFFR[p.affr[npc]].n){const r=AFFR[p.affr[npc]++];
  if(r.t==='coin')p.coin+=r.v;if(r.t==='egg')p.eggs=(p.eggs||0)+1;if(r.t==='cos'&&!p.cos.includes(r.v))p.cos.push(r.v);out.push(`<b>${esc(npc)}</b>이(가) 선물을 줬어요: ${r.d}! 🎁`)}}

// ---------- 대결이 끝나면: 레벨 · 기록 · 미션 · 친밀도 · 도감 ----------
function afterBattle(w){const out=[];const lg=Math.max(...F.filter(f=>f.p!==w).map(f=>({C:0,B:2,A:4,S:6}[f.grade]||0)));
  F.forEach(f=>{const won=f.p===w,hum=!isNPC(f.name);
    parts(f.ch).forEach(c=>{const up=giveXP(c,won?14+lg:7);if(up&&hum)out.push(`${esc(cname(c))} 레벨 업! Lv.${up.from} → <b>Lv.${up.to}</b>${up.evo?` · <b class="evo">${STN2[stageOf(up.to)]} 진화!</b>`:''}`)});
    if(!hum)return;const p=player(f.name),r=p.rec;if(won){r.w++;r.cur++;r.best=Math.max(r.best,r.cur)}else{r.l++;r.cur=0}if(f.finUsed)r.fin++;
    mis(f.name,'battle');if(f.finUsed)mis(f.name,'final');if(GM.combo&&GM.combo[f.p])mis(f.name,'combo');if(GM.swapped&&GM.swapped[f.name])mis(f.name,'swap');if(GM.story)mis(f.name,'story');
    if(won){mis(f.name,'win');if(GM.size>1)mis(f.name,'win2');if(f.adv>0)mis(f.name,'adv');if(GM.weather==='rain'||GM.weather==='snow')mis(f.name,'wx')}
    GM.team[f.p].filter(x=>x!==f.name&&isNPC(x)).forEach(x=>{const add=won?10:4;p.aff[x]=Math.min(100,(p.aff[x]||0)+add);out.push(`${esc(x)}와(과) 친밀도 +${add} (${p.aff[x]}/100)`);affGrant(f.name,x,out)});
    dexSync(f.name)});save();return out}

// ---------- 내 수첩: 미션 · 도감 보상 · 기록 · 랭킹 ----------
function notebook(name,back,tab='mis'){const p=player(name);dexSync(name);misToday(p,name);save();
  const TABS=[['mis','하루 미션'],['al','트레이너 · 연맹'],['dex','도감 보상'],['rec','기록 · 랭킹']];if(tab==='al')return allies(name,()=>notebook(name,back,'mis'));let body='';
  if(tab==='mis')body=`<p class="hint">미션은 매일 바뀌어요. 오늘(${today()})의 미션 3개!</p><div class="mis">${p.mis.list.map((m,j)=>{const d=MIS[m.id],ok=m.got>=d.need;
    return`<div class="mi ${m.ok?'got':''}"><b>${esc(d.n)}</b><div class="bondbar"><i style="width:${m.got/d.need*100}%"></i></div><small>${m.got}/${d.need} · 보상 ${d.coin} 코인</small>
      <button class="btn sm ${ok&&!m.ok?'gold':''}" data-mc="${j}" ${ok&&!m.ok?'':'disabled'}>${m.ok?'받았어요':ok?'보상 받기':'진행 중'}</button></div>`}).join('')}</div>`;
  if(tab==='dex'){const n=p.dexs.length;body=`<p class="hint">지금까지 가져 본 공룡 종류: <b>${n}</b> / ${DINOS.length}종. 많이 모을수록 큰 보상!</p>
    <div class="mis">${DEXR.map((r,j)=>{const got=p.dexr.includes(j),ok=n>=r.n;return`<div class="mi ${got?'got':''}"><b>${r.cos?`<img class="spr" src="${cosURL(r.cos)}" alt="">`:''}${r.n}종 모으기</b><div class="bondbar"><i style="width:${Math.min(100,n/r.n*100)}%"></i></div><small>${r.coin} 코인${r.cos?' + 전설 코스튬 '+esc(COS[r.cos].n):''}</small>
      <button class="btn sm ${ok&&!got?'gold':''}" data-dr="${j}" ${ok&&!got?'':'disabled'}>${got?'받았어요':ok?'보상 받기':`${n}/${r.n}`}</button></div>`}).join('')}</div>
    <div class="dexm">${DINOS.map(d=>`<span class="${p.dexs.includes(d.id)?'':'no'}" title="${p.dexs.includes(d.id)?esc(d.name):'???'}">${spr(d.id)}</span>`).join('')}</div>`}
  if(tab==='rec'){const r=p.rec,t=r.w+r.l,m=mine(name),fav=m.slice().sort((a,b)=>(b.battles||0)-(a.battles||0))[0],top=m.slice().sort((a,b)=>clv(b)-clv(a))[0];
    body=`<div class="recs"><div><b>${r.w}</b><small>승리</small></div><div><b>${r.l}</b><small>패배</small></div><div><b>${t?Math.round(r.w/t*100):0}%</b><small>승률</small></div>
      <div><b>${r.cur}</b><small>지금 연승</small></div><div><b>${r.best}</b><small>최고 연승</small></div><div><b>${p.badge||0}${p.boss?'+👑':''}</b><small>배지</small></div><div><b>${r.fin}</b><small>파이널 사용</small></div><div><b>${p.dexs.length}</b><small>도감</small></div></div>
      <div class="favs">${fav&&fav.battles?`<div class="cc">${spr(clook(fav),false,'lg')}<b>최애 공룡 · ${esc(cname(fav))}</b><small>${fav.battles}전 ${fav.wins||0}승</small></div>`:''}
      ${top?`<div class="cc">${spr(clook(top),true,'lg')}<b>최고 레벨 · ${esc(cname(top))}</b><small>Lv.${clv(top)} ${STN2[stageOf(clv(top))]}</small></div>`:''}</div>`}
  if(tab==='rec'){const ps=Object.entries(db.players).filter(([n,q])=>!q.npc&&q.rec).map(([n,q])=>({n,q,t:q.rec.w+q.rec.l})).sort((a,b)=>b.q.rec.w-a.q.rec.w||(b.q.rec.w/(b.t||1))-(a.q.rec.w/(a.t||1)));
    body+=`<h3>랭킹 <small>이 기기에서 플레이한 친구들</small></h3><div class="rank">${ps.map((x,i)=>`<div class="rk ${x.n===name?'me':''}"><em>${i+1}</em>${ownImg(x.n,'xs')}<b>${esc(x.n)}</b><span>${x.q.rec.w}승 ${x.q.rec.l}패 · ${x.t?Math.round(x.q.rec.w/x.t*100):0}% · 최고 ${x.q.rec.best}연승 · 배지 ${x.q.badge||0}${x.q.boss?'👑':''}</span></div>`).join('')||'<p class="hint">아직 기록이 없어요.</p>'}</div>`}
  M(`<div class="panel nb" style="--pc:#3fae5a"><h2><b>${esc(name)}</b>의 수첩 <span class="coin">${p.coin} 코인</span></h2>
   <div class="tabs">${TABS.map(([k,l])=>`<button data-tab="${k}" class="${tab===k?'on':''}">${l}${k==='mis'&&misReady(name)?' <i class="dot"></i>':''}</button>`).join('')}</div>${body}
   <button class="big" id="bk">돌아가기</button></div>`);
  on('[data-tab]',b=>{SFX.sel();notebook(name,back,b.dataset.tab)});$('#bk').onclick=()=>{SFX.ok();back()};
  on('[data-mc]',b=>{const m=p.mis.list[+b.dataset.mc];if(m.ok||m.got<MIS[m.id].need)return;m.ok=1;p.coin+=MIS[m.id].coin;save();SFX.win();toast(`+${MIS[m.id].coin} 코인!`);notebook(name,back,tab)});
  on('[data-dr]',b=>{const j=+b.dataset.dr,r=DEXR[j];if(p.dexr.includes(j)||p.dexs.length<r.n)return;p.dexr.push(j);p.coin+=r.coin;if(r.cos&&!p.cos.includes(r.cos))p.cos.push(r.cos);save();SFX.win();toast(`도감 보상! +${r.coin} 코인${r.cos?' · '+esc(COS[r.cos].n):''}`);notebook(name,back,tab)})}

// ---------- 방 꾸미기: 벽지 · 바닥 · 가구, 공룡들이 돌아다녀요 ----------
const FURN={
 w0:{n:'크림 벽지',k:'wall',p:0},w1:{n:'하늘 줄무늬',k:'wall',p:120},w2:{n:'별밤 벽지',k:'wall',p:200},w3:{n:'정글 잎사귀',k:'wall',p:160},w4:{n:'딸기 물방울',k:'wall',p:160},w5:{n:'바다 물결',k:'wall',p:180},
 f0:{n:'나무 마루',k:'floor',p:0},f1:{n:'푹신 잔디',k:'floor',p:100},f2:{n:'체크 타일',k:'floor',p:120},f3:{n:'구름 카펫',k:'floor',p:160},
 window:{n:'창문',k:'item',p:100},shelf:{n:'책장',k:'item',p:120},trophy:{n:'트로피 선반',k:'item',p:300},rug:{n:'동그란 러그',k:'item',p:90},
 bed:{n:'공룡 침대',k:'item',p:150},plant:{n:'화분',k:'item',p:60},lamp:{n:'스탠드',k:'item',p:80},ball:{n:'공 장난감',k:'item',p:50},tank:{n:'어항',k:'item',p:180},slide:{n:'미끄럼틀',k:'item',p:250}};
const MAXFURN=7;
const RW=240,RH=120,RF=84;
function drawWall(x,id){const R=(a,b,c,d,col)=>{x.fillStyle=col;x.fillRect(a,b,c,d)};
  if(id==='w1'){R(0,0,RW,RF,'#dff3ff');for(let i=0;i<RW;i+=16)R(i,0,8,RF,'#c4e8ff')}
  else if(id==='w2'){R(0,0,RW,RF,'#1e2350');const r=sRng('stars');for(let i=0;i<40;i++)R(Math.floor(r()*RW),Math.floor(r()*RF),1,1,r()<.3?'#ffe066':'#ffffff');R(200,10,10,10,'#fff3b0');R(203,10,7,7,'#1e2350')}
  else if(id==='w3'){R(0,0,RW,RF,'#cdeec0');const r=sRng('leaf');for(let i=0;i<26;i++){const a=Math.floor(r()*RW),b=Math.floor(r()*RF);R(a,b,5,2,'#7fc86a');R(a+1,b-1,3,1,'#9be15d')}}
  else if(id==='w4'){R(0,0,RW,RF,'#ffe3ea');for(let j=6;j<RF;j+=14)for(let i=(j/14|0)%2*10+4;i<RW;i+=20){R(i,j,4,4,'#ff8fab');R(i+1,j-1,2,1,'#7fc86a')}}
  else if(id==='w5'){R(0,0,RW,RF,'#bfe9ff');for(let j=10;j<RF;j+=12)for(let i=0;i<RW;i+=12){R(i,j,6,1,'#7fcfff');R(i+6,j+1,6,1,'#7fcfff')}}
  else{R(0,0,RW,RF,'#fff4dc');for(let i=0;i<RW;i+=24)R(i,0,1,RF,'#f2e2c0')}
  R(0,RF-4,RW,4,'#b07a4a')}
function drawFloor(x,id){const R=(a,b,c,d,col)=>{x.fillStyle=col;x.fillRect(a,b,c,d)};
  if(id==='f1'){R(0,RF,RW,RH-RF,'#7fc86a');const r=sRng('grass');for(let i=0;i<60;i++)R(Math.floor(r()*RW),RF+Math.floor(r()*(RH-RF)),1,2,'#5fae4a')}
  else if(id==='f2'){for(let j=RF;j<RH;j+=8)for(let i=0;i<RW;i+=8)R(i,j,8,8,((i+j)/8)%2?'#ffffff':'#ffd9a0')}
  else if(id==='f3'){R(0,RF,RW,RH-RF,'#e8f4ff');for(let i=0;i<RW;i+=30){R(i+4,RF+8,18,6,'#ffffff');R(i+10,RF+5,8,3,'#ffffff');R(i+18,RF+22,16,5,'#ffffff')}}
  else{R(0,RF,RW,RH-RF,'#c98d58');for(let j=RF+6;j<RH;j+=7)R(0,j,RW,1,'#b07a4a');for(let j=RF;j<RH;j+=7)R(((j*13)%40),j,1,7,'#b07a4a')}}
function drawItem(x,id){const R=(a,b,c,d,col)=>{x.fillStyle=col;x.fillRect(a,b,c,d)};
  switch(id){
   case'window':R(18,14,40,30,'#6a4a2a');R(21,17,34,24,'#9fe0ff');R(37,17,2,24,'#6a4a2a');R(21,28,34,2,'#6a4a2a');R(24,20,8,3,'#ffffff');break;
   case'shelf':R(66,40,30,44,'#8a5a32');R(68,42,26,40,'#6a4024');[[70,'#ff7a59'],[74,'#5cc8f0'],[78,'#ffe066'],[84,'#9be15d']].forEach(([a,c])=>R(a,46,3,10,c));[[70,'#b79cff'],[75,'#ff9fd0'],[81,'#ffffff']].forEach(([a,c])=>R(a,62,4,10,c));R(68,58,26,2,'#8a5a32');R(68,74,26,2,'#8a5a32');break;
   case'trophy':R(100,30,30,3,'#8a5a32');R(108,20,10,8,'#ffd23f');R(110,28,6,2,'#c99a1a');R(106,21,2,4,'#ffd23f');R(118,21,2,4,'#ffd23f');R(111,22,2,3,'#fff8c0');break;
   case'rug':x.fillStyle='#ff9fd0';x.beginPath();x.ellipse(122,102,40,10,0,0,7);x.fill();x.fillStyle='#ffd1e6';x.beginPath();x.ellipse(122,102,28,6,0,0,7);x.fill();break;
   case'bed':R(170,72,56,14,'#6a4a2a');R(172,66,52,8,'#ffffff');R(186,64,38,10,'#5cc8f0');R(174,62,12,6,'#fff4dc');R(168,60,4,26,'#8a5a32');R(224,66,4,20,'#8a5a32');break;
   case'plant':R(6,70,12,14,'#c96a3a');R(5,69,14,2,'#e08a5a');R(11,54,2,16,'#3f9a4a');R(5,56,6,3,'#7fd860');R(13,52,6,3,'#7fd860');R(6,62,5,3,'#9be15d');R(13,60,5,3,'#9be15d');break;
   case'lamp':R(148,82,10,3,'#3a3a4a');R(152,50,2,32,'#3a3a4a');R(144,42,18,10,'#ffd23f');R(146,44,14,6,'#fff3a0');x.globalAlpha=.18;x.fillStyle='#fff3a0';x.beginPath();x.moveTo(146,52);x.lineTo(160,52);x.lineTo(170,84);x.lineTo(136,84);x.fill();x.globalAlpha=1;break;
   case'ball':x.fillStyle='#ff5f5f';x.beginPath();x.arc(98,106,6,0,7);x.fill();R(92,105,12,2,'#ffffff');R(97,100,2,12,'#ffe066');break;
   case'tank':R(196,40,32,22,'#8fdcff');R(196,40,32,3,'#d9f3ff');R(194,62,36,4,'#6a4a2a');R(204,48,6,4,'#ff9f40');R(202,49,2,2,'#ff9f40');R(216,54,5,3,'#ffe066');R(214,55,2,1,'#ffe066');R(199,56,2,6,'#3f9a4a');R(225,52,2,10,'#3f9a4a');break;
   case'slide':x.fillStyle='#5cc8f0';x.beginPath();x.moveTo(30,62);x.lineTo(36,62);x.lineTo(62,100);x.lineTo(54,100);x.fill();R(26,62,4,38,'#ff7a59');R(36,62,2,38,'#ff7a59');for(let j=68;j<100;j+=6)R(26,j,12,2,'#ffd23f');break}}
const FORDER=['window','trophy','shelf','tank','rug','slide','bed','plant','lamp','ball'];
function drawRoom(x,deco){drawWall(x,deco.wall);drawFloor(x,deco.floor);FORDER.filter(k=>deco.items.includes(k)).forEach(k=>drawItem(x,k))}
function furnURL(id){const k='f'+id;if(URLC[k])return URLC[k];const c=document.createElement('canvas');c.width=RW;c.height=RH;const x=c.getContext('2d');
  const f=FURN[id];if(f.k==='wall'){drawWall(x,id);drawFloor(x,'f0')}else if(f.k==='floor'){drawWall(x,'w0');drawFloor(x,id)}else{x.fillStyle='#fff4dc';x.fillRect(0,0,RW,RH);drawFloor(x,'f0');drawItem(x,id)}
  return URLC[k]=c.toDataURL()}
// 공룡들이 방 안을 돌아다녀요
function roomScene(cv,name){const x=cv.getContext('2d');x.imageSmoothingEnabled=false;const p=player(name),m=mine(name).slice(0,8),r=Math.random;
  const ds=m.map((c,i)=>({c,img:sprite(clook(c),false).img,x:20+r()*(RW-40),y:RF+8+r()*(RH-RF-14),vx:0,t:r()*2,hop:0,face:r()<.5?1:-1}));
  cv.onclick=e=>{const b=cv.getBoundingClientRect(),mx=(e.clientX-b.left)/b.width*RW,my=(e.clientY-b.top)/b.height*RH;ds.forEach(d=>{if(Math.abs(d.x-mx)<14&&my>d.y-30&&my<d.y+4){d.hop=.5;SFX.love()}})};
  let lt=performance.now();const step=now=>{if(!document.body.contains(cv))return;const dt=Math.min(.05,(now-lt)/1000);lt=now;
    drawRoom(x,p.deco);ds.sort((a,b)=>a.y-b.y).forEach(d=>{d.t-=dt;if(d.t<=0){d.t=1+r()*2.5;d.vx=r()<.4?0:(r()<.5?-1:1)*(10+r()*14);if(d.vx)d.face=d.vx>0?1:-1;d.vy=(r()-.5)*6}
      d.x+=d.vx*dt;d.y+=(d.vy||0)*dt;if(d.x<14||d.x>RW-14){d.vx*=-1;d.face*=-1;d.x=Math.max(14,Math.min(RW-14,d.x))}d.y=Math.max(RF+6,Math.min(RH-4,d.y));
      if(d.hop>0)d.hop-=dt;const h=d.hop>0?Math.sin(d.hop*Math.PI*2)*6:d.vx?Math.abs(Math.sin(now/120))*1.5:0;
      x.globalAlpha=.25;x.fillStyle='#000';x.beginPath();x.ellipse(d.x,d.y,9,2,0,0,7);x.fill();x.globalAlpha=1;
      x.save();x.translate(Math.round(d.x),Math.round(d.y-h));x.scale(d.face*.62,.62);x.drawImage(d.img,-22,-40);x.restore();
      if(d.hop>0){x.fillStyle='#ff5f8f';x.font='8px '+FONT;x.fillText('♥',d.x-3,d.y-30-h)}});
    requestAnimationFrame(step)};requestAnimationFrame(step)}
function decoPage(name,back,tab='item'){const p=player(name),d=p.deco,owns=k=>FURN[k].p===0||p.furn.includes(k);
  const list=Object.keys(FURN).filter(k=>FURN[k].k===tab);
  M(`<div class="panel deco" style="--pc:#ff9fd0"><h2><b>${esc(name)}</b>의 방 꾸미기 <span class="coin">${p.coin} 코인</span></h2>
   <canvas class="roomcv" id="rcv" width="${RW}" height="${RH}"></canvas><p class="hint">공룡을 누르면 콩콩 뛰어요! 가구는 ${MAXFURN}개까지 놓을 수 있어요.</p>
   <div class="tabs">${[['item','가구'],['wall','벽지'],['floor','바닥']].map(([k,l])=>`<button data-tab="${k}" class="${tab===k?'on':''}">${l}</button>`).join('')}</div>
   <div class="goods">${list.map(k=>{const f=FURN[k],own=owns(k),on=tab==='item'?d.items.includes(k):d[tab]===k;
     return`<div class="good fur ${on?'on':''}"><img src="${furnURL(k)}" alt=""><b>${esc(f.n)}</b>${own?`<button class="btn sm ${on?'':'green'}" data-use="${k}">${tab==='item'?(on?'치우기':'놓기'):(on?'쓰는 중':'바꾸기')}</button>`:`<button class="btn sm gold" data-buy="${k}" ${p.coin<f.p?'disabled':''}>${f.p} 코인</button>`}</div>`}).join('')}</div>
   <button class="big" id="bk">돌아가기</button></div>`);
  roomScene($('#rcv'),name);$('#bk').onclick=()=>{SFX.ok();back()};on('[data-tab]',b=>{SFX.sel();decoPage(name,back,b.dataset.tab)});
  on('[data-buy]',b=>{const k=b.dataset.buy,f=FURN[k];if(p.coin<f.p||owns(k))return;p.coin-=f.p;p.furn.push(k);if(f.k==='item'){if(d.items.length<MAXFURN)d.items.push(k)}else d[f.k]=k;save();SFX.pop();decoPage(name,back,tab)});
  on('[data-use]',b=>{const k=b.dataset.use,f=FURN[k];if(f.k==='item'){if(d.items.includes(k))d.items=d.items.filter(x=>x!==k);else if(d.items.length<MAXFURN)d.items.push(k);else return toast(`가구는 ${MAXFURN}개까지 놓을 수 있어요`)}else d[f.k]=k;save();SFX.sel();decoPage(name,back,tab)})}
