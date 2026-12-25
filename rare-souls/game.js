{
const $=s=>document.querySelector(s),main=$('#main'),SECS=25,N=7,MAX=7000;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),fmt=n=>n.toLocaleString('en-US');
const RANKS=[['Initiate','#b5794c'],['Seeker','#e0609a'],['Acolyte','#8f9fe0'],['Sentinel','#95c763'],['Mystic','#ecb63c'],['Ritualist','#ff7379'],['Emissary','#c79bf5'],['Oracle','#d58467'],['Phantom','#bdbdbd'],['Ascendant','#e2b568'],['Eternus','#5ce9a9']];
const rankOf=t=>RANKS[Math.min(10,Math.floor(t/MAX*11))];
const START=new Date(2026,11,24),today=()=>{const d=new Date();return Math.max(1,Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-START)/864e5)+1)};
const setFor=n=>DAYS[(n-1)%DAYS.length];
const read=()=>{try{return JSON.parse(localStorage.getItem('raresouls'))}catch{return null}},write=()=>{if(!S.practice)try{localStorage.setItem('raresouls',JSON.stringify(S))}catch{}};
// S = the run: day, prompts, answers [name id or -1, souls], when the current clock runs out
let S,tick;
const fresh=(day,set,practice)=>({day,set,practice,ans:[],ends:0,on:false});
const total=()=>S.ans.reduce((a,x)=>a+x[1],0);
const tint=q=>esc(q).replace(/\b(Weapon|Vitality|Spirit)(?= item)/g,'<span class="$1">$1</span>');
const dayName=()=>S.practice?'Practice':'Day '+S.day;

function show(html,cls){clearInterval(tick);document.body.className=cls;main.innerHTML=html;fill();$('#top').textContent=cls==='home'?'':`${dayName()} \u00b7 ${fmt(total())} souls`}
function home(){
  const mid=S.ans.length;
  show(`<h1>Rare Souls</h1><p class="c">Seven Deadlock prompts, 25 seconds each. The fewer players pick your answer, the more souls it pays.</p>
  <button class="big" id="go">${mid?'Carry on from prompt '+(mid+1):'Play day '+S.day}</button>`,'home');
  $('#go').onclick=ask;
}
function steps(){return'<div id="steps" aria-label="Prompt '+Math.min(N,S.ans.length+1)+' of 7">'+S.set.map((_,i)=>`<i${i<S.ans.length?` style="background:${S.ans[i][1]?'var(--soul)':'var(--red)'}"`:i===S.ans.length?' class="on"':''}></i>`).join('')+'</div>'}
function ask(){
  const p=PROMPTS[S.set[S.ans.length]];
  if(!S.on){S.on=true;S.ends=Date.now()+SECS*1000;write()}
  show(`${steps()}<h2>${tint(p[0])}</h2><p class="dim">${esc(p[1])}</p>
  <div id="clock"><i></i></div>
  <form><input id="guess" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Type ${KIND[p[2]]}" aria-label="Your answer"><button>Lock in</button></form><p id="msg" role="status"></p>`,'play');
  const g=$('#guess'),m=$('#msg'),bar=$('#clock i');g.focus({preventScroll:true});
  $('form').onsubmit=e=>{e.preventDefault();if(Date.now()>=S.ends)return lock(-1);const r=check(g.value,p);if(r.ok)return lock(r.id);m.textContent=r.msg;if(r.msg){m.className='';void m.offsetWidth;m.className='shake'}g.select()};
  const step=()=>{const left=S.ends-Date.now();bar.style.transform=`scaleX(${Math.max(0,left)/SECS/1000})`;$('#clock').className=left<6000?'low':'';if(left<=0)late()};
  const late=()=>{const r=check(g.value,p);lock(r.ok?r.id:-1)}; // a right answer still in the box when time runs out counts
  tick=setInterval(step,100);step();
}
function lock(id){
  if(!S.on)return;
  const p=PROMPTS[S.set[S.ans.length]];
  S.ans.push([id,id<0?0:points(id,p)]);S.on=false;write();reveal(true);
}
function reveal(first){
  const i=S.ans.length-1,p=PROMPTS[S.set[i]],[id,pay]=S.ans[i],v=p[3],best=v.filter(x=>points(x,p)===1000).map(x=>NAMES[x][0]),last=S.ans.length===N;
  const word=pay>=950?'Almost nobody picks it':pay>=750?'Very rare':pay>=500?'Rare':pay>=250?'Fairly common':'Everybody picks it';
  show(`${steps()}<p class="dim">${tint(p[0])}</p>
  <h2>${id<0?'Out of time':esc(NAMES[id][0])}</h2>${id<0||NAMES[id][1]==='hero'?'':`<p class="dim">${esc(NAMES[id][2])}</p>`}
  <p class="pay">${id<0?'0':'+'+fmt(pay)} <small>souls</small></p>
  ${id<0?'':`<div class="bar" role="img" aria-label="${word}"><i style="left:${Math.min(99,Math.max(1,(pay-100)/9))}%"></i></div><div class="ends"><span>Picked most</span><b>${word}</b><span>Picked least</span></div>`}
  <p>${pay===1000?'You found the rarest answer.':`The rarest ${best.length>1?'answers were':'answer was'} <b>${esc(best.slice(0,4).join(', '))}</b>.`} ${v.length} answers fit.</p>
  <button class="big" id="next">${last?'See your rank':'Next prompt'}</button>`,'play');
  if(first&&pay)souls(pay);
  const n=$('#next');n.onclick=last?end:ask;setTimeout(()=>n.isConnected&&n.focus({preventScroll:true}),350);
}
function shareText(){
  const t=total(),sq=S.ans.map(a=>a[1]>=950?'\u{1F48E}':a[1]>=600?'\u{1F7E9}':a[1]>=300?'\u{1F7E8}':a[1]?'\u{1F7E7}':'\u2B1B').join('');
  return`Rare Souls ${dayName().toLowerCase()}: ${fmt(t)} / 7,000\n${sq}\nRank: ${rankOf(t)[0]}`;
}
function end(){
  const t=total(),[r,c]=rankOf(t);
  show(`<p class="c dim">${S.practice?'Practice run':'Day '+S.day}</p><p class="rank c" style="color:${c}">${r}</p><p class="c" style="font-size:22px">${fmt(t)} of 7,000 souls</p>
  <div class="row"><button class="big" id="copy">Copy result</button><button class="big alt" id="prac">Practice run</button>${S.practice?'<button class="big alt" id="back">Back to today</button>':''}</div>
  <p class="c dim" id="wait" style="margin:16px 0 22px"></p>
  <h2>Every answer that counted</h2><p class="dim">Open a prompt to see the full list and what each one paid.</p>
  ${S.set.map((q,i)=>{const p=PROMPTS[q],[id,pay]=S.ans[i];return`<details><summary><span>${tint(p[0])}</span><b>${id<0?'No answer':esc(NAMES[id][0])}</b><em>${fmt(pay)}</em></summary><ol>${[...p[3]].sort((a,b)=>points(b,p)-points(a,p)).map(x=>`<li${x===id?' class="me"':''}><span>${esc(NAMES[x][0])}</span><span>${fmt(points(x,p))}</span></li>`).join('')}</ol></details>`}).join('')}`,'done');
  $('#copy').onclick=async e=>{try{await navigator.clipboard.writeText(shareText());e.target.textContent='Copied'}catch{$('#wait').textContent=shareText()}};
  $('#prac').onclick=()=>{ // never spoils the next few days
    const n=today(),skip=new Set([0,1,2,3,4].flatMap(k=>setFor(n+k))),pool=PROMPTS.map((_,i)=>i).filter(i=>!skip.has(i)),set=[];
    while(set.length<N)set.push(...pool.splice(Math.floor(Math.random()*pool.length),1));
    S=fresh(0,set,true);ask()};
  if(S.practice)$('#back').onclick=load;
  const w=()=>{const d=new Date(),m=Math.ceil((new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d)/6e4);$('#wait').textContent=`Next set in ${Math.floor(m/60)}h ${m%60}m`};
  if(!S.practice){w();tick=setInterval(w,30000)}
}
function load(){
  const old=read(),n=today();
  S=old&&old.day===n&&Array.isArray(old.ans)&&old.set?.join()===setFor(n).join()?old:fresh(n,setFor(n),false);
  route();
}
function route(){if(S.ans.length>=N)end();else if(S.on)ask();else home()}

// ---- the picture: a city at night and the urn that fills with your souls
function draw(){
  let r=7;const rnd=()=>(r=r*16807%2147483647)/2147483647;
  const rays=[...Array(25)].map((_,i)=>{const a=Math.PI*(i/24),b=a+Math.PI/50,f=(x,d)=>`${600-Math.cos(x)*d} ${430-Math.sin(x)*d}`;return`<path d="M600 430L${f(a,3000)}L${f(b,3000)}Z"/>`}).join('');
  const tower=(x,w,h,top)=>{ // setback skyscraper, base first
    let s='',y=560,ww=w,hh=h;for(let k=0;k<3;k++){const part=k===0?.6:.2;s+=`M${x+(w-ww)/2} ${y}h${ww}v${-hh*part}h${-ww}Z`;y-=hh*part;ww*=.68}
    return s+(top?`M${x+w/2-3} ${y}h6v-46h-6Z`:'')};
  const row=(n,lo,hi,w0,w1,c,lit)=>{let x=-1900,s='',w='';while(x<3100){const ww=w0+rnd()*(w1-w0),h=(lo+rnd()*(hi-lo))*(1-.45*Math.exp(-(((x+ww/2-600)/190)**2)));s+=tower(x,ww,h,rnd()>.55);
      if(lit)for(let wy=560-h*.56;wy<540;wy+=19)for(let wx=x+9;wx<x+ww-10;wx+=14)if(rnd()<.24)w+=`M${wx.toFixed(0)} ${wy.toFixed(0)}h5v9h-5Z`;x+=ww+2+rnd()*8}
    return`<path fill="${c}" d="${s}"/>${lit?`<path fill="${lit}" d="${w}"/>`:''}`};
  const urn='M548 262C500 286 490 338 520 384C536 408 556 420 562 436H638C644 420 664 408 680 384C710 338 700 286 652 262Z';
  $('#art').innerHTML=`<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0a1710"/><stop offset="1" stop-color="#1f5a3b"/></linearGradient>
  <radialGradient id="glow"><stop stop-color="#70f8c1" stop-opacity=".62"/><stop offset="1" stop-color="#70f8c1" stop-opacity="0"/></radialGradient>
  <linearGradient id="metal"><stop stop-color="#6b5423"/><stop offset=".35" stop-color="#e5c46b"/><stop offset=".62" stop-color="#a97f35"/><stop offset="1" stop-color="#3f3014"/></linearGradient>
  <linearGradient id="soul" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c9ffe6"/><stop offset=".25" stop-color="#70f8c1"/><stop offset="1" stop-color="#1f8a5c"/></linearGradient>
  <clipPath id="in"><path d="${urn}"/></clipPath></defs>
  <rect x="-1900" width="5000" height="560" fill="url(#sky)"/><g fill="#5fe69e" opacity=".1">${rays}</g>
  ${row(0,210,400,60,110,'#1c4a33')}${row(0,130,300,70,130,'#12301f','#8fd9a4')}
  <circle cx="600" cy="340" r="250" fill="url(#glow)"/>
  ${row(0,40,120,90,170,'#0a1710','#f0cf7a')}
  <path fill="#07100b" d="M440 560V520H470V494H500V470H700V494H730V520H760V560Z"/><path fill="#2b7047" d="M500 470H700V475H500ZM470 494H500V498H470ZM700 494H730V498H700ZM440 520H470V524H440ZM730 520H760V524H730Z"/>
  <path fill="none" stroke="url(#metal)" stroke-width="13" d="M524 290C462 268 452 352 514 368M676 290C738 268 748 352 686 368"/>
  <path fill="#0c1b13" d="${urn}"/><g clip-path="url(#in)"><g id="fill"><path fill="url(#soul)" d="M470 262Q502 252 535 262T600 262T665 262T730 262V640H470Z"/></g><path fill="#fff" opacity=".14" d="M520 270C498 310 504 356 534 396L546 392C520 352 516 312 540 268Z"/></g>
  <path fill="none" stroke="url(#metal)" stroke-width="10" d="${urn}"/>
  <path fill="url(#metal)" d="M534 246H666L656 266H544ZM552 436H648L668 470H532ZM556 228H644V246H556Z"/><path fill="#ffe9a8" d="M534 246H666V249H534ZM552 436H648V439H552Z"/>
  <path fill="none" stroke="url(#metal)" stroke-width="5" d="M600 300V398M600 300L560 340L600 398L640 340Z"/><g id="fly"></g>`;
}
function fill(){const y=(1-total()/MAX)*176;$('#fill').style.transform=`translateY(${y}px)`}
function souls(pay){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const k=3+Math.round(pay/90);$('#fly').innerHTML=[...Array(k)].map((_,i)=>{const a=Math.random()*Math.PI,d=230+Math.random()*260,x=600-Math.cos(a)*d,y=230-Math.sin(a)*d*.45;return`<circle class="rise" cx="${x}" cy="${y}" r="${5+Math.random()*7}" fill="#a9ffdc" style="--x:${600-x}px;--y:${236-y}px;animation-delay:${i*45}ms"/>`}).join('');
  setTimeout(()=>{$('#fly').innerHTML=''},2200);
}
const info=$('#info');$('#how').onclick=()=>{info.showModal();info.scrollTop=0};$('#shut').onclick=()=>info.close();
const fit=()=>{const b=$('#scene'),w=560*b.clientWidth/b.clientHeight;if(w)$('#art').setAttribute('viewBox',`${600-w/2} 0 ${w} 560`)};
draw();fit();new ResizeObserver(fit).observe($('#scene')); // the urn always fits, however wide the window
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S,typed:$('#guess')?.value||''}));
const boot=d=>{if(d?.S?.set&&(d.S.practice||d.S.day===today())){S=d.S;route();if(d.typed&&$('#guess'))$('#guess').value=d.typed}else load()};
if(hot?.ready)hot.ready(boot);else boot(hot?.data);
}
