// Every sound is made in the browser, so there are no audio files. Off stays off between visits.
const Sound=(()=>{
  let ac,on=true;try{on=localStorage.getItem('raresouls-sound')!=='off'}catch{}
  const wake=()=>{if(!on)return null;try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{}return ac};
  function note(f,at=0,len=.2,vol=.12,type='triangle',to){
    const a=wake();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(g).connect(a.destination);o.start(t);o.stop(t+len+.03)}
  const bell=(f,at,len=1.1,vol=.1)=>{note(f,at,len,vol,'sine');note(f*2.76,at,len*.45,vol*.3,'sine')};
  const STEP=[196,293.66,349.23,440,587.33]; // one note per tier, always climbing
  return{
    get on(){return on},toggle(){on=!on;try{localStorage.setItem('raresouls-sound',on?'on':'off')}catch{}if(on)bell(587.33,0,.5);return on},wake,
    lock(){note(130,0,.16,.2,'square',65);note(392,.03,.12,.07)},
    wrong(){note(170,0,.14,.09,'sawtooth',120);note(130,.1,.2,.09,'sawtooth',88)},
    fix(){note(523,0,.09,.07);note(698,.08,.13,.07)},
    tick(last){note(last?980:740,0,.05,.05,'square')},
    pass(i){bell(STEP[i],0,.5,.11)},
    tier(i){
      const n=[[196],[293.66,369.99],[349.23,440,523.25],[440,554.37,659.25,880],[587.33,739.99,880,1174.66,1479.98]][i];n.forEach((f,k)=>bell(f,k*.09,1+i*.2,.1));if(i>2)note(73.4,0,1.4,.2,'triangle')},
    denied(){note(233,0,.2,.14,'sawtooth',196);note(175,.19,.2,.14,'sawtooth',147);note(98,.4,.9,.2,'sawtooth',49)},
    secure(){bell(440,0,.4,.1);bell(659.25,.08,.7,.12)},
    late(){note(220,0,.6,.1,'triangle',82)},
    end(){[293.66,369.99,440,587.33].forEach((f,k)=>bell(f,k*.13,1.3,.09))}};
})();
