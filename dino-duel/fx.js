// ===== 공룡 대결: 이펙트 엔진 =====
const P=[],FXS=[],TXT=[],TW=[];
const SC={cam:{z:1,x:240,y:135},shake:0,flash:0,flashCol:'255,255,255',dark:0,darkCol:'0,0,0'};
function part(o){const p=Object.assign({vx:0,vy:0,g:0,life:1,sz:2,col:'#fff',shape:'sq',drag:1,layer:1,r:0,vr:0},o);p.max=p.life;P.push(p);return p}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function fx(dur,fn,layer=1){return new Promise(res=>FXS.push({t:0,dur,fn,layer,res}))}
function tween(o,k,to,dur,ease=e=>1-(1-e)*(1-e)){return new Promise(res=>{for(let i=TW.length-1;i>=0;i--)if(TW[i].o===o&&TW[i].k===k)TW.splice(i,1);TW.push({o,k,from:o[k],to,dur,t:0,ease,res})})}
function shake(a){SC.shake=Math.max(SC.shake,a)}
function flash(a=1,col='255,255,255'){SC.flash=a;SC.flashCol=col}
function txt(x,y,s,col='#fff',size=14,life=1.1){TXT.push({x,y,s,col,size,life,max:life,vy:-28})}
const lerp=(a,b,k)=>a+(b-a)*k;
const cy=f=>FEET-34-(f.d.fly?18:0);

function updateFx(dt){
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.vy+=p.g*dt;p.vx*=p.drag;p.vy*=p.drag;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;p.life-=dt;if(p.life<=0)P.splice(i,1)}
  for(let i=FXS.length-1;i>=0;i--){const f=FXS[i];f.t+=dt;if(f.t>=f.dur){FXS.splice(i,1);f.res()}}
  for(let i=TXT.length-1;i>=0;i--){const t=TXT[i];t.y+=t.vy*dt;t.vy*=.94;t.life-=dt;if(t.life<=0)TXT.splice(i,1)}
  for(let i=TW.length-1;i>=0;i--){const w=TW[i];w.t+=dt;const k=Math.min(1,w.t/w.dur);w.o[w.k]=lerp(w.from,w.to,w.ease(k));if(k>=1){TW.splice(i,1);w.res()}}
  SC.shake*=Math.pow(.004,dt);if(SC.shake<.3)SC.shake=0;SC.flash=Math.max(0,SC.flash-dt*2.2);
  if(P.length>1400)P.splice(0,P.length-1400);
}
function drawParts(c,layer){for(const p of P){if(p.layer!==layer)continue;const a=Math.min(1,p.life/p.max*1.6);c.globalAlpha=a;c.fillStyle=p.col;const x=Math.round(p.x),y=Math.round(p.y),s=p.sz;
  switch(p.shape){
   case'star':c.fillRect(x-s,y,s*3,s);c.fillRect(x,y-s,s,s*3);break;
   case'leaf':c.fillRect(x,y,s*2,s);c.fillRect(x+s,y-s,s,s);break;
   case'note':c.fillRect(x,y,3,2);c.fillRect(x+2,y-6,1,6);c.fillRect(x+3,y-6,2,1);break;
   case'streak':c.fillRect(x,y,14,1);break;
   case'rain':c.fillRect(x,y,1,5);break;
   case'glow':c.globalAlpha=a*.35;c.fillRect(x-s,y-s,s*3,s*3);c.globalAlpha=a;c.fillRect(x,y,s,s);break;
   case'ring':c.strokeStyle=p.col;c.lineWidth=1;c.beginPath();c.arc(x,y,s+2,0,7);c.stroke();break;
   case'circle':c.beginPath();c.arc(x,y,s*(p.life/p.max),0,7);c.fill();break;
   case'rock':c.fillRect(x-s,y-s,s*2,s*2);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x-s,y,s*2,s);break;
   default:c.fillRect(x-(s>>1),y-(s>>1),s,s)}}
  c.globalAlpha=1}
function drawFxs(c,layer){for(const f of FXS)if(f.layer===layer){c.save();f.fn(c,Math.min(1,f.t/f.dur),f.t);c.restore()}}
function drawTxt(c){c.textAlign='center';for(const t of TXT){const a=Math.min(1,t.life/t.max*2);c.globalAlpha=a;const pop=1+Math.max(0,(t.life-(t.max-.12))/.12)*.6;
  c.font=`${Math.round(t.size*pop)}px ${FONT}`;c.lineWidth=4;c.strokeStyle='#1a0f2a';c.strokeText(t.s,t.x,t.y);c.fillStyle=t.col;c.fillText(t.s,t.x,t.y)}c.globalAlpha=1}

// ---- 공용 이펙트 조각 ----
function burst(x,y,col,n=24,sp=140,opt={}){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=rnd(sp*.3,sp);part(Object.assign({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:.9,life:rnd(.3,.8),sz:pick([2,2,3,4]),col:pick(Array.isArray(col)?col:[col,'#ffffff'])},opt))}}
function ringFx(x,y,col,r0=4,r1=60,dur=.4,w=4,layer=1){return fx(dur,(c,k)=>{c.globalAlpha=1-k;c.strokeStyle=col;c.lineWidth=Math.max(1,w*(1-k));c.beginPath();c.ellipse(x,y,lerp(r0,r1,k),lerp(r0,r1,k)*.9,0,0,7);c.stroke()},layer)}
function boom(x,y,col,size=1){burst(x,y,[col,'#ffffff','#fff6a0'],Math.round(26*size),160*size);ringFx(x,y,col,4,50*size,.35,5);ringFx(x,y,'#ffffff',2,32*size,.25,3);
  fx(.18,(c,k)=>{c.fillStyle='#ffffff';c.globalAlpha=1-k;disc(c,x,y,Math.round(18*size*(1-k*.5)),'#ffffff')});shake(4*size)}
function spark(x,y,col){burst(x,y,col,10,90)}
function proj(x0,y0,x1,y1,dur,draw,arc=0,trail){return fx(dur,(c,k,t)=>{const x=lerp(x0,x1,k),y=lerp(y0,y1,k)-Math.sin(k*Math.PI)*arc;if(trail)trail(x,y);draw(c,x,y,k,t)})}
function bolt(c,x0,y0,x1,y1,col,w=3,seg=10){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);for(let i=1;i<seg;i++){c.lineTo(lerp(x0,x1,i/seg)+rnd(-10,10),lerp(y0,y1,i/seg)+rnd(-6,6))}c.lineTo(x1,y1);c.stroke()}
function speedLines(col='255,255,255',dur=.6){return fx(dur,(c,k)=>{c.fillStyle=`rgba(${col},${.5*(1-k)})`;for(let i=0;i<26;i++){const y=(i*37+k*900)%H;const x=(i*91)%W;c.fillRect(x,y,60+i%4*30,2)}},2)}
async function lunge(f,dist=16,dur=.12){await tween(f,'ox',dist*f.face,dur);tween(f,'ox',0,.2)}
async function dashTo(a,d,col,after=true){const tx=(d.x-a.x)-34*a.face;
  const tr=setInterval(()=>{if(after)afterimg(a,col)},30);await tween(a,'ox',tx,.16,e=>e*e);clearInterval(tr)}
function afterimg(f,col){const s=sprite(f.look,f.evo),x=f.x+f.ox,y=FEET+f.oy-(f.d.fly?18:0);fx(.3,(c,k)=>{c.globalAlpha=.5*(1-k);c.translate(x,y);c.scale(f.face,1);c.drawImage(tint(f.look,f.evo,col),-44,SY,88,88)},0)}
function groundCrack(x,col='#1a0f1a',w=80,dur=1.4){const segs=[];let px=x,py=FEET+4;for(let i=0;i<10;i++){const nx=px+rnd(-w/5,w/5),ny=py+rnd(-6,8);segs.push([px,py,nx,ny]);px=nx;py=Math.max(GY+4,Math.min(H-4,ny))}
  return fx(dur,(c,k)=>{c.globalAlpha=k>.8?(1-k)*5:1;c.strokeStyle=col;c.lineWidth=3;c.beginPath();segs.slice(0,Math.ceil(Math.min(1,k*4)*segs.length)).forEach(s=>{c.moveTo(s[0],s[1]);c.lineTo(s[2],s[3])});c.stroke()},0)}
function column(x,w,h,col,col2,dur=.9,layer=1){return fx(dur,(c,k)=>{const g=k<.25?k/.25:k>.75?(1-k)/.25:1;const hh=h*g;
  poly(c,[x-w,FEET+6,x+w,FEET+6,x+w*.25,FEET+6-hh],col);poly(c,[x,FEET+6,x+w,FEET+6,x+w*.25,FEET+6-hh],col2)},layer)}
function hitHere(d,col,big=1){const x=d.x,y=cy(d);boom(x,y,col,.7*big)}
function darkness(a,col='0,0,0',dur=.3){SC.darkCol=col;return tween(SC,'dark',a,dur)}
function camTo(z,x,y,dur=.35){tween(SC.cam,'x',x,dur);tween(SC.cam,'y',y,dur);return tween(SC.cam,'z',z,dur)}

// ---- 스킬 이펙트 ----
// 시그니처: async (a,d,sk,hit) — hit(i)는 i번째 타격을 적용
const FXL={
 async proj(a,d,sk,hit){for(let i=0;i<sk.hits;i++){await proj(a.x+20*a.face,cy(a),d.x,cy(d),.3,(c,x,y)=>disc(c,x,y,5,sk.col),20,(x,y)=>part({x,y,life:.3,col:sk.col,sz:2}));hit(i);hitHere(d,sk.col)}},
 async basic(a,d,sk,hit){await lunge(a,30,.1);hit(0);hitHere(d,'#ffffff',.6)},
 async flame(a,d,sk,hit){const x0=a.x+30*a.face,y0=cy(a)-14;lunge(a,8);
  for(let i=0;i<34;i++){setTimeout(()=>{for(let j=0;j<4;j++){const v=rnd(180,260);part({x:x0,y:y0,vx:a.face*v,vy:rnd(-30,40)+(cy(d)-y0)*.8,life:rnd(.6,.9),sz:pick([3,4,5]),col:pick(['#fff3a0','#ffb02e','#ff6a1f','#ff3d1f']),drag:.97})}},i*18)}
  shake(2);await sleep(560);hit(0);hitHere(d,'#ff6a1f',1.1);await sleep(200)},
 async slash(a,d,sk,hit){await dashTo(a,d,sk.col);for(let i=0;i<sk.hits;i++){const r=i%2?1:-1,x=d.x,y=cy(d);
  fx(.22,(c,k)=>{c.strokeStyle=sk.col;c.lineWidth=6*(1-k)+1;c.beginPath();c.arc(x,y,34,(-.8+k*1.6)*r-1.2,(-.8+k*1.6)*r+.2);c.stroke();c.strokeStyle='#fff';c.lineWidth=2;c.stroke()});
  await sleep(110);hit(i);spark(x,y,sk.col);shake(3);await sleep(140)}tween(a,'ox',0,.25)},
 async roar(a,d,sk,hit){await camTo(1.15,a.x,cy(a));tween(a,'sc',1.15,.15);for(let i=0;i<4;i++){ringFx(a.x+20*a.face,cy(a)-10,sk.col,6,140,.5,6);shake(4);await sleep(120)}
  hit(0);tween(a,'sc',1,.2);for(let i=0;i<20;i++)part({x:a.x+rnd(-24,24),y:FEET,vy:-rnd(40,90),life:.8,col:pick([sk.col,'#ffb02e']),sz:3,layer:1});await camTo(1,240,135)},
 async rush(a,d,sk,hit){await tween(a,'ox',-12*a.face,.15);speedLines();await dashTo(a,d,sk.col);hit(0);hitHere(d,sk.col,1.2);tween(d,'ox',22*d.face*-1,.08).then(()=>tween(d,'ox',0,.3));await sleep(180);await tween(a,'ox',0,.3)},
 async dash(a,d,sk,hit){afterimg(a,sk.col);a.ox=(d.x-a.x)-34*a.face;flash(.5);speedLines('255,240,120',.4);await sleep(60);hit(0);hitHere(d,sk.col,1.1);for(let i=0;i<4;i++)fx(.15,(c)=>bolt(c,d.x-30,cy(d)+rnd(-20,20),d.x+30,cy(d)+rnd(-20,20),'#fff27a',2,5));await sleep(260);a.ox=0;afterimg(a,sk.col)},
 async shadowrush(a,d,sk,hit){await darkness(.5,'40,0,80');a.alpha=0;burst(a.x,cy(a),['#3d2a6a','#7a5cff'],20,80);await sleep(300);a.ox=(d.x-a.x)+40*a.face;a.alpha=1;burst(a.x+a.ox,cy(a),['#3d2a6a','#7a5cff'],20,80);await sleep(120);
  await tween(a,'ox',(d.x-a.x)-30*a.face,.08);hit(0);hitHere(d,sk.col,1.2);await sleep(200);a.alpha=0;await sleep(160);a.ox=0;a.alpha=1;burst(a.x,cy(a),'#7a5cff',16,60);darkness(0)},
 async rocks(a,d,sk,hit){for(let i=0;i<5;i++){const x=d.x+rnd(-30,30),sz=rnd(5,9)|0;proj(x,-20,x,cy(d)+rnd(-10,20),.35+i*.04,(c,X,Y)=>{c.fillStyle='#8a6a4a';c.fillRect(X-sz,Y-sz,sz*2,sz*2);c.fillStyle='#b08a62';c.fillRect(X-sz,Y-sz,sz*2,3)}).then(()=>{burst(x,cy(d),['#8a6a4a','#c9a27a'],8,70,{g:300});shake(3)})}
  await sleep(420);hit(0);hitHere(d,'#c9a27a');await sleep(200)},
 async shield(a,d,sk,hit){const x=a.x,y=cy(a);fx(1,(c,k)=>{const r=lerp(10,52,Math.min(1,k*3));c.globalAlpha=k>.7?(1-k)/.3:1;c.strokeStyle=sk.col;c.lineWidth=3;c.beginPath();for(let i=0;i<=6;i++){const an=i/6*Math.PI*2+k;c.lineTo(x+Math.cos(an)*r,y+Math.sin(an)*r*.95)}c.stroke();c.fillStyle=rgba(sk.col,.18);c.fill()});
  ringFx(x,y,'#ffffff',50,10,.4);await sleep(400);hit(0);spark(x,y,sk.col);await sleep(400)},
 async heal(a,d,sk,hit){for(let i=0;i<36;i++)setTimeout(()=>part({x:a.x+rnd(-26,26),y:FEET-rnd(0,30),vy:-rnd(30,70),life:1,col:pick([sk.col,'#ffffff']),shape:pick(['star','sq']),sz:2}),i*20);
  fx(1,(c,k)=>{c.globalAlpha=(1-k)*.5;c.fillStyle=sk.col;c.fillRect(a.x-30,FEET-90*k-10,60,10)},0);
  [-14,10].forEach((dx,i)=>setTimeout(()=>proj(a.x+dx,FEET-20,a.x+dx,FEET-90,.8,(c,x,y,k)=>{c.globalAlpha=1-k;c.fillStyle='#7dff8a';c.fillRect(x-1,y-5,3,11);c.fillRect(x-5,y-1,11,3)}),i*200));
  await sleep(500);hit(0);await sleep(400)},
 async buff(a,d,sk,hit){tween(a,'sc',1.12,.2);for(let i=0;i<40;i++)setTimeout(()=>part({x:a.x+rnd(-30,30),y:FEET,vy:-rnd(60,120),life:.7,col:pick([sk.col,'#ffffff']),sz:pick([2,3]),layer:pick([0,1])}),i*15);
  for(let i=0;i<3;i++)setTimeout(()=>proj(a.x+(i-1)*18,FEET-10,a.x+(i-1)*18,FEET-90,.6,(c,x,y,k)=>{c.globalAlpha=1-k;c.fillStyle=sk.col;c.fillRect(x-2,y,5,10);poly(c,[x-6,y,x+7,y,x+.5,y-7],sk.col)}),i*120);
  ringFx(a.x,FEET,sk.col,4,60,.5,3,0);await sleep(550);hit(0);await tween(a,'sc',1,.2)},
 async charge(a,d,sk,hit){fx(.9,(c)=>{for(let i=0;i<3;i++)bolt(c,a.x+rnd(-30,30),cy(a)+rnd(-30,30),a.x+rnd(-30,30),cy(a)+rnd(-30,30),pick(['#fff27a','#7df9ff']),2,4)});return FXL.buff(a,d,sk,hit)},
 async vines(a,d,sk,hit){for(let i=0;i<sk.hits;i++){const x0=a.x+20*a.face,yOff=rnd(-20,20);
  await fx(.22,(c,k)=>{c.strokeStyle='#2f7a3a';c.lineWidth=4;c.beginPath();c.moveTo(x0,FEET);c.quadraticCurveTo(lerp(x0,d.x,.5),FEET-80+yOff,lerp(x0,d.x,k),lerp(FEET,cy(d)+yOff*.3,k));c.stroke();c.strokeStyle=sk.col;c.lineWidth=2;c.stroke()});
  hit(i);burst(d.x,cy(d)+yOff*.3,['#4caf50','#a5e88a'],10,80,{shape:'leaf'});shake(3);await sleep(90)}},
 async pollen(a,d,sk,hit){for(let i=0;i<50;i++)setTimeout(()=>part({x:a.x+20*a.face,y:cy(a)-10,vx:(d.x-a.x)*rnd(.8,1.2),vy:rnd(-30,20),life:1,col:pick(['#ffd6e8','#fff59d','#ffffff']),sz:2,drag:.99}),i*12);
  await sleep(900);hit(0);for(let i=0;i<3;i++)setTimeout(()=>txt(d.x+10+i*8,cy(d)-30-i*8,'z','#c6e6ff',12+i*3,1.2),i*200);await sleep(300)},
 async tornado(a,d,sk,hit){for(let i=0;i<sk.hits;i++){const x0=a.x+10*a.face;await fx(.5,(c,k,t)=>{const x=lerp(x0,d.x,k);for(let j=0;j<12;j++){const yy=FEET-j*7,w=6+j*2.2;c.fillStyle=j%2?'#ffffff':sk.col;c.fillRect(x+Math.sin(t*30+j)*w-4,yy,8,3)}});hit(i);hitHere(d,sk.col,.8)}},
 async dive(a,d,sk,hit){const oy=a.oy;await tween(a,'oy',-260,.3,e=>e*e);a.ox=(d.x-a.x);speedLines();await sleep(200);await tween(a,'oy',-(FEET-cy(d))+30,.14,e=>e*e);hit(0);hitHere(d,sk.col,1.3);flash(.4);await sleep(150);a.ox=0;a.oy=-260;await tween(a,'oy',oy,.3)},
 async beam(a,d,sk,hit){const x0=a.x+30*a.face,y0=cy(a)-10;await fx(.35,(c,k)=>disc(c,x0,y0,Math.round(4+k*8),sk.col));
  fx(.6,(c,k,t)=>{const w=Math.round(10*(1-k*.6)+Math.sin(t*60)*2);c.fillStyle=sk.col;c.fillRect(Math.min(x0,d.x),y0-w/2,Math.abs(d.x-x0),w);c.fillStyle='#ffffff';c.fillRect(Math.min(x0,d.x),y0-w/4,Math.abs(d.x-x0),w/2)});
  shake(3);await sleep(200);hit(0);hitHere(d,sk.col);await sleep(400)},
 async water(a,d,sk,hit){const x0=a.x+34*a.face,y0=cy(a)-8;for(let i=0;i<50;i++)setTimeout(()=>part({x:x0,y:y0+rnd(-3,3),vx:a.face*rnd(300,380),vy:(cy(d)-y0)*1.3+rnd(-15,15),life:(Math.abs(d.x-x0))/330,col:pick(['#6fd3ff','#ffffff','#3fa7ff']),sz:pick([3,4])}),i*10);
  await sleep(450);hit(0);hitHere(d,'#6fd3ff',1.1);burst(d.x,cy(d),['#6fd3ff','#ffffff'],20,100,{g:300});await sleep(200)},
 async stomp(a,d,sk,hit){await tween(a,'oy',-40,.18);await tween(a,'oy',0,.1,e=>e*e);shake(8);groundCrack(a.x,'#1a0f1a',60,1);
  await fx(.4,(c,k)=>{const x=lerp(a.x,d.x,k);c.fillStyle=sk.col;c.fillRect(x-10,FEET-14*Math.sin(k*Math.PI)-4,20,8);burst(x,FEET,['#c9a27a','#ffffff'],2,60,{g:200})});hit(0);hitHere(d,sk.col);tween(d,'oy',-20,.1).then(()=>tween(d,'oy',0,.2))},
 async spikes(a,d,sk,hit){for(let i=0;i<5;i++){column(d.x+(i-2)*12,6,30+(i%2)*20+(i===2?20:0),sk.col,'#ffffff',.8);await sleep(40)}hit(0);hitHere(d,sk.col);shake(5);await sleep(500)},
 async sonic(a,d,sk,hit){for(let i=0;i<5;i++){const x0=a.x+30*a.face;fx(.4,(c,k)=>{const x=lerp(x0,d.x,k);c.strokeStyle=sk.col;c.lineWidth=3;c.globalAlpha=1-k*.5;c.beginPath();c.arc(x,cy(a)-10,10+k*20,-.8,.8);if(a.face<0){c.beginPath();c.arc(x,cy(a)-10,10+k*20,Math.PI-.8,Math.PI+.8)}c.stroke()});await sleep(70)}
  await sleep(250);hit(0);hitHere(d,sk.col);ringFx(d.x,cy(d),sk.col,10,70,.4);await sleep(200)},
 async notes(a,d,sk,hit){for(let i=0;i<16;i++)setTimeout(()=>part({x:a.x+20*a.face,y:cy(a)-20,vx:(d.x-a.x)*rnd(.8,1.1),vy:rnd(-40,10),life:1,col:pick([sk.col,'#ffffff','#ffd166']),shape:'note',sz:1}),i*40);
  await sleep(900);hit(0);ringFx(d.x,cy(d),sk.col,4,50,.5);for(let i=0;i<3;i++)setTimeout(()=>txt(d.x+10+i*8,cy(d)-30-i*8,'z','#c6e6ff',12+i*3,1.2),i*200);await sleep(300)},
 async wave(a,d,sk,hit){for(let i=0;i<sk.hits;i++){await fx(.45,(c,k)=>{const x=lerp(a.x,d.x+20*a.face,k);for(let j=0;j<6;j++){c.fillStyle=j%2?'#ffffff':sk.col;c.fillRect(x-j*6*a.face-6,FEET-34+j*5+Math.sin(k*10+j)*3,14,6)}c.fillStyle=sk.col;c.fillRect(Math.min(a.x,x),FEET-6,Math.abs(x-a.x),10)},0);
  hit(i);hitHere(d,sk.col,.8);burst(d.x,FEET-10,['#6fd3ff','#ffffff'],14,90,{g:300})}},
 async bubble(a,d,sk,hit){for(let i=0;i<24;i++)setTimeout(()=>part({x:a.x+rnd(-34,34),y:FEET-rnd(0,40),vy:-rnd(20,40),life:1.2,col:'#bff3ff',shape:'ring',sz:pick([2,3,5])}),i*25);return FXL.shield(a,d,sk,hit)},
 async clones(a,d,sk,hit){for(let i=0;i<6;i++){const ox=(i%2?1:-1)*(10+i*6);fx(.8,(c,k)=>{const s=sprite(a.look,a.evo);c.globalAlpha=.45*(1-k);c.translate(a.x+ox,FEET);c.scale(a.face,1);c.drawImage(s.img,-44,SY,88,88)},0);await sleep(60)}
  burst(a.x,cy(a),['#9d86ff','#3d2a6a'],20,90);await sleep(300);hit(0);await sleep(200)},
 async curse(a,d,sk,hit){await darkness(.4,'30,0,60');fx(1.1,(c,k,t)=>{c.globalAlpha=k>.8?(1-k)*5:1;c.strokeStyle=sk.col;c.lineWidth=2;c.beginPath();c.ellipse(d.x,FEET+2,40*Math.min(1,k*3),9*Math.min(1,k*3),0,0,7);c.stroke();
  for(let i=0;i<5;i++){const an=i/5*Math.PI*2+t*2;c.fillStyle='#d6b8ff';c.fillRect(d.x+Math.cos(an)*34-2,FEET+2+Math.sin(an)*7-2,4,4)}},0);
  for(let i=0;i<30;i++)setTimeout(()=>part({x:d.x+rnd(-30,30),y:FEET,vy:-rnd(30,80),life:.9,col:pick(['#6a3cff','#2b1d3a','#d6b8ff']),sz:3}),i*25);
  await sleep(700);hit(0);hitHere(d,sk.col,.7);await sleep(300);darkness(0)},
 async spit(a,d,sk,hit){await lunge(a,6);await proj(a.x+30*a.face,cy(a)-12,d.x,cy(d),.4,(c,x,y)=>{disc(c,x,y,5,sk.col);disc(c,x-1,y-1,2,'#e8c8ff')},40,(x,y)=>part({x,y,life:.4,col:'#80ed99',sz:2,g:120}));
  hit(0);burst(d.x,cy(d),['#b45cff','#80ed99'],22,100,{g:200});shake(3)},
 async frill(a,d,sk,hit){tween(a,'sc',1.25,.12);await camTo(1.2,a.x,cy(a),.2);fx(.8,(c,k)=>{c.globalAlpha=1-k;c.fillStyle=sk.col;for(let i=0;i<16;i++){const an=i/16*Math.PI*2+k;c.save();c.translate(a.x+10*a.face,cy(a)-14);c.rotate(an);c.fillRect(20,-2,40+k*80,4);c.restore()}});
  shake(6);txt(a.x,cy(a)-60,'캬오!!','#ffe066',20);await sleep(500);hit(0);tween(d,'ox',-14*d.face,.1).then(()=>tween(d,'ox',0,.3));await camTo(1,240,135,.25);tween(a,'sc',1,.2)},
 async stars(a,d,sk,hit){for(let i=0;i<sk.hits;i++){const x=d.x+rnd(-20,20);await proj(x+120*-a.face,-10,d.x,cy(d),.35,(c,X,Y)=>{star(c,X|0,Y|0,'#ffe066',3);star(c,X|0,Y|0,'#ffffff',1)},0,(x,y)=>part({x,y,life:.5,col:pick(['#ffe066','#ffffff','#9fb4ff']),sz:2}));hit(i);hitHere(d,'#ffe066',.9)}},
 async gravity(a,d,sk,hit){ringFx(d.x,cy(d),sk.col,60,6,.4);fx(.9,(c,k)=>{c.globalAlpha=.4;c.strokeStyle=sk.col;for(let i=0;i<4;i++){c.beginPath();c.ellipse(d.x,cy(d),30+i*8,8+i*3,0,0,7);c.stroke()}});
  await tween(d,'oy',-90,.4);await sleep(150);await tween(d,'oy',0,.12,e=>e*e);hit(0);hitHere(d,sk.col,1.2);groundCrack(d.x);shake(9)},
 async wish(a,d,sk,hit){for(let i=0;i<20;i++)setTimeout(()=>{const x=a.x+rnd(-40,40);proj(x,-10,x+rnd(-10,10),FEET-rnd(10,50),.5,(c,X,Y)=>star(c,X|0,Y|0,pick(['#fff3a0','#ffffff']),2)).then(()=>spark(x,FEET-30,'#fff3a0'))},i*35);await sleep(900);hit(0);await sleep(200)},

 // ===== 궁극기 =====
 async meteor(a,d,sk,hit){await darkness(.7,'60,0,0');for(let i=0;i<8;i++){const x=d.x+rnd(-70,70),r=rnd(5,9)|0;
   proj(x+120,-30,x,FEET-6,.5,(c,X,Y)=>{disc(c,X,Y,r+3,'#ff6a1f');disc(c,X,Y,r,'#ffe08a')},0,(X,Y)=>part({x:X,y:Y,life:.5,col:pick(['#ff6a1f','#ffb02e','#5a3030']),sz:3})).then(()=>{boom(x,FEET-6,'#ff6a1f',.9);groundCrack(x,'#ff6a1f',40,1)});await sleep(110)}
  await sleep(300);txt(d.x,40,'!!!','#ffe066',26);
  await proj(d.x+200,-80,d.x,cy(d),.7,(c,X,Y)=>{disc(c,X,Y,30,'#ff3d1f');disc(c,X,Y,24,'#ff8a2e');disc(c,X,Y,14,'#fff3a0')},0,(X,Y)=>{for(let j=0;j<4;j++)part({x:X+rnd(-20,20),y:Y+rnd(-20,20),vx:rnd(60,140),vy:-rnd(20,60),life:.6,col:pick(['#ff6a1f','#ffb02e','#4a2020']),sz:5})});
  flash(1,'255,220,160');hit(0);boom(d.x,cy(d),'#ff6a1f',3);for(let i=0;i<4;i++)ringFx(d.x,FEET,'#ffb02e',10,220,.6+i*.15,8);shake(22);await sleep(900);darkness(0)},
 async quake(a,d,sk,hit){await tween(a,'oy',-60,.25);await tween(a,'oy',0,.1,e=>e*e);shake(20);flash(.5,'255,200,140');
  for(let i=0;i<4;i++)groundCrack(a.x+(d.x-a.x)*i/3,'#2a120a',100,2);
  for(let i=0;i<9;i++){column(lerp(a.x+40*a.face,d.x+40*a.face,i/8),14,40+i*10,'#a0785a','#7a5a40',1.6,i>5?1:0);burst(lerp(a.x,d.x,i/8),FEET,['#8a6a4a','#c9a27a'],10,120,{g:400});shake(10);await sleep(80)}
  column(d.x,30,170,'#c98a4a','#8a5a32',1.4);await sleep(150);hit(0);boom(d.x,cy(d),'#c98a4a',2.5);tween(d,'oy',-70,.15).then(()=>tween(d,'oy',0,.4,e=>e*e));shake(24);await sleep(1000)},
 async forest(a,d,sk,hit){await darkness(.5,'0,40,10');for(let i=0;i<7;i++){const x=d.x+(i-3)*28;fx(1.8,(c,k)=>{const g=Math.min(1,k*4),f=k>.8?(1-k)*5:1;c.globalAlpha=f;const h=(90+(i%3)*30)*g;c.fillStyle='#6a4a2a';c.fillRect(x-5,FEET-h,10,h);
    disc(c,x,FEET-h,Math.round(22*g),'#2f9e44');disc(c,x-8,FEET-h+8,Math.round(14*g),'#4caf50');disc(c,x+6,FEET-h-6,Math.round(10*g),'#8be05e')},i%2);shake(6);burst(x,FEET,['#4caf50','#ff9fb2','#fff59d'],10,100,{shape:'leaf'});await sleep(90)}
  for(let i=0;i<80;i++)setTimeout(()=>part({x:rnd(0,W),y:-5,vx:rnd(-30,30),vy:rnd(60,120),life:2.5,col:pick(['#ff9fb2','#ffffff','#a5e88a']),shape:'leaf',sz:2}),i*15);
  await sleep(500);hit(0);hitHere(d,'#4caf50',2);flash(.5,'200,255,200');for(let i=0;i<20;i++)setTimeout(()=>proj(d.x,cy(d),a.x,cy(a),.6,(c,x,y)=>{c.fillStyle='#7dff8a';c.fillRect(x-2,y-2,4,4)},30),i*30);await sleep(1300);darkness(0)},
 async storm(a,d,sk,hit){await darkness(.6,'0,30,50');const tr=fx(2.4,(c,k,t)=>{for(let j=0;j<24;j++){const yy=FEET-j*9,w=10+j*3;c.globalAlpha=.8;c.fillStyle=j%3?'#e6fbff':sk.col;c.fillRect(d.x+Math.sin(t*25+j*.7)*w-6,yy,12,4)}});
  speedLines('200,250,255',2.4);for(let i=0;i<sk.hits;i++){await sleep(330);const an=rnd(0,Math.PI);fx(.25,(c,k)=>{c.strokeStyle='#ffffff';c.lineWidth=6*(1-k)+1;const L=90;c.beginPath();c.moveTo(d.x-Math.cos(an)*L,cy(d)-Math.sin(an)*L);c.lineTo(d.x+Math.cos(an)*L*k*2-Math.cos(an)*L,cy(d)+Math.sin(an)*L*k*2-Math.sin(an)*L);c.stroke()});
   hit(i);hitHere(d,sk.col,1);shake(8)}await tr;boom(d.x,cy(d),sk.col,2);darkness(0)},
 async megabeam(a,d,sk,hit){await darkness(.85,'10,0,40');const x0=a.x+40*a.face,y0=cy(a)-20;
  for(let i=0;i<40;i++)setTimeout(()=>{const an=rnd(0,7);part({x:x0+Math.cos(an)*80,y:y0+Math.sin(an)*80,vx:-Math.cos(an)*160,vy:-Math.sin(an)*160,life:.5,col:pick(['#fff7c2','#ffb4a2','#9fb4ff']),sz:2})},i*20);
  await fx(.9,(c,k)=>{disc(c,x0,y0,Math.round(4+k*22),'#ffb4a2');disc(c,x0,y0,Math.round(3+k*16),'#fff7c2');disc(c,x0,y0,Math.round(2+k*8),'#ffffff')});
  flash(1);shake(18);const cols=['#ff7aa8','#ffd166','#7dff8a','#7df9ff','#b388ff'];
  fx(1.3,(c,k,t)=>{const w=Math.round(70*(k<.1?k*10:k>.8?(1-k)*5:1)+Math.sin(t*50)*4);const x1=a.face>0?0:-W,len=W+40;
   cols.forEach((cl,i)=>{c.fillStyle=cl;c.fillRect(a.face>0?x0:x0-len,y0-w/2+i*w/5,len,Math.ceil(w/5))});c.fillStyle='#ffffff';c.fillRect(a.face>0?x0:x0-len,y0-w/4,len,w/2);
   for(let i=0;i<6;i++){c.fillStyle='#ffffff';c.fillRect(a.face>0?x0+((t*900+i*90)%len):x0-((t*900+i*90)%len),y0-w/2-6,20,3)}},1);
  for(let i=0;i<8;i++)setTimeout(()=>{burst(d.x,cy(d),['#ffffff','#fff7c2','#ffb4a2'],14,200);shake(10)},i*120);
  await sleep(300);hit(0);await sleep(1100);boom(d.x,cy(d),'#fff7c2',2.5);darkness(0)},
 async blizzard(a,d,sk,hit){await darkness(.5,'180,220,255');const sn=fx(2.4,(c,k,t)=>{c.fillStyle=`rgba(230,248,255,${.25*Math.sin(k*Math.PI)})`;c.fillRect(0,0,W,H);for(let i=0;i<90;i++){c.fillStyle=i%3?'#ffffff':'#bff0ff';c.fillRect(((i*53+t*(300+i%5*40))%(W+40))-20,((i*97+t*140)%H),i%4?2:3,2)}},2);
  for(let i=0;i<10;i++){column(d.x+rnd(-80,80),8,rnd(30,70),'#bff0ff','#ffffff',1.8,i%2);await sleep(90)}
  await sleep(300);hit(0);flash(.8,'220,245,255');fx(1.2,(c,k)=>{c.globalAlpha=k>.7?(1-k)/.3:.85;c.fillStyle='#bff0ff';c.fillRect(d.x-38,cy(d)-44,76,84);c.fillStyle='#ffffff';c.fillRect(d.x-34,cy(d)-40,6,60);c.fillRect(d.x-20,cy(d)-40,4,20)});
  boom(d.x,cy(d),'#bff0ff',2);shake(16);await sn;darkness(0)},
 async concert(a,d,sk,hit){await darkness(.85,'20,0,30');const cols=['#ff7ad9','#ffd166','#7df9ff','#9dff7a'];
  const sp=fx(2.6,(c,k,t)=>{cols.forEach((cl,i)=>{const px=60+i*120,sw=Math.sin(t*3+i)*80;c.globalAlpha=.25;c.fillStyle=cl;c.beginPath();c.moveTo(px,0);c.lineTo(px+sw-30,FEET+10);c.lineTo(px+sw+30,FEET+10);c.fill()});
   c.globalAlpha=.9;cols.forEach((cl,i)=>{c.fillStyle=cl;c.fillRect(((t*200+i*130)%W),FEET+14,30,4)})},0);
  for(let i=0;i<60;i++)setTimeout(()=>part({x:rnd(0,W),y:H,vy:-rnd(40,90),vx:rnd(-20,20),life:2,col:pick(cols),shape:'note',sz:1}),i*30);
  a.oy=0;for(let i=0;i<sk.hits;i++){tween(a,'oy',-24,.12).then(()=>tween(a,'oy',0,.12));await sleep(360);for(let j=0;j<3;j++)ringFx(a.x+20*a.face,cy(a)-10,cols[(i+j)%4],10,300,.6+j*.1,8);await sleep(140);hit(i);hitHere(d,cols[i%4],1.1);shake(9);flash(.3,'255,180,230')}
  await sp;darkness(0)},
 async tsunami(a,d,sk,hit){await darkness(.4,'0,30,80');const dir=a.face;const sx=dir>0?-80:W+80,ex=dir>0?W+80:-80;
  for(let i=0;i<30;i++)setTimeout(()=>part({x:rnd(0,W),y:FEET,vy:-rnd(30,60),life:.6,col:'#6fd3ff',sz:2}),i*20);await sleep(400);
  let hitDone=false;await fx(1.6,(c,k,t)=>{const x=lerp(sx,ex,k);const hh=200;c.fillStyle='#1f6fd0';c.beginPath();c.moveTo(x,H);
    for(let j=0;j<=20;j++){const yy=H-j*hh/20;c.lineTo(x-dir*(j*j*.35)+Math.sin(t*10+j)*3,yy)}c.lineTo(x-dir*400,H-hh+20);c.lineTo(x-dir*400,H);c.fill();
    c.fillStyle='#3fa7ff';c.fillRect(Math.min(x,x-dir*400),H-hh+30,400,hh);c.fillStyle='#ffffff';for(let j=0;j<12;j++)c.fillRect(x-dir*(140+j*14)+Math.sin(t*8+j)*6-6,H-hh+20+Math.sin(j)*8,12,5);
    burst(x,FEET-rnd(0,150),['#ffffff','#bff3ff'],2,120,{g:200});shake(6);if(!hitDone&&Math.abs(x-d.x)<30){hitDone=true;hit(0);hitHere(d,'#6fd3ff',2);tween(d,'oy',-50,.2).then(()=>tween(d,'oy',0,.5))}},1);
  if(!hitDone)hit(0);flash(.4,'180,230,255');darkness(0)},
 async lightning(a,d,sk,hit){await darkness(.9,'5,5,25');for(let i=0;i<10;i++){const x=rnd(20,W-20);fx(.12,(c)=>bolt(c,x,0,x+rnd(-30,30),FEET,'#fff27a',3,12));flash(.25,'230,230,255');shake(4);await sleep(90)}
  await fx(.6,(c,k)=>{c.globalAlpha=.6;disc(c,d.x,-10,Math.round(40+k*40),'#3a3d60')});
  fx(.7,(c,k)=>{for(let i=0;i<3;i++){bolt(c,d.x+rnd(-20,20),-10,d.x,cy(d),'#ffffff',10-i*3,14);bolt(c,d.x+rnd(-20,20),-10,d.x,cy(d),'#fff27a',4,14)}});flash(1,'255,255,200');hit(0);boom(d.x,cy(d),'#fff27a',2.6);
  for(let i=0;i<12;i++)setTimeout(()=>fx(.12,(c)=>bolt(c,d.x,cy(d),d.x+rnd(-90,90),cy(d)+rnd(-60,40),'#7df9ff',2,6)),i*50);shake(24);await sleep(900);darkness(0)},
 async thousand(a,d,sk,hit){await darkness(.9,'20,0,40');a.alpha=0;for(let i=0;i<sk.hits;i++){const side=i%2?1:-1,yo=rnd(-50,30),x0=d.x+side*150,y0=cy(d)+yo;
   await fx(.12,(c,k)=>{const s=sprite(a.look,a.evo);c.translate(lerp(x0,d.x,k),lerp(y0,cy(d),k)+38);c.scale(-side,1);c.globalAlpha=.9;c.drawImage(tint(a.look,a.evo,'#7a5cff'),-44,SY,88,88)});
   hit(i);hitHere(d,i%2?'#9d6cff':'#ffffff',1);shake(10);flash(.25,'180,120,255');await sleep(60)}
  for(let i=0;i<12;i++)afterimg(Object.assign({},a,{ox:rnd(-200,200)}),'#9d6cff');await sleep(200);boom(d.x,cy(d),'#9d6cff',2.4);a.alpha=1;await sleep(400);darkness(0)},
 async swamp(a,d,sk,hit){await darkness(.6,'40,0,60');const sw=fx(2.2,(c,k,t)=>{const g=Math.min(1,k*3),f=k>.85?(1-k)/.15:1;c.globalAlpha=f;c.fillStyle='#5a1f8a';c.fillRect(d.x-110*g,FEET-6,220*g,30);c.fillStyle='#b45cff';
   for(let i=0;i<14;i++){const x=d.x-100*g+i*16*g,h=10+Math.sin(t*6+i)*8;c.fillRect(x,FEET-6-h,10,h)}},0);
  for(let i=0;i<60;i++)setTimeout(()=>part({x:d.x+rnd(-100,100),y:FEET,vy:-rnd(40,120),life:1,col:pick(['#b45cff','#80ed99','#e8c8ff']),shape:pick(['ring','sq']),sz:pick([2,3,4])}),i*25);
  await sleep(700);await tween(d,'oy',14,.3);hit(0);hitHere(d,'#b45cff',2);flash(.5,'200,120,255');shake(14);await sleep(500);tween(d,'oy',0,.3);await sw;darkness(0)},
 async godstorm(a,d,sk,hit){await darkness(.9,'10,10,40');const tr=fx(3.2,(c,k,t)=>{for(let j=0;j<26;j++){const yy=FEET-j*9,w=12+j*3;c.globalAlpha=.75;c.fillStyle=j%3?'#e6fbff':'#fff27a';c.fillRect(d.x+Math.sin(t*28+j*.7)*w-6,yy,12,4)}},0);
  speedLines('255,250,180',3);await tween(a,'oy',-60,.35);
  for(let i=0;i<sk.hits;i++){await sleep(420);for(let j=0;j<3;j++)fx(.25,(c)=>bolt(c,a.x+a.ox,FEET-130,d.x+rnd(-20,20),cy(d),j?'#7df9ff':'#ffffff',6-j*2,12));
   flash(.6,'255,255,200');hit(i);hitHere(d,'#fff27a',1.4);shake(14)}
  await tr;fx(.8,(c,k)=>{for(let i=0;i<4;i++)bolt(c,d.x+rnd(-30,30),-10,d.x,cy(d),i?'#fff27a':'#ffffff',12-i*3,14)});flash(1);boom(d.x,cy(d),'#fff27a',3);
  for(let i=0;i<5;i++)ringFx(d.x,FEET,'#7df9ff',10,260,.6+i*.15,8);shake(26);await tween(a,'oy',0,.4);await sleep(600);darkness(0)},
 async supernova(a,d,sk,hit){await darkness(1,'0,0,8');const x=(a.x+d.x)/2,y=90;
  const st=fx(3,(c,k,t)=>{for(let i=0;i<80;i++){c.fillStyle=i%5?'#ffffff':'#9fb4ff';c.fillRect((i*71)%W,(i*43)%H,1,1)}},0);
  await fx(1,(c,k)=>{disc(c,x,y,Math.round(30-k*28),'#fff3a0');disc(c,x,y,Math.round(20-k*19),'#ffffff')});
  for(let i=0;i<40;i++){const an=rnd(0,7);part({x:x+Math.cos(an)*200,y:y+Math.sin(an)*200,vx:-Math.cos(an)*400,vy:-Math.sin(an)*400,life:.5,col:'#ffffff',sz:2})}
  await sleep(500);flash(1);shake(26);hit(0);
  for(let i=0;i<6;i++)ringFx(x,y,pick(['#ffffff','#ffe066','#ff7ad9','#7df9ff']),4,400,.8+i*.2,10);
  fx(1.2,(c,k)=>{c.globalAlpha=1-k;disc(c,x,y,Math.round(40+k*260),'#fff3a0');disc(c,x,y,Math.round(20+k*200),'#ffffff')});
  burst(x,y,['#ffffff','#ffe066','#ff7ad9','#7df9ff'],120,400);boom(d.x,cy(d),'#ffffff',2.5);await sleep(1400);darkness(0)},
};
