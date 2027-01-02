// Draws the networks from neurons-terms.js. No libraries.
// The full network opens the page. A small one (o.small) shows only the terms listed there, at fixed places and without controls. It calls o.done when its time is up, and o.pick when someone chooses a term.
function network(NETWORK,o={}){
const small=o.small,spare={},$=i=>!small?document.getElementById(i):i==='net'?o.canvas:spare[i]||(spare[i]=Object.assign(document.createElement(i==='go'?'select':'div'),{hidden:true}));
if(small)NETWORK={...NETWORK,terms:NETWORK.terms.filter(t=>small[t[0]]),links:NETWORK.links.filter(l=>small[l[0]]&&small[l[2]])};
const TAU=Math.PI*2,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const other=(e,n)=>e.a===n?e.b:e.a,outs=n=>n.links.filter(e=>e.a===n);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],unit=v=>{const r=Math.hypot(...v)||1;return v.map(x=>x/r)},rv=()=>unit([rnd()-.5,rnd()-.5,rnd()-.5]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const PIECES=[3,3,2,2],K=20,fog=document.createElement('canvas'),fx=fog.getContext('2d');
const tint=(c,k)=>'#'+[1,3,5].map((i,q)=>Math.round(parseInt(c.slice(i,i+2),16)*(1-k)+[235,232,225][q]*k).toString(16).padStart(2,'0')).join(''),shade=(c,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
const FULL=small?26:8; // Seconds for the network to grow to full size. The small ones run through this six times as fast
const PACE=33.3,IDLE=45; // Milliseconds between drawings, and seconds without a visitor before the network rests
// The network: its groups (G), terms (N) and connections (E).
const GROUPS=NETWORK.groups,glow={};
const G=Object.fromEntries(GROUPS.map(([id,name,color,about,icon])=>[id,{id,name,color,about,icon,pale:tint(color,.62),mid:tint(color,.25),dark:shade(color,.5),deep:shade(color,.74)}]));
const N=NETWORK.terms.map(([id,name,g,def],i)=>({i,id,name,g,def,links:[],a:0})),by=Object.fromEntries(N.map(n=>[n.id,n]));
const E=NETWORK.links.map(([a,verb,b])=>({a:by[a],b:by[b],verb,on:0}));E.forEach(e=>{e.a.links.push(e);e.b.links.push(e)});
const glows=()=>GROUPS.forEach(([id,,c])=>{const s=document.createElement('canvas');s.width=s.height=128;const x=s.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,c+'aa');g.addColorStop(.3,c+'48');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,128,128);glow[id]=s});glows();

// ---- Layout: links pull, all points push apart, groups lean together. Same result on every visit.
{
 const dir=GROUPS.map((g,i)=>{const y=1-2*(i+.5)/GROUPS.length,r=Math.sqrt(1-y*y),t=i*2.4;return[r*Math.cos(t),y*.7,r*Math.sin(t)]});
 N.forEach(n=>{const d=dir[GROUPS.findIndex(g=>g[0]===n.g)];n.p=d.map(v=>v*.6+(rnd()-.5)*.9)});
 for(let k=0;k<500;k++){const t=.05*(1-k/500)+.002,F=N.map(()=>[0,0,0]);
  for(let i=0;i<N.length;i++)for(let j=0;j<i;j++){const a=N[i].p,b=N[j].p,d=a.map((v,q)=>v-b[q]),r2=d[0]**2+d[1]**2+d[2]**2+.002,f=.05/r2;d.forEach((v,q)=>{F[i][q]+=v*f;F[j][q]-=v*f})}
  E.forEach(e=>{const d=e.a.p.map((v,q)=>e.b.p[q]-v),r=Math.hypot(...d),f=1.6*r;d.forEach((v,q)=>{F[e.a.i][q]+=v*f;F[e.b.i][q]-=v*f})});
  N.forEach((n,i)=>{const d=dir[GROUPS.findIndex(g=>g[0]===n.g)];F[i].forEach((v,q)=>{v+=(d[q]*.8-n.p[q])*1.5;n.p[q]+=Math.max(-1,Math.min(1,v))*t})})}
 const c=[0,1,2].map(q=>N.reduce((s,n)=>s+n.p[q],0)/N.length);N.forEach(n=>n.p=n.p.map((v,q)=>v-c[q]));
 // Even out the depth so that the center is not crowded.
 [...N].sort((a,b)=>Math.hypot(...a.p)-Math.hypot(...b.p)).forEach((n,k)=>{const r=Math.hypot(...n.p)||1,want=.3+.7*Math.cbrt((k+1)/N.length);n.p=n.p.map(v=>v/r*want)});
 N.forEach(n=>{n.ph=[rnd()*TAU,rnd()*TAU,rnd()*TAU];n.r=4.6+Math.sqrt(n.links.length)*1.5});
}

if(small)N.forEach(n=>{[n.p,n.side]=small[n.id]});

// ---- Neurons. Each term gets a cell body with branching dendrites. Each link is an axon from the first term to the second.
for(const n of N){n.pts=[[0,0,0]];n.par=[0];n.twig=[0];n.lev=[];n.seg=[];n.spines=[];n.arms=[];n.ph=Array.from({length:9},()=>rnd()*TAU);n.sp=Array.from({length:6},()=>.16+rnd()*.2);n.spin=(rnd()-.5)*.16;
 // A branch grows in short steps that wander, thins as it goes, and splits.
 const grow=(from,dir,len,lv,wd)=>{const id=n.lev.push(lv)-1;let at=from;const m=PIECES[lv];for(let k=0;k<m;k++){dir=unit(add(dir,rv(),.3));n.pts.push(add(n.pts[at],dir,len/m));n.par.push(at);n.twig.push(id);const w=wd*(1-.42*(k+.5)/m);(n.seg[lv*3+k]=n.seg[lv*3+k]||{w:0,c:0,l:[]}).l.push([at,n.pts.length-1]);const g=n.seg[lv*3+k];g.w+=w;g.c++;
   if(lv>0){for(let z=0;z<2;z++){const t=rnd();n.spines.push([at,n.pts.length-1,t,add([0,0,0],rv(),.0052+rnd()*.004)])}}
   at=n.pts.length-1;if(from===0&&k===0)n.arms.push(at)}
  if(lv<3){const kids=rnd()<.82?2:1;for(let k=0;k<kids;k++)grow(at,unit(add(dir,rv(),.7)),len*(.62+rnd()*.3),lv+1,wd*(kids>1?.5:.56))}};
 // One long main dendrite and several shorter ones, as in a pyramidal cell.
 const arms=5+Math.min(2,n.links.length>>2),tw=rnd()*TAU;for(let k=0;k<arms;k++){const y=1-2*(k+.5)/arms,r=Math.sqrt(1-y*y),t=tw+k*2.4,big=k===0;grow(0,unit(add([r*Math.cos(t),y,r*Math.sin(t)],rv(),.25)),(.05+rnd()*.022)*(big?1.65:1),0,big?.62:.42)}
 n.seg=n.seg.filter(Boolean).map(g=>({w:g.w/g.c,l:g.l}))}
// Neurons are alive: every branch bends, reaches out and pulls back slowly at its own pace, and carries its smaller branches along.
const own=(n,k,q)=>{const v=Math.sin(k*12.9898+n.i*78.233+q*37.719)*43758.5453;return v-Math.floor(v)},BEND=[.024,.042,.07,.1],REACH=[.04,.08,.16,.24];
for(const n of N){n.e=n.rest=0;n.live=n.pts.map(p=>[...p]);n.ang=new Float32Array(n.pts.length*3);n.now=new Float32Array(n.lev.length*4);n.beat=n.lev.map((_,k)=>Array.from({length:8},(_,q)=>q<4?3+own(n,k,q)*5:own(n,k,q)*TAU))}
function flex(n){const A=n.ang,B=n.now,k1=1+.07*n.e;
 n.beat.forEach((b,k)=>{const l=n.lev[k],w=BEND[l]*(1+.5*n.e);for(let q=0;q<3;q++)B[k*4+q]=w*Math.sin(T*b[q]+b[q+4]);B[k*4+3]=k1*(1+REACH[l]*Math.sin(T*b[3]*.7+b[7]))});
 for(let i=1;i<n.pts.length;i++){const o=n.par[i],k=n.twig[i]*4,p=n.pts[i],f=n.pts[o],L=n.live[o],X=n.live[i],x=p[0]-f[0],y=p[1]-f[1],z=p[2]-f[2],a=A[i*3]=A[o*3]+B[k],b=A[i*3+1]=A[o*3+1]+B[k+1],c=A[i*3+2]=A[o*3+2]+B[k+2],g=B[k+3];
  X[0]=L[0]+(x+b*z-c*y)*g;X[1]=L[1]+(y+c*x-a*z)*g;X[2]=L[2]+(z+a*y-b*x)*g}}
E.forEach(e=>{const d=add(e.b.p,e.a.p,-1),L=Math.hypot(...d),u=unit(d),m=add(e.a.p,d,.5),o=unit(add(add(m,u,-(m[0]*u[0]+m[1]*u[1]+m[2]*u[2])),rv(),.12)),v=cross(u,o),w=[rnd()*TAU,rnd()*TAU];
 e.pace=Math.max(.7,Math.min(1.5,.62/L));e.o=o;e.v=v;e.ph=[rnd()*TAU,rnd()*TAU];e.L=L;e.end=1-Math.min(.3,.05/L);
 e.off=Array.from({length:K+1},(_,k)=>{const t=k/K,b=Math.sin(Math.PI*t);return add(o.map(x=>x*L*.13*b),add(o.map(x=>x*Math.sin(t*9+w[0])),v,Math.cos(t*8+w[1])),L*.03*b)});
 // The axon ends in a small spray of twigs with synaptic swellings.
 e.tips=Array.from({length:4+(rnd()*2|0)},()=>{const t=add(rv().map(x=>x*(.022+rnd()*.022)),u,-.03);return[add(t,add(u.map(x=>x*-.05),t),-.5).map((x,q)=>(t[q]+u[q]*-.05)/2+(rnd()-.5)*.014),t]})});
// Distant, out-of-focus neurons behind the network.
const FAR=Array.from({length:small?7:30},(_,i)=>({n:N[(i*7)%N.length],x:rnd()*1.16-.08,y:rnd()*1.16-.08,k:.5+rnd()*.5,ph:rnd()*TAU,sp:.05+rnd()*.06}));
// Growth: the network starts with its most connected term. New terms then join the ones already there, a few seconds apart at first and faster later.
const first=[...N].sort((a,b)=>b.links.length-a.links.length)[0],order=[first],seen=new Set(order);for(let i=0;order.length<N.length;i++){const n=order[i];if(!n){const m=N.find(x=>!seen.has(x));seen.add(m);order.push(m);continue}n.links.map(e=>other(e,n)).sort(()=>rnd()-.5).forEach(m=>{if(!seen.has(m)){seen.add(m);order.push(m)}})}
order.forEach((n,i)=>n.t0=i?1+(FULL-5)*(i/N.length)**.72:0);
const busy=N.filter(n=>outs(n).length>(small?0:2));

// ---- State
const canvas=()=>document.createElement('canvas');
// Each drawing is finished on a hidden canvas and then copied to the visible one in one step, so that the network is never seen empty or half drawn.
const cv=$('net'),out=cv.getContext('2d');let buf=document.createElement('canvas'),cx=buf.getContext('2d'),web=canvas(),wx=web.getContext('2d'),fresh=true,chip=true,D=1,cost=0,W=0,H=0,FW=0,yaw=.5,pitch=-.12,vel=0,paused=still,hover=null,sel=null,grp=null,route=null,lit=null,timers=[],ty=null,tp=null,zoom=1,tz=1,open=0,slow=0,avg=33,due=0,woke=performance.now(),calm=1,quick=false,pulses=[],T=0,age=still?1e3:0,active=!small,held=0,sx=0,sy=0,head=0,last=0,raf=0,next=.4;
function size(){if(!cv.clientWidth)return;W=cv.clientWidth;H=cv.clientHeight;const d=Math.min(2,devicePixelRatio||1,Math.max(1,Math.sqrt([3e6,2e6,0][slow]/(W*H||1))));FW=Math.min(W,W-2*(innerWidth<=700?12:Math.max(20,(W-1216)/2))); // FW is the width of the frame on complexitygroup.org, so that both networks are as wide as each other
 D=d;buf.width=W*d;buf.height=H*d;cx.setTransform(d,0,0,d,0,0);web.width=buf.width;web.height=buf.height;wx.setTransform(d,0,0,d,0,0);fresh=true;N.forEach(n=>n.pic=null);kick()}

// ---- Signals travel along an axon from the first term to the second. A neuron that receives a signal fires at once:
// it sends signals to several others, down all of its axons and, if it has fewer than two, back along other connections. It then rests for a while, as real neurons do, so that activity moves on instead of piling up.
const REST=14; // Seconds of rest after firing
const shown=e=>!lit||!!route||lit.has(e.a)&&lit.has(e.b); // Signals stay among the terms on view
const send=(e,back)=>{if(pulses.length<170&&(e.g1===1||route||sel)&&shown(e))pulses.push({e,t:0,back,to:back?e.a:e.b,v:route?1:e.pace})};
function fire(n,from){n.a=1;n.rest=sel?5:REST;const o=outs(n).filter(shown);o.forEach(e=>send(e));n.links.filter(e=>e.b===n&&e!==from&&shown(e)).sort(()=>Math.random()-.5).slice(0,Math.max(0,2-o.length)).forEach(e=>send(e,true))}
// For a chosen term, signals also come in from the terms that affect it, so that every connection is active.
function spread(n){fire(n);n.links.forEach(e=>{if(e.b===n)send(e)})}
function arrive(p){const n=p.to;n.a=Math.max(n.a,.6);if(!p.back)p.e.on=1;if(!route&&!(n.rest>0))fire(n,p.e)}

// Lower numbers are slower.
const STAY=18; // Seconds that each small network is shown
const DRIFT=.15,TURN=.004,SIGNAL=.2;
const FLASH=.7; // How strongly a neuron lights up when a signal reaches it. Lower is dimmer.
function step(dt){
 T+=dt*DRIFT;age+=dt*(sel||route||grp?9:small?6:1);if(small&&!sel&&(held+=dt)>STAY){held=0;o.done()} // Growth finishes quickly when someone explores
 if(small)yaw=.08*Math.sin(T*1.5);else if(!drag){yaw+=(ty===null&&!sel&&!route?dt*TURN:0)+vel;vel*=.93}
 N.forEach(n=>{n.rest-=dt;n.a*=Math.exp(-dt*1.3);n.e+=(n.a-n.e)*(1-Math.exp(-dt*1.8))});E.forEach(e=>e.on*=Math.exp(-dt*2.5));
 pulses.forEach(p=>p.t+=dt*SIGNAL*p.v);const come=pulses.filter(p=>p.t>=1);pulses=pulses.filter(p=>p.t<1);come.forEach(arrive); // The signals that a neuron sends on join the list after it is cleared
 if(age>4&&(next-=dt)<0){next=2+Math.random()*2.5;if(sel){spread(sel);next=6}else if(!route&&pulses.length<(small?3:grp?6:14)){const S=(grp?[...lit].filter(n=>n.links.some(shown)):busy).filter(n=>n.g1===1&&!(n.rest>0));if(S.length)fire(S[Math.random()*S.length|0])}}
}
// The network is stretched to fill the window. Each neuron keeps its natural shape.
const WIDE=.94; // Where the outermost cell bodies stop, as a share of the width of the sections below. Their branches fill the rest
let AX,RX,RY,RN,U,CX,CY,cyw,syw,cp,sp;
const turn=p=>{const x=p[0]*cyw+p[2]*syw,z=-p[0]*syw+p[2]*cyw;return[x,p[1]*cp-z*sp,p[1]*sp+z*cp]};
function proj(p){const[x,y,z]=turn(p),s=3.4/(3.4-z),u=x*s,v=y*s,m=small?1:1+.42*Math.min(1,Math.abs(u*v)*2);const t=u*m*RX/AX;return{x:CX+(small?u*RX:AX*t/(1+t**4)**.25),y:CY-v*m*RY,z,s}} // Toward the sides, the cells move closer together instead of leaving the frame
function near(n,o){const x0=o[0]*n.cs+o[2]*n.sn,z0=o[2]*n.cs-o[0]*n.sn,[x,y,z]=turn([x0,o[1],z0]),s=3.4/(3.4-n.q.z-z);return{x:n.q.x+x*s*RN,y:n.q.y-y*s*RN,s,z}}
// Each neuron drifts along its own slow, wandering course. Close neighbors ease apart.
const ROAM=small?.05:.105; // How far the neurons wander
function drift(){
 N.forEach(n=>{n.w=n.p.map((v,q)=>v+ROAM*Math.sin(T*n.sp[q]+n.ph[q])+ROAM*.48*Math.sin(T*n.sp[q+3]*1.9+n.ph[q+3]));const a=T*n.spin+.22*Math.sin(T*.31+n.ph[6]);n.cs=Math.cos(a);n.sn=Math.sin(a)});
 for(let i=0;i<N.length;i++)for(let j=0;j<i;j++){const a=N[i].w,b=N[j].w,d=add(a,b,-1),r=Math.hypot(...d);if(r<.24&&r>1e-4){const f=(.24-r)*.45/r;for(let q=0;q<3;q++){a[q]+=d[q]*f;b[q]-=d[q]*f}}}}
if(!small){fog.id='fog';fog.setAttribute('aria-hidden','true');cv.before(fog)} // The browser stretches this small canvas behind the network, which costs nothing
function backdrop(b){const k=7,w=Math.ceil(W/k),h=Math.ceil(H/k);if(fog.width!==w||fog.height!==h){fog.width=w;fog.height=h;fog.style.width=w*k+'px';fog.style.height=h*k+'px'}fx.clearRect(0,0,w,h);fx.lineCap='round';
 for(const f of FAR){const x0=(.5+((f.x-.5)*.78+.03*Math.sin(T*f.sp+f.ph))*FW/W)*w,y0=(f.y+.03*Math.cos(T*f.sp*.8+f.ph))*h,R=RN*f.k*1.35/k,a=f.ph+T*.03,ca=Math.cos(a),sa=Math.sin(a);fx.strokeStyle=fx.fillStyle=G[f.n.g].color;fx.globalAlpha=.2*b*f.k;
  f.n.seg.forEach((g,q)=>{if(q>7)return;fx.lineWidth=Math.max(.35,g.w*11*U*f.k/k);fx.beginPath();g.l.forEach(([i,j])=>{const p=f.n.live[i],o=f.n.live[j];fx.moveTo(x0+(p[0]*ca+p[2]*sa)*R,y0-p[1]*R);fx.lineTo(x0+(o[0]*ca+o[2]*sa)*R,y0-o[1]*R)});fx.stroke()});fx.beginPath();fx.arc(x0,y0,11*U*f.k/k,0,TAU);fx.fill()}
 if(small){cx.globalAlpha=1;cx.drawImage(fog,0,0,w*k,h*k)}}

function portrait(n,part){const gs=part(n.g1,0,.45),gd=part(n.g1,.12,1),s=n.q.s,c=G[n.g],r=n.r*s*U*(1+n.e*.08)*gs,al=n.near,lit1=Math.min(1,n.e*FLASH),hot=(n===hover||n===sel?1:lit1);if(r<=0){n.pic=null;return}
  flex(n);const h=r*(4+lit1*5),Q=n.live.map((p,i)=>i?near(n,p.map(v=>v*gd)):n.q),edge=[];
  let x0=n.q.x-h,x1=n.q.x+h,y0=n.q.y-h,y1=n.q.y+h;for(const p of Q){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)}x0-=4;y0-=4;
  const fit=v=>Math.ceil((v+4)*D/16)*16,wide=fit(x1-x0),tall=fit(y1-y0),own=n.pic||canvas();if(!n.pic){n.pic=own;n.pen=own.getContext('2d',chip?{}:{willReadFrequently:true})}if(own.width<wide||own.height<tall||own.width>wide+48||own.height>tall+48){own.width=wide+16;own.height=tall+16}
  const cx=n.pen;cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.clearRect(0,0,own.width,own.height);cx.setTransform(D,0,0,D,-x0*D,-y0*D);cx.lineCap=cx.lineJoin='round';n.at=n.q.s*RN;n.ox=x0-n.q.x;n.oy=y0-n.q.y;n.was=n.f;
  cx.globalAlpha=Math.min(1,.16+hot*.75)*n.f;cx.drawImage(glow[n.g],n.q.x-h,n.q.y-h,h*2,h*2);
  
  if(gd>0){cx.strokeStyle=c.color;n.seg.forEach((g,k)=>{const far=k>7?Math.min(1,(n.q.z+.3)*3):1;if(far<=0||k>7&&(slow>1||n.f<1))return;cx.globalAlpha=al*far*(k<3?.96:k<6?.86:k<8?.72:.56);cx.lineWidth=Math.max(.45,r*g.w*1.2);cx.beginPath();g.l.forEach(([a,d])=>{cx.moveTo(Q[a].x,Q[a].y);cx.lineTo(Q[d].x,Q[d].y)});cx.stroke()});
   // Dendritic spines, on the nearer cells
   if(n.q.z>0&&(W>600||small)&&slow<1&&n.f===1){cx.globalAlpha=al*.6*Math.min(1,n.q.z*4);cx.lineWidth=.75*s*U;cx.beginPath();n.spines.forEach(([i,j,t,o])=>{const f=n.live[i],b=f.map((v,x)=>v+(n.live[j][x]-v)*t),p=near(n,b),q=near(n,add(b,o));cx.moveTo(p.x,p.y);cx.lineTo(q.x,q.y)});cx.stroke()}
   n.arms.forEach((a,k)=>{const x=Q[a].x-n.q.x,y=Q[a].y-n.q.y;edge.push([Math.atan2(y,x),Math.min(1.25,Math.hypot(x,y)/(r*1.5))*(k?.55:.85)])})}
  // The cell body swells toward each dendrite
  const M=30,V=[];for(let i=0;i<M;i++){const t=i/M*TAU;let q=.84+.03*Math.sin(T*3.1+n.ph[6])+.065*Math.sin(t*3+n.ph[7]+T*1.9)+.045*Math.sin(t*5+n.ph[8]-T*2.3);for(const[g,l]of edge){let d=Math.abs(t-g)%TAU;if(d>Math.PI)d=TAU-d;q+=l*Math.exp(-d*d*11)}q=Math.min(q,2);V.push([n.q.x+r*q*Math.cos(t),n.q.y+r*q*Math.sin(t)])}
  cx.beginPath();for(let i=0;i<=M;i++){const u=V[i%M],v=V[(i+1)%M],x=(u[0]+v[0])/2,y=(u[1]+v[1])/2;i?cx.quadraticCurveTo(u[0],u[1],x,y):cx.moveTo(x,y)}cx.closePath();
  cx.globalAlpha=Math.max(al,.5*n.f);cx.fillStyle=c.color;cx.fill();const g=cx.createRadialGradient(n.q.x-r*.32,n.q.y-r*.38,r*.05,n.q.x-r*.1,n.q.y-r*.1,r*1.25);g.addColorStop(0,c.pale);g.addColorStop(.45,c.mid);g.addColorStop(1,c.color+'00');cx.globalAlpha*=.8;cx.fillStyle=g;cx.fill();
  // A signal that reaches a neuron brightens it gently
  if(n.e>.02){cx.globalAlpha=lit1*.6*n.f;cx.fillStyle='#fffaf0';cx.fill()}
  // Nucleus and nucleolus
  const nx=n.q.x+r*.13*Math.cos(n.ph[7]+T*1.3),ny=n.q.y+r*.13*Math.sin(n.ph[7]+T*1.1);cx.globalAlpha=al*.5;cx.fillStyle=c.pale;cx.beginPath();cx.ellipse(nx,ny,r*.46,r*.4,n.ph[8],0,TAU);cx.fill();cx.globalAlpha=al*.75;cx.fillStyle=c.dark;cx.beginPath();cx.arc(nx+r*.08,ny-r*.05,r*.12,0,TAU);cx.fill()}
function draw(){
 cx.clearRect(0,0,W,H);const wd=W>1000,o=open;CX=wd?W/2-180*o:W/2;CY=wd?H/2:H*(.5-.2*o);RX=(wd?Math.min(FW,W-590*o):FW)*.5*zoom*(wd?1:1-.12*o);AX=RX*WIDE;RY=H*.48*zoom*(wd?1-.24*o:1-.55*o);RN=Math.sqrt(W*H)*.42*Math.sqrt(zoom)*(wd?1:1-.15*o);U=RN/345;if(small){RX=W*.395;RY=H*.37;CX=W/2+sx;CY=H/2+sy;RN=Math.sqrt(W*H)*.7;U=RN/345;pitch=0}cyw=Math.cos(yaw);syw=Math.sin(yaw);cp=Math.cos(pitch);sp=Math.sin(pitch);
 // The network grows in: cell bodies, then dendrites, then axons.
 const part=(g,a,z)=>{const t=Math.max(0,Math.min(1,(g-a)/(z-a)));return 1-(1-t)**3},big=.72+.28*part(age,0,FULL+2);RX*=big;RY*=big;
 N.forEach(n=>n.g1=Math.max(0,Math.min(1,(age-n.t0)/3.4)));E.forEach(e=>e.g1=Math.max(0,Math.min(1,(age-Math.max(e.a.t0,e.b.t0)-.7)/3.2)));
 if(small||paused||!(frame%4)||age<4&&!(frame%2))backdrop(part(age,0,4));drift();cx.lineCap='round';cx.lineJoin='round';
 N.forEach(n=>{n.q=proj(n.w);n.f=!lit||lit.has(n)?1:.13;n.near=Math.max(.3,Math.min(1,.7+.4*n.q.z))*n.f});
 // The links are on a layer of their own, which is redrawn every third time
 if(paused||quick||fresh||!(frame%3)){fresh=false;const cx=wx;cx.clearRect(0,0,W,H);cx.lineCap=cx.lineJoin='round';
 // Axons, which bend as their neurons move
 for(const e of E){const on=route?route.has(e):sel?e.a===sel||e.b===sel:!!hover&&(e.a===hover||e.b===hover),c=G[e.a.g],w1=.02*Math.sin(T*.42+e.ph[0]),w2=.02*Math.cos(T*.35+e.ph[1]);
  e.P=e.off.map((o,k)=>{const t=k/K,b=Math.sin(Math.PI*t),y=b*Math.sin(t*7-T*.35+e.ph[1])*.012;return proj([0,1,2].map(q=>e.a.w[q]+(e.b.w[q]-e.a.w[q])*t*e.end+o[q]+e.o[q]*b*(w1+y)+e.v[q]*b*w2))});
  const ga=part(e.g1,0,1);if(ga<=0)continue;const s=U*(e.a.q.s+e.b.q.s)/2,n=Math.max(1,Math.round(K*ga)),z=on&&lit?1:Math.max(.26,Math.min(1,.62+.4*(e.a.q.z+e.b.q.z)/2))*(!lit||(grp&&e.a.f===1&&e.b.f===1)?1:.12);
  const run=(i,j)=>{if(j<=i)return;cx.beginPath();cx.moveTo(e.P[i].x,e.P[i].y);for(let k=i+1;k<j;k++)cx.quadraticCurveTo(e.P[k].x,e.P[k].y,(e.P[k].x+e.P[k+1].x)/2,(e.P[k].y+e.P[k+1].y)/2);cx.lineTo(e.P[j].x,e.P[j].y);cx.stroke()};
  // Myelin: long pale sleeves with narrow gaps between them
  if(n>4){cx.lineCap='butt';cx.setLineDash([34*s,3.5*s]);const m=Math.min(n,K-3);cx.strokeStyle=c.mid;cx.globalAlpha=(on?.75:.34)*z;cx.lineWidth=4.3*s;run(3,m);cx.strokeStyle=c.pale;cx.globalAlpha=(on?1:.8)*z;cx.lineWidth=2.9*s;run(3,m);cx.setLineDash([]);cx.lineCap='round'}
  cx.strokeStyle=c.color;cx.globalAlpha=(on?1:.6)*z;cx.lineWidth=(on?1.3:.85)*s;run(0,n);cx.lineWidth=1.7*s;run(0,Math.min(3,n));cx.lineWidth=3*s;run(0,Math.min(1,n));
  if(n===K){const P=e.P[K];cx.strokeStyle=c.color;cx.globalAlpha=(on?1:.72)*z;cx.lineWidth=.8*s;cx.beginPath();const D=e.tips.map(([m,t])=>[near(e.b,m),near(e.b,t)]);D.forEach(([m,t])=>{cx.moveTo(P.x,P.y);cx.quadraticCurveTo(m.x,m.y,t.x,t.y)});cx.stroke();cx.fillStyle=c.color;cx.beginPath();D.forEach(([,t])=>{const r=(1.5+e.on*2.4)*s;cx.moveTo(t.x+r,t.y);cx.arc(t.x,t.y,r,0,TAU)});cx.fill();
   if(e.on>.05){const h=20*s;cx.globalAlpha=e.on*.6;cx.drawImage(glow[e.a.g],P.x-h,P.y-h,h*2,h*2)}}}}
 cx.globalAlpha=1;cx.drawImage(web,0,0,W,H);
 // Neurons, far to near. Redrawing all of them every time would be too much work, and they bend slowly. So each neuron keeps a picture of itself,
 // which moves with it and is redrawn in turn: several times a second, and more often while it grows or lights up.
 const order=[...N].sort((a,b)=>a.q.z-b.q.z);
 for(const n of order){const every=paused||n===hover||n===sel||n.f!==n.was?1:n.g1<1||n.e>.03?3:quick?4:7;if(!n.pic||!((frame+n.i)%every))portrait(n,part);if(!n.pic)continue;
  const k=n.q.s*RN/n.at,x=n.q.x+n.ox*k,y=n.q.y+n.oy*k,w=n.pic.width/D*k,h=n.pic.height/D*k;if(x+w<0||x>W||y+h<0||y>H)continue;cx.globalAlpha=1;cx.drawImage(n.pic,x,y,w,h)}
 // Signals: a bright stretch of axon with a hot core that fades behind it
 for(const p of pulses){const P=p.e.P,c=G[p.e.a.g];if(!P||p.e.a.f<1||p.e.b.f<1||p.e.g1<1)continue;const at=t=>{const u=Math.max(0,Math.min(.9999,p.back?1-t:t))*K,k=u|0,v=u-k;return[P[k].x+(P[k+1].x-P[k].x)*v,P[k].y+(P[k+1].y-P[k].y)*v,P[k].s*U]};
  const[x,y,s]=at(p.t),h=24*s,len=.13,m=6;cx.globalAlpha=.9;cx.drawImage(glow[p.e.a.g],x-h,y-h,h*2,h*2);
  for(const[col,wide]of[[c.color,5.2],['#fffaf0',2.4]]){cx.strokeStyle=col;for(let k=0;k<m;k++){const t=p.t-len*(1-k/m);if(t<0)continue;const a=at(t),b=at(t+len/m);cx.globalAlpha=((k+1)/m)**1.6;cx.lineWidth=wide*a[2]*(.35+.65*(k+1)/m);cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke()}}}
 labels();cx.globalAlpha=1;if(!W||!H)return;if(cv.width!==buf.width||cv.height!==buf.height){cv.width=buf.width;cv.height=buf.height}out.globalCompositeOperation='copy';out.drawImage(buf,0,0)}

// ---- Labels: nearest and chosen first. One that would cover another, the headline, or a control is left out.
let blocks=[];
function blocked(){const c=cv.getBoundingClientRect();blocks=[...document.querySelectorAll(small?'#trio .told:not([hidden])':'#groups,#tools,#panel:not([hidden])'+(open<.3&&!grp?',h1 span,.front p,.front a':''))].map(e=>{const b=e.getBoundingClientRect();return[b.left-c.left-6,b.top-c.top-4,b.right-c.left+6,b.bottom-c.top+4]})}
function labels(){
 const b=1;if(!(frame++%8))blocked();
 const x0=!small&&open<.05&&tz<1.05?Math.max(4,(W-FW)/2):4,boxes=[...blocks],body=N.filter(n=>n.f===1&&n.g1>.3).map(n=>{const r=n.r*n.q.s*U*.8;return[n.q.x-r,n.q.y-r,n.q.x+r,n.q.y+r,n]}),rank=n=>(n===sel||n===hover?100:0)+(lit&&lit.has(n)?20:0)+n.q.z+n.links.length*.03+(n.shown?.5:0),hit=(B,o)=>B[0]<o[2]&&B[2]>o[0]&&B[1]<o[3]&&B[3]>o[1];
 cx.textBaseline='middle';cx.lineJoin='round';
 for(const n of[...N].sort((a,b)=>rank(b)-rank(a))){if((n.f<1&&n!==hover)||n.g1<.5){n.shown=false;n.la=n.hold=0;continue}
  const big=n===sel||n===hover,fs=Math.round((W<(small?420:600)?11.5:13.5)*Math.min(1.2,.78+.24*n.q.s)*(big?1.2:1)*2)/2;cx.font=(big?700:600)+' '+fs+'px Manrope,system-ui,sans-serif';const w=cx.measureText(n.name).width,r=n.r*n.q.s*U*1.25+5,h=fs*.62;
  const spots=[[n.q.x+r,n.q.y],[n.q.x-r-w,n.q.y],[n.q.x-w/2,n.q.y-r-h],[n.q.x-w/2,n.q.y+r+h]],now=n.side||0,tryAt=[now,0,1,2,3];let ok=null,side=now;
  if(small)for(const k of[2,3])spots[k][0]=Math.max(8,Math.min(W-w-8,spots[k][0])); // In a small space, labels above and below stay inside the frame
  for(const k of tryAt){const[x,y]=spots[k],B=[x-3,y-h,x+w+3,y+h];if(B[0]<x0||B[2]>W-x0||B[1]<4||B[3]>H-4||boxes.some(o=>hit(B,o))||body.some(o=>o[4]!==n&&hit(B,o)))continue;ok=[x,y];side=k;boxes.push(B);break}
  if(ok)n.crowd=0;else if(!paused&&n.la>.5&&(n.crowd=(n.crowd||0)+1)<45){const[x,y]=spots[now],B=[x-3,y-h,x+w+3,y+h];if(!(B[0]<x0||B[2]>W-x0||B[1]<4||B[3]>H-4||blocks.some(o=>hit(B,o)))){ok=[x,y];side=now;boxes.push(B)}} // A label that is crowded for a moment stays where it is, so that it does not blink
  n.shown=!!ok;n.box=ok&&boxes[boxes.length-1];
  // A label fades out before it moves to another side, and one that had no room waits a moment before it returns
  if(paused||big){n.side=side;n.la=ok?1:0}else{n.hold=ok?Math.max(0,(n.hold||0)-1):75;if(ok&&!n.hold&&!(n.la>.05))n.side=side;const up=ok&&!n.hold&&side===n.side;n.la=(n.la||0)+((up?1:0)-(n.la||0))*(up?.1:.12)}
  if(n.la<.03)continue;const spot=spots[n.side||0];
 
  cx.globalAlpha=b*n.la*(big||lit?1:Math.max(.66,Math.min(1,.86+.4*n.q.z)));cx.lineWidth=5;cx.strokeStyle='rgba(235,232,225,.9)';cx.strokeText(n.name,...spot);cx.fillStyle='#22211d';cx.fillText(n.name,...spot)}}
const lighter=()=>{if(slow<2){slow++;avg=33;size()}};
let frame=0,inView=true; // Drawing stops while the network is scrolled out of view
// Keeps a small network, or the lit part of it, in the middle of the free space under the definition
function center(k){const S=N.filter(n=>n.q&&(!lit||lit.has(n)));if(!S.length)return false;const X=S.map(n=>n.q.x),Y=S.map(n=>n.q.y),dx=W/2-(Math.min(...X)+Math.max(...X))/2,dy=(H+head)/2-(Math.min(...Y)+Math.max(...Y))/2;sx+=dx*k;sy+=dy*k;return Math.hypot(dx,dy)>.5}
function ease(dt){const k=1-Math.exp(-dt*4),c=small&&center(Math.min(1,k*.7));
 if(ty!==null){let d=(ty-yaw)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;yaw+=d*k;pitch+=(tp-pitch)*k;if(Math.abs(d)<.003&&Math.abs(tp-pitch)<.003)ty=null}
 zoom+=(tz-zoom)*k;const want=$('panel').hidden?0:1;open+=(want-open)*k;return c||ty!==null||Math.abs(tz-zoom)>.002||Math.abs(want-open)>.003}
function loop(t){
 // 30 drawings a second are enough for a network that moves this slowly. While someone turns or zooms it, it draws up to 60.
 if(t-last<10.5||!drag&&!quick&&t<due-5){raf=requestAnimationFrame(loop);return}
 due=Math.max(due+Math.max(PACE,cost*2),t);
 raf=0;const raw=t-last,dt=Math.min(.1,raw/1000||.016);last=t;
 // When nobody has touched the page for a while, the network slows down and then rests, which saves the battery. Any movement wakes it.
 const awake=t-woke<IDLE*1e3||age<FULL;calm+=((awake?1:0)-calm)*(1-Math.exp(-dt*(awake?3:1.2)));
 if(!paused)step(dt*calm);const moving=quick=ease(paused&&still?1:dt);
 // A slower computer draws less detail once the network has been scrolled out of view, where the change is hidden.
 // Only a very slow one changes at once. This comes before drawing, because a change of size clears the canvas.
 if(age>6&&raw<200){avg+=(raw-avg)*.03;if(avg>90)lighter()}
 const began=performance.now();draw();cost+=(performance.now()-began-cost)*.1; // A computer that needs longer for a drawing draws less often
 // size() may already have asked for the next frame. A second request would start a second loop.
 if(!raf&&inView&&active&&(!paused&&(awake||calm>.01)||moving||drag))raf=requestAnimationFrame(loop)}
function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}}
for(const e of['pointermove','pointerdown','keydown','scroll'])addEventListener(e,()=>{const t=performance.now(),slept=t-woke>IDLE*1e3;woke=t;if(slept&&!paused&&inView&&active)kick()},{passive:true});

// ---- Choosing
const el=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e},dot=(c,icon)=>{const i=el('i');if(icon){i.className='icon';i.style.color=c;i.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icon+'</svg>'}else i.style.background=c;return i},btn=(x,f)=>{const b=el('button',x);b.type='button';b.onclick=f;return b};
const low=n=>n.name[0].toLowerCase()+n.name.slice(1),term=(n,x)=>btn(x||n.name,()=>pick(n,true));
function face(p){ty=Math.atan2(-p[0],p[2]);tp=Math.max(-1,Math.min(1,Math.atan2(p[1],Math.hypot(p[0],p[2]))))*.6;vel=0}
const mean=S=>[0,1,2].map(q=>[...S].reduce((s,n)=>s+n.p[q],0));
function clear(){if(small&&sel){o.pick(null);head=0}sel=route=grp=lit=null;timers.forEach(clearTimeout);timers=[];$('panel').hidden=true;$('go').value='';marks()}
function marks(){if(small)return;$('groups').classList.toggle('some',!!grp);for(const b of $('groups').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.g===grp);document.body.classList.toggle('explore',!!grp||!$('panel').hidden)}
function openPanel(kids){const x=btn('×',()=>{clear();cv.focus();kick()});x.className='close';x.setAttribute('aria-label','Close');$('panel').replaceChildren(x,...kids);$('panel').hidden=false;$('panel').scrollTop=0;marks()}
const title=t=>{const h=el('h2',t);h.tabIndex=-1;return h};
function pick(n,focus){clear();sel=n;lit=new Set([n,...n.links.map(e=>other(e,n))]);if(small){held=0;pulses=[];N.forEach(m=>m.rest=0);head=o.pick(n);frame=0;if(!paused){spread(n);next=6}kick();return}
 $('go').value=n.id;const e=el('p',G[n.g].name,'eyebrow');e.prepend(dot(G[n.g].color,G[n.g].icon));const h=title(n.name),ul=el('ul');
 n.links.forEach(k=>{const li=el('li');k.a===n?li.append(el('b',n.name),' '+k.verb+' ',term(k.b,low(k.b))):li.append(term(k.a),' '+k.verb+' ',el('b',low(n)));ul.append(li)});
 openPanel([e,h,el('p',n.def),el('p',n.links.length+' connections','eyebrow'),ul]);if(focus)h.focus();face(n.p);pulses=[];N.forEach(m=>m.rest=0);if(!paused){spread(n);next=9}kick()}
let ends=[...NETWORK.pair];
function paths(focus){clear();const a=by[ends[0]],b=by[ends[1]],prev=new Map([[a,null]]),q=[a];for(const n of q)n.links.forEach(e=>{const o=other(e,n);if(!prev.has(o)){prev.set(o,e);q.push(o)}});
 const way=[];for(let n=b;prev.get(n);n=other(prev.get(n),n))way.unshift(prev.get(n));
 route=new Set(way);lit=new Set([a,b,...way.flatMap(e=>[e.a,e.b])]);const h=title('Find a path'),pickers=el('div','','pick');
 ['From','To'].forEach((t,i)=>{const l=el('label',t),s=el('select');s.id='end'+i;opts(s);s.value=ends[i];s.onchange=()=>{ends[i]=s.value;paths();$('end'+i).focus()};l.append(s);pickers.append(l)});
 const ul=el('ul');way.forEach(e=>{const li=el('li');li.append(term(e.a),' '+e.verb+' ',term(e.b,low(e.b)));ul.append(li)});
 openPanel([h,pickers,el('p',a===b?'Choose two different terms.':'One of the shortest routes, in '+way.length+(way.length>1?' steps':' step')),ul,btn('Try another pair',()=>{do ends=[0,1].map(()=>N[Math.random()*N.length|0].id);while(ends[0]===ends[1]||by[ends[0]].links.some(e=>other(e,by[ends[0]])===by[ends[1]]));paths(true)})]);
 if(focus)h.focus();face(mean(lit));pulses=[];if(!paused)way.forEach((e,i)=>timers.push(setTimeout(()=>{if(route)send(e)},500+i*1000/SIGNAL)));kick()}

// ---- Drag to turn, choose a neuron, use the keys
let drag=null;const at=e=>{const c=cv.getBoundingClientRect(),x=e.clientX-c.left,y=e.clientY-c.top;let best=null,bd=e.pointerType==='touch'?26:16;N.forEach(n=>{if(!n.q||n.g1<.3)return;if(small&&n.box&&x>n.box[0]&&x<n.box[2]&&y>n.box[1]&&y<n.box[3]){best=n;bd=-1e3}const d=Math.hypot(n.q.x-x,n.q.y-y)-n.r*n.q.s*U+(n.f<1?8:0);if(d<bd){bd=d;best=n}});return best};
cv.addEventListener('pointerdown',e=>{if(e.button)return;drag={x:e.clientX,y:e.clientY,m:0};vel=0;ty=null;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;if(drag.m>5){vel=dx*.003;yaw+=vel;pitch=Math.max(-.9,Math.min(.9,pitch-dy*.003))}}else if(e.pointerType!=='touch'){hover=at(e);cv.classList.toggle('hit',!!hover)}kick()});
cv.addEventListener('pointerup',e=>{const d=drag;drag=null;if(d&&d.m<=5){const n=at(e);n?pick(n):clear()}kick()});
cv.addEventListener('pointercancel',()=>{drag=null});cv.addEventListener('pointerleave',()=>{hover=null;kick()});
cv.addEventListener('keydown',e=>{if(small){const d={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(d){e.preventDefault();pick(N[((sel?sel.i:d>0?-1:0)+d+N.length)%N.length])}return}const k={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];if(k){e.preventDefault();ty=null;yaw+=k[0];pitch=Math.max(-.9,Math.min(.9,pitch+k[1]));kick()}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&(!$('panel').hidden||grp||small&&sel)){clear();kick()}});

// ---- Controls
function opts(s,first){if(first){const o=el('option',first);o.value='';s.append(o)}GROUPS.forEach(([id,name])=>{const g=document.createElement('optgroup');g.label=name;N.filter(n=>n.g===id).sort((a,b)=>a.name.localeCompare(b.name)).forEach(n=>{const o=el('option',n.name);o.value=n.id;g.append(o)});s.append(g)})}
$('go').onchange=e=>{e.target.value?pick(by[e.target.value]):clear();kick()};
GROUPS.forEach(([id,name,c,,icon])=>{const b=btn(name,()=>{const on=grp===id;clear();if(!on){grp=id;lit=new Set(N.filter(n=>n.g===id));face(mean(lit));pulses=[];next=.6;N.forEach(n=>n.rest=0)}marks();blocked();kick()});b.dataset.g=id;b.prepend(dot(c,icon));$('groups').append(b)});
opts($('go'),'Choose a term');marks();
const zoomBy=f=>{tz=Math.max(.6,Math.min(2.4,tz*f));kick()};$('in').onclick=()=>zoomBy(1.2);$('out').onclick=()=>zoomBy(1/1.2);
$('way').onclick=()=>paths(true);$('reset').onclick=()=>{clear();tz=1;ty=.5;tp=-.12;pulses=[];kick()};
const label=()=>$('pause').textContent=paused?'Play':'Pause';$('pause').onclick=()=>{paused=!paused;label();kick();dispatchEvent(new CustomEvent('networkpause',{detail:paused}))};label();
new IntersectionObserver(s=>{inView=s[s.length-1].isIntersecting;if(inView)kick();else if(avg>40)lighter()},{rootMargin:'-1px'}).observe(cv);new ResizeObserver(()=>{size();blocked()}).observe(cv);size();
// A busy graphics chip can drop a canvas, which then comes back empty. If that happens, the processor does the drawing from then on, so that the network blinks once at most.
for(const c of[cv,buf])for(const e of['contextlost','contextrestored'])c.addEventListener(e,()=>{if(chip){chip=false;buf=canvas();cx=buf.getContext('2d',{willReadFrequently:true});web=canvas();wx=web.getContext('2d',{willReadFrequently:true})}glows();size()});
document.fonts&&document.fonts.load('600 13px Manrope').then(kick);
if(small){addEventListener('networkpause',e=>{paused=e.detail;if(active)kick()});if(o.paused)paused=true;yaw=0;
 return{clear(){clear();kick()},show(v){if(!v)clear();active=v;held=0;if(v){draw();center(1);age=paused?1e3:0;pulses=[];kick()}}}}
window.__net={get paused(){return paused},fire,get N(){return N},get E(){return E},live:()=>pulses,grow:v=>{age=v},get age(){return age}};
}
network(NETWORK);
// Beside What is complexity?, three small networks take turns, one for each category. The icons above them choose one, and the name to their right is that of the one on view.
// Each term has its place (left to right, bottom to top, back to front) and the side where its label is tried first (0 right, 1 left, 2 above, 3 below).
// They are set up only when someone scrolls near them.
