// Turns what someone typed into one real Deadlock name, or explains why not.
// Rule: a small typo is fine, a made-up word never scores.
const key=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9 ]/g,c=>c==='-'?' ':'').trim().replace(/^the /,'').replace(/ +/g,'');
const EXACT=new Map(),FULL=[];
NAMES.forEach((n,i)=>{
  const put=k=>{if(!k)return;if(!EXACT.has(k))EXACT.set(k,new Set());EXACT.get(k).add(i)};
  put(key(n[0]));n[4].forEach(a=>put(key(a)));FULL.push(key(n[0]));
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
function check(text,prompt){
  const [q,why,kind,valid]=prompt,k=key(text);
  if(!k)return{ok:false,msg:''};
  let hit=EXACT.get(k)||(k.length>3&&((k.endsWith('s')&&EXACT.get(k.slice(0,-1)))||EXACT.get(k+'s')));
  let ids=hit?[...hit]:[];
  if(!ids.length){
    const max=k.length<5?0:k.length<9?1:k.length<14?2:3;
    let best=max+1,found=[];
    if(max)FULL.forEach((f,i)=>{if(f.length<5)return;const d=dist(k,f,max);if(d<best){best=d;found=[i]}else if(d===best&&d<=max)found.push(i)});
    ids=found;
    if(!ids.length){
      const part=k.length>3&&NAMES.some(n=>n[0].toLowerCase().split(/[\s-]+/).map(key).includes(k));
      return{ok:false,msg:part?'Type the full name.':`\u201c${text.trim()}\u201d isn\u2019t a name in Deadlock. Check the spelling.`};
    }
  }
  const good=ids.filter(i=>valid.includes(i));
  if(good.length===1)return{ok:true,id:good[0]};
  if(good.length>1)return{ok:false,msg:'That fits more than one name. Type the full name.'};
  const same=ids.filter(i=>NAMES[i][1]===kind);
  if(!same.length&&NAMES[ids[0]][1]==='other')return{ok:false,msg:`${NAMES[ids[0]][0]} is ${NAMES[ids[0]][2]}.`};
  if(!same.length)return{ok:false,msg:`${NAMES[ids[0]][0]} is ${KIND[NAMES[ids[0]][1]]}. This one needs ${KIND[kind]}.`};
  if(same.length>1)return{ok:false,msg:'Nothing with that short form fits this one.'};
  const n=NAMES[same[0]];
  return{ok:false,msg:n[1]==='hero'?`${n[0]} doesn\u2019t fit this one.`:`${n[0]} is ${n[1]==='item'?(n[2][0]==='8'?'an ':'a '):''}${n[2]}. It doesn\u2019t fit this one.`};
}
// 100 souls for the most picked valid answer, 1,000 for the least picked. Ties score the same.
function points(id,prompt){
  const pops=[...new Set(prompt[3].map(i=>NAMES[i][3]))].sort((a,b)=>b-a);
  return Math.round((100+900*pops.indexOf(NAMES[id][3])/(pops.length-1))/10)*10;
}
if(typeof module!=='undefined')module.exports={check,points,key};
