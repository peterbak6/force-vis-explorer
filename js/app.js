{
const COLORS=['#c8371e','#2a7ab8','#e0a100','#2e9e6a','#8a5cc2'];
const GROUP_SIZES=[16,14,12,10,8];

// ---- seeded random + synthetic network -------------------------------
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const nodes=[],links=[];
{
  const r=mulberry(7);let id=0;
  GROUP_SIZES.forEach((n,g)=>{for(let i=0;i<n;i++)nodes.push({id:'n'+(id++),g})});
  const has=new Set();
  const add=(a,b)=>{const k=a<b?a+'-'+b:b+'-'+a;if(a===b||has.has(k))return;has.add(k);links.push({source:nodes[a].id,target:nodes[b].id})};
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
    const p=nodes[i].g===nodes[j].g?0.25:0.012;if(r()<p)add(i,j);
  }
  const deg=new Array(nodes.length).fill(0);
  for(const l of links){deg[+l.source.slice(1)]++;deg[+l.target.slice(1)]++}
  nodes.forEach((d,i)=>{if(!deg[i]){const same=nodes.filter(o=>o.g===d.g&&o!==d);add(i,+same[Math.floor(r()*same.length)].id.slice(1))}});
}
const degree={};nodes.forEach(d=>degree[d.id]=0);
links.forEach(l=>{degree[l.source]++;degree[l.target]++});
nodes.forEach(d=>d.deg=degree[d.id]);

// ---- control definitions (defaults = d3 defaults where d3 has one) ---
const FORCES=[
 {id:'center',label:'Center',on:true,note:'Moves the whole graph so its average position sits at the middle. Shifts everything together; it does not change the shape.',
  p:[{k:'strength',l:'Strength',min:0,max:1,step:.01,v:1}]},
 {id:'charge',label:'Many-body (charge)',on:true,note:'Every node pushes (negative) or pulls (positive) every other node. Approximated with Barnes–Hut; theta trades accuracy for speed.',
  p:[{k:'strength',l:'Strength',min:-600,max:100,step:5,v:-30},{k:'distanceMin',l:'Distance min',min:0,max:100,step:1,v:1},{k:'distanceMax',l:'Distance max',min:10,max:1000,step:10,v:1000,inf:true},{k:'theta',l:'Theta',min:.1,max:1.5,step:.05,v:.9}]},
 {id:'link',label:'Link',on:true,note:'Each edge acts like a spring pulling its two ends toward the target distance.',
  p:[{k:'distance',l:'Distance',min:0,max:250,step:1,v:30},{k:'auto',l:'Default strength: 1 / min degree of the two ends',type:'check',v:true},{k:'strength',l:'Strength',min:0,max:2,step:.01,v:.5,needOff:'auto',why:'Untick "Default strength" to set it'},{k:'iterations',l:'Iterations',min:1,max:10,step:1,v:1}]},
 {id:'collide',label:'Collide',on:false,note:'Treats nodes as circles that must not overlap. Radius here is node radius plus padding.',
  p:[{k:'padding',l:'Padding',min:0,max:30,step:1,v:2},{k:'strength',l:'Strength',min:0,max:1,step:.05,v:1},{k:'iterations',l:'Iterations',min:1,max:6,step:1,v:1}]},
 {id:'x',label:'Position X',on:false,note:'Pulls every node toward the vertical centre line. Unlike Center, it acts on each node, so it squeezes the layout.',
  p:[{k:'strength',l:'Strength',min:0,max:1,step:.01,v:.1}]},
 {id:'y',label:'Position Y',on:false,note:'Pulls every node toward the horizontal centre line.',
  p:[{k:'strength',l:'Strength',min:0,max:1,step:.01,v:.1}]},
 {id:'radial',label:'Radial',on:false,note:'Pulls every node toward a circle of the given radius around the middle.',
  p:[{k:'radius',l:'Radius',min:0,max:400,step:5,v:180},{k:'strength',l:'Strength',min:0,max:1,step:.01,v:.1}]},
];
const SIMP=[{k:'alphaDecay',l:'Alpha decay',min:.001,max:.1,step:.0005,v:.0228,dp:4},{k:'alphaMin',l:'Alpha min',min:.0001,max:.05,step:.0001,v:.001,dp:4},{k:'velocityDecay',l:'Velocity decay',min:0,max:1,step:.01,v:.4}];
const DISP=[{k:'radius',l:'Node radius',min:2,max:14,step:.5,v:5}];

const S={};
function setDefaults(){
  S.f={};FORCES.forEach(f=>{S.f[f.id]={on:f.on};f.p.forEach(p=>S.f[f.id][p.k]=p.v)});
  S.sim={};SIMP.forEach(p=>S.sim[p.k]=p.v);
  S.disp={};DISP.forEach(p=>S.disp[p.k]=p.v);S.disp.byDeg=false;S.keep=false;S.init='phyllo';
}
setDefaults();

// ---- build panel ------------------------------------------------------
const fmt=(p,v)=>p.inf&&v>=p.max?'∞':(p.dp?(+v).toFixed(p.dp):(Math.abs(p.step)<1?(+v).toFixed(2):String(v)));
const rangeRow=(scope,p)=>`<div class="row" data-row="${scope}.${p.k}"><label for="${scope}-${p.k}">${p.l}</label><input type="range" id="${scope}-${p.k}" data-s="${scope}" data-k="${p.k}" min="${p.min}" max="${p.max}" step="${p.step}"><output for="${scope}-${p.k}"></output></div>`;
const chkRow=(scope,p)=>`<label class="chk" data-row="${scope}.${p.k}"><input type="checkbox" id="${scope}-${p.k}" data-s="${scope}" data-k="${p.k}"> ${p.l}</label>`;
document.getElementById('forces').innerHTML=FORCES.map(f=>`<fieldset data-f="${f.id}"><legend><label class="hd"><input type="checkbox" id="${f.id}-on" data-s="${f.id}" data-k="on"> ${f.label}</label></legend><p class="note">${f.note}</p>${f.p.map(p=>p.type==='check'?chkRow(f.id,p):rangeRow(f.id,p)).join('')}</fieldset>`).join('');
document.getElementById('simRows').innerHTML=SIMP.map(p=>rangeRow('sim',p)).join('');
document.getElementById('dispRows').innerHTML=DISP.map(p=>rangeRow('disp',p)).join('');
document.getElementById('legend').innerHTML='<em>Synthetic network, fixed seed ·</em>'+GROUP_SIZES.map((n,g)=>`<span style="--c:${COLORS[g]}">Group ${g+1} (${n})</span>`).join('');

const defOf=(scope,k)=>scope==='sim'?SIMP.find(p=>p.k===k):scope==='disp'?DISP.find(p=>p.k===k):FORCES.find(f=>f.id===scope).p.find(p=>p.k===k);
const store=scope=>scope==='sim'?S.sim:scope==='disp'?S.disp:S.f[scope];

function syncPanel(){
  document.querySelectorAll('#panel input[data-s]').forEach(el=>{
    const v=store(el.dataset.s)[el.dataset.k];
    if(el.type==='checkbox')el.checked=v;else{el.value=v;el.nextElementSibling.textContent=fmt(defOf(el.dataset.s,el.dataset.k),v)}
  });
  document.getElementById('init').value=S.init;document.getElementById('keep').checked=S.keep;
  const sc=document.getElementById('bScatter'),rnd=S.init==='random';sc.disabled=!rnd;sc.classList.toggle('off',!rnd);sc.title=rnd?'New random start positions, then restart':'Choose the Random start layout to use this';document.getElementById('byDeg').checked=S.disp.byDeg;
  FORCES.forEach(f=>f.p.forEach(p=>{
    const row=document.querySelector(`[data-row="${f.id}.${p.k}"]`),inp=row.querySelector('input');
    let why='';if(!S.f[f.id].on)why=`Turn on ${f.label} to use this`;else if(p.needOff&&S.f[f.id][p.needOff])why=p.why;
    inp.disabled=!!why;row.classList.toggle('off',!!why);row.title=why;
  }));
  const n=Math.ceil(Math.log(S.sim.alphaMin)/Math.log(1-S.sim.alphaDecay));
  document.getElementById('coolHint').textContent=`With these values alpha falls below alpha min after about ${n} ticks. d3's default decay, 1 − alphaMin^(1/300), gives 300.`;
}
syncPanel();

const st=document.getElementById('st');
if(!window.d3){st.textContent='Could not load d3 from cdn.jsdelivr.net.';}
else{
// ---- simulation -------------------------------------------------------
const svg=d3.select('#svg'),stage=document.getElementById('stage');
let W=800,H=600;
const root=svg.append('g');
const gl=root.append('g').attr('stroke','var(--edge)').attr('stroke-opacity',.55);
const gn=root.append('g').attr('stroke','var(--panel)').attr('stroke-width',1.5);
const lineSel=gl.selectAll('line').data(links).join('line');
const nodeSel=gn.selectAll('circle').data(nodes).join('circle').attr('fill',d=>COLORS[d.g]);
const rad=d=>S.disp.byDeg?S.disp.radius*Math.sqrt(d.deg/3):S.disp.radius;

let rng=mulberry(11),seed=11,tick=0,t0=0;
const sim=d3.forceSimulation(nodes).randomSource(mulberry(3)).stop();

function initPositions(){
  const R=Math.min(W,H)/2*.85;const r=mulberry(seed);
  nodes.forEach((d,i)=>{d.vx=d.vy=0;d.fx=d.fy=null;
    if(S.init==='random'){d.x=(r()*2-1)*R;d.y=(r()*2-1)*R}
    else if(S.init==='centre'){d.x=0;d.y=0}
    else{const rr=10*Math.sqrt(.5+i),a=i*Math.PI*(3-Math.sqrt(5));d.x=rr*Math.cos(a);d.y=rr*Math.sin(a)}
  });
}
function applyForces(){
  const F=S.f;
  sim.force('center',F.center.on?d3.forceCenter(0,0).strength(F.center.strength):null);
  sim.force('charge',F.charge.on?d3.forceManyBody().strength(F.charge.strength).distanceMin(F.charge.distanceMin)
    .distanceMax(F.charge.distanceMax>=1000?Infinity:F.charge.distanceMax).theta(F.charge.theta):null);
  if(F.link.on){const L=d3.forceLink(links).id(d=>d.id).distance(F.link.distance).iterations(F.link.iterations);
    L.strength(F.link.auto?(l=>1/Math.min(l.source.deg,l.target.deg)):F.link.strength);sim.force('link',L)}else sim.force('link',null);
  sim.force('collide',F.collide.on?d3.forceCollide(d=>rad(d)+F.collide.padding).strength(F.collide.strength).iterations(F.collide.iterations):null);
  sim.force('x',F.x.on?d3.forceX(0).strength(F.x.strength):null);
  sim.force('y',F.y.on?d3.forceY(0).strength(F.y.strength):null);
  sim.force('radial',F.radial.on?d3.forceRadial(F.radial.radius,0,0).strength(F.radial.strength):null);
  sim.alphaDecay(S.sim.alphaDecay).alphaMin(S.sim.alphaMin).velocityDecay(S.sim.velocityDecay);
}
// The one rule of this tool: any change stops the running simulation and restarts it.
function restart(){
  sim.stop();
  if(S.keep)nodes.forEach(d=>{d.vx=d.vy=0;d.fx=d.fy=null});else initPositions();
  applyForces();
  tick=0;t0=performance.now();
  nodeSel.attr('r',rad);
  sim.alpha(1).alphaTarget(0).restart();
  st.textContent=S.keep?'Running from current positions':'Running from the start layout';
}
const av=document.getElementById('av'),am=document.getElementById('am'),tk=document.getElementById('tk'),ll=document.getElementById('ll');
function draw(){
  lineSel.attr('x1',d=>d.source.x).attr('y1',d=>d.source.y).attr('x2',d=>d.target.x).attr('y2',d=>d.target.y);
  nodeSel.attr('cx',d=>d.x).attr('cy',d=>d.y);
  let s=0;for(const l of links)s+=Math.hypot(l.target.x-l.source.x,l.target.y-l.source.y);
  const a=sim.alpha();av.textContent=a.toFixed(3);am.style.width=(a*100)+'%';tk.textContent=tick;
  ll.textContent=(s/links.length).toFixed(1)+(S.f.link.on?` (target ${S.f.link.distance})`:'');
}
sim.on('tick',()=>{tick++;draw()});
sim.on('end',()=>{st.textContent=`Settled: alpha below ${S.sim.alphaMin} after ${tick} ticks, ${((performance.now()-t0)/1000).toFixed(1)} s`});

// ---- size, zoom, drag, hover -----------------------------------------
const zoom=d3.zoom().scaleExtent([.2,6]).on('zoom',e=>root.attr('transform',e.transform));
svg.call(zoom).on('dblclick.zoom',null);
function resize(){W=stage.clientWidth;H=stage.clientHeight;svg.attr('viewBox',[-W/2,-H/2,W,H])}
const ro=new ResizeObserver(resize);ro.observe(stage);resize();
nodeSel.call(d3.drag()
  .on('start',(e,d)=>{if(!e.active)sim.alphaTarget(.3).restart();d.fx=d.x;d.fy=d.y;st.textContent='Dragging (alpha held at 0.3)'})
  .on('drag',(e,d)=>{d.fx=e.x;d.fy=e.y})
  .on('end',(e,d)=>{if(!e.active)sim.alphaTarget(0);d.fx=d.fy=null;st.textContent='Running'}));
const tip=document.getElementById('tip');
nodeSel.on('pointerenter',(e,d)=>{tip.style.display='block';tip.textContent=`${d.id} · group ${d.g+1} · degree ${d.deg}`})
  .on('pointermove',e=>{const b=stage.getBoundingClientRect();tip.style.left=(e.clientX-b.left+12)+'px';tip.style.top=(e.clientY-b.top+12)+'px'})
  .on('pointerleave',()=>tip.style.display='none');

// ---- wiring -----------------------------------------------------------
document.getElementById('panel').addEventListener('input',e=>{
  const el=e.target;
  if(el.dataset.s){store(el.dataset.s)[el.dataset.k]=el.type==='checkbox'?el.checked:+el.value}
  else if(el.id==='init'){S.init=el.value;syncPanel();restart();return}
  else if(el.id==='keep'){S.keep=el.checked;syncPanel();return}
  else if(el.id==='byDeg'){S.disp.byDeg=el.checked}
  syncPanel();restart();
});
document.getElementById('bRestart').onclick=()=>restart();
document.getElementById('bStop').onclick=()=>{sim.stop();st.textContent=`Stopped by you at tick ${tick}, alpha ${sim.alpha().toFixed(3)}`};
document.getElementById('bScatter').onclick=()=>{seed++;restart()};
document.getElementById('bReset').onclick=()=>{setDefaults();syncPanel();svg.call(zoom.transform,d3.zoomIdentity);restart()};

restart();
}
}
