{
const $=s=>document.querySelector(s),main=$('#main'),SECS=30,READY=2,N=7,MAX=7000;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),fmt=n=>n.toLocaleString('en-US');
// Rank for the whole climb. Most runs land near 3,000.
const RANKS=[[0,'Initiate','#b5794c'],[600,'Seeker','#e0609a'],[1100,'Acolyte','#8f9fe0'],[1600,'Sentinel','#95c763'],[2100,'Mystic','#ecb63c'],[2600,'Ritualist','#ff7379'],[3200,'Emissary','#c79bf5'],[3800,'Oracle','#d58467'],[4400,'Phantom','#bdbdbd'],[5000,'Ascendant','#e2b568'],[5800,'Eternus','#5ce9a9']];
const rankOf=t=>RANKS.findLast(r=>t>=r[0]);
const START=new Date(2026,11,24),today=()=>{const d=new Date();return Math.max(1,Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-START)/864e5)+1)};
const setFor=n=>DAYS[(n-1)%DAYS.length];
const read=()=>{try{return JSON.parse(localStorage.getItem('raresouls'))}catch{return null}},write=()=>{if(!S.practice)try{localStorage.setItem('raresouls',JSON.stringify(S))}catch{}};
// S = the run: day, prompts, answers, the answer being held, when the current clock runs out.
// An answer is [name id or -1, souls], plus the id of the answer that got it denied if that happened.
let S,tick;
const fresh=(day,set,practice)=>({day,set,practice,ans:[],ends:0,on:false,hold:-1});
const total=()=>S.ans.reduce((a,x)=>a+x[1],0);
const tint=q=>esc(q).replace(/\b(Weapon|Vitality|Spirit)(?= item)/g,'<span class="$1">$1</span>');
const dayName=()=>S.practice?'Practice':'Day '+S.day;
const promptAt=i=>PROMPTS[S.set[i]],tierAt=i=>S.ans[i][0]<0?null:TIERS[tier(S.ans[i][0],promptAt(i))];
const payOf=(id,p,denied)=>id<0?0:denied==null?points(id,p):points(id,p)/2;
let stopClimb;

// ---- one badge per tier
const BADGE=[
  '<path d="M14 34C14 18 22 10 32 10S50 18 50 34V40H14Z"/><path d="M10 38H54V44H10Z"/><path d="M20 46H44L40 56H24Z"/><path class="k" d="M20 28H29V34H20ZM35 28H44V34H35Z"/>',
  '<path d="M22 6H42L46 24H18Z"/><path d="M10 27H54L50 46H14Z"/><path d="M8 49H56V58H8Z"/><path class="k" d="M25 13H39L36 20H28ZM30 30H34V43H30Z"/>',
  '<path d="M18 8H46L54 20V32H10V20Z"/><path d="M12 35H22L17 47L20 58H10L7 46ZM42 35H52L57 46L54 58H44L47 47ZM27 35H37V50H27Z"/><path class="k" d="M22 17H42V24H22Z"/>',
  '<path d="M6 8L20 16H44L58 8L52 26L48 48L32 58L16 48L12 26Z"/><path class="k" d="M18 26L29 31L20 35ZM46 26L35 31L44 35ZM23 42H41L37 49H27Z"/>',
  '<path d="M32 2L36 14H28ZM32 62L28 50H36ZM2 32L14 28V36ZM62 32L50 36V28ZM11 11L22 17L17 22ZM53 11L47 22L42 17ZM11 53L17 42L22 47ZM53 53L42 47L47 42Z"/><path d="M12 32Q32 10 52 32Q32 54 12 32Z"/><circle class="k" cx="32" cy="32" r="9"/><circle cx="32" cy="32" r="4"/>'];
const DENY='<circle cx="32" cy="32" r="22"/><circle class="k" cx="32" cy="32" r="15"/><circle cx="32" cy="32" r="8"/><path class="k" d="M8 49L49 8L56 15L15 56Z"/><path d="M11 50L50 11L53 14L14 53Z"/>',RED='#ff7a5c';
const art=(svg,c,cls='')=>`<svg class="badge ${cls}" viewBox="0 0 64 64" style="fill:${c}" aria-hidden="true">${svg}</svg>`;
const badge=(t,cls)=>art(BADGE[TIERS.indexOf(t)],t.c,cls);

function show(html,cls){
  clearInterval(tick);stopClimb?.();stopClimb=null;document.body.className=cls;main.innerHTML=html;scrollTo(0,0);hud();
}
function hud(at=total()){
  $('#souls').textContent=fmt(at);$('#fill').style.transform=`translateY(${(1-at/MAX)*176}px)`;
  const n=S.ans.length,now=Math.min(N,/reveal|climb/.test(document.body.className)?n:n+1);
  $('#pips').innerHTML=S.set.map((_,i)=>`<i style="${i<n?`background:${S.ans[i][2]!=null?RED:tierAt(i)?.c||'#4a2a22'}`:''}"${i===now-1?' class="on"':''}></i>`).join('');
  $('#count').textContent=`${dayName()}, prompt ${now} of 7`;
}
function home(){
  const mid=S.ans.length,s=stats();Scene.set(total());
  show(`<h1>Rare Souls</h1><p class="lead">Name something in Deadlock that fits. The fewer players pick it, the more souls you get.</p>
  <button class="big" id="go">${mid?'Carry on from prompt '+(mid+1):'Start the climb'}</button>
  <p class="lead dim">Day ${S.day}${s.best?`. Your best is ${fmt(s.best)}`:''}</p>
  <div class="ladder">${TIERS.map(t=>`<div>${badge(t)}<b style="color:${t.c}">${t.n}</b><small>${t.r}</small><span>${fmt(t.pay)}</span></div>`).join('')}</div>`,'home');
  $('#go').onclick=ask;
}
function ask(){
  const p=promptAt(S.ans.length);
  Sound.wake();
  if(!S.on){S.on=true;S.hold=-1;S.ends=Date.now()+(SECS+READY)*1000;write()}
  Scene.set(total());
  show(`<section class="card"><h2>${tint(p[0])}</h2><p class="dim">${esc(p[1])}</p></section>
  <form><b id="sec"></b><input id="guess" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="Your answer"><button>Enter</button></form>
  <div id="clock"><i></i></div><p id="msg" role="status"></p><div id="held"></div>
  <div id="rungs">${[...TIERS].reverse().map(t=>`<div>${badge(t)}<b>${t.n}</b><small>${t.r}</small><em></em><span>${fmt(t.pay)}</span></div>`).join('')}</div>`,'play');
  const g=$('#guess'),m=$('#msg'),bar=$('#clock i'),rungs=[...$('#rungs').children].reverse();let offer=null,beep=6,hinted=false;g.focus({preventScroll:true});
  const say=(html,shake)=>{m.innerHTML=html;if(shake){m.className='';void m.offsetWidth;m.className='shake'}else m.className=''};
  // the answer in hand sits on its rung, and everything below it is out of reach
  const drawHeld=fresh=>{
    const h=S.hold,k=h<0?-1:tier(h,p);g.placeholder=h<0?`Type ${KIND[p[2]]}`:'Something rarer?';
    rungs.forEach((x,i)=>{x.className=i===k?'on'+(fresh?' new':''):i<k?'past':'';x.style.setProperty('--c',TIERS[i].c);x.querySelector('em').textContent=i===k?NAMES[h][0]:''});
    $('#held').innerHTML=h<0?'':`<button class="big" id="secure">Secure ${fmt(TIERS[k].pay)} souls</button><p>Or go for something rarer. If it lands no higher, you lose half.</p>`;
    if(h>=0)$('#secure').onclick=()=>finish(h);
  };
  const take=id=>{ // a real answer that fits
    offer=null;g.value='';const k=tier(id,p),h=S.hold;
    if(id===h){say(`You\u2019re already holding ${esc(NAMES[id][0])}.`,true);return}
    if(h>=0&&k<=tier(h,p))return finish(h,id);
    S.hold=id;write();
    if(k===4)return finish(id);
    Sound.tier(k);drawHeld(true);say('');g.focus({preventScroll:true});
    const b=rungs[k].getBoundingClientRect();Scene.burst(b.x+40,Math.min(b.y+20,innerHeight-60),TIERS[k].c,[6,16,34,60][k]);
  };
  // a name we filled in counts once it is confirmed, or if time runs out while nothing better is in hand
  g.oninput=()=>{if(offer&&g.value!==offer.name){offer=null;say('')}};
  $('form').onsubmit=e=>{e.preventDefault();
    if(offer&&g.value===offer.name)return take(offer.id);
    const typed=g.value,r=check(typed,p);
    if(r.ok)return take(r.id);
    if(r.fix!=null){offer={id:r.fix,name:NAMES[r.fix][0]};g.value=offer.name;Sound.fix();say(`<span>\u201c${esc(typed.trim())}\u201d filled in as <b>${esc(offer.name)}</b></span><small>Press Enter again to confirm, or keep typing.</small>`);return}
    if(r.msg)Sound.wrong();say(esc(r.msg),!!r.msg);g.select()};
  const step=()=>{const left=S.ends-Date.now(),wait=left>SECS*1000;
    bar.style.transform=`scaleX(${Math.min(1,Math.max(0,left)/SECS/1000)})`;$('#sec').textContent=Math.min(SECS,Math.max(0,Math.ceil(left/1000)));
    const n=Math.ceil(left/1000);if(n<beep&&n>0&&n<6){beep=n;Sound.tick(n<3)}
    document.body.classList.toggle('low',left<6000);document.body.classList.toggle('wait',wait);
    // stuck: point at the answer most players would give, which is only ever worth a Trooper
    if(!hinted&&left<14000&&S.hold<0&&!offer){hinted=true;const top=p[3].reduce((a,b)=>NAMES[b][3]>NAMES[a][3]?b:a);if(!m.textContent||!g.value)say(`<i>Stuck? A common answer starts with \u201c${esc(NAMES[top][0].slice(0,3))}\u201d.</i>`)}
    if(left<=0){if(S.hold>=0)return finish(S.hold);if(offer&&g.value===offer.name)return finish(offer.id);const r=check(g.value,p);finish(r.ok?r.id:r.sure?r.fix:-1)}};
  drawHeld();tick=setInterval(step,100);step();
}
// Ends the prompt. by = the answer that wasn't rarer, when going for more got the held one denied.
function finish(id,by){
  if(!S.on)return;
  const p=promptAt(S.ans.length),from=total(),pay=payOf(id,p,by);
  S.ans.push(by==null?[id,pay]:[id,pay,by]);S.on=false;S.hold=-1;write();
  if(!pay||by!=null)return reveal(true);
  Sound.secure();
  show('','climb');hud(from);
  const t0=performance.now(),count=setInterval(()=>{$('#souls').textContent=fmt(Math.round(from+pay*(1-(1-Math.min(1,(performance.now()-t0)/(450+pay*.75)))**3)))},40);
  const stop=Scene.climb(from,pay,NAMES[id][0],TIERS,()=>{clearInterval(count);stopClimb=null;reveal(true)},i=>Sound.pass(i));
  if(stop)stopClimb=()=>{clearInterval(count);stop()};
}
// How many matches a hero shows up in: 12 players a match, all picks from the same week
const MATCHES=NAMES.reduce((a,n)=>a+(n[1]==='hero'?n[3]:0),0)/12;
function fact(id,p){
  const n=NAMES[id],v=p[3],place=v.filter(x=>NAMES[x][3]>n[3]).length+1;
  if(n[1]==='item')return`${n[2]}, number ${place} of ${v.length} by how often it\u2019s bought`;
  const share=Math.round(n[3]/MATCHES*100),who=n[1]==='hero'?n[0]:n[2].replace(/'s .*/,'');
  return`${n[1]==='hero'?'':n[2]+'. '}${who} is in ${share}% of matches`;
}
// Every tier's answers, rarest first. few = only the first names of each, for the screen between prompts
const fits=(p,id,few)=>[...TIERS].reverse().map(k=>{let a=p[3].filter(q=>TIERS[tier(q,p)]===k).sort((x,y)=>(y===id)-(x===id)||NAMES[x][3]-NAMES[y][3]);const more=few?a.length-3:0;if(more>0)a=a.slice(0,3);
  return a.length?`<p class="fits">${badge(k)}<span><b style="color:${k.c}">${k.n}</b> ${a.map(q=>q===id?`<mark>${esc(NAMES[q][0])}</mark>`:esc(NAMES[q][0])).join(', ')}${more>0?` <i>and ${more} more</i>`:''}</span></p>`:''}).join('');
function reveal(fresh){
  const i=S.ans.length-1,p=promptAt(i),[id,pay,by]=S.ans[i],t=tierAt(i),last=S.ans.length===N,no=by!=null;
  Scene.set(total());
  show(`<section class="out">${no?`${art(DENY,RED,'pop')}<p class="tier" style="color:${RED}">Denied</p><p class="said">${esc(NAMES[by][0])} didn\u2019t land higher than ${esc(NAMES[id][0])}</p><p class="pay" style="color:${RED}">+${fmt(pay)} <small>souls, half of ${fmt(pay*2)}</small></p>`
    :t?`${badge(t,'pop')}<p class="tier" style="color:${t.c}">${t.n}</p><p class="said">${esc(NAMES[id][0])}</p>
    <p class="pay" style="color:${t.c}">+${fmt(pay)} <small>souls</small></p><p class="dim">${t.line} ${esc(fact(id,p))}.</p>`
    :`<p class="tier" style="color:${RED}">Unsecured</p><p class="said">No answer</p><p class="pay" style="color:#b9b6a0">+0 <small>souls</small></p><p class="dim">The clock beat you to it.</p>`}
  <button class="big" id="next">${last?'See your rank':'Next prompt'}</button></section>
  <section class="card also"><h3>${t&&!no&&tier(id,p)===4?'What you beat':'What you could have said'}</h3>${fits(p,id,true)}</section>`,'reveal');
  if(fresh){if(no)Sound.denied();else if(!t)Sound.late();else{const k=TIERS.indexOf(t),b=$('.out .badge').getBoundingClientRect();Sound.tier(k);Scene.burst(b.x+b.width/2,b.y+b.height/2,t.c,[8,22,45,90,180][k]);if(k>2)document.body.classList.add('huge')}}
  const n=$('#next');n.onclick=last?end:ask;setTimeout(()=>n.isConnected&&n.focus({preventScroll:true}),350);
}
// Day streak and best score, on this device only
const stats=()=>{try{return JSON.parse(localStorage.getItem('raresouls-stats'))||{}}catch{return{}}};
function keep(t){const s=stats();if(s.last!==S.day){s.streak=s.last===S.day-1?s.streak+1:1;s.last=S.day;s.record=s.best>0&&t>s.best;s.best=Math.max(s.best||0,t);try{localStorage.setItem('raresouls-stats',JSON.stringify(s))}catch{}}return s}
function shareText(){
  const t=total();
  return`Rare Souls ${dayName().toLowerCase()}\n${S.ans.map((a,i)=>a[2]!=null?'\u{1F6AB}':tierAt(i)?.e||'\u2B1B').join('')}\n${fmt(t)} / 7,000 souls, ${rankOf(t)[1]}${/github\.io$/.test(location.hostname)?'\n'+location.origin+location.pathname:''}`;
}
function end(){
  const t=total(),[,r,c]=rankOf(t),s=S.practice?null:keep(t);Scene.set(t);if(document.body.classList.contains('reveal'))Sound.end();
  if(!S.practice)try{const d=new Date();localStorage.setItem('daily-done-rare-souls',`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`)}catch{}
  show(`<section class="card end"><p class="dim">${S.practice?'Practice climb':'Day '+S.day}</p><p class="score">${fmt(t)}<small> of 7,000 souls</small></p><p class="rank" style="color:${c}">${r}</p>${s?`<p>${s.record?'New best. ':`Your best is ${fmt(s.best)}. `}${s.streak>1?s.streak+' days in a row.':''}</p>`:''}
  <div class="row"><button class="big" id="copy">Copy result</button><button class="big alt" id="prac">Endless climb</button>${S.practice?'<button class="big alt" id="back">Back to today</button>':''}</div><p class="dim" id="wait"></p></section>
  <section class="card"><h2>Your climb</h2><div class="log">${[...TIERS].reverse().map(x=>`<u style="bottom:${x.pay/10}%"><span>${x.n}</span></u>`).join('')}${S.ans.map((a,i)=>{const x=tierAt(i);return`<div style="left:${22+i*11.6}%;height:${a[1]/10}%;${x?`background:${a[2]!=null?RED:x.c}`:''}">${x?a[2]!=null?art(DENY,RED):badge(x):''}<span>${i+1}</span></div>`}).join('')}</div></section>
  <section class="card"><h2>Every answer</h2><p class="dim">Tap a prompt to see what else fit.</p>
  ${S.set.map((_,i)=>{const p=promptAt(i),[id,pay,by]=S.ans[i],x=tierAt(i);return`<details><summary><span>${tint(p[0])}</span><b>${id<0?'No answer':esc(NAMES[id][0])}${by!=null?', denied':''}</b><em style="${x?`color:${by!=null?RED:x.c}`:''}">${fmt(pay)}</em></summary>${fits(p,id)}</details>`}).join('')}</section>`,'done');
  $('#copy').onclick=async e=>{try{await navigator.clipboard.writeText(shareText());e.target.textContent='Copied'}catch{$('#wait').textContent=shareText()}};
  $('#prac').onclick=()=>{ // never spoils the next few days
    const n=today(),skip=new Set([0,1,2,3,4].flatMap(k=>setFor(n+k))),pool=[...new Set(DAYS.slice(1).flat())].filter(i=>!skip.has(i)),set=[];
    while(set.length<N)set.push(...pool.splice(Math.floor(Math.random()*pool.length),1));
    S=fresh(0,set,true);ask()};
  if(S.practice)$('#back').onclick=load;
  const w=()=>{const d=new Date(),m=Math.ceil((new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d)/6e4);$('#wait').textContent=`Next climb in ${Math.floor(m/60)}h ${m%60}m`};
  if(!S.practice){w();tick=setInterval(w,30000)}
}
function load(){
  const old=read(),n=today();
  S=old&&old.day===n&&Array.isArray(old.ans)&&old.set?.join()===setFor(n).join()?old:fresh(n,setFor(n),false);
  S.hold??=-1;S.ans=S.ans.map(([id,,by],i)=>by==null?[id,payOf(id,promptAt(i))]:[id,payOf(id,promptAt(i),by),by]); // runs saved before the tiers get today's scoring
  route();
}
function route(){if(S.ans.length>=N)end();else if(S.on)ask();else home()}
addEventListener('pointerdown',e=>{if(document.body.className==='climb'&&stopClimb&&!e.target.closest('header')){stopClimb();stopClimb=null;reveal(true)}});
const mute=$('#mute'),muted=()=>{mute.textContent=Sound.on?'Sound on':'Sound off';mute.setAttribute('aria-pressed',Sound.on)};mute.onclick=()=>{Sound.toggle();muted()};muted();
const info=$('#info');$('#how').onclick=()=>{info.showModal();info.scrollTop=0};$('#shut').onclick=()=>info.close();
$('#tiers').innerHTML=TIERS.map(t=>`<li>${badge(t)}<b style="color:${t.c}">${t.n}</b><small>${t.r}</small><span>${fmt(t.pay)}</span></li>`).join('');
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S,typed:$('#guess')?.value||''}));
const boot=d=>{if(d?.S?.set&&(d.S.practice||d.S.day===today()&&d.S.set.join()===setFor(d.S.day).join())){S=d.S;route();if(d.typed&&$('#guess'))$('#guess').value=d.typed}else load()};
if(hot?.ready)hot.ready(boot);else boot(hot?.data);
}
