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

const gremlinChatLauncher=document.getElementById('gremlinChatLauncher');
const gremlinChat=document.getElementById('gremlinChat');
const gremlinChatClose=document.getElementById('gremlinChatClose');
const gremlinChatForm=document.getElementById('gremlinChatForm');
const gremlinChatInput=document.getElementById('gremlinChatInput');
const gremlinChatLog=document.getElementById('gremlinChatLog');

function addGremlinMessage(text,who='bot'){
  if(!gremlinChatLog) return;
  const m=document.createElement('div');
  m.className='chat-msg '+who;
  m.textContent=text;
  gremlinChatLog.appendChild(m);
  gremlinChatLog.scrollTop=gremlinChatLog.scrollHeight;
}

function gremlinReply(q){
  const x=q.toLowerCase();
  if(x.includes('privacy')||x.includes('private')||x.includes('secure')){
    return 'Scout is being built private-by-default: explicit permissions, separated user data, revocable connections, and no raw secrets exposed in this public demo.';
  }
  if(x.includes('foundry')){
    return 'Scout Foundry is where people shape their Scout: name, form, voice, tone, roles, language, memory preference, and exactly what it is allowed to access.';
  }
  if(x.includes('market')||x.includes('stock')||x.includes('money')){
    return 'Scout Markets starts with plain-English learning, watchlists, risk explanations, and simulated paper portfolios. Real-money trading is intentionally off in this version.';
  }
  if(x.includes('business')||x.includes('company')||x.includes('team')){
    return 'Scout Business is for projects, documents, analytics, meetings, workflows, customers, and operating intelligence—with team permissions and audit controls planned for business tiers.';
  }
  if(x.includes('creator')||x.includes('book')||x.includes('website')||x.includes('publish')){
    return 'Scout Creator is the making-things world: books, websites, branding, publishing, media planning, and production workflows that keep creative context together.';
  }
  if(x.includes('learn')||x.includes('school')||x.includes('study')||x.includes('tutor')){
    return 'Scout Learning adapts explanations, pacing, study structure, language, and accessibility so people can learn in the way that actually works for them.';
  }
  if(x.includes('device')||x.includes('robot')||x.includes('body')){
    return 'Scout is being designed body-independent: phone, desktop, connected devices, and later robotics through revocable device identities and a separate physical-safety controller.';
  }
  if(x.includes('law')||x.includes('legal')){
    return 'Scout can help organize evidence, research sources, build timelines, and draft. It does not pretend to be a licensed lawyer.';
  }
  if(x.includes('health')||x.includes('medical')){
    return 'Scout can help organize and explain health information, but it does not pretend to be a doctor or make autonomous treatment decisions.';
  }
  if(x.includes('access')||x.includes('disability')||x.includes('ada')){
    return 'Scout Access is the accessibility layer: plain language, slower pacing, one-step workflows, captions, reduced motion controls, and cognitive accessibility.';
  }
  if(x.includes('language')||x.includes('spanish')||x.includes('global')){
    return 'Scout is designed for multilingual use, with separate UI, answer, voice, and translation preferences while preserving originals.';
  }
  if(x.includes('coffee')||x.includes('gremlin')){
    return 'I am a highly trained caffeine containment specialist. My credentials are mostly stains on a coffee mug.';
  }
  if(x.includes('scout one')||x.includes('what is scout')||x.includes('what does scout')){
    return 'Scout One is being built as one private AI identity across evidence, life, work, health, markets, creativity, accessibility, and connected tools—with permission controls at the center.';
  }
  if(x.includes('price')||x.includes('cost')){
    return 'Pricing is still pre-launch. The plan is a free entry level plus paid personal, pro, executive, and business tiers.';
  }
  return 'I can explain Scout One, Foundry, privacy, Markets, Access, languages, law/health boundaries, pricing, or—most importantly—coffee. 😝';
}

function openGremlinChat(){
  gremlinChat?.classList.add('open');
  gremlinChat?.setAttribute('aria-hidden','false');
  setTimeout(()=>gremlinChatInput?.focus(),100);
}
function closeGremlinChat(){
  gremlinChat?.classList.remove('open');
  gremlinChat?.setAttribute('aria-hidden','true');
}
gremlinChatLauncher?.addEventListener('click',openGremlinChat);
gremlinChatClose?.addEventListener('click',closeGremlinChat);

document.querySelectorAll('.gremlin-quick button').forEach(b=>b.addEventListener('click',()=>{
  const q=b.dataset.q||b.textContent;
  addGremlinMessage(q,'user');
  setTimeout(()=>addGremlinMessage(gremlinReply(q),'bot'),250);
}));

gremlinChatForm?.addEventListener('submit',e=>{
  e.preventDefault();
  const q=(gremlinChatInput?.value||'').trim();
  if(!q) return;
  addGremlinMessage(q,'user');
  gremlinChatInput.value='';
  setTimeout(()=>addGremlinMessage(gremlinReply(q),'bot'),300);
});

document.querySelectorAll('.module-card').forEach((card,i)=>{
  card.style.transitionDelay=(i%3)*70+'ms';
});
