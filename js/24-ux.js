/* ================= Drobnosti UX ================= */
/* Při překreslení zůstane posunutí (scroll) seznamů tam, kde bylo – např. seznam NPC po kliknutí na postavu. */
const KEEP_SCROLL=".npclist,.wlist,.libl,.mlist,.ghist,.plist,.mapside,.hdlist,.netside";
function scrollGrab(){const v=document.getElementById("view");if(!v)return null;return [...v.querySelectorAll(KEEP_SCROLL)].map((el,i)=>({sel:scrollKey(el),i,top:el.scrollTop})).filter(x=>x.top>0)}
function scrollKey(el){return el.id?"#"+el.id:"."+[...el.classList].find(c=>KEEP_SCROLL.includes("."+c))}
function scrollPut(st){if(!st||!st.length)return;const v=document.getElementById("view");if(!v)return;
  st.forEach(x=>{const els=[...v.querySelectorAll(x.sel)];const el=els.length===1?els[0]:els[x.i]||els[0];if(el)el.scrollTop=x.top})}
{const _r=render;render=function(){const st=scrollGrab();const r=_r.apply(this,arguments);scrollPut(st);return r}}
if(typeof liveRender==="function"){const _l=liveRender;liveRender=function(){const st=scrollGrab();const r=_l.apply(this,arguments);scrollPut(st);return r}}

/* Mobil: horní záložky v jednom posuvném řádku s krátkými názvy; aktivní záložka se sama posune do zorného pole. */
const TAB_SHORT={home:"⌂",chars:"Postavy",wiz:"Průvodce",sheet:"List",play:"Hra",log:"Deník",chron:"Kroniky",cal:"Dny",wiki:"Wiki",lib:"Knihovna",npc:"NPC",io:"Záloha",set:"⚙",st:"Admin",music:"Hudba",album:"🖼"};
function tabsMobile(){const n=document.getElementById("tabs");if(!n)return;
  n.querySelectorAll("button[data-tab]").forEach(b=>{if(b.querySelector(".tl"))return;const sh=TAB_SHORT[b.dataset.tab];if(!sh)return;const full=b.innerHTML;b.innerHTML=`<span class="tl">${full}</span><span class="ts">${sh}</span>`;if(!b.title)b.title=b.textContent.replace(sh,"").trim()||sh});
  const a=n.querySelector('button[aria-current="true"]');if(a&&n.scrollWidth>n.clientWidth){const l=a.offsetLeft-n.offsetLeft,r=l+a.offsetWidth;if(l<n.scrollLeft+8||r>n.scrollLeft+n.clientWidth-24)n.scrollLeft=Math.max(0,l-40)}
  tabsEdge(n);if(!n._edge){n._edge=1;n.addEventListener("scroll",()=>tabsEdge(n),{passive:true})}
  document.querySelectorAll(".chnav").forEach(c=>{const p=c.querySelector(".btn.pri");if(p&&c.scrollWidth>c.clientWidth){const l=p.offsetLeft-c.offsetLeft;if(l<c.scrollLeft||l+p.offsetWidth>c.scrollLeft+c.clientWidth)c.scrollLeft=Math.max(0,l-30)}})}
function tabsEdge(n){n.classList.toggle("more-r",n.scrollLeft+n.clientWidth<n.scrollWidth-4);n.classList.toggle("more-l",n.scrollLeft>4)}
{const _r2=render;render=function(){const r=_r2.apply(this,arguments);try{tabsMobile()}catch(e){}return r}}
window.addEventListener("resize",()=>{const n=document.getElementById("tabs");if(n)tabsEdge(n)});

/* Spodní lišta na každé záložce: styl, zvuky, animace hodů, verze (dřív jen v hlavním menu). */
const FOOT_SKINS=[["gothic","Gotický spis"],["elysium","Elysium"],["tremere","Tremere"],["hecata","Hecata / Giovanni"],["magic","Magie"],["schrecknet","SchreckNet"],["classic","Klasický"]];
function appFoot(){const d=document.getElementById("appfootDyn");if(!d||(typeof TVMODE!=="undefined"&&TVMODE))return;
  const sk=typeof FX!=="undefined"?`<span class="skinbar"><span class="skinlab">Styl</span>${FOOT_SKINS.map(([k,n])=>`<button class="skinmini sw-${k}${FX.skin===k?" on":""}" data-act="fxSkin" data-k="${k}" title="${n}" aria-label="Styl ${n}"></button>`).join("")}<span class="skinname">${esc((FOOT_SKINS.find(x=>x[0]===FX.skin)||["",""])[1])}</span></span>`:"";
  const snd=typeof HUB!=="undefined"?`<button class="btn sm ghost" data-act="hubSnd" title="Zvuky menu a kostek">${HUB.snd?"🔊 zvuky":"🔈 bez zvuku"}</button>`:"";
  const dc=typeof DICE!=="undefined"?`<button class="btn sm ghost" data-act="footDice" title="Animace hodů kostkou">${DICE.on?"🎲 animace hodů":"🎲 hody bez animace"}</button>`:"";
  d.innerHTML=sk+snd+dc}
{const _r3=render;render=function(){const r=_r3.apply(this,arguments);try{appFoot()}catch(e){}return r}}
Object.assign(A,{footDice:()=>{DICE.on=!DICE.on;diceSave();appFoot();toast(DICE.on?"Animace hodů zapnutá":"Animace hodů vypnutá")}});

/* Úsporný režim: vypne pozadí s mlhou a zrnem, animace a přechodové efekty. Automaticky na slabších zařízeních. */
const LITE={mode:"auto",fx:null};try{LITE.mode=localStorage.getItem(LKEY+"-lite")||"auto"}catch(e){}
const liteAuto=()=>(navigator.hardwareConcurrency||8)<=2||(navigator.deviceMemory||8)<=2;
const liteOn=()=>LITE.mode==="on"||(LITE.mode==="auto"&&liteAuto());
function liteApply(){const on=liteOn();document.documentElement.classList.toggle("lite",on);
  if(typeof FX!=="undefined"){if(on&&!LITE.fx){LITE.fx={trans:FX.trans,scene:FX.scene,appear:FX.appear};FX.trans=FX.scene=FX.appear=false}
    else if(!on&&LITE.fx){Object.assign(FX,LITE.fx);LITE.fx=null}}}
liteApply();
A.liteTog=()=>{LITE.mode=liteOn()?"off":"on";try{localStorage.setItem(LKEY+"-lite",LITE.mode)}catch(e){}liteApply();render();toast(liteOn()?"Úsporný režim zapnutý – bez animací a pozadí":"Úsporný režim vypnutý")};
{const _af=appFoot;appFoot=function(){_af();const d=document.getElementById("appfootDyn");if(d&&!d.querySelector("[data-act=liteTog]"))d.insertAdjacentHTML("beforeend",`<button class="btn sm ghost" data-act="liteTog" title="Vypne animace, mlhu a efekty – pro slabší počítač nebo telefon">${liteOn()?"⚡ úsporný režim":"✨ plné efekty"}</button>`)}}

/* Živé aktualizace z cloudu: víc změn ve stejném okamžiku = jedno překreslení */
if(typeof liveRender==="function"){const _lr=liveRender;let q=0;liveRender=function(){if(q)return;q=requestAnimationFrame(()=>{q=0;_lr()})}}
