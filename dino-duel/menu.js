// ===== 공룡 대결: 메뉴 · 탐험 · 미니게임 · 저장 =====
function showMenu(on){$('#menu').hidden=!on;if(on){INBATTLE=false;$('#hud').hidden=true;$('#ctrl').hidden=true}}
const URLC={};
function sprURL(look,evo){look=lk(look);const k=JSON.stringify(look)+evo;return URLC[k]||(URLC[k]=sprite(look,evo).img.toDataURL())}
const spr=(look,evo=false,cls='')=>`<img class="spr ${cls}" src="${sprURL(look,evo)}" alt="">`;
const iconURL=id=>URLC['i'+id]||(URLC['i'+id]=iconCanvas(ITEM[id]||PITEM[id],1).toDataURL());
const lookURL=o=>{if(o.k==='p')return'img/t'+((o.i|0)%TRALL)+'.png';const k='o'+JSON.stringify(o);return URLC[k]||(URLC[k]=ownerCanvas(o).toDataURL())};
const ownURL=n=>lookURL(ownerLook(n));
const ownImg=(n,cls='')=>`<img class="ava ${ownerLook(n).k==='p'?'pic':''} ${cls}" src="${ownURL(n)}" alt="${esc(n)}">`;
const poseImg=(n,r,cls='')=>{const pp=posePath(ownerLook(n),r);return pp?`<img class="ava pic ${cls}" src="${pp}" alt="${esc(n)}">`:ownImg(n,cls)};
const eggURL=()=>URLC.egg||(URLC.egg=eggCanvas().toDataURL());
const mapURL=m=>URLC['m'+m.id]||(URLC['m'+m.id]=mapBg(m).toDataURL());
function demo(){MAPNOW=pick(MAPS);GM.map=MAPNOW.id;const a=pick(DINOS),b=pick(DINOS);F=[mkF(0,db.chars[a.id],'',null,true),mkF(1,db.chars[b.id],'',null,true)];F.forEach(f=>f.evo=true)}
const M=h=>{$('#menu').innerHTML=josa(h);$('#menu').scrollTop=0};
const on=(sel,fn)=>document.querySelectorAll(sel).forEach(b=>b.onclick=()=>fn(b));
const elChips=a=>a.map(e=>`<span class="chip" style="--c:${ELEM[e].c}">${ELEM[e].n}</span>`).join('');
const leadOf=n=>{const m=mine(n);return m.slice().sort((a,b)=>GRADE[cgrade(b)].m-GRADE[cgrade(a)].m)[0]};

// ---------- 타이틀 ----------
// ---------- 타이틀 ----------
const MODES=[['duel','친구와 대결'],['coop','친구와 한 팀'],['cpu','컴퓨터와']];
const battling=()=>battleOK(loadBattle());
function title(){INTRO=null;$('#intro').hidden=true;demo();showMenu(true);bgm('title');GM.story=null;const n=db.last||['',''];const sb=loadBattle(),ok0=battleOK(sb);
  const pbox=(i,lab)=>`<div class="pid"><button class="avb" data-av="${i}" id="av${i}" aria-label="내 캐릭터 꾸미기"><img alt=""><small>캐릭터</small></button><div><label for="n${i}">${lab}</label><input id="n${i}" maxlength="10" value="${esc(n[i]||('공룡친구'+(i+1)))}" autocomplete="off"></div></div><div class="own" id="own${i}"></div><div class="pst" id="pst${i}"></div>
    <div class="row3"><button class="btn sm" data-room="${i}">내 공룡 방</button><button class="btn sm green" data-ex="${i}">탐험</button><button class="btn sm gold" data-shop="${i}">상점 · 뽑기</button><button class="btn sm" data-al="${i}">트레이너 · 연맹</button><button class="btn sm gold" data-st="${i}">도장 깨기</button><button class="btn sm" data-nb="${i}">수첩 · 미션<i class="dot" id="dot${i}" hidden></i></button></div>
    <div class="allyp" id="ap${i}"></div>`;
  M(`<div class="panel tp">
  <h1>공룡 대결<small>픽셀 공룡 배틀 · 공룡 ${DINOS.length}종 · 지역 ${MAPS.length}곳</small></h1>
  <div class="parade">${shuffle(DINOS).slice(0,12).map((d,i)=>`<span style="animation-delay:${i*-.17}s">${spr(d.id)}</span>`).join('')}</div>
  ${ok0?`<button class="big resume" id="resume">이어서 싸우기 <small>${esc(battleLabel(sb))} · ${esc(MAP[sb.GM.map].n)}</small></button><p class="hint ctr">대결이 끝날 때까지 탐험은 쉬어요.</p>`:''}
  <div class="pl"><div class="pbox" style="--pc:${PC[0]}">${pbox(0,'P1 이름')}</div>
   <div class="pbox" style="--pc:${PC[1]}"><div class="mode" role="group" aria-label="2P 상대">${MODES.map(([k,l])=>`<button data-mode="${k}" class="${GM.mode===k?'on':''}">${l}</button>`).join('')}</div>
    <div id="p2f">${pbox(1,'P2 이름')}</div>
    <div id="p2c"><small class="hint">컴퓨터 트레이너와 싸워요. 탐험에서 만난 트레이너를 골라 다시 도전할 수 있어요.</small><div class="opp" id="opp"></div></div></div></div>
  <div class="size" role="group" aria-label="인원"><span>대결 인원</span><button data-size="1" class="${GM.size===1?'on':''}">1 : 1</button><button data-size="2" class="${GM.size===2?'on':''}">2 : 2 (연맹 동료와 함께)</button></div>
  <p class="hint ctr" id="sizeh"></p>
  <button class="big" id="go">대결 시작!</button>
  <div class="row"><button class="btn sm" id="dex">공룡 도감 · 주인 보기</button><button class="btn sm" id="svp">게임 저장 · 불러오기</button><button class="btn sm" id="replay">인트로 다시 보기</button></div>
  <details><summary>게임 방법</summary><ol>
   <li><b>시작 공룡 5마리</b>(A1·B2·C2)와 코인 100개. 모든 공룡은 딱 한 주인만 가질 수 있어요.</li>
   <li><b>상대</b>: 친구와 대결 · 친구와 한 팀(둘이서 컴퓨터 둘과 2:2) · 컴퓨터와.</li>
   <li><b>연맹과 2:2</b>: 탐험에서 만난 트레이너와 연맹을 맺으면 2:2 팀 대결을 할 수 있어요. 한 주인당 공룡 하나씩, 팀마다 두 마리가 싸워요. 규칙은 1:1과 똑같아요.</li>
   <li><b>맵 상성</b>: 유리한 속성은 위력 +15% · 매 턴 에너지 +5, 불리한 속성은 위력 −12% · 방어 −10%.</li>
   <li><b>스킬 카드는 싸우는 도중에</b> 최대 3장. 3장째나 "파이널 어빌리티"를 선언한 스킬을 쓰면 게임 끝, 남은 체력 비율로 판정!</li>
   <li><b>승리금</b>: 이기면 코인을 받아요. 상대 등급이 높을수록 더 많이! 상대 공룡을 데려가지 않으면 승리금이 2배예요.</li>
   <li><b>상점 · 뽑기</b>: 코인으로 코스튬(머리·목), 특별 아이템, 알, 간식을 사거나 뽑기를 돌려요.</li>
   <li><b>도장 깨기</b>: 트레이너 10명을 차례로 이기면 배지! 배지 10개면 최종 보스가 나타나요.</li>
   <li><b>레벨</b>: 대결하면 공룡이 경험치를 얻어요. Lv.10에 무늬가 바뀌고, Lv.20에 금빛 완전체로 진화해요.</li>
   <li><b>날씨</b>: 비 · 눈 · 폭염 · 강풍 · 별빛 밤마다 강해지는 속성(+10%)과 약해지는 속성(−10%)이 있어요.</li>
   <li><b>교체 · 합동기</b>: 1:1에서는 교체 공룡 2마리 중 한 번 바꿀 수 있고(S), 2:2에서는 둘 다 에너지 50이면 합동기(C)!</li>
   <li><b>수첩</b>: 하루 미션 3개, 도감 보상(10·20·30종), 내 기록과 랭킹. 연맹 동료와 함께 이기면 친밀도가 올라 선물을 줘요.</li>
   <li><b>탐험</b>: 깊이 들어갈수록, 탐험 레벨이 오를수록 높은 등급 공룡이 나타나요. 숨은 공룡 찾기도 있어요. 대결 중에는 탐험할 수 없어요.</li></ol>
   <p>키보드: 1 기본 공격 · 2 방어 · 3~6 스킬 카드 · F 파이널 어빌리티 · T 대상 바꾸기(2:2) · C 합동기(2:2) · S 교체(1:1)</p></details>
  <button class="link" id="reset">모든 기록 지우기</button></div>`);
  const nm=i=>$('#n'+i).value.trim();
  const bad=n=>!n||n==='CPU'||NPCN.includes(n);
  const ownH=n=>{if(!db.players[n])return`<small>새 플레이어! 공룡 5마리(A1·B2·C2)와 코인 100개를 받아요</small>`;
    const m=mine(n),eg=db.players[n].eggs||0;return m.slice(0,8).map(c=>spr(clook(c))).join('')+(eg?`<img class="spr egg" src="${eggURL()}" alt="알">`:'')+`<small>${m.length}마리${eg?` · 알 ${eg}개`:''}</small>`};
  const opp=()=>{const p=db.players[nm(0)],met=p&&p.met?p.met.filter(x=>isNPC(x)&&!(p.ally||[]).includes(x)):[];
    $('#opp').innerHTML=`<button class="ob ${!GM.npcSel?'on':''}" data-npc=""><b>랜덤 트레이너</b><small>아무나 만나요</small></button>`+
     met.map(x=>{const l=leadOf(x);return`<button class="ob ${GM.npcSel===x?'on':''}" data-npc="${esc(x)}">${ownImg(x)}<b>${esc(x)}</b><small>${ownerKindName(ownerLook(x))} · 공룡 ${mine(x).length}마리</small></button>`}).join('')+
     (met.length?'':'<small class="hint">아직 만난 트레이너가 없어요. 탐험을 떠나 보세요!</small>');
    on('[data-npc]',b=>{GM.npcSel=b.dataset.npc;SFX.sel();opp()})};
  const need2=i=>GM.size===2&&GM.mode!=='coop'&&(i===0||GM.mode==='duel');
  const upd=()=>{const two=GM.mode!=='cpu';$('#p2f').hidden=!two;$('#p2c').hidden=two;
    [0,1].forEach(i=>{const n=nm(i),o=$('#own'+i),p=db.players[n];const hide=bad(n);document.querySelectorAll(`[data-room="${i}"],[data-ex="${i}"],[data-shop="${i}"],[data-al="${i}"],[data-st="${i}"],[data-nb="${i}"]`).forEach(b=>b.hidden=hide);
      const av=$('#av'+i);if(av){av.style.visibility=hide?'hidden':'';if(!hide){const im=av.querySelector('img');im.src=ownURL(n);im.style.imageRendering=ownerLook(n).k==='p'?'auto':'pixelated'}}
      o.innerHTML=hide?'':ownH(n);const dt=$('#dot'+i);if(dt)dt.hidden=hide||!misReady(n);$('#pst'+i).innerHTML=p&&!hide?`<span class="coin">${p.coin} 코인</span> <span class="lv">탐험 Lv.${lvOf(p)}</span> <span class="bdg">배지 ${p.badge||0}${p.boss?'👑':''}</span>${p.ally.length?` <span class="al">연맹 ${p.ally.map(esc).join(', ')}</span>`:''}`:'';
      const ap=$('#ap'+i);if(need2(i)&&!hide){const al=p?p.ally:[];if(!al.includes(GM.allySel&&GM.allySel[i]))(GM.allySel=GM.allySel||['',''])[i]=al[0]||'';
        ap.innerHTML=al.length?`<label>2:2 동료 <select data-ally="${i}">${al.map(a=>`<option ${GM.allySel[i]===a?'selected':''}>${esc(a)}</option>`).join('')}</select></label>`:'<small class="warn">연맹 동료가 없어요. 탐험에서 트레이너를 만나 연맹을 맺어요!</small>'}else ap.innerHTML=''});
    document.querySelectorAll('[data-ally]').forEach(s=>s.onchange=()=>{GM.allySel[+s.dataset.ally]=s.value});
    document.querySelectorAll('[data-ex]').forEach(b=>{b.disabled=ok0;b.title=ok0?'대결 중에는 탐험할 수 없어요':''});
    $('#sizeh').textContent=GM.mode==='coop'?'친구와 한 팀: 둘이 한 팀이 되어 컴퓨터 트레이너 두 명과 2:2로 싸워요.':GM.size===2?(GM.mode==='duel'?'두 사람 모두 연맹 동료(컴퓨터 트레이너)를 한 명씩 데려와 2:2!':'나와 연맹 동료 vs 컴퓨터 트레이너 두 명, 2:2!'):'';
    document.querySelectorAll('[data-size]').forEach(b=>{b.classList.toggle('on',+b.dataset.size===(GM.mode==='coop'?2:GM.size));b.disabled=GM.mode==='coop'});
    opp()};
  ['#n0','#n1'].forEach(s=>$(s).oninput=upd);GM.allySel=['',''];upd();
  on('[data-mode]',b=>{GM.mode=b.dataset.mode;SFX.sel();document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('on',x===b));upd()});
  on('[data-size]',b=>{GM.size=+b.dataset.size;SFX.sel();upd()});
  const check=i=>{const n=nm(i);if(bad(n)||(i===1&&n===nm(0))){$('#n'+i).classList.add('bad');$('#n'+i).focus();return null}return n};
  const remember=()=>{db.last=[nm(0),nm(1)||db.last[1]||'']};
  const open=(sel,fn)=>on(sel,b=>{const i=+Object.values(b.dataset)[0],n=check(i);if(!n)return;remember();player(n);save();SFX.ok();fn(n)});
  open('[data-room]',n=>room(n,title));open('[data-ex]',n=>explore(n,title));open('[data-shop]',n=>shop(n,title));open('[data-al]',n=>allies(n,title));open('[data-av]',n=>avatarMk(n,title));open('[data-st]',n=>{if(battling())return toast('저장된 대결을 먼저 끝내요!');storyPage(n,title)});open('[data-nb]',n=>notebook(n,title));
  $('#dex').onclick=()=>{SFX.ok();dex()};$('#replay').onclick=()=>intro();$('#svp').onclick=()=>{SFX.ok();savePanel()};
  if($('#resume'))$('#resume').onclick=()=>{SFX.ok();au();resumeBattle()};
  $('#reset').onclick=e=>{if(e.target.dataset.sure){try{['dinoDuel1','dinoDuel2',DBK,BK].forEach(k=>localStorage.removeItem(k))}catch(x){}db=fixDB(freshDB());save();title()}else{e.target.dataset.sure=1;e.target.textContent='정말 지울까요? 한 번 더 누르세요'}};
  $('#go').onclick=()=>{au();const a=check(0);if(!a)return;const msg=t=>{$('#sizeh').innerHTML=`<b class="warn">${t}</b>`;SFX.miss()};
    let b=null;if(GM.mode!=='cpu'){b=check(1);if(!b)return}
    remember();const pa=player(a),pb=b?player(b):null;const meet=x=>{if(!pa.met.includes(x))pa.met.push(x);if(pb&&!pb.met.includes(x))pb.met.push(x)};
    const others=ex=>shuffle(NPCN.filter(x=>!ex.includes(x)));let team,ctl={};
    if(GM.mode==='coop'){const o=others([...pa.ally,...pb.ally]);const o1=GM.npcSel&&o.includes(GM.npcSel)?GM.npcSel:o[0];team=[[a,b],[o1,o.find(x=>x!==o1)]];GM.size=2}
    else if(GM.size===2){const al0=GM.allySel[0];if(!al0)return msg('P1의 연맹 동료가 없어요. 탐험에서 트레이너와 연맹을 맺어요!');
      if(GM.mode==='duel'){const al1=GM.allySel[1];if(!al1)return msg('P2의 연맹 동료가 없어요.');if(al1===al0)return msg('두 사람이 같은 동료를 고를 수 없어요.');team=[[a,al0],[b,al1]]}
      else{const o=others([al0]);const o1=GM.npcSel&&o.includes(GM.npcSel)?GM.npcSel:o[0];team=[[a,al0],[o1,o.find(x=>x!==o1)]]}}
    else{if(GM.mode==='duel')team=[[a],[b]];else{const o1=GM.npcSel&&isNPC(GM.npcSel)?GM.npcSel:pick(NPCN.filter(x=>!pa.ally.includes(x)));team=[[a],[o1]]}}
    team.flat().forEach(x=>{ctl[x]=isNPC(x)?'c':'h';if(isNPC(x))meet(x)});
    Object.assign(GM,{team,ctl,ch:{},prep:{},map:null,bench:{},story:null});save();SFX.ok();mapSel()}}

// ---------- 트레이너 · 연맹 ----------
const MAXALLY=3;
function allies(name,back){const p=player(name),met=p.met.filter(isNPC);
  M(`<div class="panel al" style="--pc:#3fae5a"><h2><b>${esc(name)}</b>의 트레이너 수첩 · 연맹</h2><p class="hint">연맹 동료는 2:2 대결에서 내 편으로 함께 싸워요 (최대 ${MAXALLY}명). 같이 싸우면 <b>친밀도</b>가 올라 선물(코인 · 알 · 전용 코스튬)을 줘요.</p>
   <div class="rgrid">${met.length?met.map(x=>{const al=p.ally.includes(x);return`<div class="rc trn ${al?'ally':''}"><div class="nps">${ownImg(x,'md')}<span class="npd">${mine(x).slice(0,3).map(c=>spr(clook(c))).join('')}</span></div><b>${esc(x)}</b> <small class="kind">${ownerKindName(ownerLook(x))}</small><small>${esc(db.players[x].desc)}</small><small>공룡 ${mine(x).length}마리</small>
     <div class="aff"><span>친밀도 ${p.aff[x]||0}/100</span><div class="bondbar"><i style="width:${p.aff[x]||0}%"></i></div><small>${AFFR.map((r,j)=>`<em class="${(p.affr[x]||0)>j?'got':''}">${r.n} ${r.d}</em>`).join(' · ')}</small></div>
     <button class="btn sm ${al?'':'green'}" data-ally="${esc(x)}" ${!al&&p.ally.length>=MAXALLY?'disabled':''}>${al?'연맹 풀기':'연맹 맺기'}</button></div>`}).join(''):'<p class="hint">아직 만난 트레이너가 없어요. 탐험에서 만나 보세요!</p>'}</div>
   <button class="big" id="bk">돌아가기</button></div>`);
  on('[data-ally]',b=>{const x=b.dataset.ally;if(p.ally.includes(x))p.ally=p.ally.filter(y=>y!==x);else if(p.ally.length<MAXALLY){p.ally.push(x);SFX.love()}save();SFX.sel();allies(name,back)});
  $('#bk').onclick=()=>{SFX.ok();back()}}
// ---------- 내 캐릭터(소유자) 꾸미기: 사람 · 동물 · 외계인 ----------
const FURS=['#d9a066','#8a6a5a','#fff3dc','#ff8a3a','#3a3a4a','#9be15d','#c8c8d6','#ffb3c7','#5cc8f0'];
const ALSK=['#7ddf7a','#b79cff','#5cc8f0','#ff9fd0','#ffd166','#c8c8d6'];
const HAIRS=['#3a2a20','#6a4a2a','#d9a066','#ffd166','#ff8a5c','#ff5f8f','#4361ee','#5cc8a0','#e8e8f0','#2a2a3a'];
const BOTS=['#4a6a8a','#3a4a6a','#6a4a3a','#2e6b3c','#4a4a5e','#c9a26a','#ffffff','#ff5f8f'];
function avatarMk(name,back){const pl=player(name);let st=Object.assign({},ownerLook(name));
  const sw=(key,arr,label)=>`<h3>${label}</h3><div class="sw">${arr.map(c=>`<button class="swc ${st[key]===c?'on':''}" data-k="${key}" data-v="${c}" style="background:${c}" aria-label="${label} ${c}"></button>`).join('')}</div>`;
  const op=(key,obj,label)=>`<h3>${label}</h3><div class="opts">${Object.entries(obj).map(([k,v])=>`<button class="opt ${st[key]===k?'on':''}" data-k="${key}" data-v="${k}">${v}</button>`).join('')}</div>`;
  const kinds={p:'트레이너',h:'사람',a:'동물',x:'외계인'};
  const draw=()=>{M(`<div class="panel mk" style="--pc:#3fae5a"><h2><b>${esc(name)}</b>의 캐릭터 꾸미기</h2><p class="hint">공룡의 주인이 되는 내 캐릭터예요. 트레이너 10명 중에서 고르거나, 사람·동물·외계인을 직접 꾸며요. 대결 때 무대 끝에서 내 공룡을 응원해요!</p>
    <div class="mkw"><div class="pv"><img class="ava xl hop ${st.k==='p'?'pic':''}" src="${lookURL(st)}" alt="미리보기"><p>${esc(name)} · ${ownerKindName(st)}</p><button class="btn sm" id="rnd">랜덤으로!</button></div>
    <div>${op('k',kinds,'종류')}
     ${st.k==='p'?`<h3>트레이너 고르기</h3><div class="tpick">${[...Array(TRN).keys(),...(pl.boss?[10]:[]),...(pl.boss2?[11]:[])].map(i=>`<button class="tp1 ${st.i===i?'on':''}" data-k="i" data-v="${i}"><img src="img/t${i}.png" alt="트레이너 ${i+1}"></button>`).join('')}</div>`:''}
     ${st.k==='h'?op('hs',OHAIR,'머리 모양')+sw('hair',HAIRS,'머리 색')+sw('skin',SKINS,'피부 색'):''}
     ${st.k==='a'?op('sp',OSP,'동물')+sw('skin',FURS,'털 색'):''}
     ${st.k==='x'?op('sp',OEYE,'눈')+sw('skin',ALSK,'피부 색'):''}
     ${st.k!=='p'?sw('top',st.k==='a'?['',...SWATCH]:SWATCH,st.k==='a'?'옷 색 (첫 칸은 옷 없음)':'옷 색'):''}
     ${st.k==='h'?sw('bot',BOTS,'바지 색'):''}
     ${st.k!=='p'?op('acc',OACC,'소품'):''}
     <div class="row"><button class="big" id="sv">저장</button><button class="btn" id="bk">취소</button></div></div></div></div>`);
   on('[data-k]',b=>{const k=b.dataset.k,v=b.dataset.v;
     if(k==='i'){st.i=+v}else if(k==='k'&&v==='p'&&st.k!=='p'){st={k:'p',i:0}}else if(k==='k'&&v!==st.k){const r=randOwner();st=Object.assign(r,{k:v},v==='h'?{skin:SKINS[0],hair:HAIRS[1],hs:'short',bot:BOTS[0]}:v==='a'?{sp:'cat',skin:FURS[0]}:{sp:'two',skin:ALSK[0],top:'#c8c8d6'});st.k=v;
       if(v==='h'){st.top=st.top||SWATCH[5]}}
     else st[k]=v;SFX.sel();draw()});
   document.querySelectorAll('.swc[data-v=""]').forEach(b=>{b.style.background='repeating-linear-gradient(45deg,#fff 0 4px,#e0e0e0 4px 8px)'});
   $('#rnd').onclick=()=>{st=Math.random()<.5?{k:'p',i:Math.random()*TRN|0}:randOwner();SFX.sel();draw()};
   $('#sv').onclick=()=>{pl.av=st;save();SFX.ok();back()};$('#bk').onclick=()=>{SFX.ok();back()}};draw()}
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
  return`<div class="cc ${o.on?'on':''}" style="--gc:${GRADE[g].c}">${grB(g)}${a?`<span class="advc ${a>0?'g':'b'}">${a>0?'유리':'불리'}</span>`:''}${spr(clook(c),!!c.fusion)}<b>${esc(cname(c))}</b><small><em class="lvb">Lv.${clv(c)}</em> ${c.fusion?'번개발+푸딩':esc(d.name)} · ${ELEM[d.el].n}</small><span class="hrt" title="유대 ${c.bond||0}">${hearts(c.bond||0)} ${bondName(c.bond||0)}</span></div>`}
function release(c){if(c.custom)delete db.chars[c.id];else{c.owner=null;c.bond=0}save()}
function room(name,back){const pl=player(name),m=mine(name);
  M(`<div class="panel room" style="--pc:#f2b705"><h2><b>${esc(name)}</b>의 공룡 방</h2><canvas class="roomcv" id="rcv" width="${RW}" height="${RH}"></canvas><div class="row"><button class="btn sm pink" id="deco">방 꾸미기 (가구 · 벽지)</button></div><p class="hint">${m.length}/${MAX_OWN}마리 · 알 ${pl.eggs||0}개 · 간식 ${pl.snack||0}개 · 쓰다듬기는 공룡마다 하루 3번(유대 +2) · 간식은 유대 +5</p>
   <div class="rgrid">${m.map(c=>{const pt=c.pet&&c.pet.d===today()?c.pet.n:0;return`<div class="rc">${charCard(c)}
     <div class="bondbar"><i style="width:${c.bond||0}%"></i></div><small class="perk">유대 ${c.bond||0} · ${c.battles||0}전 ${c.wins||0}승</small><div class="xpbar"><i style="width:${clv(c)>=LVMAX?100:(c.xp||0)/xpNeed(clv(c))*100}%"></i></div><small class="perk">Lv.${clv(c)} ${STN2[stageOf(clv(c))]||''} · ${clv(c)>=LVMAX?'최고 레벨!':`경험치 ${c.xp||0}/${xpNeed(clv(c))}`}${clv(c)<10?' · Lv.10에 진화':clv(c)<20?' · Lv.20에 완전체':''}</small>
     <div class="row2"><button class="btn sm" data-edit="${c.id}">꾸미기</button><button class="btn sm pink" data-pet="${c.id}" ${pt>=3?'disabled':''}>쓰다듬기 ${pt}/3</button></div>
     <button class="btn sm gold" data-snk="${c.id}" ${!pl.snack||(c.bond||0)>=100?'disabled':''}>🍖 간식 주기</button>
     <button class="link sm" data-rel="${c.id}">야생으로 보내주기</button></div>`}).join('')}
    ${pl.eggs&&m.length<MAX_OWN?`<button class="rc eggc" id="hatch"><img class="spr egg" src="${eggURL()}" alt=""><b>알 부화시키기</b><small>나만의 공룡 만들기 (알 ${pl.eggs}개)</small></button>`:''}</div>
   ${!m.length&&!pl.eggs?'<p class="hint">공룡이 없어요. 탐험을 떠나거나 대결에 나가면 알을 받을 수 있어요.</p>':''}
   <button class="big" id="bk">돌아가기</button></div>`);
  roomScene($('#rcv'),name);$('#deco').onclick=()=>{SFX.ok();decoPage(name,()=>room(name,back))};
  $('#bk').onclick=()=>{SFX.ok();back()};if($('#hatch'))$('#hatch').onclick=()=>{SFX.ok();maker(name,null,()=>room(name,back))};
  on('[data-edit]',b=>{SFX.ok();maker(name,db.chars[b.dataset.edit],()=>room(name,back))});
  on('[data-rel]',b=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='정말요? 한 번 더 누르면 보내줘요';return}release(db.chars[b.dataset.rel]);SFX.ok();room(name,back)});
  on('[data-snk]',b=>{const c=db.chars[b.dataset.snk];if(!pl.snack)return;pl.snack--;c.bond=Math.min(100,(c.bond||0)+5);save();SFX.love();
    const card=b.closest('.rc');card.querySelector('.cc').classList.add('wiggle');const h=document.createElement('span');h.className='heart';h.textContent='🍖';h.style.left='45%';card.appendChild(h);setTimeout(()=>room(name,back),700)});
  on('[data-pet]',b=>{const c=db.chars[b.dataset.pet];if(!c.pet||c.pet.d!==today())c.pet={d:today(),n:0};if(c.pet.n>=3)return;
    c.pet.n++;c.bond=Math.min(100,(c.bond||0)+2);save();mis(name,'pet');SFX.love();const card=b.closest('.rc');b.disabled=true;
    for(let i=0;i<6;i++){const h=document.createElement('span');h.className='heart';h.textContent='♥';h.style.left=(15+Math.random()*70)+'%';h.style.animationDelay=i*.08+'s';card.appendChild(h)}
    card.querySelector('.cc').classList.add('wiggle');setTimeout(()=>room(name,back),950)})}

function maker(name,ch,back){const isNew=!ch;const st=ch?{base:ch.base,nick:ch.nick||'',col:Object.assign({},ch.col||DINO[ch.base].col),acc:ch.acc||'none',cos:ch.cos||'none',pers:ch.pers||'none'}:{base:'rex',nick:'',col:Object.assign({},DINO.rex.col),acc:'none',cos:'none',pers:'none'};const pl=player(name);
  const shapes=DINOS.filter(x=>!x.explore);
  const draw=()=>{const d=DINO[st.base],look={base:st.base,col:st.col,acc:st.acc,cos:st.cos};
   M(`<div class="panel mk" style="--pc:#5cc8a0"><h2>${isNew?'알 부화시키기 · 나만의 공룡 만들기':`<b>${esc(cname(ch))}</b> 꾸미기`}</h2>
    <div class="mkw"><div class="pv" id="pv"><div class="pvs"><img class="spr lg" src="${sprURL(look,false)}" alt="평소 모습"><img class="spr lg" src="${sprURL(look,true)}" alt="변신 모습"></div><p>${esc(st.nick||d.name)} · ${grB(isNew?'C':cgrade(ch))} ${ELEM[d.el].n} 속성</p><small>왼쪽 평소 · 오른쪽 변신<br>특성 · ${esc(d.pas.n)}: ${esc(d.pas.d)}</small></div>
    <div>${isNew?`<h3>모양 고르기</h3><div class="shapes">${shapes.map(x=>`<button class="shp ${x.id===st.base?'on':''}" data-b="${x.id}" aria-label="${esc(x.sp)}">${spr(x.id)}</button>`).join('')}</div><p class="hint">모양에 따라 속성·특성·스킬 카드가 정해져요. 직접 만든 공룡은 C급이지만 유대 10으로 시작해요.</p>`:''}
     <h3><label for="nk">이름</label></h3><input id="nk" class="inp" maxlength="8" value="${esc(st.nick)}" placeholder="${isNew?'이름을 지어주세요':esc(d.name)}">
     ${[['c','몸 색'],['b','배 색'],['a','무늬 색']].map(([k,l])=>`<h3>${l}</h3><div class="sw">${SWATCH.map(s=>`<button class="swc ${st.col[k]===s?'on':''}" data-c="${k}" data-v="${s}" style="background:${s}" aria-label="${l} ${s}"></button>`).join('')}</div>`).join('')}
     <h3>머리 코스튬 <small>상점·뽑기에서 더 얻어요</small></h3><div class="opts">${['none',...Object.keys(COS).filter(k=>COS[k].s==='head')].map(k=>{const own=ownsCos(pl,k);return`<button class="opt ${st.acc===k?'on':''} ${own?'':'lock'}" data-acc="${k}" ${own?'':'disabled'}>${own?'':'🔒 '}${k==='none'?'없음':esc(COS[k].n)}</button>`}).join('')}</div>
     <h3>목 코스튬</h3><div class="opts">${['none',...Object.keys(COS).filter(k=>COS[k].s==='neck')].map(k=>{const own=ownsCos(pl,k);return`<button class="opt ${st.cos===k?'on':''} ${own?'':'lock'}" data-cos="${k}" ${own?'':'disabled'}>${own?'':'🔒 '}${k==='none'?'없음':esc(COS[k].n)}</button>`}).join('')}</div>
     <h3>성격</h3><div class="opts">${Object.entries(PERS).map(([k,v])=>`<button class="opt ${st.pers===k?'on':''}" data-pers="${k}">${v.n}<small>${v.d}</small></button>`).join('')}</div>
     <div class="row"><button class="btn" id="dflt">원래 색으로</button><button class="big" id="sv">${isNew?'부화시키기!':'저장'}</button><button class="btn" id="bk">취소</button></div></div></div></div>`);
   const keep=()=>{st.nick=$('#nk').value.trim()};
   on('[data-b]',b=>{keep();st.base=b.dataset.b;st.col=Object.assign({},DINO[st.base].col);SFX.sel();draw()});
   on('[data-c]',b=>{keep();st.col[b.dataset.c]=b.dataset.v;SFX.sel();draw()});
   on('[data-acc]',b=>{keep();st.acc=b.dataset.acc;SFX.sel();draw()});on('[data-cos]',b=>{keep();st.cos=b.dataset.cos;SFX.sel();draw()});
   on('[data-pers]',b=>{keep();st.pers=b.dataset.pers;SFX.sel();draw()});
   $('#dflt').onclick=()=>{keep();st.col=Object.assign({},DINO[st.base].col);SFX.sel();draw()};$('#bk').onclick=()=>{SFX.ok();back()};
   $('#sv').onclick=async()=>{const nick=$('#nk').value.trim();
     if(isNew){if(!nick){$('#nk').classList.add('bad');$('#nk').focus();return}if(!pl.eggs||mine(name).length>=MAX_OWN)return back();
       const id=uid();db.chars[id]={id,base:st.base,owner:name,nick,col:st.col,acc:st.acc,cos:st.cos,pers:st.pers,bond:10,custom:true,battles:0,wins:0};pl.eggs--;save();
       $('#sv').disabled=true;const pv=$('#pv');pv.innerHTML=`<img class="spr lg egg shake" src="${eggURL()}" alt=""><p>두근두근…</p>`;SFX.crack();await sleep(500);SFX.crack();await sleep(500);SFX.pop();
       pv.innerHTML=`<img class="spr lg pop" src="${sprURL({base:st.base,col:st.col,acc:st.acc,cos:st.cos},false)}" alt=""><p><b>${esc(nick)}</b> 탄생! 유대 10으로 시작해요</p>`;await sleep(1500);back()}
     else{Object.assign(ch,{nick,col:st.col,acc:st.acc,cos:st.cos,pers:st.pers});save();SFX.ok();back()}}};draw()}

// ---------- 대결 준비: 맵 → 공룡 → 아이템 ----------
const humans=()=>GM.team.flat().filter(n=>GM.ctl[n]==='h');
const sideOf=n=>GM.team[0].includes(n)?0:1;
function curtain(name,next,what){if(humans().length<2)return next();const i=sideOf(name),others=humans().filter(x=>x!==name);
  M(`<div class="panel curtain" style="--pc:${PC[i]}">${ownImg(name,'lg hop')}<h2><b>${esc(name)}</b> 차례!</h2><p>${what}<br>${others.map(esc).join(', ')}은(는) 잠깐 화면을 보지 마세요.</p><button class="big" id="ok">준비됐어요</button></div>`);
  $('#ok').onclick=()=>{SFX.ok();next()};$('#ok').focus()}
const vsLine=()=>`<p class="vs">${GM.team.map((t,p)=>`<b style="color:${PC[p]}">${t.map(n=>ownImg(n,'xs')+esc(n)+(GM.ctl[n]==='c'?' <small>(컴퓨터)</small>':'')).join(' & ')}</b>`).join(' <i>VS</i> ')}</p>`;
function mapSel(){let cur=GM.map||pick(MAPS).id;
  const draw=()=>{const fx=MAPFX[cur];M(`<div class="panel maps"><h2>싸울 장소를 먼저 골라요</h2>${vsLine()}<p class="hint">맵마다 유리한 속성은 스킬 위력 +15% · 매 턴 에너지 +5, 불리한 속성은 위력 −12% · 방어 −10%</p>
   <div class="mgrid">${MAPS.map(m=>`<button class="mcard ${m.id===cur?'on':''}" data-id="${m.id}"><img src="${mapURL(m)}" alt=""><b>${esc(m.n)}</b><span class="mfx"><i>유리</i>${elChips(MAPFX[m.id].g)}</span><span class="mfx b"><i>불리</i>${elChips(MAPFX[m.id].b)}</span></button>`).join('')}</div>
   <p class="mnote"><b>${esc(MAP[cur].n)}</b> · 유리 ${elChips(fx.g)} · 불리 ${elChips(fx.b)}${fx.note?' · '+fx.note:''}</p>
   <div class="row"><button class="btn" id="rnd">랜덤!</button><button class="big" id="ok">여기서 싸우자!</button><button class="btn" id="bk">처음으로</button></div></div>`);
   on('.mcard',b=>{cur=b.dataset.id;MAPNOW=MAP[cur];SFX.sel();draw()});
   $('#rnd').onclick=()=>{cur=pick(MAPS).id;MAPNOW=MAP[cur];SFX.sel();draw()};$('#bk').onclick=()=>{SFX.ok();title()};
   $('#ok').onclick=()=>{GM.map=cur;MAPNOW=MAP[cur];SFX.ok();selectAll(0)}};MAPNOW=MAP[cur];draw()}
// 컴퓨터 트레이너는 자기 공룡 중에서 맵에 유리한 쪽을 골라요
function npcPick(n){if(!mine(n).length){addVariant(db,pick(['B','C']),n,20);save()}const fu=fusionOf(n);if(fu&&Math.random()<.7)return fu;
  const sc=c=>GRADE[cgrade(c)].m*100+mapAdv(GM.map,DINO[c.base].el)*12+(c.bond||0)/10+Math.random()*10;return mine(n).sort((a,b)=>sc(b)-sc(a))[0]}
function selectAll(k){const hs=humans();GM.bench=GM.bench||{};if(k>=hs.length){GM.team.flat().filter(n=>GM.ctl[n]==='c').forEach(n=>{if(!GM.ch[n])GM.ch[n]=npcPick(n);
    if(!GM.bench[n]||!GM.story)GM.bench[n]=GM.size===1&&!GM.story?mine(n).filter(c=>c!==GM.ch[n]&&!parts(GM.ch[n]).includes(c)).sort((a,b)=>GRADE[cgrade(b)].m-GRADE[cgrade(a)].m).slice(0,2).map(chRef):GM.story?GM.bench[n]:[]});return prepAll(0)}select(hs[k],()=>selectAll(k+1))}
function select(name,next){const i=sideOf(name);
  curtain(name,()=>{const own=()=>{const m=mine(name),fu=fusionOf(name);return fu?[fu,...m]:m};
   if(!own().length){const pl=player(name);if(!pl.eggs){pl.eggs=1;save()}return maker(name,null,()=>select(name,next))}
   let cur=own().find(c=>c.id===GM.pick[name])?GM.pick[name]:own()[0].id;GM.bpick=GM.bpick||{};let bs=(GM.bpick[name]||[]).slice();
   const clash=(a,b)=>a.id===b.id||(a.fusion&&parts(a).includes(b))||(b.fusion&&parts(b).includes(a));
   const draw=()=>{const list=own(),c=list.find(x=>x.id===cur)||list[0],d=DINO[c.base],g=cgrade(c),gm=GRADE[g].m,b=c.bond||0,a=mapAdv(GM.map,d.el);
    M(`<div class="panel sel" style="--pc:${PC[i]}"><h2><b>${esc(name)}</b>: 대결에 나갈 공룡을 골라요 <small>· ${esc(MAP[GM.map].n)}</small></h2>${vsLine()}
     <div class="selw"><div><div class="grid">${list.map(x=>`<button class="pick ${x.fusion?'fus':''}" data-id="${x.id}">${charCard(x,{on:x.id===c.id,map:1})}</button>`).join('')}</div>
      <div class="row"><button class="btn sm" id="rm">내 공룡 방 (꾸미기 · 알)</button></div></div>
     <div class="det" style="--gc:${GRADE[g].c}">${spr(clook(c),true,'lg')}<h3>${grB(g)} ${esc(cname(c))} <em class="lvb">Lv.${clv(c)}</em> <small>${esc(d.sp)}</small> <span class="chip" style="--c:${ELEM[d.el].c}">${ELEM[d.el].n}</span> ${advB(a)}</h3>
      ${c.fusion?'<p class="pas fusp">번개발과 푸딩이 합체한 S급! 지면 두 마리 모두 상대에게 갈 수 있어요.</p>':''}
      <div class="stats">${[['체력',d.hp*gm+((d.pas.m||{}).hp||0),210],['공격',d.atk*gm,19],['방어',d.def*gm,17],['속도',d.spd,14]].map(([n,v,mx])=>`<div><span>${n}</span><i><em style="width:${Math.min(100,v/mx*100)}%"></em></i><b>${Math.round(v)}</b></div>`).join('')}</div>
      <p class="pas"><b>특성 · ${esc(d.pas.n)}</b> ${esc(d.pas.d)}${c.pers&&c.pers!=='none'?`<br><b>성격 · ${PERS[c.pers].n}</b> ${PERS[c.pers].d}`:''}${a?`<br><b>맵 · ${a>0?'유리':'불리'}</b> ${a>0?'스킬 위력 +15%, 매 턴 에너지 +5':'위력 −12%, 방어 −10%'}`:''}</p>
      <div class="bondbox"><b>유대 ${hearts(b)} ${bondName(b)} (${b})</b><div class="bondbar"><i style="width:${b}%"></i></div><small>${bondPerks(b).join(' · ')}</small></div>
      <h3>스킬 카드 <small>싸우는 도중에 최대 3장을 골라 써요</small></h3><div class="cards4">${d.sk.map(s=>`<div class="${cardCls(s)} mini" style="${cardSty(s,d.el)}">${cardBody(s,d.el)}</div>`).join('')}</div>
      ${GM.size===1&&list.length>1?`<h3>교체 공룡 <small>최대 2마리 · 싸우는 도중 한 번 바꿀 수 있어요 (S키)</small></h3><div class="bench">${list.filter(x=>!clash(x,c)).map(x=>`<button class="bn ${bs.includes(x.id)?'on':''}" data-bn="${x.id}">${spr(clook(x))}<small>${esc(cname(x))} Lv.${clv(x)}</small></button>`).join('')}</div>`:''}
      <button class="big" id="ok">${esc(cname(c))}(으)로 결정!</button></div></div></div>`);
    on('[data-bn]',b=>{const id=b.dataset.bn;if(bs.includes(id))bs=bs.filter(x=>x!==id);else{if(bs.length>=2)bs.shift();bs.push(id)}SFX.sel();draw()});
    on('.pick',b=>{cur=b.dataset.id;SFX.sel();draw()});
    $('#rm').onclick=()=>{SFX.ok();room(name,()=>select(name,next))};
    $('#ok').onclick=()=>{GM.pick[name]=c.id;GM.ch[name]=c;GM.bpick[name]=bs;GM.bench[name]=GM.size===1?bs.map(id=>list.find(x=>x.id===id)).filter(x=>x&&!clash(x,c)).map(chRef):[];SFX.ok();next()}};draw()},'공룡을 골라요.')}
let prepTimer;const PREPT=30;
function prepAll(k){const hs=humans();GM.team.flat().filter(n=>GM.ctl[n]==='c').forEach(n=>GM.prep[n]={items:shuffle(ITEMS.map(x=>x.id)).slice(0,2),pitems:[]});
  if(k>=hs.length)return battle();prep(hs[k],()=>prepAll(k+1))}
function prep(name,next){clearInterval(prepTimer);const ch=GM.ch[name],d=DINO[ch.base],i=sideOf(name),pl=player(name);
  curtain(name,()=>{let its=[],left=PREPT;const own=PITEMS.filter(t=>(pl.inv[t.id]||0)>0);
   const done=()=>{clearInterval(prepTimer);const pit=its.filter(x=>PITEM[x]);pit.forEach(x=>pl.inv[x]--);save();GM.prep[name]={items:its.filter(x=>ITEM[x]),pitems:pit};SFX.ok();next()};
   const card=(t,cnt)=>`<button class="pc ${its.includes(t.id)?'on':''} ${cnt!=null?'prem':''}" data-t="${t.id}"><img src="${iconURL(t.id)}" alt=""><b>${esc(t.n)}${cnt!=null?` ×${cnt}`:''}</b><small>${esc(t.d)}</small></button>`;
   const draw=()=>{M(`<div class="panel prep" style="--pc:${PC[i]}"><h2><b>${esc(name)}</b>의 준비 시간 <span class="timer" id="tm">${left}</span></h2>
    <div class="tbar"><i id="tb" style="width:${left/PREPT*100}%"></i></div>
    <div class="prepw"><div class="pv">${spr(clook(ch),!!ch.fusion,'lg')}<div class="pits">${its.map(id=>`<img src="${iconURL(id)}" alt="">`).join('')}</div><p>${esc(cname(ch))} · 싸움이 시작되면 ${ch.fusion?'합체 후 ':''}변신해요!</p></div>
    <div><h3>강화 아이템 <small>${its.length}/2 · 특별 아이템은 쓰면 사라져요</small></h3>${own.length?`<div class="pk it">${own.map(t=>card(t,pl.inv[t.id])).join('')}</div>`:''}<div class="pk it">${ITEMS.map(t=>card(t)).join('')}</div>
    <h3>내 스킬 카드 <small>싸우는 도중에 골라 써요 · 최대 3장 · 3장째나 파이널 스킬을 쓰면 게임 끝</small></h3><div class="cards4">${d.sk.map(s=>`<div class="${cardCls(s)} mini" style="${cardSty(s,d.el)}">${cardBody(s,d.el)}</div>`).join('')}</div>
    <button class="big" id="ok">준비 완료!</button></div></div></div>`);
    on('[data-t]',b=>{const k=b.dataset.t;if(its.includes(k))its=its.filter(x=>x!==k);else{if(its.length>=2)its.shift();its.push(k)}SFX.sel();draw()});
    $('#ok').onclick=done};
   draw();prepTimer=setInterval(()=>{left--;const t=$('#tm'),b=$('#tb');if(t){t.textContent=left;b.style.width=(left/PREPT*100)+'%';t.classList.toggle('hurry',left<=10)}if(left<=0)done()},1000)},'준비 시간이에요. 아이템을 몰래 골라요.')}

// ---------- 결과: 승리금 · 데려가기 ----------
function result(w){showMenu(true);bgm('res');const W=F.filter(x=>x.p===w),L=F.filter(x=>x.p!==w);
  const bondMsg=[];F.forEach(f=>parts(f.ch).forEach(c=>{c.battles=(c.battles||0)+1;const won=f.p===w;if(won)c.wins=(c.wins||0)+1;const add=won?12:5;c.bond=Math.min(100,(c.bond||0)+add);if(!isNPC(f.name))bondMsg.push(`${esc(cname(c))} 유대 +${add} (${bondName(c.bond)})`)}));
  const xn=afterBattle(w);if(GM.story)return storyResult(w,[...bondMsg,...xn]);bondMsg.push(...xn);
  const gf=Math.max(...L.map(l=>COIN.grade[l.grade]||1)),prize=Math.round(COIN.win*gf*(GM.size>1?1.2:1));
  const notes=[];F.forEach(f=>{if(isNPC(f.name))return;const p=player(f.name);p.exp=(p.exp||0)+(f.p===w?2:1);if(f.p===w){p.coin+=prize;notes.push(`${esc(f.name)} 승리금 +${prize} 코인`)}else{p.coin+=COIN.lose;notes.push(`${esc(f.name)} 참가 보상 +${COIN.lose} 코인`)}});save();
  const wn=GM.team[w].map(esc).join(' & '),head=`<div class="owns">${GM.team[w].map(n=>poseImg(n,'cheer','md hop')).join('')}<span>VS</span>${GM.team[1-w].map(n=>poseImg(n,'down','md sad2')).join('')}</div><h2><b>${wn}</b> 승리!</h2><div class="duo">${W.map(f=>spr(f.look,true,'lg hop')).join('')}<span>VS</span>${L.map(f=>spr(f.look,false,'lg sad')).join('')}</div>`;
  const msgs=[];
  const after=()=>{F.filter(f=>f.p!==w).forEach(l=>{if(isNPC(l.name)){if(!mine(l.name).length)addVariant(db,pick(['B','C']),l.name,20)}
    else{const pl=player(l.name);if(!mine(l.name).length&&!pl.eggs){pl.eggs=1;msgs.push(`${esc(l.name)}에게 새 알이 생겼어요! 내 공룡 방에서 부화시켜요.`)}}});save()};
  const fin=()=>{after();M(`<div class="panel res" style="--pc:${PC[w]}">${head}<p class="msg">${msgs.join('<br>')}</p><p class="coinmsg">${notes.join(' · ')}</p>
    ${bondMsg.length?`<p class="bondmsg">${bondMsg.join('<br>')}</p>`:''}<div class="row"><button class="big" id="again">다시 대결!</button><button class="btn" id="home">처음으로</button></div></div>`);
    $('#again').onclick=()=>{SFX.ok();GM.prep={};GM.ch={};GM.bench={};mapSel()};$('#home').onclick=()=>{SFX.ok();title()}};
  const hw=W.filter(f=>!isNPC(f.name));const lh=L.filter(f=>!isNPC(f.name));
  if(!hw.length){if(!lh.length)return fin();const npc=W[0].name;
    M(`<div class="panel res">${head}<p class="msg">${esc(npc)}이(가) 공룡을 데려갈지 고민 중…</p></div>`);
    setTimeout(()=>{const v=pick(lh),lc=parts(v.ch);if(Math.random()<.5){lc.forEach(c=>{c.owner=npc;c.bond=0});msgs.push(`${esc(npc)}이(가) ${esc(v.name)}의 <b>${esc(cname(v.ch))}</b>을(를) 데려갔어요… 다시 이기면 되찾을 수 있어요!`)}
      else msgs.push(`${esc(npc)}은(는) 공룡을 돌려보내 주었어요.`);save();SFX.ok();fin()},1400);return}
  let taken=new Set();
  const ask=k=>{if(k>=hw.length)return fin();const me=hw[k].name,left=L.filter(l=>!taken.has(l.k)),full=n=>mine(me).length+n>MAX_OWN;
    M(`<div class="panel res" style="--pc:${PC[w]}">${head}<p class="msg"><b>${esc(me)}</b>, 상대 공룡을 데려갈까요?<br><small>데려가면 상대에게서 사라지고 유대는 0부터. 안 데려가면 <b>승리금 2배</b>(+${prize} 코인 더)! 높은 등급 상대를 이길수록 승리금이 커요.</small></p>
      <div class="takes">${left.map(l=>{const lc=parts(l.ch);return`<button class="take" data-k="${l.k}" ${full(lc.length)?'disabled':''}>${spr(l.look)}<b>${esc(l.cn)}</b><small>${grB(l.grade)} ${esc(l.name)}${lc.length>1?' · 두 마리':''}</small><em>${full(lc.length)?'방이 꽉 찼어요':'데려가기'}</em></button>`}).join('')}</div>
      <div class="row"><button class="big gold" id="dbl">안 데려가고 승리금 2배 받기</button></div></div>`);
    on('[data-k]',b=>{const l=F[+b.dataset.k];taken.add(l.k);parts(l.ch).forEach(c=>{c.owner=me;c.bond=0});msgs.push(`${esc(me)}이(가) ${esc(l.name)}의 <b>${esc(l.cn)}</b>을(를) 데려갔어요! 새 주인과 유대 0부터 시작해요.`);save();SFX.love();ask(k+1)});
    $('#dbl').onclick=()=>{player(me).coin+=prize;notes.push(`${esc(me)} 승리금 2배! +${prize} 코인 더`);msgs.push(`${esc(me)}은(는) 상대 공룡을 보내주고 승리금을 두 배로 받았어요!`);save();SFX.win();ask(k+1)}};
  ask(0)}
// ---------- 탐험: 깊이 들어갈수록 · 레벨이 오를수록 높은 등급 ----------
const EXN=6,DEPTH=5;
const gradeOK=(g,depth,lv)=>g==='C'||g==='B'||(g==='A'&&depth>=3&&lv>=2)||(g==='S'&&depth>=5&&lv>=4);
function explore(name,back){const pl=player(name);
  if(battling()){M(`<div class="panel ex" style="--pc:#3fae5a"><h2>지금은 탐험할 수 없어요</h2><p>진행 중인 대결이 있어요. 대결을 끝낸 다음에 탐험을 떠나요!</p><div class="row"><button class="big" id="rs">대결 이어서 하기</button><button class="btn" id="bk">돌아가기</button></div></div>`);
    $('#rs').onclick=()=>{SFX.ok();resumeBattle()};$('#bk').onclick=()=>{SFX.ok();back()};return}
  if(!pl.ex||pl.ex.d!==today())pl.ex={d:today(),n:0};let cur=GM.exReg||pick(MAPS).id;const lv=lvOf(pl);
  const draw=()=>{const fx=MAPFX[cur],left=EXN-pl.ex.n;M(`<div class="panel ex" style="--pc:#3fae5a"><h2><b>${esc(name)}</b>의 탐험 <small>Lv.${lv}</small></h2>
   <p class="hint">오늘 남은 탐험 ${left}/${EXN}번 · 한 번 떠나면 깊이 ${DEPTH}까지 들어갈 수 있어요 · ${mine(name).length}/${MAX_OWN}마리</p>
   <div class="lvbox"><b>탐험 Lv.${lv}</b> <span class="lvbar"><i style="width:${lv>=5?100:((pl.exp||0)%6)/6*100}%"></i></span>
    <small>깊이 1~2: C·B급 · 깊이 3 이상 + Lv.2: <b>A급</b> · 깊이 5 + Lv.4: <b>S급</b> · 탐험 전용 희귀 공룡은 깊이 3부터</small></div>
   <div class="mgrid">${MAPS.map(m=>`<button class="mcard ${m.id===cur?'on':''}" data-id="${m.id}"><img src="${mapURL(m)}" alt=""><b>${esc(m.n)}</b><span class="mfx"><i>자주 만남</i>${elChips(MAPFX[m.id].g)}</span></button>`).join('')}</div>
   <p class="mnote"><b>${esc(MAP[cur].n)}</b>: ${elChips(fx.g)} 속성 공룡을 자주 만나요.</p>
   <div class="row"><button class="big" id="go" ${left>0?'':'disabled'}>${left>0?'탐험 출발!':'오늘은 다 했어요'}</button><button class="btn" id="bk">돌아가기</button></div></div>`);
   on('.mcard',b=>{cur=b.dataset.id;GM.exReg=cur;MAPNOW=MAP[cur];SFX.sel();draw()});$('#bk').onclick=()=>{SFX.ok();back()};
   $('#go').onclick=()=>{if(pl.ex.n>=EXN)return;pl.ex.n++;save();SFX.ok();trip(name,cur,1,()=>explore(name,back),back)}};MAPNOW=MAP[cur];draw()}
function wildFind(reg,depth,lv,boost=0){const fx=MAPFX[reg],dp=depth+boost;
  const free=DINOS.filter(d=>!db.chars[d.id].owner&&gradeOK(d.grade,dp,lv)&&(!d.explore||dp>=3));
  if(free.length&&Math.random()<.8){const w=free.map(d=>(fx.g.includes(d.el)?3:1)*(d.explore?1.3:1)*({C:1.2-dp*.15,B:1,A:.3+.35*(dp-2),S:.6}[d.grade]));let r=Math.random()*w.reduce((a,b)=>a+b,0);
    for(let i=0;i<free.length;i++){r-=w[i];if(r<=0)return db.chars[free[i].id]}return db.chars[free[0].id]}
  const gs=['C','B','A'].filter(g=>gradeOK(g,dp,lv)),gr=pick(gs.concat(dp>=4?gs.slice(-1):[]));const pool=DINOS.filter(d=>!d.explore&&d.grade===gr),good=pool.filter(d=>fx.g.includes(d.el));
  return makeVariant(gr,null,0,pick(good.length&&Math.random()<.6?good:pool))}
async function trip(name,reg,depth,again,home){const pl=player(name),lv=lvOf(pl);showMenu(false);MAPNOW=MAP[reg];GM.map=reg;bgm(reg);if(depth===1)mis(name,'explore');
  const lead=leadOf(name)||{base:'proto',col:null,acc:'none',nick:'',bond:0,pers:'none'};
  const f=mkF(0,lead,name,null,true);f.x=56;f.face=1;f.trip=true;F=[f];banner(`<small>${esc(MAP[reg].n)}</small>깊이 ${depth}/${DEPTH}`,'sk',900);
  for(let i=0;i<4;i++){SFX.step();await tween(f,'x',f.x+55,.45,e=>e);if(i<3)txt(f.x,FEET-96,pick(['총총','두리번','킁킁','…','어디 보자','깊이깊이']),'#ffffff',11,.9)}
  pl.exp=(pl.exp||0)+1;save();
  const r=Math.random(),full=mine(name).length>=MAX_OWN;
  const ev=r<.42?'wild':r<.58?'trace':r<.72?'npc':r<.86?'gold':r<.91?'egg':'none';
  if(ev!=='none'){txt(f.x,FEET-104,'!','#ffe066',28,1.2);SFX.pop();shake(3);flash(.4)}else txt(f.x,FEET-100,'…','#ffffff',16,1.2);
  await sleep(800);F=[];showMenu(true);
  const nav=(more=true)=>`${more&&depth<DEPTH?`<button class="big" id="deep">더 깊이 들어가기 (깊이 ${depth+1})</button>`:''}<button class="btn" id="home">${more&&depth<DEPTH?'돌아가기':'탐험 끝내기'}</button>`;
  const P=(h,btns)=>{M(`<div class="panel enc" style="--pc:#3fae5a"><p class="where">${esc(MAP[reg].n)} · 깊이 ${depth}/${DEPTH} · 탐험 Lv.${lv}</p>${h}<div class="row">${btns}</div></div>`);
    if($('#deep'))$('#deep').onclick=()=>{SFX.ok();trip(name,reg,depth+1,again,home)};if($('#home'))$('#home').onclick=()=>{SFX.ok();again()}};
  const got=(c,how)=>{c.owner=name;c.bond=5;if(!db.chars[c.id])db.chars[c.id]=c;pl.exp+=1;dexSync(name);save();mis(name,'catch');SFX.win();
    P(`<h2>${how} <b>${esc(cname(c))}</b>을(를) 데려왔어요!</h2><div class="encw">${spr(clook(c),false,'lg pop')}<div><p>${esc(name)}의 새 친구가 됐어요. 유대 5에서 시작해요.</p><p class="hint">${mine(name).length}/${MAX_OWN}마리</p></div></div>`,nav())};
  const card=(c,extra='')=>{const d=DINO[c.base],g=cgrade(c);return`<div class="encw" style="--gc:${GRADE[g].c}">${spr(clook(c),false,'lg hop')}<div><h3>${grB(g)} ${esc(cname(c))} <small>${esc(d.sp)}${c.variant?' 변종':''}</small> <span class="chip" style="--c:${ELEM[d.el].c}">${ELEM[d.el].n}</span></h3>
      <p class="pas"><b>특성 · ${esc(d.pas.n)}</b> ${esc(d.pas.d)}</p>${d.explore?'<p class="rare">탐험에서만 만날 수 있는 희귀 공룡!</p>':''}${g==='A'||g==='S'?'<p class="rare">깊은 곳에서만 나타나는 높은 등급 공룡!</p>':''}${extra}${full?`<p class="warn">방이 꽉 찼어요 (최대 ${MAX_OWN}마리). 공룡 방에서 한 마리를 보내줘야 데려올 수 있어요.</p>`:''}</div></div>`};
  if(ev==='wild'){const c=wildFind(reg,depth,lv),g=cgrade(c),gm=pick(['timing','mash','memory','net']);
    P(`<h2>야생의 <b>${esc(cname(c))}</b>이(가) 나타났다!</h2>${card(c,`<p>데려오려면 <b>${MG[gm][0]}</b> 미니게임에 성공해야 해요. (${g}급 난이도) 실패하면 길을 잃고 탐험이 끝나요.</p>`)}`,
      `<button class="big" id="try" ${full?'disabled':''}>잡기 도전!</button><button class="btn" id="let">그냥 보내주기</button>${nav()}`);
    $('#let').onclick=()=>{SFX.ok();depth<DEPTH?trip(name,reg,depth+1,again,home):again()};
    $('#try').onclick=async()=>{SFX.ok();if(await MG[gm][1](g,clook(c)))return got(c,'성공!');SFX.miss();
      P(`<h2>앗, <b>${esc(cname(c))}</b>이(가) 도망갔어요…</h2><div class="encw">${spr(clook(c),false,'lg run')}<div><p>쫓아가다 길을 잃어서 이번 탐험은 여기까지! 다음엔 꼭 잡을 수 있을 거예요.</p></div></div>`,nav(false))};return}
  if(ev==='trace'){const c=wildFind(reg,depth,lv,1),g=cgrade(c);
    P(`<h2>수상한 <b>발자국</b>을 발견했어요!</h2><div class="encw"><div class="steps">🐾</div><div><p>근처 덤불 어딘가에 공룡이 숨어 있어요. <b>숨은 공룡 찾기</b>에 성공하면 바로 데려올 수 있어요! (조금 더 깊은 곳의 공룡이 숨어 있기도 해요)</p>${full?`<p class="warn">방이 꽉 찼어요.</p>`:''}</div></div>`,
      `<button class="big" id="try" ${full?'disabled':''}>찾아보기!</button>${nav()}`);
    $('#try').onclick=async()=>{SFX.ok();if(await mgFind(g,clook(c)))return got(c,'찾았다!');SFX.miss();
      P(`<h2>못 찾았어요… <b>${esc(cname(c))}</b>이(가) 숨어 버렸어요</h2><div class="encw">${spr(clook(c),false,'lg run')}<div><p>그래도 탐험은 계속할 수 있어요!</p></div></div>`,nav())};return}
  if(ev==='npc'){const nm=shuffle(NPCN.filter(x=>!pl.met.includes(x)))[0]||pick(NPCN),info=db.players[nm],first=!pl.met.includes(nm);if(first)pl.met.push(nm);save();
    if(!mine(nm).length){addVariant(db,pick(['B','C']),nm,20);save()}const ally=pl.ally.includes(nm);
    P(`<h2>트레이너 <b>${esc(nm)}</b>을(를) 만났어요!</h2><div class="encw npc"><div class="nps">${poseImg(nm,'act','lg')}<span class="npd">${mine(nm).slice(0,3).map(c=>spr(clook(c),false,'sm')).join('')}</span></div><div><p class="say">"${esc(info.desc)}… ${ally?'연맹 친구! 같이 탐험하니 든든해!':first?'반가워! 언제든 대결하자! 아니면… 같은 편이 될래?':'또 만났네!'}"</p>
      <p class="hint">${esc(nm)}의 공룡 ${mine(nm).length}마리 · 연맹을 맺으면 2:2 대결에서 내 편이 돼요.</p></div></div>`,
      `${ally?'':`<button class="big" id="fight">지금 대결!</button><button class="btn green" id="ally" ${pl.ally.length>=MAXALLY?'disabled':''}>연맹 맺기</button>`}${nav()}`);
    if($('#ally'))$('#ally').onclick=()=>{pl.ally.push(nm);save();SFX.love();P(`<h2><b>${esc(nm)}</b>과(와) 연맹을 맺었어요!</h2><div class="encw npc"><div class="nps">${poseImg(nm,'cheer','lg hop')}<span class="npd">${mine(nm).slice(0,3).map(c=>spr(clook(c),false,'sm hop')).join('')}</span></div><div><p class="say">"좋아, 이제 우린 한 팀이야! 2:2 대결에서 같이 싸우자!"</p></div></div>`,nav())};
    if($('#fight'))$('#fight').onclick=()=>{SFX.ok();au();Object.assign(GM,{mode:'cpu',size:1,team:[[name],[nm]],ctl:{[name]:'h',[nm]:'c'},ch:{},prep:{},map:reg,npcSel:nm,bench:{},story:null});db.last[0]=name;save();mapSel()};return}
  if(ev==='gold'){const g=10*depth+(Math.random()*20|0);pl.coin+=g;save();SFX.pop();P(`<h2>반짝이는 <b>보물 상자</b>를 찾았어요!</h2><div class="encw"><div class="steps">💰</div><div><p><b>${g} 코인</b>을 얻었어요! (지금 ${pl.coin} 코인) 깊이 들어갈수록 보물이 커져요.</p></div></div>`,nav());return}
  if(ev==='egg'){pl.eggs=(pl.eggs||0)+1;save();SFX.pop();P(`<h2>풀숲에서 <b>알</b>을 발견했어요!</h2><div class="encw"><img class="spr lg egg shake" src="${eggURL()}" alt=""><div><p>내 공룡 방에서 부화시켜 나만의 공룡을 만들 수 있어요. (알 ${pl.eggs}개)</p></div></div>`,nav());return}
  P(`<h2>조용한 길이었어요…</h2><div class="encw">${spr(clook(lead),false,'lg')}<div><p>${esc(cname(lead))}와(과) 산책하며 유대가 조금 쌓였어요. (유대 +1)</p></div></div>`,nav());
  if(lead.id&&db.chars[lead.id]){lead.bond=Math.min(100,(lead.bond||0)+1);save()}}
// 숨은 공룡 찾기: 덤불 중 하나에 숨어 있어요. 틀리면 근처일 때 '바스락!'
function mgFind(g,look){return new Promise(res=>{const cols=4,rows=g==='A'||g==='S'?4:3,n=cols*rows,tries={C:3,B:3,A:3,S:2}[g],move={C:0,B:.6,A:1,S:1}[g],show=g==='C'||g==='B';let at=Math.random()*n|0,left=tries,end=false;
  M(`<div class="panel mg"><h2>숨은 공룡 찾기!</h2><p class="hint" id="mh">덤불을 눌러 숨은 공룡을 찾아요. 기회 ${tries}번${move?' · 조심! 틀리면 공룡이 옆 덤불로 몰래 옮겨 가요':''}</p>
   <div class="bushes" style="--cols:${cols}">${Array.from({length:n},(_,i)=>`<button class="bush" data-b="${i}" aria-label="덤불 ${i+1}"></button>`).join('')}</div><p class="score" id="sc">${'●'.repeat(left)}</p></div>`);
  const xy=i=>[i%cols,i/cols|0],near=i=>{const[x,y]=xy(i),[X,Y]=xy(at);return Math.abs(x-X)<=1&&Math.abs(y-Y)<=1};
  const B=i=>document.querySelector(`[data-b="${i}"]`),reveal=i=>{const t=B(i);t.classList.add('found');t.innerHTML=`<img class="spr" src="${sprURL(look,false)}" alt="">`};
  on('.bush',b=>{if(end||b.disabled)return;const i=+b.dataset.b;b.disabled=true;
    if(i===at){end=true;reveal(i);SFX.pop();$('#mh').textContent='찾았다!';return setTimeout(()=>res(true),900)}
    left--;b.classList.add('empty');SFX.miss();$('#sc').textContent='●'.repeat(left)+'○'.repeat(tries-left);
    const wasNear=near(i);
    if(wasNear&&show){const t=B(at);t.classList.remove('rustle');void t.offsetWidth;t.classList.add('rustle')}
    if(left>0&&Math.random()<move){const[X,Y]=xy(at),opts=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=X+dx,y=Y+dy,j=y*cols+x;if((dx||dy)&&x>=0&&y>=0&&x<cols&&y<rows&&!B(j).disabled)opts.push(j)}if(opts.length)at=pick(opts)}
    $('#mh').textContent=wasNear?(show?'근처에서 바스락! 하지만 몰래 움직였을지도…':'가까웠어요! 그런데 발소리가 들려요…'):'조용해요… 여긴 멀어요.';
    if(left<=0){end=true;reveal(at);setTimeout(()=>res(false),1100)}})})}
function mgTiming(g){return new Promise(res=>{let zone={C:.16,B:.12,A:.09,S:.065}[g];const spd={C:1.1,B:1.35,A:1.65,S:2}[g],drift={C:0,B:0,A:.12,S:.2}[g];let tries=0,hits=0,pos=0,dir=1,zs=.2+Math.random()*.55,zd=1,lock=false,end=false,lt=performance.now();
  M(`<div class="panel mg"><h2>타이밍 맞추기!</h2><p class="hint">움직이는 막대가 초록 칸에 들어왔을 때 누르세요. 3번 중 2번 성공하면 잡아요! 성공할수록 칸이 좁아져요${drift?' · 초록 칸도 움직여요!':''} (스페이스 키도 돼요)</p>
   <div class="tbar2"><i class="z" id="z" style="left:${zs*100}%;width:${zone*100}%"></i><b id="mk"></b></div><p class="score" id="sc">○ ○ ○</p><button class="big" id="hit">지금!</button></div>`);
  const sc=[];const step=now=>{if(end)return;const dt=Math.min(.05,(now-lt)/1000);lt=now;if(!lock){pos+=dir*spd*dt;if(pos>1){pos=1;dir=-1}if(pos<0){pos=0;dir=1}
    if(drift){zs+=zd*drift*dt;if(zs>1-zone){zs=1-zone;zd=-1}if(zs<0){zs=0;zd=1}const z=$('#z');if(z)z.style.left=zs*100+'%'}const m=$('#mk');if(m)m.style.left=pos*100+'%'}requestAnimationFrame(step)};requestAnimationFrame(step);
  const hit=()=>{if(lock||end)return;const ok=pos>=zs&&pos<=zs+zone;tries++;if(ok){hits++;zone*=.8}ok?SFX.ok():SFX.miss();sc.push(ok?'●':'✕');$('#sc').textContent=sc.concat(Array(3-tries).fill('○')).join(' ');$('#mk').className=ok?'ok':'no';lock=true;
   setTimeout(()=>{if(hits>=2||tries-hits>=2||tries>=3){end=true;document.removeEventListener('keydown',kd);return res(hits>=2)}lock=false;$('#mk').className='';zs=.05+Math.random()*(.9-zone);const z=$('#z');z.style.left=zs*100+'%';z.style.width=zone*100+'%'},550)};
  const kd=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();hit()}};document.addEventListener('keydown',kd);$('#hit').onclick=hit})}
function mgMash(g){return new Promise(res=>{const need={C:22,B:27,A:32,S:37}[g],TL=6,drain={C:1,B:1.5,A:2,S:2.5}[g];let n=0,end=false;const t0=performance.now();let lt=t0;
  M(`<div class="panel mg"><h2>연타하기!</h2><p class="hint">${TL}초 안에 게이지를 꽉 채우세요 (${need}칸)! 멈추면 게이지가 줄어들어요. (스페이스 키도 돼요)</p>
   <div class="gauge"><i id="gg"></i></div><p class="score"><span id="tl">${TL.toFixed(1)}</span>초 · <span id="cnt">0</span>/${need}</p><button class="big mash" id="hit">꾹!</button></div>`);
  const fin=ok=>{if(end)return;end=true;clearInterval(iv);document.removeEventListener('keydown',kd);setTimeout(()=>res(ok),400)};
  const paint=()=>{$('#gg').style.width=Math.min(100,n/need*100)+'%';$('#cnt').textContent=Math.floor(n)};
  const iv=setInterval(()=>{const now=performance.now(),l=TL-(now-t0)/1000;n=Math.max(0,n-drain*(now-lt)/1000);lt=now;const t=$('#tl');if(t){t.textContent=Math.max(0,l).toFixed(1);paint()}if(l<=0)fin(n>=need)},100);
  const hit=()=>{if(end)return;n++;SFX.sel();paint();if(n>=need){SFX.ok();fin(true)}};
  const kd=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(!e.repeat)hit()}};document.addEventListener('keydown',kd);$('#hit').onclick=hit})}
function mgMemory(g){return new Promise(async res=>{const len={C:4,B:5,A:6,S:7}[g],mix=g==='A'||g==='S',pads=[['◆','#ff7a59'],['●','#4fb3ff'],['▲','#5cc85c'],['★','#ffd23f']],seq=Array.from({length:len},()=>Math.random()*4|0);let k=0,ready=false,end=false;
  M(`<div class="panel mg"><h2>순서 기억하기!</h2><p class="hint" id="mh">반짝이는 순서를 잘 보세요… (${len}개${mix?' · 다 보고 나면 자리가 섞여요! 모양으로 기억해요':''})</p>
   <div class="pads" id="pads">${pads.map(([s,c],i)=>`<button class="pad" data-p="${i}" style="--c:${c}" disabled>${s}</button>`).join('')}</div><p class="score" id="sc">${'○'.repeat(len)}</p></div>`);
  const pb=i=>document.querySelector(`[data-p="${i}"]`);await sleep(700);
  for(const i of seq){pb(i).classList.add('lit');SFX.pad(i);await sleep(380);pb(i).classList.remove('lit');await sleep(140)}
  if(mix){const box=$('#pads'),ch=[...box.children];let o;do o=shuffle(ch.slice());while(o.every((c,i)=>c===ch[i]));o.forEach(c=>box.appendChild(c));SFX.sel();$('#mh').textContent='자리가 섞였어요! 같은 모양 순서로 눌러요!'}
  else $('#mh').textContent='이제 같은 순서로 눌러요!';
  document.querySelectorAll('.pad').forEach(b=>b.disabled=false);ready=true;
  on('.pad',b=>{if(!ready||end)return;const i=+b.dataset.p;SFX.pad(i);b.classList.add('lit');setTimeout(()=>b.classList.remove('lit'),160);
    if(i!==seq[k]){end=true;SFX.miss();$('#mh').textContent='앗, 틀렸어요!';return setTimeout(()=>res(false),600)}
    k++;$('#sc').textContent='●'.repeat(k)+'○'.repeat(len-k);if(k>=len){end=true;SFX.ok();$('#mh').textContent='완벽해요!';setTimeout(()=>res(true),500)}})})}
// 그물 던지기: 이리저리 뛰는 공룡이 그물 칸에 들어왔을 때 던져요
function mgNet(g,look){return new Promise(res=>{const zone={C:.2,B:.16,A:.13,S:.1}[g],sp={C:[.35,.7],B:[.45,.9],A:[.6,1.15],S:[.75,1.45]}[g],zs=.5-zone/2;
  let pos=Math.random()<.5?.05:.95,v=(pos<.5?1:-1)*rnd(...sp),turn=rnd(.4,1),tries=0,hits=0,lock=false,end=false,lt=performance.now();
  M(`<div class="panel mg"><h2>그물 던지기!</h2><p class="hint">공룡이 이리저리 뛰어다녀요. 가운데 그물 칸에 들어왔을 때 던지세요! 3번 중 2번 잡으면 성공 (스페이스 키도 돼요)</p>
   <div class="track"><i class="z" style="left:${zs*100}%;width:${zone*100}%"></i><img id="rn" class="spr" src="${sprURL(look,false)}" alt=""></div><p class="score" id="sc">○ ○ ○</p><button class="big" id="hit">던지기!</button></div>`);
  const sc=[];const step=now=>{if(end)return;const dt=Math.min(.05,(now-lt)/1000);lt=now;if(!lock){pos+=v*dt;turn-=dt;
      if(pos>.97){pos=.97;v=-Math.abs(v)}if(pos<.03){pos=.03;v=Math.abs(v)}if(turn<=0){turn=rnd(.3,1);v=(Math.random()<.45?-Math.sign(v):Math.sign(v))*rnd(...sp)}
      const r=$('#rn');if(r){r.style.left=pos*100+'%';r.style.transform=`translateX(-50%) scaleX(${v<0?-1:1})`}}requestAnimationFrame(step)};requestAnimationFrame(step);
  const hit=()=>{if(lock||end)return;const ok=pos>=zs&&pos<=zs+zone;tries++;if(ok)hits++;ok?SFX.pop():SFX.miss();sc.push(ok?'●':'✕');$('#sc').textContent=sc.concat(Array(3-tries).fill('○')).join(' ');
   const r=$('#rn');r.classList.toggle('caught',ok);lock=true;
   setTimeout(()=>{r.classList.remove('caught');if(hits>=2||tries-hits>=2||tries>=3){end=true;document.removeEventListener('keydown',kd);return res(hits>=2)}lock=false;pos=Math.random()<.5?.05:.95;v=(pos<.5?1:-1)*rnd(...sp)},650)};
  const kd=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();hit()}};document.addEventListener('keydown',kd);$('#hit').onclick=hit})}
const MG={timing:['타이밍 맞추기',mgTiming],mash:['연타하기',mgMash],memory:['순서 기억하기',mgMemory],net:['그물 던지기',mgNet]};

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

// ---------- 상점 · 뽑기 · 가방 ----------
const cosURL=k=>URLC['c'+k]||(URLC['c'+k]=sprURL(COS[k].s==='head'?{base:'rex',col:{c:'#9be15d',b:'#fffbe0',a:'#ffd23f'},acc:k,cos:'none'}:{base:'rex',col:{c:'#9be15d',b:'#fffbe0',a:'#ffd23f'},acc:'none',cos:k},false));
const pIconURL=id=>URLC['p'+id]||(URLC['p'+id]=iconCanvas(PITEM[id],1).toDataURL());
function gachaRoll(p){const r=Math.random();
  if(r<.62){const rar=r<.05?'l':r<.22?'r':'n',k=pick(Object.keys(COS).filter(x=>!COS[x].free&&!COS[x].sp&&COS[x].r===rar));if(p.cos.includes(k)){p.coin+=40;return{t:'dup',k}}p.cos.push(k);return{t:'cos',k}}
  if(r<.88){const it=pick(PITEMS);p.inv[it.id]=(p.inv[it.id]||0)+1;return{t:'item',k:it.id}}
  if(r<.95){p.eggs=(p.eggs||0)+1;return{t:'egg'}}p.snack=(p.snack||0)+3;return{t:'snack'}}
const prizeH=x=>x.t==='cos'||x.t==='dup'?`<div class="prize r${COS[x.k].r}"><img class="spr" src="${cosURL(x.k)}" alt=""><b>${esc(COS[x.k].n)}</b><small>${RAR[COS[x.k].r].n} 코스튬${x.t==='dup'?' · 이미 있어서 40코인 돌려받음':' · NEW!'}</small></div>`
  :x.t==='item'?`<div class="prize rr"><img class="ic" src="${pIconURL(x.k)}" alt=""><b>${esc(PITEM[x.k].n)}</b><small>특별 아이템</small></div>`
  :x.t==='egg'?`<div class="prize rl"><img class="spr egg" src="${eggURL()}" alt=""><b>공룡 알</b><small>대박!</small></div>`:`<div class="prize rn"><span class="snk">🍖</span><b>공룡 간식 ×3</b><small>유대 +5씩</small></div>`;
function shop(name,back,tab='shop',last=null){const p=player(name);
  const tabs=[['shop','상점'],['gacha','뽑기'],['bag','가방']];
  const buy=(price,fn)=>{if(p.coin<price){SFX.miss();return}p.coin-=price;fn();save();SFX.ok();shop(name,back,tab)};
  let body='';
  if(tab==='shop'){const cs=Object.keys(COS).filter(k=>!COS[k].free&&!COS[k].sp);
    body=`<h3>코스튬 <small>머리·목에 입혀요 · 내 공룡 방 → 꾸미기</small></h3><div class="goods">${cs.map(k=>{const own=p.cos.includes(k),pr=RAR[COS[k].r].p;return`<div class="good r${COS[k].r}"><img class="spr" src="${cosURL(k)}" alt=""><b>${esc(COS[k].n)}</b><small>${RAR[COS[k].r].n} · ${COS[k].s==='head'?'머리':'목'}</small>
      <button class="btn sm gold" data-cos="${k}" ${own||p.coin<pr?'disabled':''}>${own?'가지고 있어요':pr+' 코인'}</button></div>`}).join('')}</div>
     <h3>특별 아이템 <small>대결 준비 때 쓰면 사라져요 · 강화 아이템 2칸에 함께 들어가요</small></h3><div class="goods">${PITEMS.map(t=>`<div class="good rr"><img class="ic" src="${pIconURL(t.id)}" alt=""><b>${esc(t.n)}</b><small>${esc(t.d)} · ${p.inv[t.id]||0}개</small><button class="btn sm gold" data-pit="${t.id}" ${p.coin<SHOP.pitem?'disabled':''}>${SHOP.pitem} 코인</button></div>`).join('')}</div>
     <h3>그 밖에</h3><div class="goods"><div class="good"><img class="spr egg" src="${eggURL()}" alt=""><b>${SHOP.egg.n}</b><small>${SHOP.egg.d} · ${p.eggs||0}개</small><button class="btn sm gold" data-egg ${p.coin<SHOP.egg.price?'disabled':''}>${SHOP.egg.price} 코인</button></div>
      <div class="good"><span class="snk">🍖</span><b>${SHOP.snack.n}</b><small>${SHOP.snack.d} · ${p.snack||0}개</small><button class="btn sm gold" data-snack ${p.coin<SHOP.snack.price?'disabled':''}>${SHOP.snack.price} 코인</button></div></div>`}
  if(tab==='gacha'){body=`<div class="gacha"><div class="machine ${last?'':'idle'}" id="mc"><div class="glass">${['#ff5f8f','#ffd23f','#5fb8ff','#9be15d','#ffffff','#b79cff'].map((c,i)=>`<i style="--c:${c};--i:${i}"></i>`).join('')}</div><div class="slot"></div></div>
     <div><p>코스튬 (일반·희귀·<b>전설</b>), 특별 아이템, 공룡 알, 간식이 나와요!<br><small>전설 5% · 희귀 17% · 일반 40% · 특별 아이템 26% · 알 7% · 간식 5% · 이미 있는 코스튬은 40코인으로 돌려받아요</small></p>
     <div class="row"><button class="big gold" id="g1" ${p.coin<GACHA.one?'disabled':''}>1회 뽑기 · ${GACHA.one} 코인</button><button class="big gold" id="g10" ${p.coin<GACHA.ten?'disabled':''}>10회 뽑기 · ${GACHA.ten} 코인</button></div></div></div>
     ${last?`<h3>뽑기 결과!</h3><div class="prizes">${last.map(prizeH).join('')}</div>`:''}`}
  if(tab==='bag'){const cs=Object.keys(COS).filter(k=>!COS[k].free&&p.cos.includes(k));
    body=`<h3>내 코스튬 <small>${cs.length}/${Object.keys(COS).filter(k=>!COS[k].free).length} · 기본 코스튬 8종은 누구나 무료</small></h3><div class="goods">${cs.length?cs.map(k=>`<div class="good r${COS[k].r}"><img class="spr" src="${cosURL(k)}" alt=""><b>${esc(COS[k].n)}</b><small>${RAR[COS[k].r].n}</small></div>`).join(''):'<p class="hint">아직 없어요. 상점이나 뽑기에서 얻어요!</p>'}</div>
     <h3>아이템</h3><div class="goods">${PITEMS.map(t=>`<div class="good"><img class="ic" src="${pIconURL(t.id)}" alt=""><b>${esc(t.n)} ×${p.inv[t.id]||0}</b><small>${esc(t.d)}</small></div>`).join('')}
      <div class="good"><img class="spr egg" src="${eggURL()}" alt=""><b>알 ×${p.eggs||0}</b></div><div class="good"><span class="snk">🍖</span><b>간식 ×${p.snack||0}</b><small>내 공룡 방에서 줘요</small></div></div>`}
  M(`<div class="panel shop" style="--pc:#f2b705"><h2><b>${esc(name)}</b>의 상점 <span class="coin big">${p.coin} 코인</span></h2><p class="hint">이기면 코인을 받아요. 높은 등급 공룡을 이길수록 더 많이, 상대 공룡을 안 데려가면 2배!</p>
   <div class="tabs">${tabs.map(([k,l])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${l}</button>`).join('')}</div>${body}<button class="big" id="bk">돌아가기</button></div>`);
  on('[data-tab]',b=>{SFX.sel();shop(name,back,b.dataset.tab)});$('#bk').onclick=()=>{SFX.ok();back()};
  on('[data-cos]',b=>{const k=b.dataset.cos;buy(RAR[COS[k].r].p,()=>p.cos.push(k))});
  on('[data-pit]',b=>buy(SHOP.pitem,()=>{p.inv[b.dataset.pit]=(p.inv[b.dataset.pit]||0)+1}));
  if($('[data-egg]'))$('[data-egg]').onclick=()=>buy(SHOP.egg.price,()=>{p.eggs=(p.eggs||0)+1});
  if($('[data-snack]'))$('[data-snack]').onclick=()=>buy(SHOP.snack.price,()=>{p.snack=(p.snack||0)+1});
  const spin=async n=>{const c=n>1?GACHA.ten:GACHA.one;if(p.coin<c)return;p.coin-=c;const got=Array.from({length:n},()=>gachaRoll(p));save();mis(name,'gacha');
    document.querySelectorAll('#g1,#g10').forEach(b=>b.disabled=true);$('#mc').className='machine spin';tone(300,.9,'square',.04,3);await sleep(1000);SFX.pop();$('#mc').className='machine pop';await sleep(500);
    if(got.some(x=>x.k&&COS[x.k]&&COS[x.k].r==='l'))SFX.win();shop(name,back,'gacha',got)};
  if($('#g1'))$('#g1').onclick=()=>spin(1);if($('#g10'))$('#g10').onclick=()=>spin(10)}