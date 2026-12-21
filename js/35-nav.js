/* ===================== SKUPINY ZÁLOŽEK (vnořené záložky) + ZÁLOŽKA PROFIL A ALBUM =====================
   Horní řada = skupiny, pod ní podzáložky aktivní skupiny. UI.tab zůstává stejné jako dřív,
   takže adresy, tlačítko Zpět i všechno ostatní funguje beze změny. Vypnout jde v Nastavení → Rozložení. */
const NAV_GROUPS=[
  {g:"home",l:"⌂ Menu",tabs:["home"]},
  {g:"chars",l:"Postavy",tabs:["chars","wiz"]},
  {g:"char",l:()=>{const c=cur();return c?pubTrim(c.name||"Bez jména",22):"Postava"},tabs:["sheet","play","log","palbum"]},
  {g:"chron",l:"Kroniky",tabs:["chron","cal"]},
  {g:"tools",l:"Wiki a nástroje",tabs:["wiki","lib","npc","album","music","io"]},
  {g:"set",l:"Nastavení",tabs:["set","st"]}];
let NAVLAST={};try{NAVLAST=JSON.parse(localStorage.getItem(LKEY+"-navlast")||"{}")||{}}catch(e){}
const navGroupOf=t=>NAV_GROUPS.find(G=>G.tabs.includes(t));
function navHtml(){const T0=tabsList(),btn=([k,l])=>`<button data-act="tab" data-tab="${k}" aria-current="${UI.tab===k}"${k==="wiz"?' class="wizt"':""}>${l}</button>`;
  const nav=document.getElementById("tabs");
  if(LAY.flat||PEEK){if(nav)nav.classList.remove("grouped");return T0.map(btn).join("")}
  if(nav)nav.classList.add("grouped");
  const groups=[];T0.forEach(([k,l])=>{const G=navGroupOf(k)||{g:"x_"+k,l,tabs:[k]};let e=groups.find(x=>x.G.g===G.g);if(!e){e={G,items:[]};groups.push(e)}e.items.push([k,l])});
  const act=groups.find(e=>e.items.some(([k])=>k===UI.tab));if(act)NAVLAST[act.G.g]=UI.tab;
  try{localStorage.setItem(LKEY+"-navlast",JSON.stringify(NAVLAST))}catch(e){}
  const top=groups.map(e=>{const on=e===act,lab=typeof e.G.l==="function"?e.G.l():e.G.l,to=e.items.some(([k])=>k===NAVLAST[e.G.g])?NAVLAST[e.G.g]:e.items[0][0];
    return `<button data-act="tabGrp" data-to="${to}" data-g="${e.G.g}" aria-current="${on}"${e.items.length>1?' class="hasSub"':""}${e.items.some(([k])=>k==="wiz")&&!on?' data-wiz="1"':""}><span class="tl">${esc(lab)}</span><span class="ts">${({home:"⌂",chars:"Postavy",char:"Postava",chron:"Kroniky",tools:"Wiki",set:"⚙"})[e.G.g]||esc(lab)}</span>${e.items.length>1?' <span class="grpn" aria-hidden="true">▾</span>':""}</button>`}).join("");
  const sub=act&&act.items.length>1?`<div class="subrow" role="group" aria-label="Podzáložky">${act.items.map(btn).join("")}</div>`:"";
  return `<div class="grprow">${top}</div>${sub}`}
A.tabGrp=t=>A.tab({dataset:{tab:t.dataset.to}});

/* ---------- Profil a album postavy jako samostatná záložka ---------- */
function vPalbum(){const c=cur();if(!c)return `<section class="sec"><p class="note">Nejdřív otevři postavu.</p></section>`;return pubSection(c)}
{const _t=tabsList;tabsList=function(){const t=_t.apply(this,arguments);if(cur()&&!t.some(x=>x[0]==="palbum")){const i=t.findIndex(x=>x[0]==="log");if(i>=0)t.splice(i+1,0,["palbum","Profil a album"])}return t}}
TAB_SHORT.palbum="Album";TAB_SHORT.album="TV album";
LAY_TABS.splice(LAY_TABS.findIndex(x=>x[0]==="log")+1,0,["palbum","Profil a album"]);
document.addEventListener("change",e=>{if(e.target.id==="layFlat"){LAY.flat=!e.target.checked;laySave();render()}});
{const _c=layCard;layCard=function(){const h=_c.apply(this,arguments),mark='<details open><summary><b>Horní záložky</b></summary>';
  return h.replace(mark,`<label class="inline small" style="gap:8px;margin:0 0 8px;cursor:pointer"><input type="checkbox" id="layFlat"${LAY.flat?"":" checked"}> <span><b>Seskupit záložky</b> – nahoře skupiny (Postavy, postava, Kroniky, Wiki a nástroje, Nastavení), pod nimi jejich podzáložky</span></label>`+mark)}}
