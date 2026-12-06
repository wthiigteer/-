// ===== 공룡 대결: 메뉴 · 탐험 · 미니게임 · 저장 =====
function showMenu(on){$('#menu').hidden=!on;if(on){$('#hud').hidden=true;$('#ctrl').hidden=true}}
const URLC={};
function sprURL(look,evo){look=lk(look);const k=JSON.stringify(look)+evo;return URLC[k]||(URLC[k]=sprite(look,evo).img.toDataURL())}
const spr=(look,evo=false,cls='')=>`<img class="spr ${cls}" src="${sprURL(look,evo)}" alt="">`;
const iconURL=id=>URLC['i'+id]||(URLC['i'+id]=iconCanvas(ITEM[id],1).toDataURL());
const eggURL=()=>URLC.egg||(URLC.egg=eggCanvas().toDataURL());
const mapURL=m=>URLC['m'+m.id]||(URLC['m'+m.id]=mapBg(m).toDataURL());
function demo(){MAPNOW=pick(MAPS);GM.map=MAPNOW.id;const a=pick(DINOS),b=pick(DINOS);F=[mkF(0,db.chars[a.id],'',null,true),mkF(1,db.chars[b.id],'',null,true)];F.forEach(f=>f.evo=true)}
const M=h=>{$('#menu').innerHTML=josa(h);$('#menu').scrollTop=0};
const on=(sel,fn)=>document.querySelectorAll(sel).forEach(b=>b.onclick=()=>fn(b));
const elChips=a=>a.map(e=>`<span class="chip" style="--c:${ELEM[e].c}">${ELEM[e].n}</span>`).join('');
const leadOf=n=>{const m=mine(n);return m.slice().sort((a,b)=>GRADE[cgrade(b)].m-GRADE[cgrade(a)].m)[0]};

// ---------- 타이틀 ----------
function title(){INTRO=null;$('#intro').hidden=true;demo();showMenu(true);const n=db.last||['',''];const sb=loadBattle(),ok0=battleOK(sb);
  M(`<div class="panel tp">
  <h1>공룡 대결<small>픽셀 공룡 1:1 배틀 · 공룡 ${DINOS.length}종</small></h1>
  <div class="parade">${shuffle(DINOS).slice(0,12).map((d,i)=>`<span style="animation-delay:${i*-.17}s">${spr(d.id)}</span>`).join('')}</div>
  ${ok0?`<button class="big resume" id="resume">이어서 싸우기 <small>${esc(sb.GM.names[0])} vs ${esc(sb.GM.names[1])} · ${esc(MAP[sb.GM.map].n)}</small></button>`:''}
  <div class="pl"><div class="pbox" style="--pc:${PC[0]}"><label for="n0">P1 이름</label><input id="n0" maxlength="10" value="${esc(n[0]||'공룡친구1')}" autocomplete="off"><div class="own" id="own0"></div>
    <div class="row2"><button class="btn sm" data-room="0">내 공룡 방</button><button class="btn sm green" data-ex="0">탐험</button></div></div>
   <div class="pbox" style="--pc:${PC[1]}"><div class="mode" role="group" aria-label="2P 상대"><button data-mode="0" class="${GM.cpu?'':'on'}">친구와 (같은 기기)</button><button data-mode="1" class="${GM.cpu?'on':''}">컴퓨터와</button></div>
    <div id="p2f" ${GM.cpu?'hidden':''}><label for="n1">P2 이름</label><input id="n1" maxlength="10" value="${esc(n[1]||'공룡친구2')}" autocomplete="off"><div class="own" id="own1"></div>
     <div class="row2"><button class="btn sm" data-room="1">내 공룡 방</button><button class="btn sm green" data-ex="1">탐험</button></div></div>
    <div id="p2c" ${GM.cpu?'':'hidden'}><small class="hint">컴퓨터 트레이너와 싸워요. 탐험에서 만난 트레이너는 골라서 다시 도전할 수 있어요.</small><div class="opp" id="opp"></div></div></div></div>
  <button class="big" id="go">대결 시작!</button>
  <div class="row"><button class="btn sm" id="dex">공룡 도감 · 주인 보기</button><button class="btn sm" id="svp">게임 저장 · 불러오기</button><button class="btn sm" id="replay">인트로 다시 보기</button></div>
  <details><summary>게임 방법</summary><ol>
   <li><b>시작 공룡 5마리.</b> 처음 온 플레이어는 모두 똑같은 균형(A급 1 · B급 2 · C급 2)으로 5마리를 받아요. 모든 공룡은 딱 한 주인만 가질 수 있어요.</li>
   <li><b>2P 상대</b>: 같은 기기의 친구, 또는 컴퓨터 트레이너. 컴퓨터도 자기 공룡으로 싸우고, 이기면 내 공룡을 데려갈 수 있어요(다시 이겨서 되찾아요).</li>
   <li><b>맵 상성</b>: 맵마다 유리한 속성(스킬 위력 +15%, 매 턴 에너지 +5)과 불리한 속성(위력 −12%, 방어 −10%)이 있어요. 맵을 먼저 고르고 공룡을 골라요.</li>
   <li><b>준비 시간</b>: 아이템 2개로 강화. 싸움이 시작되면 변신!</li>
   <li><b>스킬 카드는 싸우는 도중에</b> 4장 중에서 골라 써요. 한 판에 최대 3장. <b>3장째를 쓰거나 "파이널 어빌리티"를 선언한 스킬을 쓰면 게임이 끝나요.</b> 그때 쓰러지지 않았으면 남은 체력 비율로 판정! 궁극기(금색)는 에너지가 꽉 차야 써요.</li>
   <li><b>탐험</b>: 지역을 골라 걸어 다니다 야생 공룡을 발견하면 미니게임(타이밍·연타·기억)에 성공해야 데려와요. 다른 트레이너를 만나면 그 트레이너와도 대결할 수 있어요.</li>
   <li><b>등급</b> S·A·B·C. S급은 셋뿐: 별똥이(탐험에서만), 그리고 번개발+푸딩 합체 라이토스. <b>유대</b>가 높을수록 강해져요.</li>
   <li><b>저장</b>: 모든 기록은 자동 저장. 대결 중 "저장하고 나가기"로 멈췄다가 이어서 할 수 있고, 저장 슬롯 3개와 저장 코드도 있어요.</li></ol>
   <p>키보드: 1 기본 공격 · 2 방어 · 3~6 스킬 카드 · F 파이널 어빌리티</p></details>
  <button class="link" id="reset">모든 기록 지우기</button></div>`);
  const nm=i=>$('#n'+i).value.trim();
  const bad=n=>!n||n==='CPU'||NPCN.includes(n);
  const ownH=n=>{if(!db.players[n])return`<small>새 플레이어! 공룡 5마리(A1·B2·C2)를 받아요</small>`;
    const m=mine(n),eg=db.players[n].eggs||0;return m.slice(0,8).map(c=>spr(clook(c))).join('')+(eg?`<img class="spr egg" src="${eggURL()}" alt="알">`:'')+`<small>${m.length}마리${eg?` · 알 ${eg}개`:''}</small>`};
  const opp=()=>{const p=db.players[nm(0)],met=p&&p.met?p.met.filter(isNPC):[];
    $('#opp').innerHTML=`<button class="ob ${!GM.npcSel?'on':''}" data-npc=""><b>랜덤 트레이너</b><small>아무나 만나요</small></button>`+
     met.map(x=>{const l=leadOf(x);return`<button class="ob ${GM.npcSel===x?'on':''}" data-npc="${esc(x)}">${l?spr(clook(l)):''}<b>${esc(x)}</b><small>${mine(x).length}마리</small></button>`}).join('')+
     (met.length?'':'<small class="hint">아직 만난 트레이너가 없어요. 탐험을 떠나 보세요!</small>');
    on('[data-npc]',b=>{GM.npcSel=b.dataset.npc;SFX.sel();opp()})};
  const upd=()=>{[0,1].forEach(i=>{const n=nm(i),o=$('#own'+i);const hide=bad(n);document.querySelectorAll(`[data-room="${i}"],[data-ex="${i}"]`).forEach(b=>b.hidden=hide);o.innerHTML=hide?'':ownH(n)});opp()};
  ['#n0','#n1'].forEach(s=>$(s).oninput=upd);upd();
  on('[data-mode]',b=>{GM.cpu=b.dataset.mode==='1';SFX.sel();$('#p2f').hidden=GM.cpu;$('#p2c').hidden=!GM.cpu;document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('on',x===b))});
  const check=(i)=>{const n=nm(i);if(bad(n)||(i===1&&n===nm(0))){$('#n'+i).classList.add('bad');$('#n'+i).focus();return null}return n};
  const remember=()=>{db.last=[nm(0),nm(1)||db.last[1]||'']};
  on('[data-room]',b=>{const i=+b.dataset.room,n=check(i);if(!n)return;remember();player(n);save();SFX.ok();room(n,title)});
  on('[data-ex]',b=>{const i=+b.dataset.ex,n=check(i);if(!n)return;remember();player(n);save();SFX.ok();explore(n,title)});
  $('#dex').onclick=()=>{SFX.ok();dex()};$('#replay').onclick=()=>intro();$('#svp').onclick=()=>{SFX.ok();savePanel()};
  if($('#resume'))$('#resume').onclick=()=>{SFX.ok();au();resumeBattle()};
  $('#reset').onclick=e=>{if(e.target.dataset.sure){try{['dinoDuel1','dinoDuel2',DBK,BK].forEach(k=>localStorage.removeItem(k))}catch(x){}db=fixDB(freshDB());save();title()}else{e.target.dataset.sure=1;e.target.textContent='정말 지울까요? 한 번 더 누르세요'}};
  $('#go').onclick=()=>{au();const a=check(0);if(!a)return;let b;
    if(GM.cpu){b=GM.npcSel&&isNPC(GM.npcSel)?GM.npcSel:pick(NPCN);const p=player(a);if(!p.met.includes(b))p.met.push(b)}else{b=check(1);if(!b)return}
    remember();player(a);if(!GM.cpu)player(b);GM.npc=GM.cpu?b:null;GM.names=[a,b];save();SFX.ok();GM.pick=[null,null];GM.prep=[null,null];GM.map=null;mapSel()}}

function dex(){const fo=fusionOf(db.chars.raptor.owner)?db.chars.raptor.owner:null;
  const row=(d,c)=>`<div class="dx" style="--gc:${GRADE[d.grade].c}">${spr(clook(c))}<b>${grB(d.grade)} ${esc(cname(c))}</b><small>${esc(d.sp)} · ${ELEM[d.el].n}${d.id==='raptor'||d.id==='ptera'?' · 합체 재료':''}${d.explore?' · <em>탐험 전용</em>':''}</small><small class="pasx">${esc(d.pas.n)}: ${esc(d.pas.d)}</small><span class="${c.owner?'ow':'wild'}">${c.owner?(isNPC(c.owner)?'트레이너 ':'')+esc(c.owner):'야생'}</span></div>`;
  const others=Object.values(db.chars).filter(c=>c.custom&&c.owner);
  M(`<div class="panel"><h2>공룡 도감 <small>${DINOS.length}종</small></h2><p class="hint">공룡마다 주인은 딱 한 명. 주인이 없으면 야생 공룡이라 탐험에서 만날 수 있어요.</p>
   <div class="dex">${DINOS.map(d=>row(d,db.chars[d.id])).join('')}
   <div class="dx fus" style="--gc:${GRADE.S.c}">${spr('storm',true)}<b>${grB('S')} 라이토스</b><small>번개발 + 푸딩 합체</small><small class="pasx">${esc(FUSION.pas.n)}: ${esc(FUSION.pas.d)}</small><span class="${fo?'ow':'wild'}">${fo?esc(fo)+' · 합체 가능':'한 주인이 둘 다 가져야 해요'}</span></div></div>
   ${others.length?`<h3>변종 · 직접 만든 공룡</h3><div class="dex">${others.map(c=>`<div class="dx" style="--gc:${GRADE[cgrade(c)].c}">${spr(clook(c))}<b>${grB(cgrade(c))} ${esc(cname(c))}</b><small>${esc(DINO[c.base].sp)} ${c.variant?'변종':'모양'}</small><span class="ow">${esc(c.owner)}</span></div>`).join('')}</div>`:''}
   <button class="big" id="bk">돌아가기</button></div>`);$('#bk').onclick=()=>{SFX.ok();title()}}

// ---------- 내 공룡 방: 꾸미기 · 쓰다듬기 · 알 부화 · 보내주기 ----------
function charCard(c,o={}){const g=cgrade(c),d=DINO[c.base],a=o.map?mapAdv(GM.map,d.el):0;
  return`<div class="cc ${o.on?'on':''}" style="--gc:${GRADE[g].c}">${grB(g)}${a?`<span class="advc ${a>0?'g':'b'}">${a>0?'유리':'불리'}</span>`:''}${spr(clook(c),!!c.fusion)}<b>${esc(cname(c))}</b><small>${c.fusion?'번개발+푸딩':esc(d.name)} · ${ELEM[d.el].n}</small><span class="hrt" title="유대 ${c.bond||0}">${hearts(c.bond||0)} ${bondName(c.bond||0)}</span></div>`}
function release(c){if(c.custom)delete db.chars[c.id];else{c.owner=null;c.bond=0}save()}
function room(name,back){const pl=player(name),m=mine(name);
  M(`<div class="panel room" style="--pc:#ff7ad9"><h2><b>${esc(name)}</b>의 공룡 방</h2><p class="hint">${m.length}/${MAX_OWN}마리 · 알 ${pl.eggs||0}개 · 쓰다듬기는 공룡마다 하루 3번(유대 +2)</p>
   <div class="rgrid">${m.map(c=>{const pt=c.pet&&c.pet.d===today()?c.pet.n:0;return`<div class="rc">${charCard(c)}
     <div class="bondbar"><i style="width:${c.bond||0}%"></i></div><small class="perk">유대 ${c.bond||0} · ${c.battles||0}전 ${c.wins||0}승</small>
     <div class="row2"><button class="btn sm" data-edit="${c.id}">꾸미기</button><button class="btn sm pink" data-pet="${c.id}" ${pt>=3?'disabled':''}>쓰다듬기 ${pt}/3</button></div>
     <button class="link sm" data-rel="${c.id}">야생으로 보내주기</button></div>`}).join('')}
    ${pl.eggs&&m.length<MAX_OWN?`<button class="rc eggc" id="hatch"><img class="spr egg" src="${eggURL()}" alt=""><b>알 부화시키기</b><small>나만의 공룡 만들기 (알 ${pl.eggs}개)</small></button>`:''}</div>
   ${!m.length&&!pl.eggs?'<p class="hint">공룡이 없어요. 탐험을 떠나거나 대결에 나가면 알을 받을 수 있어요.</p>':''}
   <button class="big" id="bk">돌아가기</button></div>`);
  $('#bk').onclick=()=>{SFX.ok();back()};if($('#hatch'))$('#hatch').onclick=()=>{SFX.ok();maker(name,null,()=>room(name,back))};
  on('[data-edit]',b=>{SFX.ok();maker(name,db.chars[b.dataset.edit],()=>room(name,back))});
  on('[data-rel]',b=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='정말요? 한 번 더 누르면 보내줘요';return}release(db.chars[b.dataset.rel]);SFX.ok();room(name,back)});
  on('[data-pet]',b=>{const c=db.chars[b.dataset.pet];if(!c.pet||c.pet.d!==today())c.pet={d:today(),n:0};if(c.pet.n>=3)return;
    c.pet.n++;c.bond=Math.min(100,(c.bond||0)+2);save();SFX.love();const card=b.closest('.rc');b.disabled=true;
    for(let i=0;i<6;i++){const h=document.createElement('span');h.className='heart';h.textContent='♥';h.style.left=(15+Math.random()*70)+'%';h.style.animationDelay=i*.08+'s';card.appendChild(h)}
    card.querySelector('.cc').classList.add('wiggle');setTimeout(()=>room(name,back),950)})}

function maker(name,ch,back){const isNew=!ch;const st=ch?{base:ch.base,nick:ch.nick||'',col:Object.assign({},ch.col||DINO[ch.base].col),acc:ch.acc||'none',pers:ch.pers||'none'}:{base:'rex',nick:'',col:Object.assign({},DINO.rex.col),acc:'none',pers:'none'};
  const shapes=DINOS.filter(x=>!x.explore);
  const draw=()=>{const d=DINO[st.base],look={base:st.base,col:st.col,acc:st.acc};
   M(`<div class="panel mk" style="--pc:#5cc8a0"><h2>${isNew?'알 부화시키기 · 나만의 공룡 만들기':`<b>${esc(cname(ch))}</b> 꾸미기`}</h2>
    <div class="mkw"><div class="pv" id="pv"><div class="pvs"><img class="spr lg" src="${sprURL(look,false)}" alt="평소 모습"><img class="spr lg" src="${sprURL(look,true)}" alt="변신 모습"></div><p>${esc(st.nick||d.name)} · ${grB(isNew?'C':cgrade(ch))} ${ELEM[d.el].n} 속성</p><small>왼쪽 평소 · 오른쪽 변신<br>특성 · ${esc(d.pas.n)}: ${esc(d.pas.d)}</small></div>
    <div>${isNew?`<h3>모양 고르기</h3><div class="shapes">${shapes.map(x=>`<button class="shp ${x.id===st.base?'on':''}" data-b="${x.id}" aria-label="${esc(x.sp)}">${spr(x.id)}</button>`).join('')}</div><p class="hint">모양에 따라 속성·특성·스킬 카드가 정해져요. 직접 만든 공룡은 C급이지만 유대 10으로 시작해요.</p>`:''}
     <h3><label for="nk">이름</label></h3><input id="nk" class="inp" maxlength="8" value="${esc(st.nick)}" placeholder="${isNew?'이름을 지어주세요':esc(d.name)}">
     ${[['c','몸 색'],['b','배 색'],['a','무늬 색']].map(([k,l])=>`<h3>${l}</h3><div class="sw">${SWATCH.map(s=>`<button class="swc ${st.col[k]===s?'on':''}" data-c="${k}" data-v="${s}" style="background:${s}" aria-label="${l} ${s}"></button>`).join('')}</div>`).join('')}
     <h3>액세서리</h3><div class="opts">${Object.entries(ACC).map(([k,v])=>`<button class="opt ${st.acc===k?'on':''}" data-acc="${k}">${v}</button>`).join('')}</div>
     <h3>성격</h3><div class="opts">${Object.entries(PERS).map(([k,v])=>`<button class="opt ${st.pers===k?'on':''}" data-pers="${k}">${v.n}<small>${v.d}</small></button>`).join('')}</div>
     <div class="row"><button class="btn" id="dflt">원래 색으로</button><button class="big" id="sv">${isNew?'부화시키기!':'저장'}</button><button class="btn" id="bk">취소</button></div></div></div></div>`);
   const keep=()=>{st.nick=$('#nk').value.trim()};
   on('[data-b]',b=>{keep();st.base=b.dataset.b;st.col=Object.assign({},DINO[st.base].col);SFX.sel();draw()});
   on('[data-c]',b=>{keep();st.col[b.dataset.c]=b.dataset.v;SFX.sel();draw()});
   on('[data-acc]',b=>{keep();st.acc=b.dataset.acc;SFX.sel();draw()});
   on('[data-pers]',b=>{keep();st.pers=b.dataset.pers;SFX.sel();draw()});
   $('#dflt').onclick=()=>{keep();st.col=Object.assign({},DINO[st.base].col);SFX.sel();draw()};$('#bk').onclick=()=>{SFX.ok();back()};
   $('#sv').onclick=async()=>{const nick=$('#nk').value.trim();
     if(isNew){if(!nick){$('#nk').classList.add('bad');$('#nk').focus();return}const pl=player(name);if(!pl.eggs||mine(name).length>=MAX_OWN)return back();
       const id=uid();db.chars[id]={id,base:st.base,owner:name,nick,col:st.col,acc:st.acc,pers:st.pers,bond:10,custom:true,battles:0,wins:0};pl.eggs--;save();
       $('#sv').disabled=true;const pv=$('#pv');pv.innerHTML=`<img class="spr lg egg shake" src="${eggURL()}" alt=""><p>두근두근…</p>`;SFX.crack();await sleep(500);SFX.crack();await sleep(500);SFX.pop();
       pv.innerHTML=`<img class="spr lg pop" src="${sprURL({base:st.base,col:st.col,acc:st.acc},false)}" alt=""><p><b>${esc(nick)}</b> 탄생! 유대 10으로 시작해요</p>`;await sleep(1500);back()}
     else{Object.assign(ch,{nick,col:st.col,acc:st.acc,pers:st.pers});save();SFX.ok();back()}}};draw()}

// ---------- 대결 준비: 맵 → 공룡 → 아이템 ----------
function curtain(i,next,what){if(GM.cpu)return next();
  M(`<div class="panel curtain" style="--pc:${PC[i]}"><h2><b>${esc(GM.names[i])}</b> 차례!</h2><p>${what}<br>${esc(GM.names[1-i])}은(는) 잠깐 화면을 보지 마세요.</p><button class="big" id="ok">준비됐어요</button></div>`);
  $('#ok').onclick=()=>{SFX.ok();next()};$('#ok').focus()}
function mapSel(){let cur=GM.map||pick(MAPS).id;
  const draw=()=>{const fx=MAPFX[cur];M(`<div class="panel maps"><h2>싸울 장소를 먼저 골라요</h2><p class="hint">맵마다 유리한 속성은 스킬 위력 +15% · 매 턴 에너지 +5, 불리한 속성은 위력 −12% · 방어 −10%</p>
   <div class="mgrid">${MAPS.map(m=>`<button class="mcard ${m.id===cur?'on':''}" data-id="${m.id}"><img src="${mapURL(m)}" alt=""><b>${esc(m.n)}</b><span class="mfx"><i>유리</i>${elChips(MAPFX[m.id].g)}</span><span class="mfx b"><i>불리</i>${elChips(MAPFX[m.id].b)}</span></button>`).join('')}</div>
   <p class="mnote"><b>${esc(MAP[cur].n)}</b> · 유리 ${elChips(fx.g)} · 불리 ${elChips(fx.b)}${fx.note?' · '+fx.note:''}</p>
   <div class="row"><button class="btn" id="rnd">랜덤!</button><button class="big" id="ok">여기서 싸우자!</button><button class="btn" id="bk">처음으로</button></div></div>`);
   on('.mcard',b=>{cur=b.dataset.id;MAPNOW=MAP[cur];SFX.sel();draw()});
   $('#rnd').onclick=()=>{cur=pick(MAPS).id;MAPNOW=MAP[cur];SFX.sel();draw()};$('#bk').onclick=()=>{SFX.ok();title()};
   $('#ok').onclick=()=>{GM.map=cur;MAPNOW=MAP[cur];SFX.ok();select(0)}};MAPNOW=MAP[cur];draw()}
// 컴퓨터 트레이너는 자기 공룡 중에서 맵에 유리한 쪽을 골라요
function npcPick(n){if(!mine(n).length){addVariant(db,pick(['B','C']),n,20);save()}const fu=fusionOf(n);if(fu&&Math.random()<.7)return fu;
  const sc=c=>GRADE[cgrade(c)].m*100+mapAdv(GM.map,DINO[c.base].el)*12+(c.bond||0)/10+Math.random()*10;return mine(n).sort((a,b)=>sc(b)-sc(a))[0]}
function select(i){if(GM.cpu&&i===1){GM.ch[1]=npcPick(GM.names[1]);return prep(0)}
  const name=GM.names[i];
  curtain(i,()=>{const own=()=>{const m=mine(name),fu=fusionOf(name);return fu?[fu,...m]:m};
   if(!own().length){const pl=player(name);if(!pl.eggs){pl.eggs=1;save()}return maker(name,null,()=>select(i))}
   let cur=own().find(c=>c.id===GM.pick[i])?GM.pick[i]:own()[0].id;
   const draw=()=>{const list=own(),c=list.find(x=>x.id===cur)||list[0],d=DINO[c.base],g=cgrade(c),gm=GRADE[g].m,b=c.bond||0,a=mapAdv(GM.map,d.el);
    M(`<div class="panel sel" style="--pc:${PC[i]}"><h2><b>${esc(name)}</b>: 대결에 나갈 공룡을 골라요 <small>· ${esc(MAP[GM.map].n)}${GM.cpu?' · 상대 '+esc(GM.names[1]):''}</small></h2>
     <div class="selw"><div><div class="grid">${list.map(x=>`<button class="pick ${x.fusion?'fus':''}" data-id="${x.id}">${charCard(x,{on:x.id===c.id,map:1})}</button>`).join('')}</div>
      <div class="row"><button class="btn sm" id="rm">내 공룡 방 (꾸미기 · 알)</button></div></div>
     <div class="det" style="--gc:${GRADE[g].c}">${spr(clook(c),true,'lg')}<h3>${grB(g)} ${esc(cname(c))} <small>${esc(d.sp)}</small> <span class="chip" style="--c:${ELEM[d.el].c}">${ELEM[d.el].n}</span> ${advB(a)}</h3>
      ${c.fusion?'<p class="pas fusp">번개발과 푸딩이 합체한 S급! 지면 두 마리 모두 상대에게 갈 수 있어요.</p>':''}
      <div class="stats">${[['체력',d.hp*gm+((d.pas.m||{}).hp||0),210],['공격',d.atk*gm,19],['방어',d.def*gm,17],['속도',d.spd,14]].map(([n,v,mx])=>`<div><span>${n}</span><i><em style="width:${Math.min(100,v/mx*100)}%"></em></i><b>${Math.round(v)}</b></div>`).join('')}</div>
      <p class="pas"><b>특성 · ${esc(d.pas.n)}</b> ${esc(d.pas.d)}${c.pers&&c.pers!=='none'?`<br><b>성격 · ${PERS[c.pers].n}</b> ${PERS[c.pers].d}`:''}${a?`<br><b>맵 · ${a>0?'유리':'불리'}</b> ${a>0?'스킬 위력 +15%, 매 턴 에너지 +5':'위력 −12%, 방어 −10%'}`:''}</p>
      <div class="bondbox"><b>유대 ${hearts(b)} ${bondName(b)} (${b})</b><div class="bondbar"><i style="width:${b}%"></i></div><small>${bondPerks(b).join(' · ')}</small></div>
      <h3>스킬 카드 <small>싸우는 도중에 최대 3장을 골라 써요</small></h3><div class="cards4">${d.sk.map(s=>`<div class="${cardCls(s)} mini" style="${cardSty(s,d.el)}">${cardBody(s,d.el)}</div>`).join('')}</div>
      <button class="big" id="ok">${esc(cname(c))}(으)로 결정!</button></div></div></div>`);
    on('.pick',b=>{cur=b.dataset.id;SFX.sel();draw()});
    $('#rm').onclick=()=>{SFX.ok();room(name,()=>select(i))};
    $('#ok').onclick=()=>{GM.pick[i]=c.id;GM.ch[i]=c;SFX.ok();i===0?select(1):prep(0)}};draw()},'공룡을 골라요.')}

let prepTimer;const PREPT=30;
function prep(i){clearInterval(prepTimer);const ch=GM.ch[i],d=DINO[ch.base];
  if(GM.cpu&&i===1){GM.prep[1]={items:shuffle(ITEMS.map(x=>x.id)).slice(0,2)};return battle()}
  curtain(i,()=>{let its=[],left=PREPT;
   const done=()=>{clearInterval(prepTimer);GM.prep[i]={items:its.slice()};SFX.ok();i===0?prep(1):battle()};
   const draw=()=>{M(`<div class="panel prep" style="--pc:${PC[i]}"><h2><b>${esc(GM.names[i])}</b>의 준비 시간 <span class="timer" id="tm">${left}</span></h2>
    <div class="tbar"><i id="tb" style="width:${left/PREPT*100}%"></i></div>
    <div class="prepw"><div class="pv">${spr(clook(ch),!!ch.fusion,'lg')}<div class="pits">${its.map(id=>`<img src="${iconURL(id)}" alt="">`).join('')}</div><p>${esc(cname(ch))} · 싸움이 시작되면 ${ch.fusion?'합체 후 ':''}변신해요!</p></div>
    <div><h3>강화 아이템 <small>${its.length}/2</small></h3><div class="pk it">${ITEMS.map(t=>`<button class="pc ${its.includes(t.id)?'on':''}" data-t="${t.id}"><img src="${iconURL(t.id)}" alt=""><b>${esc(t.n)}</b><small>${esc(t.d)}</small></button>`).join('')}</div>
    <h3>내 스킬 카드 <small>싸우는 도중에 골라 써요 · 최대 3장 · 3장째나 파이널 스킬을 쓰면 게임 끝</small></h3><div class="cards4">${d.sk.map(s=>`<div class="${cardCls(s)} mini" style="${cardSty(s,d.el)}">${cardBody(s,d.el)}</div>`).join('')}</div>
    <button class="big" id="ok">준비 완료!</button></div></div></div>`);
    on('[data-t]',b=>{const k=b.dataset.t;if(its.includes(k))its=its.filter(x=>x!==k);else{if(its.length>=2)its.shift();its.push(k)}SFX.sel();draw()});
    $('#ok').onclick=done};
   draw();prepTimer=setInterval(()=>{left--;const t=$('#tm'),b=$('#tb');if(t){t.textContent=left;b.style.width=(left/PREPT*100)+'%';t.classList.toggle('hurry',left<=10)}if(left<=0)done()},1000)},'준비 시간이에요. 아이템을 몰래 골라요.')}

// ---------- 결과 ----------
function result(w,l){showMenu(true);
  const bondMsg=[];[w,l].forEach(f=>{parts(f.ch).forEach(c=>{c.battles=(c.battles||0)+1;if(f===w)c.wins=(c.wins||0)+1;const add=f===w?12:5;c.bond=Math.min(100,(c.bond||0)+add);if(!isNPC(f.name))bondMsg.push(`${esc(cname(c))} 유대 +${add} (${bondName(c.bond)})`)})});save();
  const lc=parts(l.ch),lname=cname(l.ch);
  const fin=msg=>{M(`<div class="panel res" style="--pc:${PC[w.p]}"><h2><b>${esc(w.name)}</b> 승리!</h2><div class="duo">${spr(w.look,true,'lg hop')}<span>VS</span>${spr(l.look,false,'lg sad')}</div><p class="msg">${msg}</p>
    ${bondMsg.length?`<p class="bondmsg">${bondMsg.join('<br>')}</p>`:''}<div class="row"><button class="big" id="again">다시 대결!</button><button class="btn" id="home">처음으로</button></div></div>`);
    $('#again').onclick=()=>{SFX.ok();GM.prep=[null,null];mapSel()};$('#home').onclick=()=>{SFX.ok();title()}};
  const after=()=>{let s='';if(isNPC(l.name)){if(!mine(l.name).length)addVariant(db,pick(['B','C']),l.name,20)}
    else{const pl=player(l.name);if(!mine(l.name).length&&!pl.eggs){pl.eggs=1;s=`<br>${esc(l.name)}에게 새 알이 생겼어요! 내 공룡 방에서 부화시켜요.`}}return s};
  const take=yes=>{let msg;
    if(yes){lc.forEach(c=>{c.owner=w.name;c.bond=0});
      msg=w.cpu?`${esc(w.name)}이(가) <b>${esc(lname)}</b>를 데려갔어요… 다시 이기면 되찾을 수 있어요!`:`${esc(w.name)}이(가) <b>${esc(lname)}</b>${lc.length>1?'(번개발+푸딩)':''}를 데려갔어요! 새 주인과 유대 0부터 시작해요.`}
    else{if(!w.cpu){const p=player(w.name);p.eggs=(p.eggs||0)+1}msg=w.cpu?`${esc(w.name)}은(는) ${esc(lname)}를 돌려보내 주었어요.`:`${esc(w.name)}은(는) ${esc(lname)}를 보내주고 <b>알 1개</b>를 받았어요!`}
    msg+=after();save();SFX.ok();fin(msg)};
  if(w.cpu){M(`<div class="panel res"><h2>${esc(w.name)} 승리!</h2><div class="duo">${spr(w.look,true,'lg hop')}<span>VS</span>${spr(l.look,false,'lg sad')}</div><p class="msg">${esc(w.name)}이(가) ${esc(lname)}를 데려갈지 고민 중…</p></div>`);setTimeout(()=>take(Math.random()<.5),1400);return}
  const full=mine(w.name).length+lc.length>MAX_OWN;
  M(`<div class="panel res" style="--pc:${PC[w.p]}"><h2><b>${esc(w.name)}</b> 승리!</h2><div class="duo">${spr(w.look,true,'lg hop')}<span>VS</span>${spr(l.look,false,'lg sad')}</div>
   <p class="msg">${esc(l.name)}의 <b>${esc(lname)}</b>${lc.length>1?' (번개발+푸딩 두 마리)':''}를 데려갈까요?<br><small>공룡은 한 주인만 가질 수 있어요. 데려가면 상대에게서 사라지고, 유대는 0부터 다시 쌓아요. 보내주면 알 1개를 받아요.</small>${full?`<br><small>방이 꽉 찼어요 (최대 ${MAX_OWN}마리)</small>`:''}</p>
   <div class="row"><button class="big" id="y" ${full?'disabled':''}>데려가기</button><button class="btn" id="n">보내주고 알 받기</button></div></div>`);
  $('#y').onclick=()=>take(true);$('#n').onclick=()=>take(false)}

// ---------- 탐험 ----------
const EXN=6;
function explore(name,back){const pl=player(name);if(!pl.ex||pl.ex.d!==today())pl.ex={d:today(),n:0};let cur=GM.exReg||pick(MAPS).id;
  const draw=()=>{const fx=MAPFX[cur],left=EXN-pl.ex.n;M(`<div class="panel ex" style="--pc:#5cc85c"><h2><b>${esc(name)}</b>의 탐험</h2>
   <p class="hint">오늘 남은 탐험 ${left}/${EXN}번 · 야생 공룡을 발견하면 미니게임에 성공해야 데려와요 · 다른 트레이너를 만날 수도 있어요 · ${mine(name).length}/${MAX_OWN}마리</p>
   <div class="mgrid">${MAPS.map(m=>`<button class="mcard ${m.id===cur?'on':''}" data-id="${m.id}"><img src="${mapURL(m)}" alt=""><b>${esc(m.n)}</b><span class="mfx"><i>자주 만남</i>${elChips(MAPFX[m.id].g)}</span></button>`).join('')}</div>
   <p class="mnote"><b>${esc(MAP[cur].n)}</b>: ${elChips(fx.g)} 속성 공룡을 자주 만나요. 아주 드물게 탐험에서만 사는 공룡도!</p>
   <div class="row"><button class="big" id="go" ${left>0?'':'disabled'}>${left>0?'탐험 출발!':'오늘은 다 했어요'}</button><button class="btn" id="bk">돌아가기</button></div></div>`);
   on('.mcard',b=>{cur=b.dataset.id;GM.exReg=cur;MAPNOW=MAP[cur];SFX.sel();draw()});$('#bk').onclick=()=>{SFX.ok();back()};
   $('#go').onclick=()=>{if(pl.ex.n>=EXN)return;pl.ex.n++;save();SFX.ok();exploreGo(name,cur,()=>explore(name,back),back)}};MAPNOW=MAP[cur];draw()}
function wildFind(reg){const fx=MAPFX[reg],free=DINOS.filter(d=>!db.chars[d.id].owner);
  if(free.length&&Math.random()<.85){const w=free.map(d=>(fx.g.includes(d.el)?3:1)*(d.explore?(d.id==='cosmo'?.25:1.4):1));let r=Math.random()*w.reduce((a,b)=>a+b,0);
    for(let i=0;i<free.length;i++){r-=w[i];if(r<=0)return db.chars[free[i].id]}return db.chars[free[0].id]}
  const gr=pick(['C','C','B','B','A']);const pool=DINOS.filter(d=>!d.explore&&d.grade===gr),good=pool.filter(d=>fx.g.includes(d.el));
  return makeVariant(gr,null,0,pick(good.length&&Math.random()<.6?good:pool))}
async function exploreGo(name,reg,again,home){const pl=player(name);showMenu(false);MAPNOW=MAP[reg];
  const lead=leadOf(name)||{base:'proto',col:null,acc:'none',nick:'',bond:0,pers:'none'};GM.map=reg;
  const f=mkF(0,lead,name,null,true);f.x=50;f.face=1;F=[f];
  for(let i=0;i<4;i++){SFX.step();const tx=f.x+55;await tween(f,'x',tx,.5,e=>e);if(i<3)txt(f.x,FEET-96,pick(['총총','두리번','킁킁','…','어디 보자']),'#ffffff',11,.9)}
  const r=Math.random(),full=mine(name).length>=MAX_OWN;
  const ev=r<.56?'wild':r<.8?'npc':r<.9?'egg':'none';
  if(ev!=='none'){txt(f.x,FEET-104,'!','#ffe066',28,1.2);SFX.pop();shake(3);flash(.4)}else txt(f.x,FEET-100,'…','#ffffff',16,1.2);
  await sleep(800);F=[];showMenu(true);
  const P=(h,btns)=>M(`<div class="panel enc" style="--pc:#5cc85c"><p class="where">${esc(MAP[reg].n)} 탐험 중</p>${h}<div class="row">${btns}</div></div>`);
  const bk=`<button class="btn" id="again">계속 탐험</button><button class="btn" id="home">처음으로</button>`;
  const wire=()=>{if($('#again'))$('#again').onclick=()=>{SFX.ok();again()};if($('#home'))$('#home').onclick=()=>{SFX.ok();home()}};
  if(ev==='wild'){const c=wildFind(reg),d=DINO[c.base],g=cgrade(c),gm=pick(Object.keys(MG));
    P(`<h2>야생의 <b>${esc(cname(c))}</b>이(가) 나타났다!</h2><div class="encw" style="--gc:${GRADE[g].c}">${spr(clook(c),false,'lg hop')}<div><h3>${grB(g)} ${esc(cname(c))} <small>${esc(d.sp)}${c.variant?' 변종':''}</small> <span class="chip" style="--c:${ELEM[d.el].c}">${ELEM[d.el].n}</span></h3>
      <p class="pas"><b>특성 · ${esc(d.pas.n)}</b> ${esc(d.pas.d)}</p>${d.explore?'<p class="rare">탐험에서만 만날 수 있는 희귀 공룡!</p>':''}
      <p>데려오려면 <b>${MG[gm][0]}</b> 미니게임에 성공해야 해요. (${g}급 난이도)</p>${full?`<p class="warn">방이 꽉 찼어요 (최대 ${MAX_OWN}마리). 공룡 방에서 한 마리를 보내줘야 데려올 수 있어요.</p>`:''}</div></div>`,
      `<button class="big" id="try" ${full?'disabled':''}>잡기 도전!</button><button class="btn" id="let">그냥 보내주기</button>${bk}`);wire();
    $('#let').onclick=()=>{SFX.ok();again()};
    $('#try').onclick=async()=>{SFX.ok();const ok=await MG[gm][1](g);
      if(ok){c.owner=name;c.bond=5;if(!db.chars[c.id])db.chars[c.id]=c;save();SFX.win();
        P(`<h2>성공! <b>${esc(cname(c))}</b>을(를) 데려왔어요!</h2><div class="encw">${spr(clook(c),false,'lg pop')}<div><p>${esc(name)}의 새 친구가 됐어요. 유대 5에서 시작해요.</p><p class="hint">${mine(name).length}/${MAX_OWN}마리</p></div></div>`,bk)}
      else{SFX.miss();P(`<h2>앗, <b>${esc(cname(c))}</b>이(가) 도망갔어요…</h2><div class="encw">${spr(clook(c),false,'lg run')}<div><p>다음엔 꼭 잡을 수 있을 거예요!</p></div></div>`,bk)}wire()};return}
  if(ev==='npc'){const nm=shuffle(NPCN.filter(x=>!pl.met.includes(x)))[0]||pick(NPCN),info=db.players[nm],first=!pl.met.includes(nm);if(first)pl.met.push(nm);save();
    if(!mine(nm).length){addVariant(db,pick(['B','C']),nm,20);save()}
    P(`<h2>트레이너 <b>${esc(nm)}</b>을(를) 만났어요!</h2><div class="encw npc"><div class="nps">${mine(nm).slice(0,3).map(c=>spr(clook(c),false,'md')).join('')}</div><div><p class="say">"${esc(info.desc)}… 너도 공룡 트레이너구나? ${first?'반가워!':'또 만났네!'} 언제든 대결하자!"</p>
      <p class="hint">${esc(nm)}의 공룡 ${mine(nm).length}마리 · 이제 '컴퓨터와' 대결에서 ${esc(nm)}을(를) 골라 도전할 수 있어요.</p></div></div>`,
      `<button class="big" id="fight">지금 대결!</button><button class="btn" id="later">다음에</button>${bk}`);wire();
    $('#later').onclick=()=>{SFX.ok();again()};
    $('#fight').onclick=()=>{SFX.ok();au();GM.cpu=true;GM.npc=nm;GM.npcSel=nm;GM.names=[name,nm];GM.pick=[null,null];GM.prep=[null,null];GM.map=reg;db.last[0]=name;save();mapSel()};return}
  if(ev==='egg'){pl.eggs=(pl.eggs||0)+1;save();SFX.pop();P(`<h2>풀숲에서 <b>알</b>을 발견했어요!</h2><div class="encw"><img class="spr lg egg shake" src="${eggURL()}" alt=""><div><p>내 공룡 방에서 부화시켜 나만의 공룡을 만들 수 있어요. (알 ${pl.eggs}개)</p></div></div>`,bk);wire();return}
  P(`<h2>조용한 하루였어요…</h2><div class="encw">${spr(clook(lead),false,'lg')}<div><p>${esc(cname(lead))}와(과) 산책하며 유대가 조금 쌓였어요. (유대 +1)</p></div></div>`,bk);
  if(lead.id&&db.chars[lead.id]){lead.bond=Math.min(100,(lead.bond||0)+1);save()}wire()}

// ---------- 미니게임 (등급이 높을수록 어려워요) ----------
function mgTiming(g){return new Promise(res=>{const zone={C:.26,B:.2,A:.15,S:.1}[g],spd={C:.8,B:1,A:1.25,S:1.5}[g];let tries=0,hits=0,pos=0,dir=1,zs=.2+Math.random()*.55,lock=false,end=false,lt=performance.now();
  M(`<div class="panel mg"><h2>타이밍 맞추기!</h2><p class="hint">움직이는 막대가 초록 칸에 들어왔을 때 누르세요. 3번 중 2번 성공하면 잡아요! (스페이스 키도 돼요)</p>
   <div class="tbar2"><i class="z" id="z" style="left:${zs*100}%;width:${zone*100}%"></i><b id="mk"></b></div><p class="score" id="sc">○ ○ ○</p><button class="big" id="hit">지금!</button></div>`);
  const sc=[];const step=now=>{if(end)return;const dt=Math.min(.05,(now-lt)/1000);lt=now;if(!lock){pos+=dir*spd*dt;if(pos>1){pos=1;dir=-1}if(pos<0){pos=0;dir=1}const m=$('#mk');if(m)m.style.left=pos*100+'%'}requestAnimationFrame(step)};requestAnimationFrame(step);
  const hit=()=>{if(lock||end)return;const ok=pos>=zs&&pos<=zs+zone;tries++;if(ok)hits++;ok?SFX.ok():SFX.miss();sc.push(ok?'●':'✕');$('#sc').textContent=sc.concat(Array(3-tries).fill('○')).join(' ');$('#mk').className=ok?'ok':'no';lock=true;
   setTimeout(()=>{if(hits>=2||tries-hits>=2||tries>=3){end=true;document.removeEventListener('keydown',kd);return res(hits>=2)}lock=false;$('#mk').className='';zs=.1+Math.random()*.7;$('#z').style.left=zs*100+'%'},550)};
  const kd=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();hit()}};document.addEventListener('keydown',kd);$('#hit').onclick=hit})}
function mgMash(g){return new Promise(res=>{const need={C:18,B:24,A:30,S:36}[g],TL=6;let n=0,end=false;const t0=performance.now();
  M(`<div class="panel mg"><h2>연타하기!</h2><p class="hint">${TL}초 안에 버튼을 ${need}번 눌러 게이지를 꽉 채우세요! (스페이스 키도 돼요)</p>
   <div class="gauge"><i id="gg"></i></div><p class="score"><span id="tl">${TL.toFixed(1)}</span>초 · <span id="cnt">0</span>/${need}</p><button class="big mash" id="hit">꾹!</button></div>`);
  const fin=ok=>{if(end)return;end=true;clearInterval(iv);document.removeEventListener('keydown',kd);setTimeout(()=>res(ok),400)};
  const iv=setInterval(()=>{const l=TL-(performance.now()-t0)/1000;const t=$('#tl');if(t)t.textContent=Math.max(0,l).toFixed(1);if(l<=0)fin(n>=need)},100);
  const hit=()=>{if(end)return;n++;SFX.sel();$('#gg').style.width=Math.min(100,n/need*100)+'%';$('#cnt').textContent=n;if(n>=need){SFX.ok();fin(true)}};
  const kd=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(!e.repeat)hit()}};document.addEventListener('keydown',kd);$('#hit').onclick=hit})}
function mgMemory(g){return new Promise(async res=>{const len={C:3,B:4,A:5,S:6}[g],pads=[['◆','#ff7a59'],['●','#4fb3ff'],['▲','#5cc85c'],['★','#ffd23f']],seq=Array.from({length:len},()=>Math.random()*4|0);let k=0,ready=false,end=false;
  M(`<div class="panel mg"><h2>순서 기억하기!</h2><p class="hint" id="mh">반짝이는 순서를 잘 보세요… (${len}개)</p>
   <div class="pads">${pads.map(([s,c],i)=>`<button class="pad" data-p="${i}" style="--c:${c}" disabled>${s}</button>`).join('')}</div><p class="score" id="sc">${'○'.repeat(len)}</p></div>`);
  const pb=i=>document.querySelector(`[data-p="${i}"]`);await sleep(700);
  for(const i of seq){pb(i).classList.add('lit');SFX.pad(i);await sleep(480);pb(i).classList.remove('lit');await sleep(180)}
  $('#mh').textContent='이제 같은 순서로 눌러요!';document.querySelectorAll('.pad').forEach(b=>b.disabled=false);ready=true;
  on('.pad',b=>{if(!ready||end)return;const i=+b.dataset.p;SFX.pad(i);b.classList.add('lit');setTimeout(()=>b.classList.remove('lit'),160);
    if(i!==seq[k]){end=true;SFX.miss();$('#mh').textContent='앗, 틀렸어요!';return setTimeout(()=>res(false),600)}
    k++;$('#sc').textContent='●'.repeat(k)+'○'.repeat(len-k);if(k>=len){end=true;SFX.ok();$('#mh').textContent='완벽해요!';setTimeout(()=>res(true),500)}})})}
const MG={timing:['타이밍 맞추기',mgTiming],mash:['연타하기',mgMash],memory:['순서 기억하기',mgMemory]};

// ---------- 게임 저장: 슬롯 3개 · 저장 코드 ----------
const SLOTK=i=>'dinoDuelSlot'+i;
const snap=()=>({t:Date.now(),db,battle:loadBattle()});
function applySnap(s){db=fixDB(s.db);save();if(s.battle)try{localStorage.setItem(BK,JSON.stringify(s.battle))}catch(e){}else clearBattle()}
const enc=o=>'DINO1:'+btoa(unescape(encodeURIComponent(JSON.stringify(o))));
const dec=s=>{s=s.trim();if(!s.startsWith('DINO1:'))throw 0;const o=JSON.parse(decodeURIComponent(escape(atob(s.slice(6)))));if(!o.db||!o.db.chars)throw 0;return o};
function savePanel(){const sl=[1,2,3].map(i=>{try{return JSON.parse(localStorage.getItem(SLOTK(i)))}catch(e){return null}});
  const who=s=>Object.keys(s.db.players).filter(n=>!s.db.players[n].npc);
  M(`<div class="panel svp"><h2>게임 저장 · 불러오기</h2><p class="hint">기록은 언제나 자동 저장돼요. 지금 상태를 슬롯에 따로 보관하거나, 저장 코드로 다른 기기에 옮길 수 있어요.</p>
   <div class="slots">${sl.map((s,k)=>`<div class="slot"><b>슬롯 ${k+1}</b><small>${s?new Date(s.t).toLocaleString('ko-KR')+'<br>'+who(s).map(esc).join(', ')+(s.battle?' · 대결 중':''):'비어 있음'}</small>
     <div class="row2"><button class="btn sm" data-sv="${k+1}">여기에 저장</button><button class="btn sm" data-ld="${k+1}" ${s?'':'disabled'}>불러오기</button></div></div>`).join('')}</div>
   <h3><label for="code">저장 코드</label></h3><textarea id="code" class="inp code" rows="3" spellcheck="false" placeholder="코드 만들기를 누르거나, 받은 코드를 붙여 넣으세요"></textarea>
   <div class="row"><button class="btn" id="mk">코드 만들기</button><button class="btn" id="cp">복사</button><button class="btn" id="im">코드로 불러오기</button></div>
   <p class="hint" id="msg" role="status"></p><button class="big" id="bk">돌아가기</button></div>`);
  const msg=t=>$('#msg').textContent=t;
  on('[data-sv]',b=>{try{localStorage.setItem(SLOTK(b.dataset.sv),JSON.stringify(snap()));SFX.ok();savePanel();$('#msg').textContent=`슬롯 ${b.dataset.sv}에 저장했어요!`}catch(e){msg('저장 공간이 부족해요.')}});
  on('[data-ld]',b=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='지금 기록을 덮어써요. 한 번 더!';return}try{applySnap(JSON.parse(localStorage.getItem(SLOTK(b.dataset.ld))));SFX.win();title()}catch(e){msg('불러오지 못했어요.')}});
  $('#mk').onclick=()=>{$('#code').value=enc(snap());$('#code').select();SFX.ok();msg('코드를 만들었어요. 복사해서 보관하세요!')};
  $('#cp').onclick=async()=>{const v=$('#code').value||enc(snap());$('#code').value=v;$('#code').select();try{await navigator.clipboard.writeText(v);msg('복사했어요!')}catch(e){try{document.execCommand('copy');msg('복사했어요!')}catch(x){msg('직접 선택해서 복사해 주세요.')}}};
  $('#im').onclick=()=>{let o;try{o=dec($('#code').value)}catch(e){SFX.miss();return msg('코드가 올바르지 않아요.')}if(!$('#im').dataset.sure){$('#im').dataset.sure=1;$('#im').textContent='지금 기록을 덮어써요. 한 번 더!';return}applySnap(o);SFX.win();title()};
  $('#bk').onclick=()=>{SFX.ok();title()}}

intro();
