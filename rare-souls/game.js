{
const $=s=>document.querySelector(s),main=$('#main'),SECS=25,READY=3,N=7,MAX=7000;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),fmt=n=>n.toLocaleString('en-US');
// Rank for the whole climb. Most runs land near 2,000, so the steps are tighter at the bottom.
const RANKS=[[0,'Initiate','#b5794c'],[500,'Seeker','#e0609a'],[900,'Acolyte','#8f9fe0'],[1300,'Sentinel','#95c763'],[1700,'Mystic','#ecb63c'],[2150,'Ritualist','#ff7379'],[2600,'Emissary','#c79bf5'],[3100,'Oracle','#d58467'],[3600,'Phantom','#bdbdbd'],[4100,'Ascendant','#e2b568'],[4700,'Eternus','#5ce9a9']];
const rankOf=t=>RANKS.findLast(r=>t>=r[0]);
const START=new Date(2026,11,24),today=()=>{const d=new Date();return Math.max(1,Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-START)/864e5)+1)};
const setFor=n=>DAYS[(n-1)%DAYS.length];
const read=()=>{try{return JSON.parse(localStorage.getItem('raresouls'))}catch{return null}},write=()=>{if(!S.practice)try{localStorage.setItem('raresouls',JSON.stringify(S))}catch{}};
// S = the run: day, prompts, answers [name id or -1, souls], when the current clock runs out
let S,tick;
const fresh=(day,set,practice)=>({day,set,practice,ans:[],ends:0,on:false});
const total=()=>S.ans.reduce((a,x)=>a+x[1],0);
const tint=q=>esc(q).replace(/\b(Weapon|Vitality|Spirit)(?= item)/g,'<span class="$1">$1</span>');
const dayName=()=>S.practice?'Practice':'Day '+S.day;
const promptAt=i=>PROMPTS[S.set[i]],tierAt=i=>S.ans[i][0]<0?null:TIERS[tier(S.ans[i][0],promptAt(i))];
let stopClimb;

// ---- one badge per tier
const BADGE=[
  '<path d="M14 34C14 18 22 10 32 10S50 18 50 34V40H14Z"/><path d="M10 38H54V44H10Z"/><path d="M20 46H44L40 56H24Z"/><path class="k" d="M20 28H29V34H20ZM35 28H44V34H35Z"/>',
  '<circle cx="32" cy="32" r="22"/><circle class="k" cx="32" cy="32" r="15"/><circle cx="32" cy="32" r="8"/><path class="k" d="M8 49L49 8L56 15L15 56Z"/><path d="M11 50L50 11L53 14L14 53Z"/>',
  '<path d="M22 6H42L46 24H18Z"/><path d="M10 27H54L50 46H14Z"/><path d="M8 49H56V58H8Z"/><path class="k" d="M25 13H39L36 20H28ZM30 30H34V43H30Z"/>',
  '<path d="M18 8H46L54 20V32H10V20Z"/><path d="M12 35H22L17 47L20 58H10L7 46ZM42 35H52L57 46L54 58H44L47 47ZM27 35H37V50H27Z"/><path class="k" d="M22 17H42V24H22Z"/>',
  '<path d="M6 8L20 16H44L58 8L52 26L48 48L32 58L16 48L12 26Z"/><path class="k" d="M18 26L29 31L20 35ZM46 26L35 31L44 35ZM23 42H41L37 49H27Z"/>',
  '<path d="M32 2L36 14H28ZM32 62L28 50H36ZM2 32L14 28V36ZM62 32L50 36V28ZM11 11L22 17L17 22ZM53 11L47 22L42 17ZM11 53L17 42L22 47ZM53 53L42 47L47 42Z"/><path d="M12 32Q32 10 52 32Q32 54 12 32Z"/><circle class="k" cx="32" cy="32" r="9"/><circle cx="32" cy="32" r="4"/>'];
const badge=(t,cls='')=>`<svg class="badge ${cls}" viewBox="0 0 64 64" style="fill:${t.c}" aria-hidden="true">${BADGE[TIERS.indexOf(t)]}</svg>`;

function show(html,cls){
  clearInterval(tick);stopClimb?.();stopClimb=null;document.body.className=cls;main.innerHTML=html;scrollTo(0,0);hud();
}
function hud(at=total()){
  $('#souls').textContent=fmt(at);$('#fill').style.transform=`translateY(${(1-at/MAX)*176}px)`;
  const n=S.ans.length,now=Math.min(N,/reveal|climb/.test(document.body.className)?n:n+1);
  $('#pips').innerHTML=S.set.map((_,i)=>`<i style="${i<n?`background:${tierAt(i)?.c||'#4a2a22'}`:''}"${i===now-1?' class="on"':''}></i>`).join('');
  $('#count').textContent=`${dayName()}, prompt ${now} of 7`;
}
function home(){
  const mid=S.ans.length;Scene.set(total());
  show(`<h1>Rare Souls</h1><p class="lead">7 Deadlock prompts, 25 seconds each. Rarer answers climb higher.</p>
  <button class="big" id="go">${mid?'Carry on from prompt '+(mid+1):'Start the climb'}</button>
  <p class="lead dim">Day ${S.day}</p>
  <div class="ladder">${TIERS.map(t=>`<div>${badge(t)}<b style="color:${t.c}">${t.n}</b><span>${fmt(t.pay)}</span></div>`).join('')}</div>`,'home');
  $('#go').onclick=ask;
}
function ask(){
  const p=promptAt(S.ans.length);
  Sound.wake();
  if(!S.on){S.on=true;S.ends=Date.now()+(SECS+READY)*1000;write()}
  Scene.set(total());
  show(`<section class="card"><h2>${tint(p[0])}</h2><p class="dim">${esc(p[1])}</p></section>
  <form><b id="sec"></b><input id="guess" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Type ${KIND[p[2]]}" aria-label="Your answer"><button>Lock in</button></form>
  <div id="clock"><i></i></div><p id="msg" role="status"></p>`,'play');
  const g=$('#guess'),m=$('#msg'),bar=$('#clock i');let offer=null,beep=6;g.focus({preventScroll:true});
  const say=(html,shake)=>{m.innerHTML=html;if(shake){m.className='';void m.offsetWidth;m.className='shake'}else m.className=''};
  // a name we filled in counts once it is confirmed, or if time runs out while it stands in the box
  g.oninput=()=>{if(offer&&g.value!==offer.name){offer=null;say('')}};
  $('form').onsubmit=e=>{e.preventDefault();
    if(offer&&g.value===offer.name)return lock(offer.id);
    const typed=g.value,r=check(typed,p);
    if(r.ok)return lock(r.id);
    if(r.fix!=null){offer={id:r.fix,name:NAMES[r.fix][0]};g.value=offer.name;Sound.fix();say(`<span>\u201c${esc(typed.trim())}\u201d filled in as <b>${esc(offer.name)}</b></span><small>Press Lock in again to confirm, or keep typing.</small>`);return}
    if(r.msg)Sound.wrong();say(esc(r.msg),!!r.msg);g.select()};
  const step=()=>{const left=S.ends-Date.now(),wait=left>SECS*1000;
    bar.style.transform=`scaleX(${Math.min(1,Math.max(0,left)/SECS/1000)})`;$('#sec').textContent=Math.min(SECS,Math.max(0,Math.ceil(left/1000)));
    const n=Math.ceil(left/1000);if(n<beep&&n>0&&n<6){beep=n;Sound.tick(n<3)}
    document.body.classList.toggle('low',left<6000);document.body.classList.toggle('wait',wait);
    if(wait&&!m.textContent)m.innerHTML=`<i class="soon">The clock starts in ${Math.ceil(left/1000)-SECS}</i>`;else if(m.querySelector('.soon'))m.innerHTML=wait?`<i class="soon">The clock starts in ${Math.ceil(left/1000)-SECS}</i>`:'';
    if(left<=0){if(offer&&g.value===offer.name)return lock(offer.id);const r=check(g.value,p);lock(r.ok?r.id:r.sure?r.fix:-1)}};
  tick=setInterval(step,100);step();
}
function lock(id){
  if(!S.on)return;
  const p=promptAt(S.ans.length),from=total(),pay=id<0?0:points(id,p);
  S.ans.push([id,pay]);S.on=false;write();
  if(!pay)return reveal(true);
  Sound.lock();
  show('','climb');hud(from);
  const t0=performance.now(),count=setInterval(()=>{$('#souls').textContent=fmt(Math.round(from+pay*(1-(1-Math.min(1,(performance.now()-t0)/(900+pay*1.3)))**3)))},40);
  const stop=Scene.climb(from,pay,NAMES[id][0],TIERS,()=>{clearInterval(count);stopClimb=null;reveal(true)},i=>Sound.pass(i));
  if(stop)stopClimb=()=>{clearInterval(count);stop()};
}
function reveal(fresh){
  const i=S.ans.length-1,p=promptAt(i),[id,pay]=S.ans[i],v=p[3],t=tierAt(i),last=S.ans.length===N;
  Scene.set(total());
  const place=id<0?0:v.filter(x=>NAMES[x][3]>NAMES[id][3]).length+1;
  show(`<section class="out">${t?`${badge(t,'pop')}<p class="tier" style="color:${t.c}">${t.n}</p><p class="said">${esc(NAMES[id][0])}</p>
    <p class="pay" style="color:${t.c}">+${fmt(pay)} <small>souls</small></p><p class="dim">${t.line}</p><p class="dim small">Number ${place} of ${v.length} in popularity${NAMES[id][1]==='hero'?'':'. '+esc(NAMES[id][2])}</p>`
    :`<p class="tier" style="color:#ff7a5c">Unsecured</p><p class="said">No answer</p><p class="pay" style="color:#b9b6a0">+0 <small>souls</small></p><p class="dim">The clock beat you to it.</p>`}
  <button class="big" id="next">${last?'See your rank':'Keep climbing'}</button></section>`,'reveal');
  if(fresh){if(!t)Sound.late();else{const k=TIERS.indexOf(t),b=$('.out .badge').getBoundingClientRect();Sound.tier(k);if(k!==1)Scene.burst(b.x+b.width/2,b.y+b.height/2,t.c,[8,0,22,45,90,180][k]);if(k>3)document.body.classList.add('huge')}}
  const n=$('#next');n.onclick=last?end:ask;setTimeout(()=>n.isConnected&&n.focus({preventScroll:true}),350);
}
function shareText(){
  const t=total();
  return`Rare Souls ${dayName().toLowerCase()}\n${S.ans.map((_,i)=>tierAt(i)?.e||'\u2B1B').join('')}\n${fmt(t)} / 7,000 souls, ${rankOf(t)[1]}`;
}
function end(){
  const t=total(),[,r,c]=rankOf(t);Scene.set(t);if(document.body.classList.contains('reveal'))Sound.end();
  if(!S.practice)try{const d=new Date();localStorage.setItem('daily-done-rare-souls',`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`)}catch{}
  show(`<section class="card end"><p class="dim">${S.practice?'Practice climb':'Day '+S.day}</p><p class="score">${fmt(t)}<small> of 7,000 souls</small></p><p class="rank" style="color:${c}">${r}</p>
  <div class="row"><button class="big" id="copy">Copy result</button><button class="big alt" id="prac">Endless climb</button>${S.practice?'<button class="big alt" id="back">Back to today</button>':''}</div><p class="dim" id="wait"></p></section>
  <section class="card"><h2>Your climb</h2><div class="log">${[...TIERS].reverse().filter(x=>x.pay!==150).map(x=>`<u style="bottom:${x.pay/10}%"><span>${x.n}</span></u>`).join('')}${S.ans.map((a,i)=>{const x=tierAt(i);return`<div style="left:${22+i*11.6}%;height:${a[1]/10}%;${x?`background:${x.c}`:''}">${x?badge(x):''}<span>${i+1}</span></div>`}).join('')}</div></section>
  <section class="card"><h2>Every answer</h2><p class="dim">Tap a prompt to see what else fit.</p>
  ${S.set.map((_,i)=>{const p=promptAt(i),[id,pay]=S.ans[i],x=tierAt(i);return`<details><summary><span>${tint(p[0])}</span><b>${id<0?'No answer':esc(NAMES[id][0])}</b><em style="${x?`color:${x.c}`:''}">${fmt(pay)}</em></summary>${[...TIERS].reverse().map(k=>{const a=p[3].filter(q=>TIERS[tier(q,p)]===k);return a.length?`<p class="fits">${badge(k)}<span><b style="color:${k.c}">${k.n}</b> ${a.map(q=>q===id?`<mark>${esc(NAMES[q][0])}</mark>`:esc(NAMES[q][0])).join(', ')}</span></p>`:''}).join('')}</details>`}).join('')}</section>`,'done');
  $('#copy').onclick=async e=>{try{await navigator.clipboard.writeText(shareText());e.target.textContent='Copied'}catch{$('#wait').textContent=shareText()}};
  $('#prac').onclick=()=>{ // never spoils the next few days
    const n=today(),skip=new Set([0,1,2,3,4].flatMap(k=>setFor(n+k))),pool=PROMPTS.map((_,i)=>i).filter(i=>!skip.has(i)),set=[];
    while(set.length<N)set.push(...pool.splice(Math.floor(Math.random()*pool.length),1));
    S=fresh(0,set,true);ask()};
  if(S.practice)$('#back').onclick=load;
  const w=()=>{const d=new Date(),m=Math.ceil((new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d)/6e4);$('#wait').textContent=`Next climb in ${Math.floor(m/60)}h ${m%60}m`};
  if(!S.practice){w();tick=setInterval(w,30000)}
}
function load(){
  const old=read(),n=today();
  S=old&&old.day===n&&Array.isArray(old.ans)&&old.set?.join()===setFor(n).join()?old:fresh(n,setFor(n),false);
  S.ans=S.ans.map(([id],i)=>[id,id<0?0:points(id,promptAt(i))]); // runs saved before the tiers get today's scoring
  route();
}
function route(){if(S.ans.length>=N)end();else if(S.on)ask();else home()}
const mute=$('#mute'),muted=()=>{mute.textContent=Sound.on?'Sound on':'Sound off';mute.setAttribute('aria-pressed',Sound.on)};mute.onclick=()=>{Sound.toggle();muted()};muted();
const info=$('#info');$('#how').onclick=()=>{info.showModal();info.scrollTop=0};$('#shut').onclick=()=>info.close();
$('#tiers').innerHTML=TIERS.map(t=>`<li>${badge(t)}<b style="color:${t.c}">${t.n}</b><span>${fmt(t.pay)}</span></li>`).join('');
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S,typed:$('#guess')?.value||''}));
const boot=d=>{if(d?.S?.set&&(d.S.practice||d.S.day===today()&&d.S.set.join()===setFor(d.S.day).join())){S=d.S;route();if(d.typed&&$('#guess'))$('#guess').value=d.typed}else load()};
if(hot?.ready)hot.ready(boot);else boot(hot?.data);
}
