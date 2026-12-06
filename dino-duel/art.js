// ===== 공룡 대결: 픽셀 아트 생성기 =====
const W=480,H=270,GY=200,FEET=230,SY=-84,SOY=6;
const OUT='#2b1d3a';
function hx(h){h=h.replace('#','');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
function sh(h,f){return'#'+hx(h).map(v=>Math.max(0,Math.min(255,Math.round(f>1?v+(255-v)*(f-1):v*f))).toString(16).padStart(2,'0')).join('')}
function rgba(h,a){const[r,g,b]=hx(h);return`rgba(${r},${g},${b},${a})`}

class G{
  constructor(w,h,oy=0){this.o={};this.oy=oy;this.w=w;this.h=h;this.d=new Array(w*h).fill(null);this.t=new Array(w*h).fill(0)}
  p(x,y,c,t=1){x=Math.round(x);y=Math.round(y)+this.oy;if(x<0||y<0||x>=this.w||y>=this.h)return;const i=y*this.w+x;this.d[i]=c;this.t[i]=t}
  ell(cx,cy,rx,ry,c,t){for(let y=Math.floor(cy-ry-1);y<=cy+ry+1;y++)for(let x=Math.floor(cx-rx-1);x<=cx+rx+1;x++){const dx=(x-cx)/(rx+.5),dy=(y-cy)/(ry+.5);if(dx*dx+dy*dy<=1)this.p(x,y,c,t)}}
  rect(x,y,w,h,c,t){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.p(x+i,y+j,c,t)}
  tri(ax,ay,bx,by,cx,cy,c,t){const x0=Math.floor(Math.min(ax,bx,cx)),x1=Math.ceil(Math.max(ax,bx,cx)),y0=Math.floor(Math.min(ay,by,cy)),y1=Math.ceil(Math.max(ay,by,cy));
    const s=(px,py,qx,qy,rx,ry)=>(px-rx)*(qy-ry)-(qx-rx)*(py-ry);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const d1=s(x,y,ax,ay,bx,by),d2=s(x,y,bx,by,cx,cy),d3=s(x,y,cx,cy,ax,ay);
      if(!(((d1<0)||(d2<0)||(d3<0))&&((d1>0)||(d2>0)||(d3>0))))this.p(x,y,c,t)}}
  line(x0,y0,x1,y1,c,t,r=0){const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))||1;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;r?this.ell(x,y,r,r,c,t):this.p(x,y,c,t)}}
  shade(){const d=this.d.slice(),w=this.w;for(let y=0;y<this.h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(this.t[i]!==1||!d[i])continue;
    const b=y+1<this.h?d[i+w]:null,a=y>0?d[i-w]:null,b2=y+2<this.h?d[i+2*w]:null;
    if(!b)this.d[i]=sh(d[i],.7);else if(!a)this.d[i]=sh(d[i],1.3);else if(!b2)this.d[i]=sh(d[i],.85)}}
  outline(c=OUT){const d=this.d.slice(),w=this.w;for(let y=0;y<this.h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(d[i])continue;
    if((x>0&&d[i-1])||(x<w-1&&d[i+1])||(y>0&&d[i-w])||(y<this.h-1&&d[i+w])){this.d[i]=c;this.t[i]=0}}}
  canvas(){const c=document.createElement('canvas');c.width=this.w;c.height=this.h;const x=c.getContext('2d'),im=x.createImageData(this.w,this.h);
    this.d.forEach((v,i)=>{if(!v)return;const[r,g,b]=hx(v);im.data.set([r,g,b,255],i*4)});x.putImageData(im,0,0);return c}
}
const eye=(g,x,y)=>{g.ex=x;g.ey=y;g.rect(x,y,3,3,'#1c1030',0);g.p(x,y,'#ffffff',0);g.p(x+2,y+2,'#5d4a9a',0)};
const blush=(g,x,y)=>g.rect(x,y,2,1,'#ff8fab',0);

// 공룡별 그리기 (44x38, 오른쪽을 봄, 발은 y=35)
const DRAW={
 rex(g,c,b,a,e){
  g.tri(14,16,19,15,16,10,a);g.tri(9,19,13,17,9,13,a);g.tri(20,15,24,14,23,9,a);
  if(e){g.tri(24,9,31,6,22,-1,'#ffb03a');g.tri(28,7,34,7,31,1,a);g.tri(20,10,25,8,17,3,'#ff6b3d')}
  g.ell(10,24,8,3,c);g.ell(3,22,3,2,c);g.rect(14,29,5,6,c);g.rect(22,29,5,6,c);
  g.ell(19,23,9,8,c);g.ell(29,13,9,7,c);g.ell(31,18,7,3,c);g.rect(27,23,3,2,c);
  g.shade();g.outline();g.ell(21,25,4,5,b,0);eye(g,30,10);blush(g,33,14);
  g.line(32,19,37,18,OUT,0);g.p(34,20,'#fff',0);g.p(36,19,'#fff',0);g.p(37,13,OUT,0);
  if(e){g.tri(19,22,23,22,21,28,'#ffcf3f',0);g.tri(20,24,22,24,21,27,'#ff6b3d',0)}
 },
 tri(g,c,b,a,e){
  const hn=e?'#ffd54a':'#fff4d6';
  g.ell(6,26,5,2,c);g.rect(10,29,4,6,c);g.rect(15,30,4,5,c);g.rect(23,30,4,5,c);g.rect(28,29,4,6,c);
  g.ell(19,25,11,7,c);g.ell(29,18,6,e?10:9,a);g.ell(34,24,6,5,c);g.ell(39,26,2,2,sh(c,.8));
  if(!g.o.noHorn){g.tri(33,19,36,19,e?43:41,e?5:10,hn);g.tri(29,18,32,18,e?35:36,e?3:9,hn)}g.tri(38,22,40,22,41,18,hn);
  g.shade();g.outline();
  [[27,12],[25,17],[27,22],[30,10]].forEach(([x,y])=>g.rect(x,y,2,2,e?'#7df9ff':sh(a,1.35),0));
  g.ell(20,28,6,2,b,0);eye(g,33,21);blush(g,36,25);g.p(40,25,OUT,0);
 },
 stego(g,c,b,a,e){
  const pl=[[10,21],[15,18],[20,17],[25,18],[30,21]];
  pl.forEach(([x,y],i)=>g.tri(x-3,y+3,x+3,y+3,x,y-(e?8:5),i%2?sh(a,1.12):a));
  g.ell(6,25,6,2,c);g.tri(1,24,4,24,1,20,'#fff');g.tri(3,24,6,24,5,20,'#fff');
  g.rect(11,29,4,6,c);g.rect(16,30,4,5,c);g.rect(24,30,4,5,c);g.rect(28,29,4,6,c);
  g.ell(20,25,11,7,c);g.ell(32,27,4,3,c);g.ell(37,28,4,3,c);
  g.shade();g.outline();g.ell(21,29,7,2,b,0);eye(g,36,26);blush(g,39,29);
  if(e){[[20,7],[10,13],[30,11]].forEach(([x,y])=>{g.rect(x-1,y,3,1,'#fff59d',0);g.rect(x,y-1,1,3,'#fff59d',0);g.p(x,y,'#ff7aa8',0)})}
 },
 ptera(g,c,b,a,e){
  const w=e?'#e8fbff':sh(c,1.15);
  g.tri(20,19,e?0:2,e?6:9,14,26,w);g.tri(24,19,e?44:42,e?6:9,30,26,w);
  g.ell(22,21,5,7,c);g.ell(27,12,5,4,c);g.tri(24,9,e?10:14,e?4:6,24,14,e?'#ffd54a':sh(c,.85));
  g.tri(31,10,42,14,31,15,a);g.rect(19,28,2,3,a);g.rect(24,28,2,3,a);
  g.shade();g.outline();g.ell(22,23,3,4,b,0);eye(g,27,10);blush(g,29,14);
  if(e){g.line(4,14,10,16,'#ffffff',0);g.line(40,14,34,16,'#ffffff',0)}
 },
 brachio(g,c,b,a,e){
  g.ell(6,28,6,2,c);g.rect(10,30,4,5,c);g.rect(14,31,3,4,c);g.rect(22,31,3,4,c);g.rect(25,30,4,5,c);
  g.ell(18,27,11,6,c);g.line(26,25,34,8,c,1,3);g.ell(36,6,5,3,c);g.ell(34,3,2,2,c);
  if(e){g.tri(31,2,34,2,32,-2,'#ffd54a');g.tri(34,1,37,1,36,-3,'#ffd54a')}
  g.shade();g.outline();
  [[12,24],[17,23],[22,25],[15,28],[29,18],[31,13]].forEach(([x,y])=>g.rect(x,y,2,2,a,0));
  g.ell(18,30,7,1,b,0);eye(g,35,4);blush(g,38,7);g.p(41,7,OUT,0);
  if(e){g.rect(17,25,1,3,'#fffbe0',0);g.rect(16,26,3,1,'#fffbe0',0)}
 },
 anky(g,c,b,a,e){
  for(let x=10;x<=30;x+=4)g.tri(x-2,24,x+2,24,x,e?15:19,e?'#d6f6ff':'#ffffff');
  g.ell(8,28,6,2,c);if(!g.o.noClub)g.ell(3,27,3,3,a);g.ell(20,28,13,6,c);g.ell(35,29,5,4,c);
  g.rect(11,31,4,4,c);g.rect(27,31,4,4,c);
  g.shade();g.outline();
  for(let y=24;y<=28;y+=2)for(let x=10+(y%4?2:0);x<=30;x+=4)g.rect(x,y,2,1,sh(a,1.05),0);
  g.ell(21,32,7,1,b,0);eye(g,35,27);blush(g,38,30);
  if(e){g.rect(2,25,2,1,'#ffffff',0);g.rect(1,27,1,1,'#7df9ff',0)}
 },
 para(g,c,b,a,e){
  if(!g.o.noCrest)g.line(28,9,13,2,e?'#ffe98a':a,1,2);g.ell(9,23,7,3,c);g.rect(14,29,4,6,c);g.rect(21,29,4,6,c);
  g.ell(18,23,8,8,c);g.ell(28,12,6,5,c);g.ell(34,15,4,2,c);g.rect(25,22,3,2,c);
  g.shade();g.outline();g.ell(20,25,4,5,b,0);eye(g,28,10);blush(g,31,14);g.p(37,14,OUT,0);
  if(e){g.rect(4,8,1,4,'#ff7ad9',0);g.rect(2,11,2,2,'#ff7ad9',0);g.rect(5,8,2,1,'#ff7ad9',0);g.rect(38,3,1,4,'#ffd166',0);g.rect(36,6,2,2,'#ffd166',0)}
 },
 spino(g,c,b,a,e){
  if(g.o.smallSail)g.ell(17,19,e?8:7,e?7:5,a);else g.ell(17,17,e?10:9,e?10:8,a);g.ell(7,25,7,3,c);g.tri(1,24,4,25,0,19,a);g.rect(13,29,4,6,c);g.rect(20,29,4,6,c);
  g.ell(17,24,9,7,c);g.ell(28,16,5,4,c);g.ell(35,18,6,2,c);g.rect(25,24,3,2,c);
  g.shade();g.outline();
  if(!g.o.smallSail)for(let x=11;x<=23;x+=4)g.line(x,10+Math.abs(x-17)/2,17+(x-17)*0.6,17,sh(a,.85),0);
  g.ell(19,26,4,4,b,0);eye(g,28,13);blush(g,31,17);g.p(40,17,OUT,0);
  if(e){[[24,9],[28,8],[32,9]].forEach(([x,y])=>{g.rect(x,y,2,2,'#7fe3ff',0);g.p(x,y-1,'#7fe3ff',0)})}
 },
 raptor(g,c,b,a,e){
  g.line(14,21,2,15,c,1,2);g.rect(15,25,3,10,c);g.rect(21,25,3,10,c);
  g.ell(18,22,7,5,c);g.ell(24,17,3,4,c);g.ell(29,12,5,4,c);g.ell(34,14,4,2,c);
  g.tri(24,10,27,9,21,3,a);g.tri(26,9,29,8,26,2,a);g.rect(24,22,3,2,c);
  g.shade();g.outline();
  [13,17,21].forEach(x=>g.rect(x,18,2,4,a,0));g.ell(19,24,3,2,b,0);
  g.p(18,34,'#fff',0);g.p(24,34,'#fff',0);g.p(27,23,'#fff',0);
  eye(g,29,10);blush(g,32,13);g.p(37,13,OUT,0);
  if(e){g.line(2,15,0,11,'#7df9ff',0);g.line(0,11,3,10,'#7df9ff',0);g.line(3,10,1,6,'#7df9ff',0)}
 },
 pachy(g,c,b,a,e){
  g.ell(9,24,6,3,c);g.rect(14,29,4,6,c);g.rect(21,29,4,6,c);
  g.ell(18,24,8,7,c);g.ell(28,16,7,6,c);g.ell(27,11,7,5,a);g.rect(25,23,3,2,c);
  g.shade();g.outline();
  [[20,13],[22,15],[34,13]].forEach(([x,y])=>g.p(x,y,sh(a,1.4),0));
  const band=e?'#2b1d3a':'#ff4d6d';
  if(!g.o.noBand){g.rect(21,13,15,2,band,0);g.line(21,14,13,19,band,0);g.line(21,14,14,12,band,0)}
  if(e){g.ell(16,20,4,2,'#3d2a6a',0)}
  g.ell(19,26,4,4,b,0);eye(g,30,17);if(e)g.p(31,18,'#ff4dff',0);blush(g,33,21);
 },
 dilo(g,c,b,a,e){
  if(!g.o.noFrill){g.ell(25,16,e?8:6,e?9:7,a);g.tri(25,9,33,9,27,3,'#ff4d8d');g.tri(29,9,35,9,34,4,'#ff4d8d')}
  g.ell(9,24,7,3,c);g.rect(14,29,4,6,c);g.rect(21,29,4,6,c);
  g.ell(18,24,8,7,c);g.ell(30,12,6,4,c);g.ell(35,14,4,2,c);g.rect(25,23,3,2,c);
  g.shade();g.outline();
  [[21,12],[20,18],[23,22],[19,15]].forEach(([x,y])=>g.rect(x,y,2,2,'#ffe066',0));
  g.ell(19,26,4,4,b,0);eye(g,30,10);blush(g,33,14);g.p(38,13,OUT,0);
  if(e){g.rect(19,24,1,3,'#c77dff',0);g.rect(23,25,1,2,'#c77dff',0)}
 },
 cosmo(g,c,b,a,e){
  g.ell(10,26,5,2,c);g.ell(21,19,10,10,c);g.tri(19,10,24,10,22,4,a);g.rect(30,20,3,2,c);
  if(e){g.tri(14,10,18,10,15,5,a);g.tri(26,10,30,10,29,5,a)}
  g.shade();g.outline();
  g.ell(21,30,12,5,b,0);for(let x=9;x<=31;x+=4)g.tri(x,27,x+4,27,x+2,23,b,0);
  [[14,14],[27,22],[16,22],[12,18]].forEach(([x,y])=>g.p(x,y,'#ffffff',0));
  [[25,11],[13,21]].forEach(([x,y])=>g.p(x,y,'#ffe066',0));
  g.rect(14,31,2,2,sh(b,.85),0);g.rect(26,32,2,2,sh(b,.85),0);
  eye(g,18,15);eye(g,25,15);blush(g,16,19);blush(g,28,19);g.rect(21,19,2,1,OUT,0);
  if(e){for(let x=4;x<=38;x++){const y=Math.round(21+Math.sin((x-4)/34*Math.PI)*2-(x-21)*0.15);if(x<11||x>31)g.p(x,y,'#ffd6ff',0)}}
 },
};

// ===== 새 모양 5종 =====
Object.assign(DRAW,{
 plesio(g,c,b,a,e){
  g.tri(1,24,10,26,3,32,c);g.ell(19,28,10,6,c);g.ell(10,33,4,2,c);g.ell(26,33,4,2,c);g.line(26,25,33,10,c,1,2);g.ell(35,8,5,3,c);
  if(e){g.tri(31,6,34,5,31,0,'#7fe3ff');g.tri(35,5,38,5,37,-1,'#7fe3ff')}
  g.shade();g.outline();g.ell(19,31,7,2,b,0);[[14,25],[19,24],[24,26],[29,18]].forEach(([x,y])=>g.rect(x,y,2,2,a,0));
  eye(g,35,6);blush(g,37,9);g.p(40,9,OUT,0);if(e){g.rect(6,20,2,2,'#bff3ff',0);g.rect(3,16,1,1,'#bff3ff',0)}},
 theri(g,c,b,a,e){
  g.ell(9,25,6,3,c);g.rect(15,29,4,6,c);g.rect(22,29,4,6,c);g.ell(20,22,9,9,c);g.line(24,15,29,9,c,1,2);g.ell(31,8,4,3,c);
  g.line(25,19,31,23,c,1,1);g.tri(30,22,38,25,31,26,a);g.tri(30,24,37,29,31,28,a);g.tri(29,25,34,32,30,29,a);
  if(e){[[13,13],[17,12],[21,12]].forEach(([x,y])=>g.tri(x-2,y+2,x+2,y+2,x,y-4,'#c8ffb0'))}
  g.shade();g.outline();g.ell(20,25,5,5,b,0);[[14,18],[18,16],[23,17]].forEach(([x,y])=>g.rect(x,y,2,1,sh(c,.8),0));
  eye(g,31,6);blush(g,33,9);g.p(35,9,OUT,0);if(e)[[36,24],[35,28],[32,31]].forEach(([x,y])=>g.p(x,y,'#ffffff',0))},
 ovi(g,c,b,a,e){
  g.tri(3,16,13,20,9,27,a);g.rect(15,29,3,6,'#ffb36b');g.rect(21,29,3,6,'#ffb36b');g.ell(19,23,8,7,c);g.ell(28,13,5,5,c);g.ell(27,7,3,e?5:4,a);
  g.tri(32,12,38,15,32,17,'#ffb36b');g.line(23,22,28,25,c,1,1);g.ell(28,25,3,4,'#fff4dc',0);
  g.shade();g.outline();g.ell(19,26,4,4,b,0);g.p(28,23,'#ffffff',0);g.p(27,26,'#ffd166',0);
  eye(g,29,10);blush(g,31,14);if(e){[[8,13],[3,21],[36,4]].forEach(([x,y])=>{g.rect(x-1,y,3,1,'#fff59d',0);g.rect(x,y-1,1,3,'#fff59d',0)})}},
 iguano(g,c,b,a,e){
  g.ell(8,25,7,3,c);g.rect(13,29,4,6,c);g.rect(23,29,4,6,c);g.ell(19,24,10,7,c);g.ell(27,20,4,4,c);g.ell(31,17,6,4,c);g.ell(36,19,3,2,c);
  g.line(25,25,29,30,c,1,1);g.tri(28,29,31,29,31,24,e?'#d6a8ff':'#ffffff');if(e)g.tri(12,18,16,18,14,12,a);
  g.shade();g.outline();g.ell(19,27,6,3,b,0);[[15,20],[20,19],[11,23]].forEach(([x,y])=>g.rect(x,y,2,2,a,0));
  eye(g,32,14);blush(g,34,18);g.p(39,19,OUT,0)},
 mosa(g,c,b,a,e){
  g.tri(1,21,9,28,1,34,a);g.ell(19,28,13,5,c);g.tri(15,24,23,24,20,e?15:18,a);g.ell(35,26,6,4,c);g.ell(38,29,5,2,c);g.ell(14,33,3,2,c);g.ell(26,33,3,2,c);
  g.shade();g.outline();g.ell(20,31,9,1,b,0);[[34,28],[37,28],[40,28]].forEach(([x,y])=>g.p(x,y,'#ffffff',0));
  eye(g,35,23);blush(g,38,26);if(e){g.rect(10,26,2,1,'#b39cff',0);g.rect(26,25,2,1,'#b39cff',0);g.ell(20,22,2,1,'#e0d6ff',0)}}
});
// ===== 공룡별 장식 (pre: 몸 뒤에 그려 윤곽선이 함께 생김, post: 몸 위 무늬) =====
const FEAT={
 carno:{pre(g,c,b,a){g.tri(25,8,29,8,24,2,a);g.tri(31,7,35,7,36,1,a)}},
 allo:{pre(g,c,b,a){g.tri(26,8,31,7,28,3,a);g.tri(31,7,36,8,35,3,a)}},
 styra:{pre(g,c,b,a,e){[[21,14,16,5],[24,11,21,0],[28,9,27,-2],[31,10,33,1]].forEach(([x,y,tx,ty])=>g.tri(x-2,y+2,x+2,y,tx,ty,e?'#ffd54a':a))}},
 kentro:{pre(g){g.tri(2,24,6,24,2,15,'#ffffff');g.tri(6,23,10,23,8,14,'#ffffff');g.tri(30,26,34,26,35,19,'#ffffff')}},
 quetz:{pre(g,c,b,a){g.tri(26,10,10,0,26,14,a)},post(g,c,b,a){g.line(5,11,15,22,a,0);g.line(39,11,29,22,a,0)}},
 rhampho:{pre(g,c,b,a){g.line(19,27,4,31,c,1,1);g.tri(0,29,4,27,3,34,a)}},
 diplo:{pre(g,c){g.line(4,29,0,24,c,1,1)},post(g,c,b,a){[[14,22],[19,21],[24,22]].forEach(([x,y])=>g.rect(x,y,3,1,sh(a,1.2),0))}},
 amarga:{pre(g,c,b,a,e){[[27,22],[29,18],[31,14],[33,10]].forEach(([x,y])=>g.tri(x-1,y,x+1,y,x-5,y-6,e?'#fff27a':a))}},
 lambeo:{pre(g,c,b,a,e){g.tri(23,9,31,9,24,1,e?'#ffe98a':a);g.rect(21,1,5,6,e?'#ffe98a':a)}},
 cory:{pre(g,c,b,a){g.ell(27,6,5,4,a)},post(g){g.line(20,8,35,3,'#fff3a0',0);g.p(36,3,'#fff3a0',0)}},
 micro:{pre(g,c,b,a){g.tri(17,19,3,9,10,26,a);g.tri(19,19,7,7,13,23,sh(a,.8))}},
 deino:{post(g){g.tri(24,34,28,34,28,30,'#ffffff',0);g.tri(18,34,21,34,21,31,'#ffffff',0)}},
 troo:{post(g){[[16,21],[20,24],[13,19]].forEach(([x,y])=>g.p(x,y,'#ffe066',0));g.rect(28,9,5,1,'#ffe066',0)}},
 stegoc:{pre(g,c,b,a){[[21,9],[24,6],[29,5],[33,7]].forEach(([x,y])=>g.ell(x,y,1,1,sh(a,.8)))}},
 cryo:{pre(g,c,b,a,e){g.ell(30,6,4,3,a);g.tri(26,8,32,5,22,2,e?'#bff0ff':a)}},
 compy:{post(g){g.rect(16,19,1,3,'#ffffff',0)}},
};
const SPR={};
function whiteOf(cv){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');x.drawImage(cv,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);return c}
const lookOf=id=>({base:id,col:null,acc:'none'});
const lk=l=>typeof l==='string'?lookOf(l):l;
function accDraw(g,acc){if(!acc||acc==='none'||g.ex==null)return;g.oy=0;const ex=g.ex,ey=g.ey+SOY;let hx=ex+1,hy=ey;
  for(let y=0;y<g.h;y++){if(g.d[y*g.w+hx]){hy=y;break}}
  const P=(x,y,c)=>g.p(x,y,c,0),R=(x,y,w,h,c)=>g.rect(x,y,w,h,c,0);
  switch(acc){
   case'ribbon':R(hx-4,hy-3,3,3,'#ff5f8f');R(hx+2,hy-3,3,3,'#ff5f8f');R(hx-1,hy-2,3,2,'#ffb3c7');P(hx-4,hy-3,'#ffb3c7');break;
   case'crown':R(hx-3,hy-2,7,2,'#ffcf3f');P(hx-3,hy-3,'#ffcf3f');P(hx,hy-4,'#ffcf3f');P(hx,hy-3,'#ffcf3f');P(hx+3,hy-3,'#ffcf3f');P(hx,hy-2,'#ff4d6d');R(hx-3,hy-1,7,1,'#c99a1a');break;
   case'flower':R(hx-1,hy-4,3,1,'#ffffff');R(hx-1,hy-2,3,1,'#ffffff');P(hx-2,hy-3,'#ffffff');P(hx+2,hy-3,'#ffffff');P(hx,hy-3,'#ffd166');P(hx-1,hy-3,'#ffb3c7');P(hx+1,hy-3,'#ffb3c7');break;
   case'party':g.tri(hx-3,hy,hx+3,hy,hx,hy-7,'#5cc8f0',0);R(hx-2,hy-2,5,1,'#ffd166');R(hx-1,hy-5,3,1,'#ff5f8f');R(hx-1,hy-9,2,2,'#ffffff');break;
   case'glasses':{const x=ex-1,y=ey-1;[[x,y,5,1],[x,y+4,5,1],[x,y,1,5],[x+4,y,1,5]].forEach(r=>R(...r,'#2b1d3a'));P(x+5,y+2,'#2b1d3a');P(x+6,y+2,'#2b1d3a');R(x+1,y+1,1,1,'#ffffff');break}
   case'star':R(hx+1,hy-2,3,1,'#ffe066');R(hx+2,hy-3,1,3,'#ffe066');P(hx+2,hy-2,'#fff8d6');break;
   case'sprout':R(hx,hy-3,1,3,'#3f9a4a');R(hx-3,hy-5,3,2,'#7fd860');R(hx+1,hy-5,3,2,'#7fd860');P(hx-3,hy-5,'#a8ec7a');break
   case'wizard':g.tri(hx-4,hy,hx+4,hy,hx+1,hy-11,'#6a4cc8',0);R(hx-5,hy-1,11,2,'#4a2c98');P(hx,hy-5,'#ffe066');P(hx+1,hy-8,'#ffe066');break
   case'pirate':R(hx-5,hy-2,11,2,'#2b2b2b');R(hx-3,hy-5,7,3,'#2b2b2b');P(hx,hy-4,'#ffffff');P(hx-1,hy-3,'#ffffff');P(hx+1,hy-3,'#ffffff');R(hx-5,hy-1,11,1,'#c99a1a');break
   case'shades':{const x=ex-1,y=ey;R(x-1,y,6,3,'#1a1a2a');R(x-4,y,3,1,'#1a1a2a');P(x,y,'#7fd0ff');P(x+1,y,'#7fd0ff');break}
   case'phones':R(hx-4,hy-3,9,1,'#3a3a4a');R(hx-5,hy-2,1,2,'#3a3a4a');R(hx+5,hy-2,1,2,'#3a3a4a');R(hx-6,hy,3,4,'#ff5f8f');R(hx+4,hy,3,4,'#ff5f8f');break
   case'halo':R(hx-3,hy-6,7,1,'#ffe066');R(hx-3,hy-4,7,1,'#ffe066');P(hx-4,hy-5,'#ffe066');P(hx+4,hy-5,'#ffe066');P(hx,hy-5,'#fff8c0');break
   case'cap':R(hx-3,hy-3,7,3,'#ff4d4d');R(hx+3,hy-1,4,1,'#c02a2a');P(hx,hy-4,'#ffffff');R(hx-2,hy-2,2,1,'#ffffff');break
   case'bunny':R(hx-3,hy-9,2,9,'#ffffff');R(hx+1,hy-10,2,10,'#ffffff');R(hx-3,hy-7,1,5,'#ffb3c7');R(hx+1,hy-8,1,6,'#ffb3c7');break
   case'dragon':g.tri(hx-4,hy,hx-2,hy,hx-7,hy-8,'#e85d3a',0);g.tri(hx+2,hy,hx+4,hy,hx+7,hy-8,'#e85d3a',0);R(hx-4,hy-2,9,2,'#7a3ab8');P(hx,hy-3,'#7df9ff');P(hx,hy-2,'#3ab8d8');P(hx-6,hy-7,'#ffd23f');P(hx+6,hy-7,'#ffd23f');break
   case'galaxy':R(hx-4,hy-2,9,2,'#3a1a6a');[[-4,-4],[-4,-3],[0,-5],[0,-4],[0,-3],[4,-4],[4,-3]].forEach(([a,b])=>P(hx+a,hy+b,'#3a1a6a'));P(hx-4,hy-5,'#ffe066');P(hx,hy-6,'#7df9ff');P(hx+4,hy-5,'#ff5fd2');P(hx-2,hy-1,'#ffffff');P(hx+2,hy-2,'#ffe066');break
   case'chef':R(hx-3,hy-2,7,2,'#ffffff');g.ell(hx,hy-5,4,3,'#ffffff',0);P(hx-2,hy-6,'#e8e8f0');P(hx+2,hy-5,'#e8e8f0');break}}
function neckDraw(g,cos){if(!cos||cos==='none'||g.ex==null)return;g.oy=0;const nx=g.ex-3,ny=g.ey+SOY+5;
  const P=(x,y,c)=>g.p(x,y,c,0),R=(x,y,w,h,c)=>g.rect(x,y,w,h,c,0);
  switch(cos){
   case'scarf':R(nx-3,ny,8,2,'#ff5f5f');R(nx-4,ny+2,2,4,'#ff5f5f');[nx-2,nx+1,nx+4].forEach(x=>P(x,ny,'#ffffff'));P(nx-4,ny+4,'#ffffff');break
   case'bowtie':R(nx-3,ny,3,3,'#ff4d6d');R(nx+1,ny,3,3,'#ff4d6d');P(nx,ny+1,'#b0203d');break
   case'cape':g.tri(nx,ny,nx-13,ny+13,nx-3,ny+15,'#d62828',0);g.tri(nx-1,ny+1,nx-9,ny+11,nx-3,ny+13,'#ff5a4a',0);R(nx-2,ny,5,1,'#ffd23f');break
   case'bell':R(nx-3,ny,7,1,'#ff4d6d');R(nx-1,ny+1,3,3,'#ffd23f');P(nx,ny+3,'#8a6a00');P(nx-1,ny+1,'#fff8c0');break
   case'medal':R(nx-2,ny,1,3,'#4fb3ff');R(nx+2,ny,1,3,'#4fb3ff');R(nx-1,ny+3,3,3,'#ffd23f');P(nx,ny+4,'#fff8c0');break
   case'aurora':g.tri(nx,ny,nx-14,ny+14,nx-3,ny+16,'#5cc8f0',0);g.tri(nx-1,ny+2,nx-11,ny+12,nx-4,ny+13,'#9dff7a',0);g.tri(nx-2,ny+5,nx-8,ny+11,nx-4,ny+11,'#b79cff',0);R(nx-2,ny,5,1,'#ffffff');P(nx,ny,'#7df9ff');break
   case'friend':R(nx-3,ny,8,1,'#ff5f5f');R(nx-3,ny+1,8,1,'#ffd23f');R(nx-4,ny+2,2,2,'#5cc8f0');R(nx-4,ny+4,2,2,'#9be15d');P(nx+1,ny,'#ffffff');P(nx-4,ny+5,'#b79cff');break
   case'lei':for(let i=-4;i<=4;i++)P(nx+i,ny+(i%2?1:0),['#ff5f8f','#ffd166','#ffffff','#9dff7a'][(i+4)%4]);break}}
// 장식에 테두리 둘러주기 (밝은 색이 몸에 묻히지 않게)
function decorate(g,fn){const before=g.d.slice();fn();const w=g.w,h=g.h,add=[];
  for(let i=0;i<g.d.length;i++){if(g.d[i]===before[i])continue;const x=i%w,y=(i/w)|0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)return;const j=Y*w+X;if(!g.d[j])add.push(j)})}
  add.forEach(j=>{if(!g.d[j]){g.d[j]=OUT;g.t[j]=0}})}
function sprite(look,evo){look=lk(look);const d=DINO[look.base],col=look.col||d.col;
  const st=look.st|0,k=look.base+(evo?'E':'B')+col.c+col.b+col.a+(look.acc||'')+(look.cos||'')+st;if(SPR[k])return SPR[k];
  const g=new G(44,44,SOY);g.o=d.opt||{};const ft=FEAT[look.base]||{};if(ft.pre)ft.pre(g,col.c,col.b,col.a,evo);
  DRAW[d.shape||look.base](g,col.c,col.b,col.a,evo);if(ft.post)ft.post(g,col.c,col.b,col.a,evo);if(st)stageMark(g,col,st);const ex=g.ex,ey=g.ey;decorate(g,()=>{neckDraw(g,look.cos);g.ex=ex;g.ey=ey;accDraw(g,look.acc)});
  const img=g.canvas();return SPR[k]={img,white:whiteOf(img)}}
// 진화 단계: Lv.10 줄무늬 · Lv.20 금빛 테두리와 반짝이 무늬
function stageMark(g,col,st){const w=g.w,body=new Set([col.c,sh(col.c,.7),sh(col.c,1.3),sh(col.c,.85)]),dk=st>1?'#ffcf3f':sh(col.a,.8),ed=st>1?'#d89a1a':sh(col.a,.6);
  for(let i=0;i<g.d.length;i++){const v=g.d[i];if(!v)continue;const x=i%w,y=(i/w)|0,k=(x+y*2)%9;
    if(body.has(v)&&k<3)g.d[i]=k===2?ed:dk;else if(st>1&&v===OUT)g.d[i]='#9a6a00'}}
const TINT={};
function tint(look,evo,col){look=lk(look);const s=sprite(look,evo).img,k=s.__id||(s.__id=Math.random().toString(36))+col;if(TINT[k])return TINT[k];const c=document.createElement('canvas');c.width=s.width;c.height=s.height;const x=c.getContext('2d');x.drawImage(s,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);return TINT[k]=c}
// 합체 공룡: 번개발 몸 + 푸딩 날개
DRAW.storm=function(g,c,b,a,e){
  g.tri(16,16,0,2,8,22,'#bde0fe');g.tri(22,16,42,0,32,22,'#e8fbff');g.tri(16,16,4,6,10,20,'#8ecae6');
  g.line(14,21,1,14,c,1,2);g.rect(15,25,3,10,c);g.rect(21,25,3,10,c);
  g.ell(18,22,7,5,c);g.ell(24,17,3,4,c);g.ell(29,12,5,4,c);g.tri(33,11,43,14,33,15,'#ffb703');
  g.tri(26,9,14,2,26,13,'#4361ee');g.tri(24,10,27,9,21,3,a);g.rect(24,22,3,2,c);
  if(e){g.tri(27,9,31,8,30,1,'#7df9ff')}
  g.shade();g.outline();
  [13,17,21].forEach(x=>g.rect(x,18,2,4,a,0));g.ell(19,24,3,2,b,0);
  g.line(1,14,-1,10,'#7df9ff',0);g.line(-1,10,2,9,'#7df9ff',0);g.line(2,9,0,5,'#7df9ff',0);
  g.line(6,6,10,12,'#ffffff',0);g.line(38,4,34,10,'#ffffff',0);
  eye(g,29,10);blush(g,32,13);g.p(18,34,'#fff',0);g.p(24,34,'#fff',0)};
// ===== 스킬 카드 아이콘 =====
const ICON={
 fire:['....#.....','...##.....','...###.#..','..####.##.','..#####o#.','.###oo###.','.##oooo##.','.##oooo##.','..##oo##..','...####...'],
 claw:['......#..#','.....#..#.','....#..#..','...#..#..#','..#..#..#.','.#..#..#..','#..#..#...','..#..#....','.#..#.....','#..#......'],
 dash:['.....#....','.....##...','##...###..','.....####.','###.######','.....####.','##...###..','.....##...','.....#....','..........'],
 rock:['..........','...####...','..#o####..','.#o######.','.########.','.####d###.','..##dd##..','.#####....','#o#####d..','########d.'],
 shield:['.########.','#oo######d','#o#######d','#########d','#########d','.#######d.','.#######d.','..#####d..','...###d...','....#d....'],
 heal:['...####...','...#oo#...','...#o##...','####o#####','#oooo#####','##########','####d#####','...#d##...','...####...','..........'],
 up:['....##....','...####...','..#o####..','.#o######.','###o####d#','...#o##...','...#o##...','...####...','...####...','...####...'],
 beam:['..........','..........','##........','#o########','oooooooooo','oooooooooo','#o########','##........','..........','..........'],
 drop:['....#.....','....##....','...###....','..#####...','..#o####..','.#o######.','.#o######.','.########.','..##dd##..','...####...'],
 leaf:['.......###','.....#####','...###o###','..###o####','.###o####.','.##o####..','.#o####...','.o####....','o.##......','o.........'],
 note:['...#######','...#oooo##','...#....##','...#....##','...#....##','.###..####','####.#####','####.#####','.##...###.','..........'],
 star:['....##....','....##....','...#oo#...','##########','.###oo###.','..######..','..##..##..','.##....##.','.#......#.','..........'],
 bolt:['.....####.','....####..','...####...','..####....','.#######..','...####...','..####....','.###......','.##.......','#.........'],
 skull:['..######..','.########.','##########','#oo##oo###','#oo##oo###','##########','.###oo###.','..#.#.#.#.','..######..','..........'],
 moon:['...####...','..##......','.##.......','##........','##........','##........','##.......#','.##.....##','..########','...####...'],
 ice:['....#.....','.#..#..#..','..#.#.#...','...ooo....','####o####.','...ooo....','..#.#.#...','.#..#..#..','....#.....','..........'],
 swirl:['..######..','.#......#.','#..####..#','#.#....#.#','#.#.##.#.#','#.#..#.#.#','#..##..#.#','.#....#..#','..####..#.','.......#..'],
 fist:['..........','..######..','.#o#o#o##.','.########.','.#########','.########d','.#######d.','..#####d..','..........','..........'],
 guard:['....##....','...#oo#...','..#o####..','.#o######.','.########.','.########.','..######..','...####...','....##....','..........']};
const FXICON={flame:'fire',meteor:'fire',slash:'claw',storm:'claw',rush:'dash',dash:'dash',shadowrush:'dash',dive:'dash',thousand:'dash',
 rocks:'rock',quake:'rock',stomp:'rock',gravity:'swirl',shield:'shield',bubble:'shield',heal:'heal',wish:'star',buff:'up',roar:'up',charge:'bolt',frill:'up',
 beam:'beam',megabeam:'beam',water:'drop',wave:'drop',tsunami:'drop',vines:'leaf',forest:'leaf',pollen:'leaf',sonic:'note',notes:'note',concert:'note',
 stars:'star',supernova:'star',lightning:'bolt',godstorm:'bolt',spit:'skull',swamp:'skull',curse:'moon',clones:'moon',spikes:'ice',blizzard:'ice',tornado:'swirl',basic:'fist',guard:'guard'};
const ART={};
function cardArt(fxid,col,bg){const k=fxid+col+bg;if(ART[k])return ART[k];const ic=ICON[FXICON[fxid]||'star'];
  const g=new G(12,12);ic.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch!=='.')g.p(x+1,y+1,ch==='o'?'#ffffff':ch==='d'?sh(col,.6):col,0)}));g.outline();
  const c=document.createElement('canvas');c.width=48;c.height=32;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  x.fillStyle=sh(bg,.55);x.fillRect(0,0,48,32);x.fillStyle=sh(bg,.68);for(let i=-32;i<48;i+=6){x.beginPath();x.moveTo(i,32);x.lineTo(i+32,0);x.lineTo(i+35,0);x.lineTo(i+3,32);x.fill()}
  x.fillStyle=rgba('#ffffff',.25);disc(x,24,16,13,rgba('#ffffff',.18));x.drawImage(g.canvas(),12,4,24,24);return ART[k]=c.toDataURL()}
function iconCanvas(it,s=1){const c=document.createElement('canvas');c.width=8*s;c.height=8*s;const x=c.getContext('2d');
  it.ic.forEach((row,y)=>[...row].forEach((ch,xx)=>{if(ch!=='.'){x.fillStyle=it.p[ch];x.fillRect(xx*s,y*s,s,s)}}));return c}

// ===== 소유자(트레이너): 사람 · 동물 · 외계인 (32x44, 정면, 발은 y=41) =====
const OWNK={h:'사람',a:'동물',x:'외계인'};
const OSP={cat:'고양이',rabbit:'토끼',bear:'곰',fox:'여우',dog:'강아지',penguin:'펭귄',owl:'부엉이',frog:'개구리',hedgehog:'고슴도치'};
const OEYE={two:'두 눈',one:'외눈',three:'세 눈'};
const OHAIR={short:'짧은 머리',long:'긴 머리',spiky:'삐죽 머리',bun:'똥머리',twin:'양갈래',cap:'모자 머리'};
const OACC={none:'없음',glasses:'안경',goggles:'고글',scarf:'목도리',backpack:'배낭',bow:'리본',hat:'탐험 모자',crown:'왕관'};
const SKINS=['#ffe0c4','#f6c9a0','#d9a06e','#a86e44','#6e4428'];
const OWC={};
// 트레이너 캐릭터 그림 10명 (img/t0~t9.png)
const TRN=10,TRALL=12,TRIMG=Array.from({length:TRALL},(_,i)=>{const im=new Image();im.src='img/t'+i+'.png';return im});
// 동작별 그림: walk(2장) · act(던지기) · cheer(응원) · down(쓰러짐, 없는 캐릭터도 있음)
const TPOSE=Array.from({length:TRALL},(_,i)=>{const o={},has=[5,9].includes(i)?['walk','act','cheer']:['walk','act','cheer','down'];
  has.forEach(r=>o[r]=Array.from({length:r==='walk'?2:1},(_,j)=>{const im=new Image();im.src=`img/t${i}_${r}${j}.png`;return im}));return o});
const posePath=(o,r)=>o&&o.k==='p'&&TPOSE[(o.i|0)%TRALL][r]?`img/t${(o.i|0)%TRALL}_${r}0.png`:null;
function ownerPose(o,r,fr=0){if(!o||o.k!=='p'||!r||r==='idle')return ownerCanvas(o);const L=TPOSE[(o.i|0)%TRALL][r];return L?L[fr%L.length]:TRIMG[(o.i|0)%TRALL]}
function ownerCanvas(o){o=o||{};if(o.k==='p')return TRIMG[(o.i|0)%TRALL];const k=JSON.stringify(o);if(OWC[k])return OWC[k];
  const g=new G(32,44,4),kind=o.k||'h',skin=o.skin||'#ffe0c4',top=o.top||'#3fae5a',bot=o.bot||'#4a6a8a',hair=o.hair||'#5a3a2a',sp=o.sp,acc=o.acc||'none';
  const fur=skin,lite=sh(fur,1.55),D='#1c1030';
  const legs=c=>{g.rect(12,31,3,6,c);g.rect(17,31,3,6,c)},shoes=c=>{g.rect(11,36,5,2,c);g.rect(16,36,5,2,c)};
  // 뒤에 그릴 것
  if(acc==='backpack')g.rect(8,21,16,10,'#b07a42');
  if(kind==='h'&&o.hs==='long'){g.ell(16,11,9,8,hair);g.rect(7,11,18,13,hair)}
  if(kind==='h'&&o.hs==='twin'){g.ell(6,14,3,6,hair);g.ell(26,14,3,6,hair)}
  if(kind==='a'){if(sp==='cat'||sp==='dog')g.line(21,33,28,24,fur,1,1);if(sp==='fox'){g.ell(26,29,4,6,fur);g.ell(27,34,2,2,'#ffffff')}
    if(sp==='hedgehog'){const q=sh(fur,.6);g.ell(16,12,11,9,q);[[4,6],[9,0],[16,-2],[23,0],[28,6],[30,13],[2,13]].forEach(([x,y])=>g.tri(16,10,x-3,y+3,x,y,q));0}}
  // 다리 · 몸
  if(kind==='a'){legs(fur);shoes(sp==='penguin'||sp==='owl'?'#ff9f40':sh(fur,.7))}else{legs(bot);shoes(kind==='x'?'#c8c8d6':'#4a3a3a')}
  const body=kind==='a'&&!o.top?fur:top;g.rect(10,21,12,11,body);g.p(10,21,null);g.p(21,21,null);
  if(kind==='a'){if(o.top){g.rect(13,21,6,11,fur);g.ell(16,27,2,4,lite)}else g.ell(16,26,4,5,sp==='penguin'?'#ffffff':lite)}
  const arm=kind==='a'?(sp==='penguin'?fur:body):top;g.rect(7,22,3,7,arm);g.rect(22,22,3,7,arm);
  const hand=kind==='a'?fur:skin;g.rect(7,29,3,2,hand);g.rect(22,29,3,2,hand);
  if(kind==='x'){g.rect(10,28,12,1,'#ffd23f');g.rect(15,23,2,2,'#7df9ff')}
  // 귀 · 더듬이 (머리 뒤)
  if(kind==='a'){
    if(sp==='cat'||sp==='fox'){const big=sp==='fox'?2:0;g.tri(8,9,10-big,-1-big,14,6,fur);g.tri(18,6,22+big,-1-big,24,9,fur);g.p(10,4,'#ffb3c7',0);g.p(21,4,'#ffb3c7',0)}
    if(sp==='rabbit'){g.ell(12,0,2,6,fur);g.ell(20,0,2,6,fur);g.rect(12,-3,1,6,'#ffb3c7',0);g.rect(20,-3,1,6,'#ffb3c7',0)}
    if(sp==='bear'){g.ell(9,6,3,3,fur);g.ell(23,6,3,3,fur);g.ell(9,6,1,1,lite,0);g.ell(23,6,1,1,lite,0)}
    if(sp==='owl'){g.tri(8,7,7,-1,13,5,fur);g.tri(19,5,25,-1,24,7,fur)}
    if(sp==='frog'){g.ell(11,6,3,3,fur);g.ell(21,6,3,3,fur)}}
  if(kind==='x'){g.line(12,6,8,-2,'#c8c8d6',0);g.line(20,6,24,-2,'#c8c8d6',0);g.ell(8,-3,1.5,1.5,'#ffe066');g.ell(24,-3,1.5,1.5,'#ffe066')}
  // 머리
  if(kind==='x')g.ell(16,12,10,8,skin);else g.ell(16,13,8,7,kind==='a'?fur:skin);
  if(kind==='a'&&sp==='dog'){g.ell(8,13,2,5,sh(fur,.7));g.ell(24,13,2,5,sh(fur,.7))}
  // 얼굴
  const eyes=(y=12)=>{g.rect(12,y,2,3,D,0);g.rect(18,y,2,3,D,0);g.p(12,y,'#ffffff',0);g.p(18,y,'#ffffff',0)};
  const mouth=()=>{g.p(15,17,'#7a3040',0);g.p(16,17,'#7a3040',0)},blush=()=>{g.rect(10,16,2,1,'#ff8fab',0);g.rect(20,16,2,1,'#ff8fab',0)};
  if(kind==='h'){eyes();mouth();blush()}
  if(kind==='a'){
    if(sp==='penguin'){g.ell(16,14,6,5,'#ffffff',0);eyes(11);g.tri(14,15,18,15,16,18,'#ff9f40',0);blush()}
    else if(sp==='owl'){g.ell(12,13,3,3,'#fff6dc',0);g.ell(20,13,3,3,'#fff6dc',0);g.rect(11,12,2,3,D,0);g.rect(19,12,2,3,D,0);g.tri(15,15,17,15,16,18,'#ffb030',0)}
    else if(sp==='frog'){g.ell(11,6,2,2,'#ffffff',0);g.ell(21,6,2,2,'#ffffff',0);g.rect(11,6,1,2,D,0);g.rect(21,6,1,2,D,0);g.line(11,16,21,16,sh(fur,.5),0);blush()}
    else{g.ell(16,16,3,2,lite,0);eyes();g.rect(15,15,2,1,sp==='bear'||sp==='dog'?D:'#ff7a9a',0);g.p(16,17,'#7a3040',0);
      if(sp==='cat'){[[6,15],[7,16],[25,15],[24,16]].forEach(([x,y])=>g.p(x,y,'#ffffff',0))}if(sp!=='hedgehog')blush()}}
  if(kind==='x'){
    if(o.sp==='one'){g.ell(16,11,4,4,'#ffffff',0);g.ell(16,11,2,2,D,0);g.p(15,10,'#ffffff',0)}
    else if(o.sp==='three'){[[10,12],[15,9],[20,12]].forEach(([x,y])=>{g.rect(x,y,3,3,D,0);g.p(x,y,'#ffffff',0)})}
    else{g.ell(12,12,2,3,D,0);g.ell(20,12,2,3,D,0);g.p(11,11,'#ffffff',0);g.p(19,11,'#ffffff',0)}
    g.p(16,17,sh(skin,.5),0);g.p(15,16,sh(skin,.5),0);g.p(17,16,sh(skin,.5),0)}
  // 머리카락
  if(kind==='h'){const hs=o.hs||'short';
    if(hs==='spiky'){[[8,9,10,0,14,7],[12,7,16,-2,19,7],[17,7,22,0,24,9]].forEach(a=>g.tri(...a,hair))}
    if(hs==='cap'){g.ell(16,7,8,4,sh(top,.85));g.rect(16,8,11,2,sh(top,.7));g.rect(8,9,2,4,hair)}
    else{g.ell(16,7,8,4,hair);g.rect(8,8,3,5,hair);g.rect(21,8,3,5,hair);g.tri(11,8,15,8,12,11,hair)}
    if(hs==='bun')g.ell(16,1,4,3,hair)}
  // 액세서리
  if(acc==='glasses'&&!(kind==='x'&&o.sp!=='two')){[[11,11],[17,11]].forEach(([x,y])=>{g.rect(x,y,4,1,D,0);g.rect(x,y+4,4,1,D,0);g.rect(x,y,1,5,D,0);g.rect(x+3,y,1,5,D,0)});g.p(15,12,D,0);g.p(16,12,D,0)}
  if(acc==='goggles'){g.rect(8,7,16,2,'#5a4a3a',0);g.ell(12,7,2,2,'#8fdcff',0);g.ell(20,7,2,2,'#8fdcff',0)}
  if(acc==='scarf'){g.rect(10,20,12,2,'#ff5f5f');g.rect(18,22,3,5,'#ff5f5f');g.p(19,26,'#ffffff',0)}
  if(acc==='backpack'){g.rect(11,21,1,9,'#7a4a22',0);g.rect(20,21,1,9,'#7a4a22',0)}
  if(acc==='bow'){g.ell(21,4,2,2,'#ff5f8f');g.ell(25,4,2,2,'#ff5f8f');g.p(23,4,'#c0305a')}
  if(acc==='hat'){g.rect(6,5,20,2,'#c9a26a');g.ell(16,3,6,3,'#c9a26a');g.rect(10,4,12,1,'#7a4a22',0)}
  if(acc==='crown'){g.rect(10,2,12,3,'#ffd23f');[[10,-1],[15,-2],[20,-1]].forEach(([x,y])=>g.tri(x,2,x+2,y,x+3,2,'#ffd23f'));g.p(16,3,'#ff4d6d',0)}
  g.shade();g.outline();return OWC[k]=g.canvas()}
function randOwner(seed){const r=rng(seed||((Math.random()*1e9)|0)+1),pk=a=>a[Math.floor(r()*a.length)],kind=pk(['h','h','h','a','a','x']);
  const o={k:kind,top:pk(SWATCH),bot:pk(['#4a6a8a','#3a4a6a','#6a4a3a','#2e6b3c','#4a4a5e']),acc:pk(Object.keys(OACC))};
  if(kind==='h')Object.assign(o,{skin:pk(SKINS),hair:pk(['#3a2a20','#6a4a2a','#d9a066','#ffd166','#ff8a5c','#4361ee','#2a2a3a']),hs:pk(Object.keys(OHAIR))});
  if(kind==='a')Object.assign(o,{sp:pk(Object.keys(OSP)),skin:pk(['#d9a066','#8a6a5a','#ffffff','#ff9f40','#4a4a5e','#9be15d','#c8c8d6']),top:r()<.5?pk(SWATCH):''});
  if(kind==='x')Object.assign(o,{sp:pk(Object.keys(OEYE)),skin:pk(['#7ddf7a','#b79cff','#5cc8f0','#ff9fd0']),top:'#c8c8d6'});
  return o}
const ownerKindName=o=>o.k==='p'?'트레이너':o.k==='a'?OSP[o.sp]||'동물':o.k==='x'?'외계인':'사람';

// ===== 맵 =====
function rng(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
function bands(x,cols,y0,y1){const h=(y1-y0)/cols.length;cols.forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,Math.floor(y0+i*h),W,Math.ceil(h)+1)})}
function ridge(x,col,base,amp,seed,step=4,f=1){x.fillStyle=col;for(let i=0;i<W;i+=step){const h=amp*(.55+.3*Math.sin(i*.013*f+seed)+.2*Math.sin(i*.047*f+seed*2.3));x.fillRect(i,Math.floor(base-h),step,H)}}
function ground(x,y,top,mid,dark,seed){x.fillStyle=mid;x.fillRect(0,y,W,H-y);x.fillStyle=top;x.fillRect(0,y,W,4);x.fillStyle=sh(top,.85);x.fillRect(0,y+4,W,2);
  x.fillStyle=dark;const r=rng(seed);for(let i=0;i<140;i++)x.fillRect(Math.floor(r()*W),Math.floor(y+8+r()*(H-y-8)),2+Math.floor(r()*5),2)}
function disc(x,cx,cy,r,col){x.fillStyle=col;for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y));x.fillRect(Math.round(cx-w),Math.round(cy+y),w*2,1)}}
function poly(x,pts,col){x.fillStyle=col;x.beginPath();x.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)x.lineTo(pts[i],pts[i+1]);x.closePath();x.fill()}
function palm(x,px,py,h,tr,lf){x.fillStyle=tr;for(let i=0;i<h;i+=3)x.fillRect(px+Math.round(Math.sin(i/h*1.4)*8),py-i,5,3);const tx=px+Math.round(Math.sin(1.4)*8)+2,ty=py-h;
  [[-26,6],[26,6],[-18,14],[18,14],[0,-4]].forEach(([dx,dy])=>poly(x,[tx,ty,tx+dx,ty+dy,tx+dx*.6,ty+dy+5],lf));disc(x,tx,ty+2,3,'#7a4a2a')}
function cloud(x,cx,cy,s,col){[[0,0,10],[12,-4,12],[24,0,10],[10,4,9]].forEach(([dx,dy,r])=>disc(x,cx+dx*s,cy+dy*s,Math.round(r*s),col))}
function star(x,px,py,col,s=1){x.fillStyle=col;x.fillRect(px-s,py,s*3,s);x.fillRect(px,py-s,s,s*3)}
const crackPts=[[40,214,30,2],[68,214,2,10],[70,222,24,2],[150,240,40,2],[188,232,2,10],[260,218,36,2],[296,210,2,10],[380,236,44,2],[420,226,2,12],[440,212,30,2],[110,256,30,2],[320,252,34,2]];

const MAPS=[
 {id:'volcano',n:'용암 화산',el:'fire',
  draw(x){bands(x,['#1e0716','#3a0c1e','#5e1223','#8f1f22','#c4381f','#e8622a'],0,GY);
   poly(x,[200,GY,312,62,350,62,476,GY],'#3a1622');x.fillStyle='#ffb02e';x.fillRect(314,58,34,8);x.fillStyle='#ff6a1f';[[322,66,4,50],[338,66,3,80],[330,66,2,30]].forEach(r=>x.fillRect(...r));
   ridge(x,'#2a0e1a',GY+4,46,1.3);ridge(x,'#1d0a14',GY+6,22,4.1);ground(x,GY,'#5a2e3c','#3b1f2a','#2a141e',7)},
  anim(x,t){const a=.5+.5*Math.sin(t*3);x.fillStyle=`rgba(255,${130+80*a|0},40,${.55+.45*a})`;crackPts.forEach(r=>x.fillRect(...r));
   x.fillStyle=`rgba(255,200,80,${.25+.2*a})`;x.fillRect(306,50,50,10)},
  amb(dt){if(Math.random()<dt*22)part({x:rnd(0,W),y:H,vx:rnd(-8,8),vy:-rnd(20,55),life:rnd(3,6),sz:Math.random()<.3?2:1,col:pick(['#ffb02e','#ff6a1f','#ffe08a']),layer:0})}},
 {id:'jungle',n:'쥬라기 정글',el:'grass',
  draw(x){bands(x,['#7fd8ff','#9fe6ff','#c4f3ff','#e2fff4'],0,GY);cloud(x,60,40,1,'#ffffff');cloud(x,330,28,1.3,'#ffffff');
   ridge(x,'#8fd6a6',GY-30,60,2);ridge(x,'#5fb57a',GY-6,40,5.2);
   [[30,GY+4,90],[420,GY+4,110],[120,GY,60],[360,GY,70]].forEach(([px,py,h])=>palm(x,px,py,h,'#8a5a32','#2f9e44'));
   ground(x,GY,'#8fe05e','#62b843','#4c9a36',3);const r=rng(9);for(let i=0;i<40;i++){x.fillStyle=pick(['#ff7aa8','#fff176','#ffffff']);x.fillRect(r()*W|0,GY+6+r()*60|0,2,2)}},
  anim(x,t){},
  amb(dt){if(Math.random()<dt*3)part({x:rnd(0,W),y:-4,vx:rnd(5,20),vy:rnd(12,22),life:12,sz:2,col:pick(['#4caf50','#8bd65a','#ff9fb2']),shape:'leaf',layer:0})}},
 {id:'glacier',n:'오로라 빙하',el:'ice',
  draw(x){bands(x,['#0b1430','#16244c','#22396e','#3a5f96','#6d95c6'],0,GY);const r=rng(4);for(let i=0;i<50;i++)star(x,r()*W|0,r()*110|0,'#ffffff',1);
   ridge(x,'#cfe9ff',GY-20,90,1,3,2.6);ridge(x,'#9cc8ee',GY-2,50,3.3,3,3);ground(x,GY,'#ffffff','#e6f4ff','#c6def2',5)},
  anim(x,t){for(let i=0;i<W;i+=4){const y=40+Math.sin(i*.02+t)*14+Math.sin(i*.05-t*1.3)*6;x.fillStyle=`rgba(120,255,190,${.18+.1*Math.sin(i*.03+t*2)})`;x.fillRect(i,y,4,26);x.fillStyle='rgba(180,120,255,.12)';x.fillRect(i,y+26,4,12)}},
  amb(dt){if(Math.random()<dt*30)part({x:rnd(-40,W),y:-4,vx:rnd(5,20),vy:rnd(18,35),life:12,sz:Math.random()<.3?2:1,col:'#ffffff',layer:1})}},
 {id:'beach',n:'노을 해변',el:'water',
  draw(x){bands(x,['#ff7aa2','#ff9f8f','#ffbf8f','#ffd9a0','#ffeab8'],0,140);disc(x,240,138,40,'#fff1a8');x.fillStyle='#ffbf8f';[120,128,134].forEach(y=>x.fillRect(190,y,100,2));
   bands(x,['#f08a8a','#c07aa8','#7a6fb5','#5560a8'],140,GY);palm(x,60,GY+10,100,'#8a5a32','#2f7a54');palm(x,440,GY+6,80,'#8a5a32','#2f7a54');
   ground(x,GY,'#ffe9bf','#ffd89a','#e8b878',11);const r=rng(2);for(let i=0;i<14;i++){x.fillStyle=pick(['#ff9fb2','#ffffff']);x.fillRect(r()*W|0,GY+10+r()*55|0,3,2)}},
  anim(x,t){for(let i=0;i<18;i++){const y=146+i*3,o=(t*20*(1+i%3)+i*53)%W;x.fillStyle='rgba(255,240,200,.5)';x.fillRect(o,y,14-i%5*2,1);x.fillRect((o+W/2)%W,y,8,1)}
   x.fillStyle='rgba(255,255,255,.7)';const wv=Math.sin(t*1.5)*4;x.fillRect(0,GY-2+wv*.3,W,2)},
  amb(dt){if(Math.random()<dt*2)part({x:rnd(0,W),y:GY+rnd(10,60),vx:0,vy:-rnd(4,10),life:2,sz:1,col:'#ffffff',shape:'star',layer:0})}},
 {id:'canyon',n:'붉은 협곡',el:'rock',
  draw(x){bands(x,['#ffb35c','#ffc46e','#ffd68a','#ffe4a8'],0,GY);disc(x,400,50,18,'#fff3c4');
   [[20,90,70],[110,120,50],[300,80,90],[400,110,70]].forEach(([px,py,w])=>{x.fillStyle='#c2562f';x.fillRect(px,py,w,GY-py);x.fillStyle='#e07a45';x.fillRect(px,py,w,4);x.fillStyle='#a8452a';for(let y=py+14;y<GY;y+=14)x.fillRect(px,y,w,3)});
   ridge(x,'#d8743f',GY+4,26,2.2);[[70,GY+14],[250,GY+8],[455,GY+20]].forEach(([px,py])=>{x.fillStyle='#3f9a4a';x.fillRect(px,py-26,6,26);x.fillRect(px-7,py-18,7,4);x.fillRect(px-7,py-24,4,8);x.fillRect(px+6,py-14,6,4);x.fillRect(px+9,py-20,4,8)});
   ground(x,GY,'#f2b679','#e49a5a','#c97a40',6)},
  anim(x,t){},
  amb(dt){if(Math.random()<dt*10)part({x:-4,y:rnd(GY-40,H),vx:rnd(40,90),vy:rnd(-3,3),life:8,sz:1,col:'#ffe0b0',layer:0})}},
 {id:'sky',n:'구름 위 하늘섬',el:'wind',
  draw(x){bands(x,['#4cbcff','#6fcbff','#98dbff','#c2ebff','#e6f8ff'],0,H);cloud(x,30,200,2,'#ffffff');cloud(x,380,230,2.2,'#ffffff');
   poly(x,[30,GY+12,450,GY+12,330,268,150,268],'#8a6a4a');poly(x,[60,GY+12,420,GY+12,300,250,180,250],'#a07a52');
   x.fillStyle='#7fd860';x.fillRect(24,GY,432,10);x.fillStyle='#a8ec7a';x.fillRect(24,GY,432,3);x.fillStyle='#5cb84a';for(let i=28;i<452;i+=10)x.fillRect(i,GY+10,5,3)},
  anim(x,t){for(let i=0;i<3;i++){const cx=((t*8*(i+1)+i*170)%(W+120))-60;cloud(x,cx,40+i*28,.8+i*.2,'rgba(255,255,255,.85)')}},
  amb(dt){if(Math.random()<dt*8)part({x:-20,y:rnd(20,GY),vx:rnd(120,200),vy:0,life:4,sz:1,col:'rgba(255,255,255,.8)',shape:'streak',layer:0})}},
 {id:'storm',n:'번개 고원',el:'elec',
  draw(x){bands(x,['#12122a','#1c1d3a','#262a4e','#33385e'],0,GY);for(let i=0;i<8;i++)cloud(x,i*64-10,18+(i%2)*10,1.5,'#3a3d60');
   ridge(x,'#2c2a3a',GY-6,70,3.7,6,.6);ridge(x,'#22202e',GY+4,30,1.1,4);ground(x,GY,'#5a5870','#3d3b52','#2a2838',8)},
  anim(x,t){const p=(t%4.3);if(p<.18){x.fillStyle=`rgba(220,230,255,${.5-(p*2.5)})`;x.fillRect(0,0,W,H);x.strokeStyle='#fff6a0';x.lineWidth=3;x.beginPath();let bx=90+((t*97|0)%300),by=0;x.moveTo(bx,by);while(by<GY){bx+=rnd(-14,14);by+=rnd(10,20);x.lineTo(bx,by)}x.stroke()}},
  amb(dt){for(let i=0;i<dt*70;i++)part({x:rnd(-40,W),y:-4,vx:-40,vy:300,life:1,sz:1,col:'rgba(160,180,255,.6)',shape:'rain',layer:1})}},
 {id:'swamp',n:'으스스 독늪',el:'poison',
  draw(x){bands(x,['#130e22','#1d1534','#291e46','#38285a'],0,GY);disc(x,380,58,22,'#f3f0c8');disc(x,388,52,20,'#291e46');
   [[40,GY,90],[150,GY,60],[300,GY,80],[440,GY,100]].forEach(([px,py,h])=>{x.fillStyle='#1a1426';x.fillRect(px,py-h,8,h);x.fillRect(px-14,py-h+20,14,4);x.fillRect(px+8,py-h+34,16,4);x.fillRect(px-14,py-h+8,4,12)});
   ground(x,GY,'#4a6a3a','#2e3b2a','#1f2a1c',12);x.fillStyle='#5a2f7a';[[60,226,70,8],[330,246,90,10],[200,258,60,6]].forEach(r=>x.fillRect(...r));
   [[110,GY+8],[250,GY+4],[400,GY+12]].forEach(([px,py])=>{x.fillStyle='#e8e0ff';x.fillRect(px,py-6,3,6);x.fillStyle='#c05cff';x.fillRect(px-3,py-10,9,4)})},
  anim(x,t){const a=.5+.5*Math.sin(t*2);x.fillStyle=`rgba(200,110,255,${.25+.25*a})`;[[60,226,70,8],[330,246,90,10],[200,258,60,6]].forEach(r=>x.fillRect(...r))},
  amb(dt){if(Math.random()<dt*6)part({x:rnd(0,W),y:rnd(60,GY),vx:rnd(-6,6),vy:rnd(-6,6),life:4,sz:2,col:'#d8ff6a',shape:'glow',layer:0});
   if(Math.random()<dt*4)part({x:pick([rnd(60,130),rnd(330,420)]),y:240,vx:0,vy:-rnd(6,14),life:2,sz:2,col:'#c05cff',shape:'ring',layer:0})}},
 {id:'cave',n:'수정 동굴',el:'light',
  draw(x){bands(x,['#120b26','#1a1236','#241848','#2e1f5a'],0,GY);x.fillStyle='#0c071a';for(let i=0;i<W;i+=6){const h=18+Math.abs(Math.sin(i*.07))*30+(i%18===0?26:0);x.fillRect(i,0,6,h)}
   ridge(x,'#1d1440',GY+2,60,2.9,5);[[40,GY+6,'#7df9ff'],[110,GY-4,'#c77dff'],[370,GY,'#ff9ff3'],[450,GY+8,'#7df9ff'],[230,GY-10,'#c77dff']].forEach(([px,py,c])=>{
    [[0,30,6],[-9,18,5],[9,22,5]].forEach(([dx,h,w])=>{poly(x,[px+dx-w,py,px+dx+w,py,px+dx,py-h],c);poly(x,[px+dx,py,px+dx+w,py,px+dx,py-h],sh(c,.75))})});
   ground(x,GY,'#4a3a7a','#2a1f4a','#1f163a',4)},
  anim(x,t){const a=.5+.5*Math.sin(t*2.4);[[40,GY-10,'125,249,255'],[110,GY-18,'199,125,255'],[370,GY-14,'255,159,243'],[450,GY-6,'125,249,255'],[230,GY-24,'199,125,255']].forEach(([px,py,c],i)=>{x.fillStyle=`rgba(${c},${.12+.12*Math.sin(t*2+i)})`;x.fillRect(px-24,py-24,48,48)})},
  amb(dt){if(Math.random()<dt*10)part({x:rnd(0,W),y:rnd(30,GY),vx:0,vy:-rnd(2,8),life:2,sz:1,col:pick(['#ffffff','#7df9ff','#ff9ff3']),shape:'star',layer:0})}},
 {id:'moon',n:'달 표면',el:'cosmic',
  draw(x){x.fillStyle='#05060f';x.fillRect(0,0,W,H);const r=rng(17);for(let i=0;i<120;i++){x.fillStyle=pick(['#ffffff','#9fb4ff','#ffe8a0']);x.fillRect(r()*W|0,r()*GY|0,1,1)}
   disc(x,90,62,28,'#3a7bd5');x.fillStyle='#4caf50';[[74,48,14,8],[92,64,12,10],[80,72,8,6]].forEach(q=>x.fillRect(...q));disc(x,96,56,26,'rgba(0,0,0,0)');
   ground(x,GY,'#c8c8d6','#9a9aac','#80809a',21);[[70,226,22,6],[250,216,30,6],[380,246,40,8],[160,252,18,4]].forEach(([px,py,w,h])=>{x.fillStyle='#7a7a90';x.fillRect(px,py,w,h);x.fillStyle='#b0b0c2';x.fillRect(px,py+h,w,2)})},
  anim(x,t){const p=(t%6);if(p<1){const sx=400-p*260,sy=20+p*60;x.fillStyle='#ffffff';x.fillRect(sx,sy,2,2);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(sx+2,sy-2,16,1)}},
  amb(dt){if(Math.random()<dt*6)part({x:rnd(0,W),y:rnd(0,GY),vx:0,vy:0,life:1.5,sz:1,col:'#ffffff',shape:'star',layer:0})}},
 {id:'temple',n:'그림자 사원',el:'shadow',
  draw(x){bands(x,['#150b26','#22123c','#301a52','#40226a'],0,GY);disc(x,240,70,30,'#d9c8ff');disc(x,240,70,26,'#efe6ff');
   [[40,70],[110,90],[350,90],[420,70]].forEach(([px,py])=>{x.fillStyle='#4a3a5e';x.fillRect(px,py,26,GY-py);x.fillStyle='#5e4a78';x.fillRect(px-4,py,34,8);x.fillRect(px-4,GY-8,34,8);x.fillStyle='#3a2c4c';for(let y=py+12;y<GY-8;y+=12)x.fillRect(px+4,y,2,8)});
   poly(x,[170,120,310,120,240,96],'#4a3a5e');x.fillStyle='#4a3a5e';x.fillRect(176,120,128,8);
   ground(x,GY,'#6a5a80','#4a3e5e','#3a3050',13);x.fillStyle='#3a3050';for(let i=0;i<W;i+=24)x.fillRect(i,GY+4,2,H)},
  anim(x,t){[[78,GY-10],[402,GY-10]].forEach(([px,py],i)=>{x.fillStyle='#5a3a2a';x.fillRect(px,py,4,14);const f=Math.sin(t*12+i)*2;x.fillStyle='#b45cff';x.fillRect(px-3,py-10+f,10,10);x.fillStyle='#ffd6ff';x.fillRect(px,py-6+f,4,6)})},
  amb(dt){if(Math.random()<dt*5)part({x:rnd(0,W),y:GY+rnd(0,40),vx:rnd(-5,5),vy:-rnd(8,16),life:4,sz:2,col:'rgba(180,120,255,.7)',shape:'glow',layer:0})}},
 {id:'stage',n:'화석 콘서트장',el:'sound',
  draw(x){bands(x,['#140a26','#1c0f34','#261444','#2e1852'],0,GY);
   x.fillStyle='#e8dcc0';const bx=150,by=40;for(let i=0;i<10;i++){x.fillRect(bx+i*18,by+40+Math.sin(i*.5)*8,12,5);x.fillRect(bx+i*18+4,by+46+Math.sin(i*.5)*8,4,26)}
   disc(x,bx+190,by+30,18,'#e8dcc0');disc(x,bx+194,by+26,5,'#140a26');x.fillRect(bx+196,by+38,24,8);x.fillRect(bx-40,by+54,40,4);
   x.fillStyle='#3a2a50';x.fillRect(0,GY-14,W,14);for(let i=6;i<W;i+=20){x.fillStyle=pick(['#ff7ad9','#ffd166','#7df9ff']);x.fillRect(i,GY-9,6,4)}
   ground(x,GY,'#b07a4a','#7a4a2a','#5e381e',14);x.fillStyle='#5e381e';for(let y=GY+10;y<H;y+=12)x.fillRect(0,y,W,2)},
  anim(x,t){[[60,'255,122,217',1],[240,'255,209,102',-1.3],[420,'125,249,255',.8]].forEach(([px,c,s])=>{const a=Math.sin(t*s)*60;x.fillStyle=`rgba(${c},.13)`;x.beginPath();x.moveTo(px,0);x.lineTo(px+a-40,GY+30);x.lineTo(px+a+40,GY+30);x.closePath();x.fill()})},
  amb(dt){if(Math.random()<dt*3)part({x:rnd(20,W-20),y:GY,vx:rnd(-10,10),vy:-rnd(14,26),life:5,sz:1,col:pick(['#ff7ad9','#ffd166','#7df9ff']),shape:'note',layer:0})}},
];

// ===== 4판: 새 지역 6곳 (탐험 · 대결 모두) =====
MAPS.push(
 {id:'fossil',n:'화석 발굴지',el:'rock',
  draw(x){bands(x,['#f6c98a','#f8d7a0','#fae4b8','#fcefd0'],0,GY);disc(x,80,46,16,'#fff6dc');
   [[0,70,150],[330,60,150]].forEach(([px,py,w])=>{x.fillStyle='#c99a5a';x.fillRect(px,py,w,GY-py);x.fillStyle='#b0824a';for(let y=py+10;y<GY;y+=12)x.fillRect(px,y,w,3);x.fillStyle='#e0b878';x.fillRect(px,py,w,4)});
   x.fillStyle='#f6ecd8';[[30,110,40,4],[44,104,4,16],[60,104,4,16],[360,96,50,4],[372,90,4,14],[390,90,4,14],[404,90,4,14],[420,130,14,10]].forEach(r=>x.fillRect(...r));disc(x,96,112,7,'#f6ecd8');disc(x,98,110,2,'#b0824a');
   ground(x,GY,'#e8c48a','#d6a868','#b88a50',31);x.strokeStyle='#8a5a32';x.lineWidth=1;[[150,214,180,36]].forEach(([a,b,c,d])=>x.strokeRect(a,b,c,d));x.fillStyle='#8a5a32';[150,210,270,330].forEach(px=>x.fillRect(px-1,212,3,4))},
  anim(x,t){x.fillStyle='rgba(255,240,200,.25)';const o=(t*12)%W;x.fillRect(o,GY-30,60,2)},
  amb(dt){if(Math.random()<dt*8)part({x:-4,y:rnd(GY-30,H),vx:rnd(30,60),vy:rnd(-3,3),life:8,sz:1,col:'#fff0c8',layer:0})}},
 {id:'mushroom',n:'버섯 숲',el:'poison',
  draw(x){bands(x,['#0f2a2a','#143636','#1a4440','#22524a'],0,GY);
   [[60,GY,110,40,'#ff5f8f'],[175,GY,60,24,'#ffd166'],[305,GY,130,50,'#b46cff'],[430,GY,80,32,'#ff7a59']].forEach(([px,py,h,r,c])=>{x.fillStyle='#e8e0c8';x.fillRect(px-6,py-h,12,h);
    x.fillStyle=c;for(let y=-r;y<=0;y++){const w=Math.floor(Math.sqrt(r*r-y*y));x.fillRect(px-w,py-h+y,w*2,1)}x.fillStyle='#ffffff';[[-r/2,-r/2],[r/3,-r/1.6],[0,-r/4]].forEach(([dx,dy])=>disc(x,px+dx,py-h+dy,2,'#ffffff'))});
   ground(x,GY,'#3a6a4a','#2a4a3a','#1f3a2c',23)},
  anim(x,t){[[60,GY-80],[300,GY-95],[180,GY-50],[420,GY-60]].forEach(([px,py],i)=>{x.fillStyle=`rgba(255,255,200,${.08+.08*Math.sin(t*2+i)})`;x.fillRect(px-30,py-30,60,40)})},
  amb(dt){if(Math.random()<dt*10)part({x:rnd(0,W),y:rnd(60,GY),vx:rnd(-4,4),vy:-rnd(4,10),life:4,sz:1,col:pick(['#d8ff6a','#ffb3e0','#b4f0ff']),shape:'glow',layer:0})}},
 {id:'falls',n:'무지개 폭포',el:'water',
  draw(x){bands(x,['#8fe0ff','#b0ecff','#d0f6ff','#eafcff'],0,GY);cloud(x,60,24,.8,'#ffffff');
   x.fillStyle='#4a8a3a';x.fillRect(0,60,190,GY-60);x.fillRect(290,60,190,GY-60);x.fillStyle='#6ab04c';x.fillRect(0,60,190,8);x.fillRect(290,60,190,8);
   x.fillStyle='#3a7a2e';const r=rng(8);for(let i=0;i<60;i++){const px=r()*W|0;if(px>180&&px<300)continue;x.fillRect(px,70+r()*120|0,6,3)}
   x.fillStyle='#bff0ff';x.fillRect(190,64,100,GY-64);x.fillStyle='#e6fbff';x.fillRect(196,64,8,GY-64);
   x.globalAlpha=.75;[['#ff5f5f',60],['#ffb347',56],['#ffe066',52],['#7dd87d',48],['#5fb8ff',44],['#a58bff',40]].forEach(([c,rr])=>{x.fillStyle=c;for(let a=0;a<Math.PI;a+=.008)x.fillRect(Math.round(240+Math.cos(a)*rr*2.6),Math.round(132-Math.sin(a)*rr*1.5),3,3)});x.globalAlpha=1;
   ground(x,GY,'#7ad860','#5cb84a','#4a9a3a',41);x.fillStyle='#8fdcff';x.fillRect(160,GY,160,14)},
  anim(x,t){x.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<14;i++){const y=44+((t*90+i*37)%(GY-44));x.fillRect(186+(i*29)%108,y,4,10)}x.fillStyle='rgba(255,255,255,.5)';x.fillRect(170,GY-6,140,4)},
  amb(dt){if(Math.random()<dt*14)part({x:rnd(180,300),y:GY,vx:rnd(-30,30),vy:-rnd(10,40),life:1.5,sz:2,col:'#ffffff',layer:1})}},
 {id:'desert',n:'사막 오아시스',el:'fire',
  draw(x){bands(x,['#ffb347','#ffc766','#ffd98a','#ffe8b0'],0,GY);disc(x,380,50,26,'#fff3a0');
   [[0,GY,'#e8a85a',70],[160,GY,'#f0b86a',50],[320,GY,'#e8a85a',80]].forEach(([px,py,c,h])=>poly(x,[px-40,py,px+90,py-h,px+220,py],c));
   ground(x,GY,'#f6d08a','#ebbd70','#d8a458',51);x.fillStyle='#4fb3ff';x.fillRect(190,GY+18,110,12);x.fillStyle='#8fdcff';x.fillRect(196,GY+18,98,3);
   palm(x,170,GY+20,70,'#8a5a32','#3f9a4a');palm(x,310,GY+22,56,'#8a5a32','#3f9a4a')},
  anim(x,t){x.fillStyle=`rgba(255,255,255,${.08+.05*Math.sin(t*4)})`;for(let y=GY-40;y<GY;y+=6)x.fillRect(Math.sin(t*3+y)*4,y,W,2)},
  amb(dt){if(Math.random()<dt*14)part({x:-4,y:rnd(GY-10,H),vx:rnd(50,90),vy:rnd(-4,2),life:6,sz:1,col:'#ffe0a0',layer:0})}},
 {id:'flower',n:'꽃밭 언덕',el:'grass',
  draw(x){bands(x,['#9fe0ff','#bdeaff','#dcf6ff','#f2fff0'],0,GY);cloud(x,90,40,1,'#ffffff');cloud(x,350,30,1.2,'#ffffff');
   ridge(x,'#8ad86a',GY-10,50,4,4,.7);ground(x,GY,'#9be15d','#7ac84a','#5ea83a',61);
   const r=rng(5);for(let i=0;i<120;i++){const px=r()*W|0,py=(GY-30+r()*(H-GY+30))|0;x.fillStyle=pick(['#ff5f8f','#ffd166','#ffffff','#b79cff','#ff9f68']);x.fillRect(px,py,3,3);x.fillStyle='#fff6a0';x.fillRect(px+1,py+1,1,1)}},
  anim(x,t){},
  amb(dt){if(Math.random()<dt*4)part({x:rnd(0,W),y:rnd(GY-60,GY+20),vx:rnd(-20,20),vy:rnd(-10,5),life:4,sz:2,col:pick(['#ffb3c7','#fff3a0','#ffffff']),shape:'leaf',layer:1})}},
 {id:'firefly',n:'반딧불 숲',el:'shadow',
  draw(x){bands(x,['#06101e','#0a1a2a','#0e2436','#132e40'],0,GY);disc(x,400,46,14,'#f6f0c8');
   [[20,90],[90,70],[160,100],[320,80],[390,95],[455,75]].forEach(([px,h])=>{x.fillStyle='#071612';x.fillRect(px,GY-h-40,10,h+40);poly(x,[px-26,GY-h,px+36,GY-h,px+5,GY-h-70],'#0a201a')});
   ground(x,GY,'#1f3a2a','#142a1e','#0c1e14',71)},
  anim(x,t){},
  amb(dt){if(Math.random()<dt*12)part({x:rnd(0,W),y:rnd(40,GY+20),vx:rnd(-8,8),vy:rnd(-8,8),life:3,sz:2,col:pick(['#e8ff6a','#b8ff7a','#fff6a0']),shape:'glow',layer:0})}},
);

// ===== 5판: 새 지역 8곳 =====
function tree(x,px,py,h,tr,cols,r=22){x.fillStyle=tr;x.fillRect(px-3,py-h,7,h);x.fillRect(px-10,py-h*.6,8,3);x.fillRect(px+3,py-h*.7,9,3);
  [[0,-h-6,r],[-r*.7,-h+4,r*.75],[r*.7,-h+2,r*.8],[0,-h+10,r*.7]].forEach(([dx,dy,rr],i)=>disc(x,px+dx,py+dy,Math.round(rr),cols[i%cols.length]))}
function house(x,px,w,h,wall,roof,snow){x.fillStyle=wall;x.fillRect(px,GY-h,w,h);poly(x,[px-6,GY-h,px+w+6,GY-h,px+w/2,GY-h-w*.45],roof);
  if(snow){poly(x,[px-6,GY-h,px+w/2,GY-h-w*.45,px+w/2,GY-h-w*.45+6,px+2,GY-h+2],'#ffffff');x.fillStyle='#ffffff';x.fillRect(px-6,GY-h-2,w+12,3)}
  x.fillStyle='#5a3a2a';x.fillRect(px+w/2-5,GY-16,10,16)}
MAPS.push(
 {id:'coral',n:'산호초 바다',el:'water',
  draw(x){bands(x,['#082f5a','#0b3f72','#0f5088','#14629e','#1b78b4','#2390c8'],0,GY);
   x.fillStyle='rgba(255,255,255,.06)';[[60,30],[200,50],[330,40]].forEach(([a,w])=>poly(x,[a,0,a+w,0,a+w+90,GY,a+60,GY],'rgba(255,255,255,.06)'));
   ridge(x,'#0b3558',GY+2,40,2.4,4);ground(x,GY,'#f0dca0','#d8c088','#b8a070',81);
   const coral=(px,c)=>{x.fillStyle=c;x.fillRect(px,GY-34,5,34);x.fillRect(px-11,GY-24,11,4);x.fillRect(px-11,GY-38,4,16);x.fillRect(px+5,GY-20,11,4);x.fillRect(px+12,GY-34,4,16);[[px+2,GY-36],[px-9,GY-40],[px+14,GY-36]].forEach(([a,b])=>disc(x,a,b,3,sh(c,1.3)))};
   coral(40,'#ff7aa8');coral(150,'#ff9f59');coral(420,'#ffd166');coral(330,'#c77dff');
   [[95,GY,16,'#ff5f8f'],[260,GY,20,'#ffb347'],[460,GY,14,'#7df9ff']].forEach(([px,py,r,c])=>{x.fillStyle=c;for(let y=-r;y<=0;y++){const w=Math.floor(Math.sqrt(r*r-y*y));x.fillRect(px-w,py+y,w*2,1)}x.fillStyle=sh(c,.7);for(let a=-2;a<=2;a++)x.fillRect(px+a*r/3,py-r+4,1,r-4)});
   const r=rng(12);for(let i=0;i<20;i++){x.fillStyle=pick(['#ffffff','#ffb3c7','#fff3b0']);x.fillRect(r()*W|0,GY+8+r()*60|0,3,2)}},
  anim(x,t){[[20,'#2fae6a'],[120,'#3fc47a'],[215,'#2fae6a'],[300,'#3fc47a'],[390,'#2fae6a'],[470,'#3fc47a']].forEach(([px,c],i)=>{x.fillStyle=c;for(let y=0;y<44;y+=4)x.fillRect(px+Math.round(Math.sin(t*2+y*.12+i)*3),GY-y,4,4)});
   [[0,60,'#ffd166',30],[1,100,'#ff7a59',22],[2,140,'#7df9ff',40]].forEach(([i,y,c,s])=>{const fx=((t*s+i*170)%(W+40))-20,fy=y+Math.sin(t*2+i)*6;x.fillStyle=c;x.fillRect(fx,fy,9,5);poly(x,[fx,fy+2,fx-5,fy-2,fx-5,fy+7],c);x.fillStyle='#102030';x.fillRect(fx+6,fy+1,1,1)})},
  amb(dt){if(Math.random()<dt*10)part({x:rnd(0,W),y:H,vx:rnd(-4,4),vy:-rnd(18,40),life:6,sz:2,col:'rgba(200,240,255,.8)',shape:'ring',layer:0})}},
 {id:'sakura',n:'벚꽃 언덕',el:'wind',
  draw(x){bands(x,['#bfe6ff','#d6efff','#ffe6f0','#fff2f6'],0,GY);cloud(x,70,30,.9,'#ffffff');cloud(x,320,40,1.1,'#ffffff');
   ridge(x,'#c6e8b0',GY-24,50,3,4,.6);ridge(x,'#9bd48a',GY-4,30,5.5,4);
   [[60,GY+4,70],[200,GY,58],[400,GY+6,76]].forEach(([px,py,h])=>tree(x,px,py,h,'#6a4a3a',['#ffb3c7','#ff9fbf','#ffd0dc','#ffc2d4'],26));
   ground(x,GY,'#9be15d','#7ac84a','#5ea83a',91);const r=rng(3);for(let i=0;i<70;i++){x.fillStyle=pick(['#ffb3c7','#ffd0dc','#ffffff']);x.fillRect(r()*W|0,GY+6+r()*64|0,3,2)}},
  anim(x,t){},
  amb(dt){if(Math.random()<dt*16)part({x:rnd(-40,W),y:-4,vx:rnd(15,45),vy:rnd(14,30),life:12,sz:2,col:pick(['#ffb3c7','#ffd0dc','#ff9fbf','#ffffff']),shape:'leaf',layer:1})}},
 {id:'autumn',n:'단풍 숲',el:'fire',
  draw(x){bands(x,['#9fd8ff','#c4e6ff','#ffeacc','#fff4dc'],0,GY);cloud(x,380,30,1,'#ffffff');
   ridge(x,'#e8b878',GY-20,46,2,4,.8);
   [[30,GY+6,80,['#ff6b3d','#ff8a3a','#ffb347']],[140,GY,60,['#ffd166','#ffb347','#ffe08a']],[260,GY+4,74,['#e0402a','#ff6b3d','#ff8a5c']],[380,GY,64,['#ffb347','#ff8a3a','#ffd166']],[465,GY+6,84,['#e0402a','#ff6b3d','#c4381f']]].forEach(([px,py,h,c])=>tree(x,px,py,h,'#6a3a2a',c,24));
   ground(x,GY,'#d99a4a','#b87a3a','#9a602a',93);const r=rng(6);for(let i=0;i<80;i++){x.fillStyle=pick(['#ff6b3d','#ffd166','#e0402a','#ffb347']);x.fillRect(r()*W|0,GY+4+r()*66|0,3,2)}},
  anim(x,t){},
  amb(dt){if(Math.random()<dt*10)part({x:rnd(0,W),y:-4,vx:rnd(-10,25),vy:rnd(14,26),life:12,sz:2,col:pick(['#ff6b3d','#ffd166','#e0402a','#ffb347']),shape:'leaf',layer:1})}},
 {id:'planet',n:'외계 행성',el:'cosmic',
  draw(x){bands(x,['#12052a','#1e0a3e','#2c1056','#3e1a6e','#5a2a8a'],0,GY);const r=rng(33);for(let i=0;i<90;i++){x.fillStyle=pick(['#ffffff','#b8ffea','#ffd0ff']);x.fillRect(r()*W|0,r()*GY*.8|0,1,1)}
   disc(x,370,60,30,'#ff9fd0');disc(x,378,54,26,'#ffb8de');x.fillStyle='#ffe08a';for(let a=0;a<Math.PI*2;a+=.01)x.fillRect(Math.round(370+Math.cos(a)*50),Math.round(60+Math.sin(a)*9),2,1);disc(x,90,40,10,'#7df9ff');disc(x,140,70,6,'#b8ff7a');
   ridge(x,'#3a1a5e',GY-8,40,1.7,5,.8);
   [[60,GY,52,'#7df9ff'],[420,GY,60,'#b8ff7a'],[250,GY,38,'#ff9fd0']].forEach(([px,py,h,c])=>{poly(x,[px-8,py,px+8,py,px,py-h],c);poly(x,[px,py,px+8,py,px,py-h],sh(c,.7))});
   [[150,GY,'#5cffb0'],[330,GY,'#ff7ad9']].forEach(([px,py,c])=>{x.fillStyle='#2a6a5a';x.fillRect(px-1,py-30,3,30);disc(x,px,py-32,6,c);disc(x,px-8,py-20,3,c);x.fillRect(px-8,py-18,8,2)});
   ground(x,GY,'#3aa88a','#2a7a6a','#1e5a50',97);[[100,228,26,6],[300,246,36,8],[420,220,20,5]].forEach(([px,py,w,h])=>{x.fillStyle='#1e5a50';x.fillRect(px,py,w,h);x.fillStyle='#5ad8b0';x.fillRect(px,py+h,w,2)})},
  anim(x,t){const p=t%9;if(p<3){const ux=-40+p/3*(W+80),uy=36+Math.sin(p*5)*6;x.fillStyle='#c8c8d6';x.fillRect(ux-12,uy,24,5);x.fillStyle='#7df9ff';x.fillRect(ux-6,uy-4,12,4);x.fillStyle=`rgba(180,255,220,${.2+.1*Math.sin(t*20)})`;poly(x,[ux-6,uy+5,ux+6,uy+5,ux+16,uy+40,ux-16,uy+40],x.fillStyle)}
   [[150,GY-32],[330,GY-32]].forEach(([px,py],i)=>{x.fillStyle=`rgba(255,255,255,${.2+.2*Math.sin(t*3+i)})`;x.fillRect(px-2,py-2,4,4)})},
  amb(dt){if(Math.random()<dt*8)part({x:rnd(0,W),y:rnd(GY-60,GY+40),vx:rnd(-5,5),vy:-rnd(4,12),life:3,sz:2,col:pick(['#5cffb0','#ff9fd0','#7df9ff']),shape:'glow',layer:0})}},
 {id:'park',n:'밤 놀이공원',el:'sound',
  draw(x){bands(x,['#0e0a2e','#18124a','#24195e','#33227a'],0,GY);const r=rng(44);for(let i=0;i<50;i++)star(x,r()*W|0,r()*90|0,'#ffffff',1);
   x.fillStyle='#5a4a8a';poly(x,[340,GY,350,100,356,100,372,GY],'#5a4a8a');poly(x,[420,GY,404,100,410,100,400,GY],'#5a4a8a');
   [[40,'#ff5f8f'],[130,'#ffd166']].forEach(([px,c])=>{poly(x,[px-34,GY-28,px+34,GY-28,px,GY-64],c);x.fillStyle='#ffffff';for(let i=-30;i<30;i+=12)poly(x,[px+i,GY-28,px+i+6,GY-28,px,GY-64],'#ffffff');x.fillStyle=sh(c,.8);x.fillRect(px-30,GY-28,60,28);x.fillStyle='#2a1a40';x.fillRect(px-8,GY-20,16,20)});
   ground(x,GY,'#6a5a8a','#4a3e66','#3a3052',99);x.fillStyle='#3a3052';for(let i=0;i<W;i+=30)x.fillRect(i,GY+6,2,H)},
  anim(x,t){const cx=378,cy=112,R=62;x.strokeStyle='#c8b8ff';x.lineWidth=2;x.beginPath();x.arc(cx,cy,R,0,7);x.stroke();
   for(let i=0;i<8;i++){const a=t*.4+i*Math.PI/4,px=cx+Math.cos(a)*R,py=cy+Math.sin(a)*R;x.beginPath();x.moveTo(cx,cy);x.lineTo(px,py);x.stroke();x.fillStyle=['#ff5f8f','#ffd166','#7df9ff','#9be15d'][i%4];x.fillRect(Math.round(px-5),Math.round(py+1),10,8)}
   disc(x,cx,cy,5,'#ffd166');for(let i=0;i<24;i++){const on=((t*4|0)+i)%3===0;x.fillStyle=on?['#ff5f8f','#ffd166','#7df9ff'][i%3]:'#4a3e66';x.fillRect(i*20+6,GY-80+Math.round(Math.sin(i*.9)*6),4,4)}},
  amb(dt){if(Math.random()<dt*4)part({x:rnd(20,W-20),y:GY,vx:rnd(-10,10),vy:-rnd(14,26),life:5,sz:1,col:pick(['#ff7ad9','#ffd166','#7df9ff']),shape:'note',layer:0})}},
 {id:'bamboo',n:'대나무 숲',el:'grass',
  draw(x){bands(x,['#cfeedd','#b8e6c8','#a0dab4','#8ccca0'],0,GY);
   const st=(px,w,c,top)=>{x.fillStyle=c;x.fillRect(px,top,w,GY-top);x.fillStyle=sh(c,.7);for(let y=top+18;y<GY;y+=26)x.fillRect(px-1,y,w+2,3);x.fillStyle=sh(c,1.3);x.fillRect(px+1,top,1,GY-top);
     poly(x,[px+w,top+30,px+w+18,top+22,px+w+4,top+36],'#4caf50');poly(x,[px,top+50,px-18,top+44,px-4,top+56],'#4caf50')};
   const r=rng(21);for(let i=0;i<14;i++)st(r()*W|0,4,'#9ccc8a',r()*30|0);for(let i=0;i<10;i++)st(r()*W|0,7,'#5aa84a',-10);
   ground(x,GY,'#6ab04c','#4a8a3a','#3a7030',101)},
  anim(x,t){for(let k=0;k<2;k++){const o=((t*10+k*240)%(W+200))-200;x.fillStyle='rgba(255,255,255,.18)';x.fillRect(o,GY-30-k*40,200,14)}},
  amb(dt){if(Math.random()<dt*6)part({x:rnd(0,W),y:-4,vx:rnd(10,30),vy:rnd(16,26),life:12,sz:2,col:pick(['#6ab04c','#9be15d']),shape:'leaf',layer:1})}},
 {id:'savanna',n:'사바나 초원',el:'rock',
  draw(x){bands(x,['#ff8a5c','#ffa060','#ffbb6e','#ffd38a','#ffe6aa'],0,GY);disc(x,240,120,40,'#fff0a8');
   ridge(x,'#d99a5a',GY-6,30,1.4,4,.6);
   const ac=(px,py,h,w)=>{x.fillStyle='#4a2e20';x.fillRect(px-2,py-h,5,h);x.fillRect(px-12,py-h-2,12,3);x.fillRect(px+3,py-h-6,12,3);[[0,-h-10,w],[-w*.6,-h-4,w*.6],[w*.6,-h-8,w*.6]].forEach(([dx,dy,ww])=>{x.fillStyle='#3a5a2a';x.fillRect(px+dx-ww,py+dy-5,ww*2,7)})};
   ac(80,GY+4,60,26);ac(390,GY,46,22);ac(300,GY-4,30,14);
   ground(x,GY,'#e8c060','#d0a448','#b88a38',103);const r=rng(9);for(let i=0;i<90;i++){x.fillStyle=pick(['#c8962e','#f4d47a']);const px=r()*W|0,py=GY+4+r()*66|0;x.fillRect(px,py-4,1,5);x.fillRect(px+2,py-3,1,4)}},
  anim(x,t){x.fillStyle=`rgba(255,240,200,${.06+.04*Math.sin(t*3)})`;for(let y=GY-24;y<GY;y+=5)x.fillRect(Math.sin(t*2+y)*3,y,W,2)},
  amb(dt){if(Math.random()<dt*8)part({x:-4,y:rnd(GY-20,H),vx:rnd(30,60),vy:rnd(-3,2),life:9,sz:1,col:'#ffe6aa',layer:0})}},
 {id:'snowtown',n:'눈 오는 마을',el:'ice',
  draw(x){bands(x,['#0c1430','#142046','#1e2e5e','#2c4078'],0,GY);disc(x,80,44,14,'#f6f0c8');
   ridge(x,'#3a4c80',GY-20,40,2.2,4);
   house(x,20,56,44,'#c46a4a','#6a2a2a',1);house(x,110,44,36,'#e8d8b0','#2e5a8a',1);house(x,330,60,50,'#7a9ac8','#5a2a4a',1);house(x,420,48,38,'#e8b878','#2e6b3c',1);
   poly(x,[240,GY,276,GY,258,GY-70],'#1f6b3a');poly(x,[244,GY-24,272,GY-24,258,GY-80],'#2a8a4a');star(x,258,GY-82,'#ffd23f',2);
   ground(x,GY,'#ffffff','#e6f0ff','#c8d8f0',105)},
  anim(x,t){[[34,GY-34],[58,GY-34],[120,GY-26],[344,GY-40],[372,GY-40],[432,GY-28]].forEach(([px,py],i)=>{x.fillStyle=`rgba(255,${210+30*Math.sin(t*3+i)|0},120,1)`;x.fillRect(px,py,8,8);x.fillStyle='#5a3a2a';x.fillRect(px+3,py,1,8)});
   for(let i=0;i<10;i++){const on=((t*3|0)+i)%2;x.fillStyle=on?['#ff5f5f','#ffd166','#7df9ff'][i%3]:'#2a8a4a';x.fillRect(248+(i*7)%20,GY-10-i*6,3,3)}},
  amb(dt){if(Math.random()<dt*34)part({x:rnd(-40,W),y:-4,vx:rnd(4,16),vy:rnd(16,30),life:12,sz:Math.random()<.3?2:1,col:'#ffffff',layer:1})}},
);
const MAP=Object.fromEntries(MAPS.map(m=>[m.id,m]));
const BGC={};
function mapBg(m){if(BGC[m.id])return BGC[m.id];const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingEnabled=false;m.draw(x);return BGC[m.id]=c}
