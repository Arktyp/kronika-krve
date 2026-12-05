/* ================= Drobnosti UX ================= */
/* Při překreslení zůstane posunutí (scroll) seznamů tam, kde bylo – např. seznam NPC po kliknutí na postavu. */
const KEEP_SCROLL=".npclist,.wlist,.libl,.mlist,.ghist,.plist,.mapside,.hdlist,.netside";
function scrollGrab(){const v=document.getElementById("view");if(!v)return null;return [...v.querySelectorAll(KEEP_SCROLL)].map((el,i)=>({sel:scrollKey(el),i,top:el.scrollTop})).filter(x=>x.top>0)}
function scrollKey(el){return el.id?"#"+el.id:"."+[...el.classList].find(c=>KEEP_SCROLL.includes("."+c))}
function scrollPut(st){if(!st||!st.length)return;const v=document.getElementById("view");if(!v)return;
  st.forEach(x=>{const els=[...v.querySelectorAll(x.sel)];const el=els.length===1?els[0]:els[x.i]||els[0];if(el)el.scrollTop=x.top})}
{const _r=render;render=function(){const st=scrollGrab();const r=_r.apply(this,arguments);scrollPut(st);return r}}
if(typeof liveRender==="function"){const _l=liveRender;liveRender=function(){const st=scrollGrab();const r=_l.apply(this,arguments);scrollPut(st);return r}}
