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
const TAB_SHORT={home:"⌂",chars:"Postavy",wiz:"Průvodce",sheet:"List",play:"Hra",log:"Deník",chron:"Kroniky",wiki:"Wiki",lib:"Knihovna",npc:"NPC",io:"Záloha",set:"⚙",st:"Admin",music:"Hudba"};
function tabsMobile(){const n=document.getElementById("tabs");if(!n)return;
  n.querySelectorAll("button[data-tab]").forEach(b=>{if(b.querySelector(".tl"))return;const sh=TAB_SHORT[b.dataset.tab];if(!sh)return;const full=b.innerHTML;b.innerHTML=`<span class="tl">${full}</span><span class="ts">${sh}</span>`;if(!b.title)b.title=b.textContent.replace(sh,"").trim()||sh});
  const a=n.querySelector('button[aria-current="true"]');if(a&&n.scrollWidth>n.clientWidth){const l=a.offsetLeft-n.offsetLeft,r=l+a.offsetWidth;if(l<n.scrollLeft+8||r>n.scrollLeft+n.clientWidth-24)n.scrollLeft=Math.max(0,l-40)}
  tabsEdge(n);if(!n._edge){n._edge=1;n.addEventListener("scroll",()=>tabsEdge(n),{passive:true})}
  document.querySelectorAll(".chnav").forEach(c=>{const p=c.querySelector(".btn.pri");if(p&&c.scrollWidth>c.clientWidth){const l=p.offsetLeft-c.offsetLeft;if(l<c.scrollLeft||l+p.offsetWidth>c.scrollLeft+c.clientWidth)c.scrollLeft=Math.max(0,l-30)}})}
function tabsEdge(n){n.classList.toggle("more-r",n.scrollLeft+n.clientWidth<n.scrollWidth-4);n.classList.toggle("more-l",n.scrollLeft>4)}
{const _r2=render;render=function(){const r=_r2.apply(this,arguments);try{tabsMobile()}catch(e){}return r}}
window.addEventListener("resize",()=>{const n=document.getElementById("tabs");if(n)tabsEdge(n)});
