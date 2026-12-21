/* ===================== RITUÁLY ZDARMA ZA TEČKY + VLASTNÍ ROZLOŽENÍ ===================== */

/* ---------- rituály / ceremonie / formule zdarma: 1 za každou tečku disciplíny ---------- */
const ritPaid=(c,d,n)=>(c.xp||[]).some(x=>x.key==="rit:"+d.id+":"+n&&(+x.amt||0)<0);
function ritFree(c,d){const L=d&&libFind("disciplines",d.name);if(!L||!(L.rituals||[]).length)return 0;
  const freeKnown=(d.rituals||[]).filter(n=>!ritPaid(c,d,n)).length;return Math.max(0,(+d.v||0)-freeKnown)}
const ritWord=(L,n)=>isFormula(L)?plural(n,"formuli","formule","formulí"):L.ritKind==="Ceremony"?plural(n,"ceremonii","ceremonie","ceremonií"):plural(n,"rituál","rituály","rituálů");
{const _s=ritSection;ritSection=function(c,d,i,L){let h=_s.apply(this,arguments);const f=c.xpMode?ritFree(c,d):0;if(!f)return h;
  h=h.replace(/<span class="mono small">\d+ XP<\/span>/g,'<span class="mono small">zdarma</span>').replace(" (level × 3 XP)"," (zdarma)");
  const note=`<p class="note small ritfree" style="margin:8px 0 0">🎁 Za tečky v ${esc(d.name)} máš ${f} ${ritWord(L,f)} zdarma (do úrovně ${+d.v||0}). Vyber v nabídce – za XP se nic neodečte.</p>`;
  const i0=h.indexOf("</div>",h.indexOf('data-act="ritOpen"'));return i0<0?h+note:h.slice(0,i0+6)+note+h.slice(i0+6)}}
{const _l=A.ritLearn;A.ritLearn=t=>{const c=cur(),d=c&&c.disc[+t.dataset.i];if(!d||!c.xpMode||!ritFree(c,d))return _l(t);
  const L=libFind("disciplines",d.name),r=L&&L.rituals.find(x=>x.name===t.dataset.n);if(!r)return;
  if(ritBlock(r,d.v,d.known)){toast(ritBlock(r,d.v,d.known));return}
  d.rituals=d.rituals||[];if(!d.rituals.includes(r.name))d.rituals.push(r.name);
  c.xp.push({id:uid(),date:today(),amt:0,note:`${r.name} (level ${r.level}) – zdarma za tečku v ${d.name}`,key:"note",lvl:0});
  if(!ritFree(c,d))UI.ritOpen=null;touchChar();render();toast(`${r.name} – naučeno zdarma`)}}
{const _b=A.buyOk;A.buyOk=function(){const b=UI.buy,c=cur();const r=_b.apply(this,arguments);
  try{if(b&&b.kind==="up"&&c&&/^disc:/.test(b.key||"")){const d=c.disc.find(x=>"disc:"+x.id===b.key);if(d&&ritFree(c,d)){const L=libFind("disciplines",d.name);UI.ritOpen=d.id;render();
    toast(`Nová tečka v ${d.name}: vyber si ${ritWord(L,1)} zdarma`);setTimeout(()=>{const e=document.querySelector(".ritfree");if(e)e.scrollIntoView({block:"center",behavior:"smooth"})},60)}}}catch(e){}return r}}

/* ---------- vlastní rozložení: pořadí záložek, skryté záložky, pořadí v kronice a na listu ---------- */
const LAYK=LKEY+"-layout";
let LAY={tabs:[],hide:[],ch:[],sheet:[],play:null};
try{const o=JSON.parse(localStorage.getItem(LAYK)||"null");if(o)LAY={...LAY,...o}}catch(e){}
const LAY_TABS=[["home","⌂ Menu"],["chars","Postavy"],["wiz","Průvodce"],["sheet","List postavy"],["play","Hra"],["log","Deník a XP"],["chron","Kroniky"],["cal","Herní dny"],["wiki","Wiki"],["npc","Moje NPC"],["album","🖼 Album"],["set","Nastavení"],["st","Administrace"]];
const LAY_FIXED=["home","set"];
const LAY_CH=[["over","Přehled"],["pc","Koterie"],["npc","NPC"],["board","Board postav"],["maps","Mapy"],["hd","Handouty"],["net","Síť vztahů"],["gen","🎲 Inspirace"],["music","🎵 Hudba"],["album","🖼 Album"]];
const LAY_SHEET=[["Identity","Identita"],["Look & History","Vzhled a minulost"],["Description","Popis"],["Attributes","Atributy"],["Skills","Dovednosti"],["Disciplines","Disciplíny"],["Merits, Flaws & Backgrounds","Výhody a slabosti"],["Equipment","Vybavení"],["Custom","Vlastní sekce"],["Convictions & Touchstones","Přesvědčení a ukotvení"],["Public profile","Veřejný profil a album"]];
const layOrd=(keys,pref)=>{const P=(pref||[]).filter((k,i,a)=>keys.includes(k)&&a.indexOf(k)===i);let q=0;return keys.map(k=>P.includes(k)?P[q++]:k)};
const laySort=(arr,key,pref)=>{if(!(pref||[]).length)return arr;const ord=layOrd(arr.map(key),pref);return arr.slice().sort((a,b)=>ord.indexOf(key(a))-ord.indexOf(key(b)))};
let layTimer=null;
function laySave(){try{localStorage.setItem(LAYK,JSON.stringify(LAY))}catch(e){}
  clearTimeout(layTimer);layTimer=setTimeout(()=>{try{if(typeof WEB!=="undefined"&&WEB.fs&&WEB.user)WEB.fs.doc("users/"+WEB.user.uid).set({layout:{...LAY,play:LAY.play&&Array.isArray(LAY.play.cols)?{cols:Object.fromEntries(LAY.play.cols.map((c,i)=>["c"+i,c]))}:null}},{merge:true}).catch(()=>{})}catch(e){}},600)}
async function layLoad(){try{if(!(typeof WEB!=="undefined"&&WEB.fs&&WEB.user))return;const d=await WEB.fs.doc("users/"+WEB.user.uid).get();const o=d.exists&&d.data().layout;
  if(o&&typeof o==="object"){LAY={tabs:o.tabs||[],hide:o.hide||[],ch:o.ch||[],sheet:o.sheet||[],play:o.play&&o.play.cols?{cols:Array.isArray(o.play.cols)?o.play.cols:Object.keys(o.play.cols).sort().map(k=>o.play.cols[k])}:null};try{localStorage.setItem(LAYK,JSON.stringify(LAY))}catch(e){}}}catch(e){}}
{const _ic=initCloud;initCloud=async function(){const r=await _ic.apply(this,arguments);try{await layLoad();render()}catch(e){}return r}}
// horní záložky
{const _t=tabsList;tabsList=function(){const t=_t.apply(this,arguments);if(PEEK)return t;
  return laySort(t.filter(([k])=>!LAY.hide.includes(k)||k===UI.tab||LAY_FIXED.includes(k)),x=>x[0],LAY.tabs)}}
// list postavy: sekce v pořadí hráče
function laySheetKey(piece){if(piece.includes("<h2>Vlastní sekce</h2>"))return "Custom";for(const [en] of LAY_SHEET)if(piece.includes(`<span class="en">${esc(en)}</span>`))return en;return null}
{const _v=vSheet;vSheet=function(){let h=_v.apply(this,arguments);if(typeof sheetExtra==="function")h=sheetExtra(h);if(!LAY.sheet.length)return h;
  const mark='<section class="sec">',st=[];let i=h.indexOf(mark);while(i>=0){st.push(i);i=h.indexOf(mark,i+1)}if(st.length<2)return h;
  const endLast=h.lastIndexOf("</section>")+10;if(endLast<st[st.length-1])return h;
  const pieces=st.map((s,j)=>h.slice(s,j<st.length-1?st[j+1]:endLast)),keys=pieces.map(laySheetKey);if(keys.some(k=>!k))return h;
  const ord=layOrd(keys,LAY.sheet),sorted=pieces.map((p,j)=>[p,keys[j]]).sort((a,b)=>ord.indexOf(a[1])-ord.indexOf(b[1])).map(x=>x[0]);
  return h.slice(0,st[0])+sorted.join("")+h.slice(endLast)}}
// kronika: pořadí podzáložek (přerovná tlačítka po vykreslení)
function layChNav(){if(!LAY.ch.length)return;document.querySelectorAll(".chnav").forEach(n=>{const bs=[...n.querySelectorAll(':scope > button[data-act="chTab"]')];if(bs.length<2)return;
  const ord=layOrd(bs.map(b=>b.dataset.v),LAY.ch);const tail=bs[bs.length-1].nextSibling;bs.slice().sort((a,b)=>ord.indexOf(a.dataset.v)-ord.indexOf(b.dataset.v)).forEach(b=>n.insertBefore(b,tail))})}
{const _r=render;render=function(){_r.apply(this,arguments);try{layChNav()}catch(e){}}}

// nastavení
function layList(kind,items){const pref=kind==="tabs"?LAY.tabs:kind==="ch"?LAY.ch:LAY.sheet,ord=layOrd(items.map(x=>x[0]),pref),lab=Object.fromEntries(items);
  return `<ol class="laylist" data-kind="${kind}">${ord.map((k,i)=>`<li draggable="true" data-k="${esc(k)}"${kind==="tabs"&&LAY.hide.includes(k)?' class="off"':""}><span class="grip" aria-hidden="true">⠿</span><span class="grow">${esc(lab[k])}</span>
    ${kind==="tabs"?(LAY_FIXED.includes(k)?'<span class="small muted">vždy</span>':`<label class="small layvis"><input type="checkbox" data-layhide="${esc(k)}"${LAY.hide.includes(k)?"":" checked"}> zobrazit</label>`):""}
    <button class="btn sm ghost" data-act="layMv" data-kind="${kind}" data-k="${esc(k)}" data-d="-1" ${i===0?"disabled":""} aria-label="Výš">↑</button><button class="btn sm ghost" data-act="layMv" data-kind="${kind}" data-k="${esc(k)}" data-d="1" ${i===ord.length-1?"disabled":""} aria-label="Níž">↓</button></li>`).join("")}</ol>`}
function layCard(){const ch=LAY_CH.filter(([k])=>!["gen","music","album"].includes(k)||ST.owner||(CH.list||[]).some(m=>typeof chCanManage==="function"&&chCanManage(m)));
  return `<div class="card laycard" id="layCard"><div class="card-h"><span class="label">Rozložení aplikace</span><button class="btn sm ghost" data-act="layReset" style="margin-left:auto">Výchozí rozložení</button></div>
   <p class="small muted" style="margin:4px 0 10px">Přeskládej si, co chceš mít po ruce. Přetáhni řádek myší, nebo použij šipky. Ukládá se k tvému účtu, takže to platí na všech zařízeních.</p>
   <div class="laygrid"><details open><summary><b>Horní záložky</b></summary><p class="small muted" style="margin:4px 0">Záložky, které nepoužíváš, můžeš schovat. Menu a Nastavení zůstanou vždy.</p>${layList("tabs",LAY_TABS)}</details>
   <details open><summary><b>Záložky v kronice</b></summary>${layList("ch",ch)}</details>
   <details open><summary><b>Sekce na listu postavy</b></summary>${layList("sheet",LAY_SHEET)}</details></div>
   <p class="small muted" style="margin:10px 0 0"><b>Záložka Hra:</b> bloky (Hlad, Zdraví, Hod kostkami, Schopnosti…) přesuneš přímo tam – chyť je za úchyt ⠿ a přetáhni, klidně i do druhého sloupce.${LAY.play?` <button class="btn sm ghost" data-act="playReset">Vrátit Hru na výchozí</button>`:""}</p></div>`}
{const _vs=vSet;vSet=function(){const h=_vs.apply(this,arguments),card=layCard();const i=h.indexOf('<div class="card"><div class="card-h"><span class="label">Účet</span>');return i>=0?h.slice(0,i)+card+h.slice(i):h+card}}
function layItems(kind){return kind==="tabs"?LAY_TABS:kind==="ch"?LAY_CH:LAY_SHEET}
function laySet(kind,ord){LAY[kind]=ord;laySave();const op=[...document.querySelectorAll(".laycard details")].map(d=>d.open);render();const ds=document.querySelectorAll(".laycard details");op.forEach((o,i)=>{if(ds[i])ds[i].open=o})}
Object.assign(A,{
  layMv:t=>{const kind=t.dataset.kind,ord=layOrd(layItems(kind).map(x=>x[0]),LAY[kind]),i=ord.indexOf(t.dataset.k),j=i+(+t.dataset.d);if(i<0||j<0||j>=ord.length)return;[ord[i],ord[j]]=[ord[j],ord[i]];laySet(kind,ord)},
  layReset:()=>{LAY={tabs:[],hide:[],ch:[],sheet:[],play:null};laySave();render();toast("Rozložení vráceno na výchozí")}});
document.addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.layhide;if(!k)return;const s=new Set(LAY.hide);if(e.target.checked)s.delete(k);else s.add(k);LAY.hide=[...s];laySave();
  const li=e.target.closest("li");if(li)li.classList.toggle("off",!e.target.checked);document.getElementById("tabs").innerHTML=tabsList().map(([k,l])=>`<button data-act="tab" data-tab="${k}" aria-current="${UI.tab===k}"${k==="wiz"?' class="wizt"':""}>${l}</button>`).join("");if(typeof tabsMobile==="function")tabsMobile()});
// tažení myší (desktop)
{let drag=null;
  document.addEventListener("dragstart",e=>{const li=e.target.closest&&e.target.closest(".laylist li");if(!li)return;drag=li;li.classList.add("drag");try{e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",li.dataset.k)}catch(x){}});
  document.addEventListener("dragover",e=>{if(!drag)return;const li=e.target.closest&&e.target.closest(".laylist li");if(!li||li===drag||li.parentNode!==drag.parentNode)return;e.preventDefault();
    const r=li.getBoundingClientRect();li.parentNode.insertBefore(drag,e.clientY<r.top+r.height/2?li:li.nextSibling)});
  document.addEventListener("drop",e=>{if(drag)e.preventDefault()});
  document.addEventListener("dragend",()=>{if(!drag)return;const ol=drag.parentNode;drag.classList.remove("drag");drag=null;if(!ol||!ol.dataset.kind)return;laySet(ol.dataset.kind,[...ol.children].map(x=>x.dataset.k))})}

/* ---------- záložka Hra: přetahování bloků mezi sloupci ---------- */
function playKey(el){if(el.classList.contains("sec-h")||el.classList.contains("pph"))return null;if(el.classList.contains("roller"))return "roller";
  for(const q of [":scope > .card-h .label",":scope > .inline > .label",":scope > .trk-h h3 .en",":scope > .trk-h h3",":scope > .card-h .label",":scope > .card-h h3",":scope > .card-h span",":scope > .label",":scope > .wsub",":scope > h3"]){const h=el.querySelector(q);const t=h&&h.textContent.trim();if(t)return t.slice(0,40)}
  return el.id||(el.classList[0]?"."+el.classList[0]:null)}
function playApply(){if(UI.tab!=="play")return;const cols=[...document.querySelectorAll("#view .play > section")];if(cols.length<2)return;
  cols.forEach(sct=>[...sct.children].forEach(el=>{const k=playKey(el);if(!k)return;el.dataset.pk=k;el.classList.add("pmov");
    if(!el.querySelector(".pgrip")){const hd=el.querySelector(":scope > .trk-h, :scope > .card-h");const g='<button type="button" class="pgrip" aria-label="Přesunout blok" title="Přetáhni a přesuň">⠿</button>';
      if(hd)hd.insertAdjacentHTML("afterbegin",g);else{el.classList.add("pfree");el.insertAdjacentHTML("afterbegin",g)}}}));
  const P=LAY.play;if(!P||!Array.isArray(P.cols))return;
  const all=new Map();cols.forEach(sct=>sct.querySelectorAll(":scope > .pmov").forEach(el=>{if(!all.has(el.dataset.pk))all.set(el.dataset.pk,el)}));
  const rest=cols.map(sct=>[...sct.querySelectorAll(":scope > .pmov")].filter(el=>!P.cols.some(c=>c.includes(el.dataset.pk))));
  P.cols.forEach((keys,ci)=>{const sct=cols[ci];if(!sct)return;keys.forEach(k=>{const el=all.get(k);if(el){sct.appendChild(el);all.delete(k)}})});
  rest.forEach((els,ci)=>els.forEach(el=>cols[ci].appendChild(el)))}
function playSave(){const cols=[...document.querySelectorAll("#view .play > section")];LAY.play={cols:cols.map(sct=>[...sct.querySelectorAll(":scope > .pmov")].map(x=>x.dataset.pk))};laySave()}
{const _r=render;render=function(){_r.apply(this,arguments);try{playApply()}catch(e){}}}
A.playReset=()=>{LAY.play=null;laySave();render();toast("Záložka Hra má zase výchozí rozložení")};
{let PD=null;
  document.addEventListener("pointerdown",e=>{const g=e.target.closest&&e.target.closest(".pgrip");if(!g||(e.button||0)!==0)return;const el=g.closest(".pmov");if(!el)return;e.preventDefault();
    const r=el.getBoundingClientRect(),ph=document.createElement("div");ph.className="pph";ph.style.height=r.height+"px";el.parentNode.insertBefore(ph,el);
    const st=el.getAttribute("style");el.classList.add("pdrag");el.style.cssText+=`;position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;z-index:90;pointer-events:none;margin:0`;
    PD={el,ph,st,dx:e.clientX-r.left,dy:e.clientY-r.top,y:e.clientY};try{g.setPointerCapture(e.pointerId)}catch(x){}});
  document.addEventListener("pointermove",e=>{if(!PD)return;if(!PD.ph.isConnected){PD=null;return}e.preventDefault();PD.y=e.clientY;
    PD.el.style.left=(e.clientX-PD.dx)+"px";PD.el.style.top=(e.clientY-PD.dy)+"px";
    const t=document.elementFromPoint(e.clientX,e.clientY),over=t&&t.closest&&t.closest(".pmov"),col=t&&t.closest&&t.closest(".play > section");
    if(over&&over!==PD.el&&over.parentNode&&over.parentNode.matches(".play > section")){const r=over.getBoundingClientRect();over.parentNode.insertBefore(PD.ph,e.clientY<r.top+r.height/2?over:over.nextSibling)}
    else if(col&&!over){const ls=[...col.querySelectorAll(":scope > .pmov")].filter(x=>x!==PD.el),last=ls[ls.length-1];if(!last||e.clientY>last.getBoundingClientRect().bottom)col.appendChild(PD.ph);else if(e.clientY<ls[0].getBoundingClientRect().top)col.insertBefore(PD.ph,ls[0])}
    if(!PD.sc){PD.sc=setInterval(()=>{if(!PD){return}const y=PD.y;if(y<70)window.scrollBy(0,-14);else if(y>innerHeight-70)window.scrollBy(0,14)},30)}},{passive:false});
  const end=()=>{if(!PD)return;const {el,ph,st,sc}=PD;PD=null;clearInterval(sc);el.classList.remove("pdrag");if(st==null)el.removeAttribute("style");else el.setAttribute("style",st);
    if(ph.isConnected){ph.parentNode.insertBefore(el,ph);ph.remove();playSave()}};
  document.addEventListener("pointerup",end);document.addEventListener("pointercancel",end)}
