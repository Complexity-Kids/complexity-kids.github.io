// The visitor's age group decides which look the site has. It loads in the head, so that a page never shows the wrong look first.
// Until a visitor chooses, the site shows the version for ages 6 to 8. The mascot of each version asks for the age in a speech bubble: open on the page where a visitor arrives, on every visit, then folded to a small bubble with the age group.
// Arriving means coming from anywhere but another page of this site.
// On the home page the large mascot asks (the class welcome). Once a version is chosen or the balloon is closed, it shrinks into the bottom right corner. On every other page a small one asks from there.
// The choice is kept in the visitor's own browser. A link that ends in ?age=adult or ?age=9-12 also sets it.
const LOOKS={__proto__:null,"0-5":"crayon","6-8":"badge","9-12":"network","13-18":"poster",adult:"classic"};
{
const root=document.documentElement,asked=new URLSearchParams(location.search).get("age");let age=null,keeps=true;
try{if(LOOKS[asked]){localStorage.setItem("age-group",asked);
 // The address drops it once it is kept, so that going back to the page does not undo a later choice
 const u=new URL(location.href);u.searchParams.delete("age");try{history.replaceState(null,"",u.href)}catch(e){}}
age=localStorage.getItem("age-group")}catch(e){keeps=false;age=asked}
const nav=performance.getEntriesByType("navigation")[0],arrived=!document.referrer.startsWith(location.origin+"/")&&!(nav&&nav.type==="back_forward");
const name=a=>a==="adult"?"Adult":"Ages "+a.replace("-","–");
if(arrived)root.classList.add("welcome");
// The home page has a place for the bubble beside each large mascot, for as long as it welcomes the visitor
const place=()=>{const who=document.querySelector("#who");if(!who)return;const look=root.dataset.look,say=document.querySelector(".sky .say1");
 if(!say||!root.classList.contains("welcome")){const top=document.querySelector(".top");if(top.nextElementSibling!==who)top.after(who)}else if(look==="network"||look==="classic")say.querySelector(".pal").after(who);else if(look==="poster")say.append(who);else say.after(who)};
const wear=a=>{age=LOOKS[a]?a:null;const now=age||"6-8";root.dataset.look=LOOKS[now];for(const b of document.querySelectorAll("[data-age]"))b.setAttribute("aria-pressed",b.dataset.age===now);const t=document.querySelector("#who-tab");if(t)t.textContent=name(now);place()};
wear(age);
// Where a browser keeps nothing, the links carry the choice along
const carry=()=>{if(!keeps&&age)for(const a of document.querySelectorAll('a[href]:not([href^="#"],[href^="mailto:"])')){const u=new URL(a.getAttribute("href"),location.href);if(u.origin===location.origin){u.searchParams.set("age",age);a.href=u.href}}};
const add=(...files)=>files.reduce((p,f)=>p.then(()=>new Promise(r=>{const s=document.createElement("script");s.src=f;s.onload=r;document.body.append(s)})),Promise.resolve());
// The network of terms behind the headline, for adults only
const neurons=()=>{const sky=document.querySelector("#sky");if(!sky||root.dataset.look!=="classic"||document.querySelector("#net"))return;
 sky.insertAdjacentHTML("afterbegin",'<canvas id="net" tabindex="0" role="img" aria-label="Moving network. Complexity science terms, shown as neurons. Use the arrow keys to turn it, or choose a term from the menu."></canvas>');
 sky.insertAdjacentHTML("beforeend",'<div id="groups" role="group" aria-label="View one category of terms"></div><div id="tools" role="group" aria-label="Network controls"><select id="go" aria-label="Choose a term"></select><button type="button" id="way">Find a path</button><button type="button" id="out" aria-label="Zoom out">−</button><button type="button" id="in" aria-label="Zoom in">+</button><button type="button" id="pause">Pause</button><button type="button" id="reset">Reset</button></div><section id="panel" aria-label="Details" hidden></section>');
 add("neurons-terms.js","neurons.js")};
document.addEventListener("DOMContentLoaded",()=>{wear(age);carry();neurons();for(const y of document.querySelectorAll(".year"))y.textContent=new Date().getFullYear();
 // The mascot and its speech balloon, with a tail that points at the mascot
 document.querySelector(".top").insertAdjacentHTML("afterend",'<aside id="who" class="ages" aria-label="Versions of this site" data-nosnippet><div id="who-say"><svg id="who-tail" viewBox="0 0 32 60" preserveAspectRatio="none" aria-hidden="true"><path d="M1 0C2 24 8 44 24 59C21 42 25 20 31 0"/></svg><button type="button" id="who-tab" aria-controls="who-box"></button><div id="who-box"><button type="button" id="who-shut" aria-label="Fold away">×</button><div id="who-q">This site comes in five versions. Which one would you like to see?</div><div role="group" aria-labelledby="who-q">'+Object.keys(LOOKS).map(a=>`<button type="button" data-age="${a}">${name(a)}</button>`).join("")+'</div><div id="who-note">Your choice stays in this browser.</div></div></div><i class="pal"></i></aside>');
 const who=document.querySelector("#who"),tab=who.querySelector("#who-tab");
 if(!document.querySelector("#sky"))root.classList.remove("welcome");
 // Where the large mascot is, and its way from there to the corner
 const large=()=>{const look=root.dataset.look;return root.classList.contains("welcome")?(look==="classic"?who.querySelector(".pal"):document.querySelector(look==="network"||look==="poster"?".say1>.pal":".guy b")).getBoundingClientRect():null};
 const glide=a=>{const pal=who.querySelector(".pal"),b=pal.getBoundingClientRect();if(!a||!a.width||!b.width||!pal.animate||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const k=a.height/b.height,x=a.left+a.width/2-b.left-b.width/2,y=a.top+a.height/2-b.top-b.height/2;
  pal.animate([{transform:`translate(${x}px,${y}px) scale(${k})`},{transform:"none"}],{duration:900,easing:"cubic-bezier(.5,0,.2,1)"});
  who.querySelector("#who-say").animate([{opacity:0},{opacity:0,offset:.75},{opacity:1}],{duration:1150})};
 const open=(on,focus,from=on?null:large())=>{root.classList.toggle("asking",on);if(!on){root.classList.remove("welcome");place()}tab.setAttribute("aria-expanded",on);if(focus)(on?who.querySelector("[aria-pressed=true]"):tab).focus({preventScroll:true});glide(from)};
 // The balloon is placed in the units of the drawing (--u), so it has to know how large the mascot is: 46 units wide
 const guy=document.querySelector(".guy");
 if(guy&&"ResizeObserver"in window)new ResizeObserver(()=>{if(guy.offsetWidth)who.style.setProperty("--u",guy.offsetWidth/46+"px")}).observe(guy);
 wear(age);open(arrived);
 if(document.querySelector("#sky")){let was=false;new MutationObserver(()=>{const on=document.body.classList.contains("explore");if(on===was)return;was=on;if(on&&root.classList.contains("welcome"))open(false)}).observe(document.body,{attributeFilter:["class"]})}
 tab.addEventListener("click",()=>open(true,true));who.querySelector("#who-shut").addEventListener("click",()=>open(false,true));
 who.addEventListener("keydown",e=>{if(e.key==="Escape")open(false,true)});
 for(const a of document.querySelectorAll('a[href="#who"]'))a.addEventListener("click",e=>{e.preventDefault();open(true,true)});
 who.addEventListener("click",e=>{const b=e.target.closest("[data-age]");if(!b)return;
  const url=new URL(location.href);
  if(keeps){localStorage.setItem("age-group",b.dataset.age);url.searchParams.delete("age")}else url.searchParams.set("age",b.dataset.age);
  try{history.replaceState(null,"",url.href)}catch(e){}
  const from=large();wear(b.dataset.age);carry();neurons();open(false,true,from)})});
}
