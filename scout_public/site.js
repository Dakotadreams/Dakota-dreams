const c=document.getElementById('stars'),ctx=c.getContext('2d');let stars=[];
function resize(){c.width=innerWidth*devicePixelRatio;c.height=innerHeight*devicePixelRatio;c.style.width=innerWidth+'px';c.style.height=innerHeight+'px';ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);stars=Array.from({length:Math.min(180,Math.floor(innerWidth/7))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()+.15,a:Math.random()*.55+.08}))}
function draw(){ctx.clearRect(0,0,innerWidth,innerHeight);for(const s of stars){s.a=Math.max(.06,Math.min(.65,s.a+(Math.random()-.5)*.015));ctx.fillStyle='rgba(255,225,145,'+s.a+')';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()}requestAnimationFrame(draw)}
addEventListener('resize',resize);resize();draw();

let pawTaps=0;
const primeCard=document.getElementById('primeCard');
const pawButton=document.getElementById('pawButton');
const dogStatus=document.getElementById('dogStatus');
const gremlinDock=document.getElementById('gremlinDock');
const gremlinClose=document.getElementById('gremlinClose');
const gremlinLine=document.getElementById('gremlinLine');

const scoutLines=[
  'SCOUT PRIME · ONLINE',
  'SOURCE CHECK · READY',
  'PERMISSIONS · LOCKED',
  'COFFEE GREMLIN · DETECTED'
];

pawButton?.addEventListener('click',()=>{
  pawTaps++;
  primeCard?.classList.add('awake');
  pawButton.classList.add('active');
  if(dogStatus) dogStatus.textContent=scoutLines[Math.min(pawTaps-1,scoutLines.length-1)];
  setTimeout(()=>{primeCard?.classList.remove('awake');pawButton.classList.remove('active')},850);

  if(pawTaps>=3 && gremlinDock){
    const lines=[
      'Caffeine levels: legally questionable.',
      'I found the coffee. Nobody panic.',
      'Scout works. I supervise snacks.',
      'Global domination paused for espresso.'
    ];
    gremlinLine.textContent=lines[(pawTaps-3)%lines.length];
    gremlinDock.classList.add('show');
  }
});

gremlinClose?.addEventListener('click',()=>gremlinDock?.classList.remove('show'));

primeCard?.addEventListener('pointermove',e=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r=primeCard.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width-.5;
  const y=(e.clientY-r.top)/r.height-.5;
  const dog=document.getElementById('scoutPrime');
  if(dog) dog.style.transform=`translate(${x*7}px,${y*5}px) rotateY(${x*3}deg) rotateX(${-y*2}deg)`;
});
primeCard?.addEventListener('pointerleave',()=>{
  const dog=document.getElementById('scoutPrime');
  if(dog) dog.style.transform='';
});

const reveal=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.style.opacity='1';
      entry.target.style.transform='translateY(0)';
      reveal.unobserve(entry.target);
    }
  });
},{threshold:.12});
document.querySelectorAll('article,.permission-card,.scout-traits>div').forEach(el=>{
  el.style.opacity='0';
  el.style.transform='translateY(18px)';
  el.style.transition='opacity .6s ease,transform .6s ease,border-color .22s ease,box-shadow .22s ease';
  reveal.observe(el);
});

document.getElementById('betaForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  const btn=e.currentTarget.querySelector('button[type="submit"]');
  if(btn){btn.textContent='Beta list connection coming next';btn.disabled=true}
  setTimeout(()=>{if(btn){btn.textContent='Join Scout beta';btn.disabled=false}},2200);
});

const motionToggle=document.getElementById('motionToggle');
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const savedMotion=localStorage.getItem('scout-motion');

function setScoutMotion(on){
  document.body.classList.toggle('force-motion',on);
  document.body.classList.toggle('motion-manual-off',!on);
  if(motionToggle){
    motionToggle.classList.toggle('on',on);
    motionToggle.textContent=on?'MOTION ON':'MOTION OFF';
  }
  localStorage.setItem('scout-motion',on?'on':'off');
}

if(savedMotion==='on'){
  setScoutMotion(true);
}else if(savedMotion==='off'){
  setScoutMotion(false);
}else if(reduceMotion.matches){
  document.body.classList.remove('force-motion');
  if(motionToggle){motionToggle.textContent='MOTION OFF · TAP ON';motionToggle.classList.remove('on')}
}else{
  setScoutMotion(true);
}

motionToggle?.addEventListener('click',()=>{
  const nowOn=document.body.classList.contains('force-motion') || (!reduceMotion.matches && !document.body.classList.contains('motion-manual-off'));
  setScoutMotion(!nowOn);
});

/* More visible automatic Scout behavior */
let scoutBeat=0;
setInterval(()=>{
  if(!document.body.classList.contains('force-motion') && reduceMotion.matches) return;
  scoutBeat++;
  primeCard?.classList.add('awake');
  if(dogStatus){
    const auto=['SCOUT PRIME · ONLINE','GLOBAL SCAN · ACTIVE','SOURCE GRID · READY','OWNER CONTROL · LOCKED'];
    dogStatus.textContent=auto[scoutBeat%auto.length];
  }
  setTimeout(()=>primeCard?.classList.remove('awake'),700);
},5200);
