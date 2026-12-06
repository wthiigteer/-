// ===== 공룡 대결: 데이터 =====
const ELEM={
  fire:{n:'불',c:'#ff6b3d'},water:{n:'물',c:'#3fa7ff'},grass:{n:'풀',c:'#5cc85c'},rock:{n:'대지',c:'#c98a4a'},
  wind:{n:'바람',c:'#5fd8c8'},ice:{n:'얼음',c:'#8fdcff'},elec:{n:'전기',c:'#ffd23f'},shadow:{n:'그림자',c:'#8a6cff'},
  light:{n:'빛',c:'#ffe066'},poison:{n:'독',c:'#c05cff'},sound:{n:'음파',c:'#ff7ad9'},cosmic:{n:'우주',c:'#7d8bff'}
};
const STRONG={fire:['grass','ice'],water:['fire','rock'],grass:['water','rock'],rock:['fire','elec'],wind:['grass','poison'],
  ice:['grass','wind'],elec:['water','wind'],shadow:['light','sound'],light:['shadow','poison'],poison:['grass','water'],
  sound:['ice','shadow'],cosmic:['rock','light']};
function typeMult(a,d){if(STRONG[a].includes(d))return 1.25;if(STRONG[d].includes(a))return .85;return 1}

function S(n,d,o){return Object.assign({n,d,pow:0,hits:1,acc:95,fx:'proj',col:'#fff',self:false,ult:false,eff:{}},o)}

const DINOS=[
{id:'rex',name:'띠노',sp:'티라노사우루스',el:'fire',col:{c:'#ff8a5c',b:'#ffe0b5',a:'#ffcf3f'},hp:150,atk:13,def:10,spd:8,
 pas:{id:'rage',n:'불꽃 심장',d:'체력이 30% 이하면 공격력 +25%'},basic:'앙 물기',
 sk:[S('화염 브레스','불꽃을 뿜어 50% 확률로 화상',{pow:28,fx:'flame',col:'#ff7b2e',eff:{burn:.5}}),
     S('꼬리 휘두르기','꼬리로 2연타, 20% 확률로 기절',{pow:26,hits:2,fx:'slash',col:'#ffb347',eff:{stun:.2}}),
     S('분노의 포효','공격력 상승 + 에너지 30 충전',{self:true,fx:'roar',col:'#ff5a3d',eff:{atkUp:1,energy:30}}),
     S('메테오 대폭발','하늘에서 운석이 쏟아진다! 확정 화상',{pow:66,acc:100,fx:'meteor',col:'#ff4d1f',ult:true,eff:{burn:1}})]},
{id:'tri',name:'뿔뿔이',sp:'트리케라톱스',el:'rock',col:{c:'#d9a066',b:'#f6dcb8',a:'#e76f51'},hp:165,atk:11,def:13,spd:5,
 pas:{id:'frill',n:'단단한 프릴',d:'받는 피해 -10%'},basic:'뿔 콕',
 sk:[S('돌진 뿔치기','전속력 돌진! 25% 확률로 기절',{pow:30,fx:'rush',col:'#e76f51',eff:{stun:.25}}),
     S('바위 떨구기','바위를 떨어뜨려 50% 확률로 방어력 하락',{pow:26,fx:'rocks',col:'#a0785a',eff:{defDown:.5}}),
     S('철벽 프릴','보호막 30 + 방어력 상승',{self:true,fx:'shield',col:'#ffb36b',eff:{shield:30,defUp:1}}),
     S('대지 붕괴','땅을 쪼개 거대한 바위 기둥 소환! 50% 기절',{pow:62,acc:100,fx:'quake',col:'#c98a4a',ult:true,eff:{stun:.5}})]},
{id:'stego',name:'등판이',sp:'스테고사우루스',el:'grass',col:{c:'#8cd867',b:'#eaffcf',a:'#ff9fb2'},hp:155,atk:11,def:12,spd:6,
 pas:{id:'photo',n:'광합성',d:'매 턴 체력 3% 회복'},basic:'등판 콩',
 sk:[S('덩굴 채찍','덩굴로 3연타',{pow:27,hits:3,fx:'vines',col:'#4caf50'}),
     S('꽃가루 자장가','꽃가루로 70% 확률 재우기(기절)',{pow:8,fx:'pollen',col:'#ffd6e8',eff:{stun:.7}}),
     S('새싹 치유','체력 30% 회복 + 상태이상 해제',{self:true,fx:'heal',col:'#7dff8a',eff:{heal:.3,cleanse:1}}),
     S('고대 숲의 분노','거대한 나무들이 솟아올라 공격! 피해의 40% 흡수',{pow:60,acc:100,fx:'forest',col:'#3fbf4f',ult:true,eff:{lifesteal:.4}})]},
{id:'ptera',name:'푸딩',sp:'프테라노돈',el:'wind',col:{c:'#8ecae6',b:'#e6f7ff',a:'#ffb703'},hp:135,atk:12,def:9,spd:11,fly:true,
 pas:{id:'fly',n:'하늘 비행',d:'모든 공격을 15% 확률로 회피'},basic:'부리 쪼기',
 sk:[S('회오리 날개','회오리바람으로 2연타',{pow:26,hits:2,fx:'tornado',col:'#bff7ff'}),
     S('급강하 부리','하늘에서 내리꽂기! 치명타 확률 +30%',{pow:30,fx:'dive',col:'#ffb703',eff:{crit:.3}}),
     S('바람 타기','다음 공격 완전 회피 + 공격력 상승',{self:true,fx:'buff',col:'#7fe0d8',eff:{dodge:1,atkUp:1}}),
     S('대폭풍 하늘가르기','폭풍 속에서 5연속 바람 베기!',{pow:62,hits:5,acc:100,fx:'storm',col:'#9ff3ff',ult:true})]},
{id:'brachio',name:'목길이',sp:'브라키오사우루스',el:'light',col:{c:'#ffe08a',b:'#fff6d5',a:'#ffb4a2'},hp:175,atk:10,def:11,spd:4,
 pas:{id:'calm',n:'느긋한 마음',d:'매 턴 에너지 +10 추가'},basic:'목 휘청',
 sk:[S('반짝 빔','눈부신 빛줄기, 40% 확률로 공격력 하락',{pow:27,fx:'beam',col:'#fff3a0',eff:{atkDown:.4}}),
     S('쿵쿵 발구르기','땅을 울려 30% 확률로 기절',{pow:26,fx:'stomp',col:'#ffd27a',eff:{stun:.3}}),
     S('햇살 샤워','체력 25% 회복 + 방어력 상승',{self:true,fx:'heal',col:'#ffe98a',eff:{heal:.25,defUp:1}}),
     S('은하수 레이저','하늘을 가르는 초거대 레이저! 방어 무시',{pow:66,acc:100,fx:'megabeam',col:'#fff7c2',ult:true,eff:{pierce:1}})]},
{id:'anky',name:'단단이',sp:'안킬로사우루스',el:'ice',col:{c:'#9fd8f0',b:'#e8f8ff',a:'#e0f7ff'},hp:170,atk:10,def:15,spd:3,
 pas:{id:'thorn',n:'가시 갑옷',d:'맞으면 받은 피해의 15%를 되돌려줌'},basic:'꼬리 콩',
 sk:[S('얼음 가시','땅에서 얼음 가시! 30% 확률로 빙결',{pow:26,fx:'spikes',col:'#bff0ff',eff:{freeze:.3}}),
     S('꼬리 망치','묵직한 한 방, 40% 확률로 방어력 하락',{pow:31,fx:'rush',col:'#8fdcff',eff:{defDown:.4}}),
     S('서리 갑옷','보호막 35 + 다음 공격 반격',{self:true,fx:'shield',col:'#bff0ff',eff:{shield:35,counter:1}}),
     S('절대영도 블리자드','세상을 얼려버리는 눈보라! 80% 빙결',{pow:56,acc:100,fx:'blizzard',col:'#dff8ff',ult:true,eff:{freeze:.8}})]},
{id:'para',name:'뿌뿌',sp:'파라사우롤로푸스',el:'sound',col:{c:'#c79dff',b:'#f3e6ff',a:'#ffd166'},hp:145,atk:12,def:10,spd:7,
 pas:{id:'echo',n:'메아리',d:'스킬을 쓸 때마다 에너지 +20'},basic:'뿌우 박치기',
 sk:[S('음파 나팔','뿌우우~! 25% 확률로 기절',{pow:27,fx:'sonic',col:'#ff9ad9',eff:{stun:.25}}),
     S('공룡 자장가','상대 에너지 -40, 50% 확률로 재우기',{pow:12,fx:'notes',col:'#c6a8ff',eff:{stun:.5,drain:40}}),
     S('흥겨운 리듬','공격력 상승 + 체력 10% 회복',{self:true,fx:'buff',col:'#ff7ad9',eff:{atkUp:1,heal:.1}}),
     S('공룡 대합창 피버','무대 조명 ON! 4연속 음파 폭격',{pow:62,hits:4,acc:100,fx:'concert',col:'#ff7ad9',ult:true})]},
{id:'spino',name:'첨벙이',sp:'스피노사우루스',el:'water',col:{c:'#5cc8f0',b:'#d6f6ff',a:'#ffafcc'},hp:150,atk:12,def:11,spd:7,
 pas:{id:'absorb',n:'물 흡수',d:'준 피해의 10%만큼 체력 회복'},basic:'첨벙 물기',
 sk:[S('물대포','강력한 물줄기를 발사',{pow:29,fx:'water',col:'#6fd3ff'}),
     S('파도타기','파도에 실린 2연타, 40% 확률로 공격력 하락',{pow:25,hits:2,fx:'wave',col:'#3fa7ff',eff:{atkDown:.4}}),
     S('거품 방패','보호막 30 + 상태이상 해제',{self:true,fx:'bubble',col:'#bff3ff',eff:{shield:30,cleanse:1}}),
     S('대해일 쓰나미','화면을 덮치는 거대한 해일!',{pow:66,acc:100,fx:'tsunami',col:'#3fa7ff',ult:true})]},
{id:'raptor',name:'번개발',sp:'벨로키랍토르',el:'elec',col:{c:'#ffe066',b:'#fff8d6',a:'#4361ee'},hp:130,atk:14,def:8,spd:12,
 pas:{id:'quick',n:'번개 반사신경',d:'치명타 확률 +20%'},basic:'발톱 콕',
 sk:[S('번개 할퀴기','전기 발톱 3연타',{pow:27,hits:3,fx:'slash',col:'#ffe94a'}),
     S('전광석화','눈에 보이지 않는 돌진! 치명타 +50%',{pow:25,fx:'dash',col:'#fff27a',eff:{crit:.5}}),
     S('정전기 충전','에너지 50 충전 + 공격력 상승',{self:true,fx:'charge',col:'#ffe94a',eff:{energy:50,atkUp:1}}),
     S('천둥벼락 백만볼트','하늘이 갈라지는 번개 폭풍! 40% 기절',{pow:64,acc:100,fx:'lightning',col:'#fff27a',ult:true,eff:{stun:.4}})]},
{id:'pachy',name:'콩콩이',sp:'파키케팔로사우루스',el:'shadow',col:{c:'#8f7cf6',b:'#e2dbff',a:'#4b3f9e'},hp:145,atk:13,def:11,spd:9,
 pas:{id:'veil',n:'그림자 걸음',d:'처음 받는 공격 1회 무효'},basic:'콩 박치기',
 sk:[S('그림자 박치기','그림자 속에서 튀어나와 방어 무시 박치기',{pow:29,fx:'shadowrush',col:'#7a5cff',eff:{pierce:1}}),
     S('분신술','다음 공격 회피 + 반격 준비',{self:true,fx:'clones',col:'#9d86ff',eff:{dodge:1,counter:1}}),
     S('어둠의 저주','상대 공격력·방어력 모두 하락',{pow:14,fx:'curse',col:'#6a3cff',eff:{atkDown:1,defDown:1}}),
     S('천 개의 박치기','어둠 속 사방에서 6연속 박치기!',{pow:62,hits:6,acc:100,fx:'thousand',col:'#9d6cff',ult:true})]},
{id:'dilo',name:'목도리',sp:'딜로포사우루스',el:'poison',col:{c:'#80ed99',b:'#e4ffe9',a:'#9d4edd'},hp:140,atk:12,def:10,spd:9,
 pas:{id:'venom',n:'독샘',d:'기본 공격이 30% 확률로 중독'},basic:'독니 물기',
 sk:[S('독침 뱉기','80% 확률로 중독',{pow:22,fx:'spit',col:'#b45cff',eff:{poison:.8}}),
     S('목도리 펼치기','무시무시한 위협! 공격력 하락 + 30% 기절',{pow:10,fx:'frill',col:'#c77dff',eff:{atkDown:1,stun:.3}}),
     S('해독 수프','체력 25% 회복 + 상태이상 해제',{self:true,fx:'heal',col:'#9dff7a',eff:{heal:.25,cleanse:1}}),
     S('맹독 늪지옥','땅을 독늪으로! 확정 중독 + 방어력 하락',{pow:54,acc:100,fx:'swamp',col:'#b45cff',ult:true,eff:{poison:1,defDown:1}})]},
{id:'cosmo',name:'별똥이',sp:'우주 아기공룡',el:'cosmic',col:{c:'#6f74e8',b:'#fff9e8',a:'#ffe066'},hp:140,atk:12,def:10,spd:8,
 pas:{id:'star',n:'별의 축복',d:'궁극기 에너지가 70만 있어도 됨'},basic:'알껍질 콩',
 sk:[S('별똥별 콩콩','작은 별똥별 2연타',{pow:26,hits:2,fx:'stars',col:'#ffe066'}),
     S('중력 반전','상대를 띄웠다가 쾅! 40% 기절',{pow:24,fx:'gravity',col:'#a58bff',eff:{stun:.4}}),
     S('소원 빌기','체력 20% 회복 + 에너지 40',{self:true,fx:'wish',col:'#fff3a0',eff:{heal:.2,energy:40}}),
     S('빅뱅 슈퍼노바','별이 폭발한다! 우주 최강의 일격',{pow:70,acc:100,fx:'supernova',col:'#ffffff',ult:true})]},
];
const DINO=Object.fromEntries(DINOS.map(d=>[d.id,d]));

const ITEMS=[
 {id:'meat',n:'왕뼈고기',d:'최대 체력 +25',ap:f=>{f.maxHp+=25;f.hp+=25},
  ic:['......ww','.....wWW','..rrrwW.','.rrRRr..','rrRRrr..','rRrrrr..','rrrrr...','.rrr....'],p:{r:'#d9534f',R:'#ff9a8a',w:'#ffffff',W:'#d8cfc4'}},
 {id:'volc',n:'화산석',d:'공격력 +15%',ap:f=>{f.atk*=1.15},
  ic:['...yo...','..oyyo..','...oo...','.ddddd..','ddDdddd.','dDdddDd.','dddDddd.','.ddddd..'],p:{o:'#ff7b2e',y:'#ffd23f',d:'#5a3a4a',D:'#8a6070'}},
 {id:'shell',n:'단단한 껍질',d:'방어력 +15%',ap:f=>{f.def*=1.15},
  ic:['.bbbbbb.','bBBbbBBb','bBbBBbBb','bbBbbBbb','bBbbbbBb','.bBbbBb.','..bBBb..','...bb...'],p:{b:'#4f8fd0',B:'#bfe3ff'}},
 {id:'berry',n:'번개 열매',d:'스피드 +5 (먼저 공격하기 쉬움)',ap:f=>{f.spd+=5},
  ic:['...gg...','....g...','..yyyy..','.yyYyyy.','.yYyyyy.','.yyyyyy.','..yyyy..','........'],p:{y:'#ffd23f',Y:'#fff7c2',g:'#4caf50'}},
 {id:'amber',n:'호박 보석',d:'시작 에너지 +50',ap:f=>{f.en+=50},
  ic:['...aa...','..aAAa..','.aAaaaa.','.aAaxaa.','.aaaaaa.','..aaaa..','...aa...','........'],p:{a:'#ffa62b',A:'#ffe1a8',x:'#6b3e1e'}},
 {id:'clover',n:'네잎 클로버',d:'치명타 확률 +15%',ap:f=>{f.crit+=.15},
  ic:['.gg..gg.','gGgggGgg','gggggggg','.gggggg.','gggggggg','gGgggGgg','.gg..gg.','...b....'],p:{g:'#4caf50',G:'#a5e88a',b:'#2e7d32'}},
 {id:'herb',n:'치유 허브',d:'매 턴 체력 4% 회복',ap:f=>{f.regen+=.04},
  ic:['....gg..','...gGg..','..gGg...','.gGg.gg.','.gg.gGg.','..b.gg..','..b.....','.bb.....'],p:{g:'#5cc85c',G:'#c8ffb0',b:'#7a5230'}},
 {id:'egg',n:'황금알',d:'시작할 때 보호막 25',ap:f=>{f.st.shield=(f.st.shield||0)+25},
  ic:['...ee...','..eEee..','.eEeeee.','.eEeeee.','eeeeeeee','eeeeeeoe','.eeeooe.','..eeee..'],p:{e:'#ffcf3f',E:'#fff3b0',o:'#e0a800'}},
 {id:'crystal',n:'원소 결정',d:'스킬 위력 +12%',ap:f=>{f.skMul*=1.12},
  ic:['...cc...','..cCcc..','.cCccCc.','cCcccccc','.cccCcc.','..cccc..','...cc...','........'],p:{c:'#b388ff',C:'#efe6ff'}},
];
const ITEM=Object.fromEntries(ITEMS.map(i=>[i.id,i]));

// ===== 등급 · 합체 · 꾸미기 =====
const GRADE={S:{n:'S',m:1.15,c:'#ff5fd2'},A:{n:'A',m:1.06,c:'#ffb020'},B:{n:'B',m:1,c:'#5fb8ff'},C:{n:'C',m:.94,c:'#9a9ab0'}};
const BASE_GRADE={cosmo:'S',rex:'A',anky:'A',spino:'A',pachy:'A',brachio:'A',tri:'B',stego:'B',para:'B',dilo:'B',raptor:'B',ptera:'B'};
DINOS.forEach(d=>d.grade=BASE_GRADE[d.id]);
// 번개발 + 푸딩 = 합체할 때만 S급
const FUSION={id:'storm',name:'라이토스',sp:'합체 · 번개발+푸딩',el:'elec',grade:'S',parts:['raptor','ptera'],fly:true,
 col:{c:'#ffe066',b:'#fff8d6',a:'#4361ee'},hp:180,atk:16,def:12,spd:13,
 pas:{id:'tempest',n:'뇌운의 날개',d:'치명타 확률 +20%, 모든 공격 15% 회피'},basic:'번개 깃털',
 sk:[S('천둥 깃털 폭풍','번개 깃털로 3연타',{pow:32,hits:3,fx:'slash',col:'#fff27a'}),
     S('낙뢰 급강하','하늘에서 번개처럼 내리꽂기! 30% 기절',{pow:36,fx:'dive',col:'#ffe94a',eff:{stun:.3,crit:.2}}),
     S('폭풍의 눈','다음 공격 회피 + 공격력 상승 + 에너지 30',{self:true,fx:'charge',col:'#9ff3ff',eff:{dodge:1,atkUp:1,energy:30}}),
     S('뇌신 강림','폭풍과 번개가 하나로! 하늘을 찢는 합체 궁극기',{pow:82,hits:3,acc:100,fx:'godstorm',col:'#fff27a',ult:true,eff:{stun:.5}})]};
DINO.storm=FUSION;
const PERS={none:{n:'평범',d:'특별한 점 없음',ap:f=>{}},brave:{n:'용감',d:'공격력 +5%',ap:f=>{f.atk*=1.05}},kind:{n:'다정',d:'체력 +12',ap:f=>{f.maxHp+=12;f.hp+=12}},
 calm:{n:'신중',d:'방어력 +5%',ap:f=>{f.def*=1.05}},quick:{n:'재빠름',d:'속도 +2',ap:f=>{f.spd+=2}},lazy:{n:'느긋',d:'시작 에너지 +15',ap:f=>{f.en+=15}}};
const ACC={none:'없음',ribbon:'리본',crown:'왕관',flower:'꽃',party:'고깔모자',glasses:'안경',star:'별핀',sprout:'새싹'};
const SWATCH=['#ff8a5c','#ffb3c7','#ff5f8f','#ffd166','#fff3b0','#9be15d','#5cc8a0','#5cc8f0','#8ecae6','#4361ee','#b79cff','#8f7cf6','#d9a066','#8a6a5a','#e8e8f0','#4a4a5e'];
const BOND_LV=[[0,'낯가림'],[20,'친구'],[50,'단짝'],[80,'영혼의 짝']];
const bondName=b=>BOND_LV.filter(l=>b>=l[0]).pop()[1];
const MAX_OWN=8;
