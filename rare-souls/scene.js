// The picture behind the game: a night climb from the street to the Patron. Height = souls earned.
const Scene=(()=>{
  const cv=document.querySelector('#world'),mo=document.querySelector('#motes'),g=cv.getContext('2d'),q=mo.getContext('2d');
  const PX=.9,TOP=7000*PX,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let W=0,H=0,cam=0,lines=null,chip=null;
  let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  const mix=(a,b,t)=>{const p=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),[A,B]=[p(a),p(b)];return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join()})`};
  const ramp=(stops,t)=>{for(let i=1;i<stops.length;i++)if(t<=stops[i][0]){const[a,x]=stops[i-1],[b,y]=stops[i];return mix(x,y,(t-a)/(b-a))}return stops.at(-1)[1]};
  // towers: x as a share of the width, w and h in pixels, three setbacks, lit windows
  const tower=(x,w,h)=>({x,w,h,s:1+Math.floor(rnd()*1e6),mast:rnd()>.5});
  const far=[...Array(26)].map((_,i)=>tower(-.04+i*.0435+rnd()*.02,70+rnd()*60,260+rnd()*420+(rnd()>.72?rnd()*1500:0)));
  const mid=[...Array(17)].map((_,i)=>tower(-.05+i*.067+rnd()*.02,80+rnd()*70,150+rnd()*320+(rnd()>.7?rnd()*1900:0)));
  const near=[...Array(9)].map((_,i)=>tower(-.06+i*.135+rnd()*.03,110+rnd()*80,60+rnd()*110));
  const lit=(s,a,b)=>{const v=Math.sin(s+a*127.1+b*311.7)*43758.5;return v-Math.floor(v)};
  function draw1(t,base,col,win,share){
    let y=base,w=t.w,left=t.h;const cx=t.x*W+t.w/2;
    for(let k=0;k<3;k++){
      const h=t.h*[.62,.24,.14][k],top=y-h;
      if(top<H&&y>0){
        g.fillStyle=col;g.fillRect(cx-w/2,top,w,h+1);
        if(win){g.fillStyle=win;const n=Math.floor((w-14)/13),x0=cx-(n*13-7)/2;
          for(let r=Math.max(0,Math.floor((top<0?-top:0)/20));r*20<h-22;r++){const yy=top+14+r*20;if(yy>H)break;for(let c=0;c<n;c++)if(lit(t.s,r+k*400,c)<share)g.fillRect(x0+c*13,yy,6,9)}}
      }
      y=top;w*=.7;
    }
    if(t.mast&&y<H){g.fillStyle=col;g.fillRect(cx-2,y-46,4,46)}
  }
  // the two buildings you climb between
  function wall(side,t){
    const w0=Math.min(230,W*.15)+(W<600?6:0),base=H*.86+cam;
    const segs=[[0,1500,1],[1500,3000,.84],[3000,4300,.66],[4300,5200,.45]];
    for(const[a,b,k]of segs){const y0=base-a,y1=base-b;if(y1>H||y0<0)continue;const w=w0*k,x=side<0?0:W-w;
      g.fillStyle='#07120c';g.fillRect(x,y1,w,y0-y1+1);g.fillStyle='#1d4631';g.fillRect(side<0?w-3:x,y1,3,y0-y1);g.fillRect(x,y1,w,5);
      const n=Math.max(1,Math.floor((w-16)/22)),x0=side<0?w-12-n*22:x+14;
      for(let r=Math.max(0,Math.floor(-y1/38));r*38<y0-y1-40;r++){const yy=y1+22+r*38;if(yy>H)break;for(let c=0;c<n;c++){const v=lit(side*77+a,r,c);g.fillStyle=v<.13?'#f0cf7a':v<.22?'#8fd9a4':'#0f2419';g.fillRect(x0+c*22,yy,11,19)}}}
  }
  const at=wy=>H*.86+cam-wy;
  function landmarks(){
    // soul line crossing between the buildings
    for(const wy of[1180,1330]){const y=at(wy);if(y>-200&&y<H+200){const d=wy===1180?60:-60;g.strokeStyle='#70f8c1';g.lineWidth=3;g.shadowColor='#70f8c1';g.shadowBlur=16;g.beginPath();g.moveTo(0,y+d);g.quadraticCurveTo(W/2,y+90,W,y-d);g.stroke();g.shadowBlur=0}}
    // water tank
    {const x=Math.min(230,W*.15)*.62,y=at(3000);if(y>-10&&y<H+130){g.fillStyle='#0c1d14';g.fillRect(x-24,y-34,5,34);g.fillRect(x+19,y-34,5,34);g.fillRect(x-30,y-88,60,56);g.beginPath();g.moveTo(x-36,y-86);g.lineTo(x,y-114);g.lineTo(x+36,y-86);g.fill();g.fillStyle='#1d4631';g.fillRect(x-30,y-66,60,3);g.fillRect(x-30,y-48,60,3)}}
    // airship
    {const y=at(3420),x=W*.68;if(y>-120&&y<H+120){g.fillStyle='#1a3b2a';g.beginPath();g.ellipse(x,y,118,34,0,0,7);g.fill();g.fillStyle='#2b5f43';g.beginPath();g.ellipse(x,y-6,104,20,0,0,7);g.fill();g.fillStyle='#1a3b2a';g.beginPath();g.moveTo(x-96,y);g.lineTo(x-142,y-34);g.lineTo(x-128,y);g.lineTo(x-142,y+34);g.fill();g.fillRect(x-28,y+32,56,13);g.fillStyle='#f0cf7a';for(let i=0;i<4;i++)g.fillRect(x-21+i*12,y+36,6,5)}}
    // moon
    {const y=H*.3+(cam-5000)*.35,x=W*.8;if(y>-90&&y<H+90&&cam>2400){g.fillStyle='#dff5d8';g.globalAlpha=Math.min(1,(cam-2400)/1200);g.beginPath();g.arc(x,y,46,0,7);g.fill();g.globalAlpha*=.18;g.fillStyle='#0a1710';for(const[a,b,r]of[[-14,-10,10],[12,8,14],[-8,20,6]]){g.beginPath();g.arc(x+a,y+b,r,0,7);g.fill()}g.globalAlpha=1}}
    // cloud banks
    for(let i=0;i<9;i++){const y=at(4350+i*95),x=((i*.37+.1)%1)*W*1.2-W*.1;if(y<-60||y>H+60)continue;g.fillStyle=i%2?'#1f4a37':'#17382a';for(const[a,b,r]of[[0,0,30],[38,-13,38],[84,-5,33],[126,4,24],[-32,6,20]]){g.beginPath();g.arc(x+a,y+b,r,0,7);g.fill()}g.fillRect(x-50,y+2,198,26);g.globalAlpha=1}
  }
  function patron(){
    const y=H*.42+(cam-TOP)*.42,x=W/2;if(y<-420)return;
    const r=Math.min(150,W*.3);
    g.save();g.translate(x,y);
    const gl=g.createRadialGradient(0,0,r*.2,0,0,r*3);gl.addColorStop(0,'rgba(112,248,193,.65)');gl.addColorStop(1,'rgba(112,248,193,0)');g.fillStyle=gl;g.fillRect(-r*3,-r*3,r*6,r*6);
    g.strokeStyle='#e5c46b';g.lineWidth=5;g.beginPath();g.arc(0,0,r,0,7);g.stroke();g.lineWidth=2;g.beginPath();g.arc(0,0,r*.86,0,7);g.stroke();
    g.fillStyle='#e5c46b';for(let i=0;i<24;i++){g.save();g.rotate(i*Math.PI/12);g.beginPath();g.moveTo(-5,-r-6);g.lineTo(5,-r-6);g.lineTo(0,-r-(i%2?22:44));g.fill();g.restore()}
    g.fillStyle='#0b1f15';g.beginPath();g.moveTo(0,-r*.74);g.lineTo(r*.42,0);g.lineTo(0,r*.74);g.lineTo(-r*.42,0);g.fill();
    g.strokeStyle='#70f8c1';g.lineWidth=4;g.stroke();
    g.fillStyle='#c9ffe6';g.beginPath();g.moveTo(-r*.27,0);g.quadraticCurveTo(0,-r*.24,r*.27,0);g.quadraticCurveTo(0,r*.24,-r*.27,0);g.fill();
    g.fillStyle='#0b1f15';g.beginPath();g.arc(0,0,r*.09,0,7);g.fill();
    g.restore();
  }
  function paint(){
    if(!W)return;const t=Math.min(1,cam/TOP);
    const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,ramp([[0,'#0a1710'],[.5,'#081411'],[.8,'#0a1a1c'],[1,'#0e3527']],t));sky.addColorStop(1,ramp([[0,'#1f5a3b'],[.35,'#17452f'],[.7,'#0f2c2a'],[1,'#0a1c1a']],t));
    g.fillStyle=sky;g.fillRect(0,0,W,H);
    // rays from the Patron, far above
    const ry=-H*.35+t*H*.77;g.fillStyle='#5fe69e';g.globalAlpha=.085;for(let i=0;i<40;i++){const a=i*Math.PI/20,b=a+Math.PI/42;g.beginPath();g.moveTo(W/2,ry);g.lineTo(W/2+Math.cos(a)*4000,ry+Math.sin(a)*4000);g.lineTo(W/2+Math.cos(b)*4000,ry+Math.sin(b)*4000);g.fill()}g.globalAlpha=1;
    if(t>.35){g.fillStyle='#d9ffe9';g.globalAlpha=Math.min(1,(t-.35)*2.4);for(let i=0;i<90;i++){const x=lit(3,i,1)*W,y=(lit(5,i,2)*H*1.6+cam*.05)%(H*1.6)-20,s=1+lit(7,i,3)*1.8;g.fillRect(x,y,s,s)}g.globalAlpha=1}
    patron();
    for(const b of far)draw1(b,H*.86+cam*.32,'#173d2a');
    for(const b of mid)draw1(b,H*.86+cam*.55,'#102c1e','#4f9a70',.16);
    landmarks();wall(-1);wall(1);
    for(const b of near)draw1(b,H*.86+cam,'#08130d','#f0cf7a',.2);
    const gy=at(0);if(gy<H){g.fillStyle='#060d09';g.fillRect(0,gy,W,H-gy);g.fillStyle='#1d4631';g.fillRect(0,gy,W,3)}
    if(lines){g.textBaseline='bottom';for(const l of lines){const y=at(l.y);if(y<-20||y>H+20)continue;const on=l.pass;g.globalAlpha=on?1:.75;g.strokeStyle=on?l.c:'#7fa08d';g.lineWidth=on?3:1.5;g.setLineDash(on?[]:[7,7]);g.beginPath();g.moveTo(W*.06,y);g.lineTo(W*.94,y);g.stroke();g.setLineDash([]);g.fillStyle=on?l.c:'#cfe0d5';g.font=`600 ${W<600?17:21}px VALVEOracle,"Goudy Bookletter 1911",serif`;g.textAlign='right';const s=`${l.n}  ${l.pay.toLocaleString('en-US')}`,w=g.measureText(s).width;g.fillStyle='#07120c';g.fillRect(W*.94-w-10,y-30,w+10,29);g.fillStyle=on?l.c:'#cfe0d5';g.fillText(s,W*.94-5,y-3);g.globalAlpha=1}}
    if(chip){const f=`600 ${W<600?24:32}px VALVEOracle,"Goudy Bookletter 1911",serif`;g.font=f;g.textAlign='center';g.textBaseline='middle';const w=g.measureText(chip).width+44,y=H*.86;g.shadowColor='#70f8c1';g.shadowBlur=30;g.fillStyle='#ffefd7';g.fillRect(W/2-w/2,y-28,w,56);g.shadowBlur=0;g.fillStyle='#0b1f15';g.fillText(chip,W/2,y+2)}
  }
  const dots=[...Array(26)].map(()=>({x:Math.random(),y:Math.random(),r:1.5+Math.random()*3,v:.2+Math.random()*.5,p:Math.random()*6}));
  let push=0,last=0,bits=[];
  function drift(now){
    if(!document.hidden&&now-last>32){last=now;q.clearRect(0,0,W,H);q.fillStyle='#a9ffdc';for(const d of dots){d.y-=(d.v+push*14)/H*1.6*(push<0?-1:1);if(d.y<-.03){d.y=1.03;d.x=Math.random()}q.globalAlpha=.25+.25*Math.sin(now/900+d.p);q.beginPath();q.arc(d.x*W+Math.sin(now/1700+d.p)*12,d.y*H,d.r,0,7);q.fill()}
      bits=bits.filter(b=>b.a>0);for(const b of bits){b.x+=b.u;b.y+=b.v;b.v+=.35;b.u*=.985;b.a-=.014;b.t+=.2;q.globalAlpha=Math.max(0,Math.min(1,b.a));q.fillStyle=b.c;q.save();q.translate(b.x,b.y);q.rotate(b.t);q.fillRect(-b.r,-b.r/2.4,b.r*2,b.r/1.2);q.restore()}}
    requestAnimationFrame(drift);
  }
  function size(){const k=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;for(const[c,x]of[[cv,g],[mo,q]]){c.width=W*k;c.height=H*k;x.setTransform(k,0,0,k,0,0)}paint()}
  addEventListener('resize',size);size();document.fonts?.ready.then(paint);if(!calm)requestAnimationFrame(drift);
  return{
    set(souls){cam=souls*PX;lines=chip=null;paint()},
    // soul shards thrown out from the badge, more of them for a rarer answer
    burst(x,y,c,n){if(calm)return;for(let i=0;i<n;i++){const a=Math.random()*6.3,s=4+Math.random()*13;bits.push({x,y,u:Math.cos(a)*s,v:Math.sin(a)*s-4,r:4+Math.random()*7,c:i%3?c:'#c9ffe6',a:1+Math.random()*.4,t:a})}},
    // climb from one total to the next past the six tier lines, then call done
    climb(from,pay,word,tiers,done,pass){
      const a=from*PX,b=(from+pay)*PX;cam=a;lines=tiers.map(t=>({...t,y:a+t.pay*PX,pass:false}));chip=word;
      if(calm){this.set(from+pay);return done()}
      const T=900+pay*1.3,t0=performance.now();let stop=false;
      const f=now=>{if(stop)return;const t=Math.min(1,(now-t0)/T),e=1-(1-t)**3;push=(1-t)*pay/1000;cam=a+(b-a)*e;lines.forEach((l,i)=>{if(!l.pass&&cam>=l.y-2){l.pass=true;pass?.(i)}});paint();if(t<1)requestAnimationFrame(f);else setTimeout(()=>{if(stop)return;push=0;lines=chip=null;paint();done()},260)};
      requestAnimationFrame(f);
      return()=>{stop=true;push=0}; // lets the page cut the climb short
    }};
})();
