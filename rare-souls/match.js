// Turns what someone typed into one real Deadlock name, or explains why not.
// Only a real name scores. A close one gets filled in, and the player confirms it, so nothing scores by surprise.
const key=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9 ]/g,c=>c==='-'?' ':'').trim().replace(/^the /,'').replace(/ +/g,'');
const EXACT=new Map(),SPELL=[],WORDS=[]; // SPELL: [key, id] for names and longer nicknames
NAMES.forEach((n,i)=>{
  const put=k=>{if(!k)return;if(!EXACT.has(k))EXACT.set(k,new Set());EXACT.get(k).add(i)};
  [n[0],...n[4]].forEach(a=>{const k=key(a);put(k);if(k.length>4)SPELL.push([k,i])});
  WORDS.push(n[0].toLowerCase().split(/[\s-]+/).map(key).filter(Boolean));
});
function dist(a,b,max){ // edits needed, a swapped pair counts as one
  if(Math.abs(a.length-b.length)>max)return 99;
  let p2=[],p=[...Array(b.length+1).keys()];
  for(let i=1;i<=a.length;i++){
    const c=[i];
    for(let j=1;j<=b.length;j++){
      c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],p2[j-2]+1);
    }
    p2=p;p=c;
  }
  return p[b.length];
}
const KIND={item:'an item',hero:'a hero',ability:'an ability',gun:'a gun',other:'an item'};
// How many wrong letters still count as "close" for a word this long
const slack=n=>n<4?0:n<6?1:n<9?2:n<14?3:4;
const uniq=a=>[...new Set(a)];
function why(i,kind){
  const n=NAMES[i];
  if(n[1]==='other')return`${n[0]} is ${n[2]}.`;
  if(n[1]!==kind)return`${n[0]} is ${KIND[n[1]]}. This one needs ${KIND[kind]}.`;
  return n[1]==='hero'?`${n[0]} doesn\u2019t fit this one.`:`${n[0]} is ${n[1]==='item'?(n[2][0]==='8'?'an ':'a '):''}${n[2]}. It doesn\u2019t fit this one.`;
}
// {ok,id}: scores. {fix,sure}: fill this name in and ask; sure = only a typo away. {msg}: say why not.
function check(text,prompt){
  const [,,kind,valid]=prompt,k=key(text),fits=a=>a.filter(i=>valid.includes(i)),like=a=>a.filter(i=>NAMES[i][1]===kind);
  if(!k)return{ok:false,msg:''};
  const hit=EXACT.get(k)||(k.length>3&&((k.endsWith('s')&&EXACT.get(k.slice(0,-1)))||EXACT.get(k+'s')));
  if(hit){
    const ids=[...hit],good=fits(ids),same=like(ids);
    if(good.length===1)return{ok:true,id:good[0]};
    if(good.length>1)return{ok:false,msg:`Which one? ${good.slice(0,3).map(i=>NAMES[i][0]).join(', ')}`};
    if(same.length>1)return{ok:false,msg:'Nothing with that short form fits this one.'};
    return{ok:false,msg:why(same.length?same[0]:ids[0],kind)};
  }
  // part of a name: its start, or a whole word from it
  if(k.length>3){
    const part=NAMES.map((_,i)=>i).filter(i=>key(NAMES[i][0]).startsWith(k)||WORDS[i].some((w,j)=>w===k||(k.length>w.length&&WORDS[i].slice(j).join('').startsWith(k))));
    const good=fits(part),same=like(part);
    if(good.length===1&&part.length<3)return{ok:false,fix:good[0],sure:false}; // words like Spirit or Shot are in too many names to give one away
    if(good.length)return{ok:false,msg:'That\u2019s only part of a name. Type a bit more.'};
    if(same.length===1)return{ok:false,msg:why(same[0],kind)};
    if(part.length)return{ok:false,msg:'That\u2019s part of a name, but nothing with it fits this one.'};
  }
  // a typo: the nearest real name, and on a tie the one that fits
  const max=slack(k.length);let best=max+1,near=[];
  if(max)for(const[f,i]of SPELL){const d=dist(k,f,max);if(d>max||(d>1&&f[0]!==k[0]&&d*4>k.length))continue;if(d<best){best=d;near=[i]}else if(d===best)near.push(i)}
  near=uniq(near);
  const good=fits(near);
  if(good.length)return{ok:false,fix:good[0],sure:best*4<=k.length};
  if(near.length&&best*4<=k.length)return{ok:false,msg:why((like(near)[0]??near[0]),kind)};
  return{ok:false,msg:`\u201c${text.trim()}\u201d isn\u2019t a name in Deadlock. Try again.`};
}
// The six tiers, from what everyone names to the rarest answer. Pay follows Krillion's 10, 15, 30, 60, 85, 100.
const TIERS=[
  {n:'Trooper',pay:100,c:'#d8bd8d',e:'\u{1FA96}',line:'The first name everybody thinks of.'},
  {n:'Denied',pay:150,c:'#ff7a5c',e:'\u{1F6AB}',line:'You thought that was clever. So did everybody else.'},
  {n:'Guardian',pay:300,c:'#5fe69e',e:'\u{1F5FF}',line:'A solid pick. Nothing fancy.'},
  {n:'Walker',pay:600,c:'#74c7f2',e:'\u{1F9BF}',line:'Most players would walk right past this one.'},
  {n:'Mid Boss',pay:850,c:'#cf96ff',e:'\u{1F479}',line:'You left the lane for that. Worth it.'},
  {n:'Patron',pay:1000,c:'#ffe08a',e:'\u{1F441}\uFE0F',line:'One in a Patron. The rarest answer there is.'}];
// Place = share of the other answers that are picked more. The least picked answer is always the Patron.
function tier(id,prompt){
  const v=prompt[3],pop=NAMES[id][3],more=v.filter(i=>NAMES[i][3]>pop).length,less=v.some(i=>NAMES[i][3]<pop);
  if(!less)return 5;
  const p=more/(v.length-1);return p<.2?0:p<.4?1:p<.6?2:p<.8?3:4;
}
const points=(id,prompt)=>TIERS[tier(id,prompt)].pay;
if(typeof module!=='undefined')module.exports={check,points,key,tier,TIERS};
