/* ===================== RENDER ===================== */
function tabsList(){if(PEEK)return [["sheet","List postavy"],["play","Hra"],["log","Deník a XP"]];const t=[["chars","Postavy"]];if(S.draft)t.push(["wiz","Průvodce"]);const r=t.concat([["sheet","List postavy"],["play","Hra"],["log","Deník a XP"],["npc","NPC"],["lib","Knihovna"],["io","Záloha"]]);if(typeof WEB!=="undefined"&&WEB.on)r.splice(1,0,["chron","Kroniky"]);if(ST.owner)r.push(["st","Administrace"]);return r}
// nejvyšší délka textů z hlavičky (kvůli PDF)
const MAXLEN={name:30,player:40,chronicle:40,concept:50,clan:40,predator:40,generation:12,sire:40,ambition:60,desire:60,embrace:30};
const MAXLAB={name:"Name",player:"Player",chronicle:"Chronicle",concept:"Concept",clan:"Clan",predator:"Predator Type",generation:"Generation",sire:"Sire",ambition:"Ambition",desire:"Desire",embrace:"Embraced"};
function applyMaxLen(){document.querySelectorAll("input[data-f],input[data-df]").forEach(el=>{const f=el.dataset.f,df=el.dataset.df;
  const k=f!=null?(MAXLEN[f]?f:null):(df&&/^c\.[a-z]+$/.test(df)&&MAXLEN[df.slice(2)]?df.slice(2):null);if(!k)return;
  el.maxLength=MAXLEN[k];el.title=`Nejvýš ${MAXLEN[k]} znaků – delší text by se v PDF nevešel`})}
function render(){
  hideTip();applyTable(UI.tab==="wiz"?null:cur());
  if(UI.tab!=="sheet"&&!(UI.tab==="play"&&UI.buy?.kind==="hum"))UI.buy=null;
  const c=cur();
  document.getElementById("who").textContent=UI.tab==="wiz"&&S.draft?`Tvorba postavy: ${S.draft.c.name||"bez jména"}`:c?`${c.name||"Bez jména"}${c.clan?" · "+c.clan:""}${c.example?" · ukázka":""}${PEEK?" · postava hráče "+stPName(PEEK.uid):""}`:"Žádná postava není otevřená";
  document.getElementById("tabs").innerHTML=tabsList().map(([k,l])=>`<button data-act="tab" data-tab="${k}" aria-current="${UI.tab===k}"${k==="wiz"?' class="wizt"':""}>${l}</button>`).join("");
  fillDatalists();
  const v=document.getElementById("view");
  if(UI.tab==="wiz"&&!S.draft)UI.tab="chars";
  if(["sheet","play","log"].includes(UI.tab)&&!c){v.innerHTML=`<div class="empty"><p>Nejdřív vytvoř nebo otevři postavu.</p><p style="margin-top:12px"><button class="btn pri" data-act="wzStart">Nová postava s průvodcem</button></p></div>`;return}
  if(UI.tab==="st"&&!ST.owner)UI.tab="chars";
  if(PEEK&&!["sheet","play","log"].includes(UI.tab))UI.tab="sheet";
  if(UI.tab==="chron"&&!(typeof WEB!=="undefined"&&WEB.on))UI.tab="chars";
  v.innerHTML=(PEEK?peekBar():"")+({home:vHome,set:vSet,chars:vChars,chron:vChron,wiz:vWiz,sheet:vSheet,play:vPlay,log:vLog,npc:vNpc,lib:vLib,wiki:vWiki,cal:vCal,music:vMusic,io:vIO,st:vAdmin})[UI.tab]();
  applyCollapse();applyLock();applyMaxLen();
  document.getElementById("buy").innerHTML=buyBar();document.body.style.paddingBottom=UI.buy?"140px":"";
  UI.fresh=false;
}
let COLL=new Set();try{COLL=new Set(JSON.parse(localStorage.getItem(LKEY+"-coll")||"[]"))}catch(e){}
function applyCollapse(){const root=document.getElementById("view");if(!root||!root.querySelectorAll)return;
  root.querySelectorAll(".sec, .trk, section").forEach(el=>{const hd=[...el.children].find(x=>x.classList&&(x.classList.contains("sec-h")||x.classList.contains("trk-h")));if(!hd)return;const h=hd.querySelector("h2,h3");if(!h)return;
    const key=UI.tab+":"+(h.querySelector(".en")?.textContent||h.textContent).trim().slice(0,40);
    if(!hd.querySelector(".coll")){const b=document.createElement("button");b.type="button";b.className="coll";b.dataset.act="coll";b.dataset.k=key;b.title="Sbalit / rozbalit";b.setAttribute("aria-label","Sbalit nebo rozbalit "+h.textContent.trim());hd.insertBefore(b,hd.firstChild)}
    const on=COLL.has(key);el.classList.toggle("collapsed",on);const b=hd.querySelector(".coll");b.setAttribute("aria-expanded",String(!on))})}
const LOCK_OK=[/^(ambition|desire|notes|convNotes)$/,/^profile\./,/^story\./,/^items\./,/^sections\./,/^adv\.\d+\.note$/,/^disc\.\d+\.custom\.\d+\.note$/];
const OPEN_DET=new Set();
const lockedF=(c,p)=>!!(c&&c.xpMode&&p&&!LOCK_OK.some(r=>r.test(p))&&!OPEN_DET.has(c.id+"|"+p));
function applyLock(){const c=cur();if(UI.tab!=="sheet"||!c||!c.xpMode)return;const root=document.getElementById("view");if(!root||!root.querySelectorAll)return;
  root.querySelectorAll("[data-f]").forEach(el=>{const pf=el.dataset.f;if(/^adv\.\d+\.det\./.test(pf)&&!String(getPath(c,pf)??"").trim())OPEN_DET.add(c.id+"|"+pf);if(!lockedF(c,pf))return;if(el.tagName==="SELECT"||el.type==="checkbox")el.disabled=true;else{el.readOnly=true;el.tabIndex=-1;el.removeAttribute("list");el.placeholder=""}el.classList.add("locked-in")});
  root.querySelectorAll('[data-act="detRand"][data-s="f"],[data-act="detSkill"][data-s="f"]').forEach(b=>{const d=getPath(c,b.dataset.p)||{};const miss=b.dataset.act==="detRand"?!b.dataset.all:((d.skills||[]).length<+b.dataset.max);if(miss)return;b.disabled=true;b.title="Uzamčeno"})}
async function setPortrait(id,file){const c=PEEK&&PEEK.c.id===id?PEEK.c:S.chars[id];if(!c)return;if(!/^image\//.test(file.type)){toast("Tohle není obrázek.");return}
  try{const url=URL.createObjectURL(file);const img=await new Promise((ok,ko)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=ko;im.src=url});
    const S0=320,side=Math.min(img.naturalWidth,img.naturalHeight),sx=(img.naturalWidth-side)/2,sy=(img.naturalHeight-side)/2*0.6;
    const cv=document.createElement("canvas");cv.width=S0;cv.height=S0;const g=cv.getContext("2d");g.fillStyle="#1a1414";g.fillRect(0,0,S0,S0);g.drawImage(img,sx,sy,side,side,0,0,S0,S0);URL.revokeObjectURL(url);
    c.portrait=cv.toDataURL("image/jpeg",.84);touch("c_"+c.id);render();toast("Obrázek uložen")}catch(e){toast("Obrázek se nepodařilo načíst.")}}
function applyTheme(v){const r=document.documentElement;if(!v||v==="auto")r.removeAttribute("data-theme");else r.setAttribute("data-theme",v);const sel=document.getElementById("themeSel");if(sel&&sel.value!==(v||"auto"))sel.value=v||"auto"}
(function(){let v="dark";try{v=localStorage.getItem(LKEY+"-theme")||"dark"}catch(e){}applyTheme(v);const sel=document.getElementById("themeSel");if(sel){sel.value=v;sel.addEventListener("change",()=>{try{localStorage.setItem(LKEY+"-theme",sel.value)}catch(e){}applyTheme(sel.value)})}})();
// popis postavy (4. strana listu)
const PROF=[["civil","Občanské jméno","Civil name"],["sect","Sekta","Sect"],["trueAge","Skutečný věk","True Age"],["apparentAge","Zdánlivý věk","Apparent Age"],["dob","Datum narození","Date of Birth"],["dod","Datum smrti","Date of Death"],["gender","Pohlaví","Gender"],["ethnicity","Etnicita","Race"],["nationality","Národnost","Nationality"],["hair","Vlasy","Hair"],["eyes","Oči","Eyes"],["height","Výška","Height"],["weight","Váha","Weight"],["build","Postava","Build"]];
const profV=(c,en)=>{const P=c.profile||{},f=PROF.find(x=>x[2]===en);let v=f?P[f[0]]:"";if(en==="Date of Death"&&!v)v=c.embrace||"";return v||""};
function fillDatalists(){
  const o=a=>a.map(x=>`<option value="${esc(x.name)}"></option>`).join("");
  document.getElementById("dl-clans").innerHTML=o(S.lib.clans);
  document.getElementById("dl-disc").innerHTML=o(S.lib.disciplines);
  document.getElementById("dl-pred").innerHTML=o(S.lib.predators);
  document.getElementById("dl-items").innerHTML=o(S.lib.items);
}

/* ---- Postavy ---- */
function vChars(){
  const cards=S.order.map(id=>{const c=S.chars[id];if(!c)return"";const conf=UI.confirm===id;
    return `<article class="pc${id===S.cur?" cur":""}" data-act="open" data-id="${id}">
      <div class="inline">${c.example?'<span class="chip">ukázka</span>':""}${c.clan?`<span class="chip clan">${esc(c.clan)}</span>`:""}${c.player&&!c.example?`<span class="chip" title="Hráč">👤 ${esc(c.player)}</span>`:""}${chChip(c)}${(()=>{const n=auditCount(c);return n.err+n.warn?`<span class="chip warnchip" title="Kontrola postavy – otevři List">⚠ ${n.err+n.warn}</span>`:""})()}</div>
      <div class="pc-head"><label class="avatar${c.portrait?"":" empty"}" data-act="pickPortrait" title="${c.portrait?"Změnit obrázek":"Nahrát obrázek postavy"}">${c.portrait?`<img src="${c.portrait}" alt="">`:`<span>${esc((c.name||"?").trim().charAt(0).toUpperCase())}</span><em>+ foto</em>`}<input type="file" accept="image/*" data-act-change="portrait" data-id="${id}" hidden></label><h3>${esc(c.name||"Bez jména")}</h3></div>
      <div class="meta">${esc(c.concept||"Bez konceptu")}${c.chronicle?" · "+esc(c.chronicle):""}</div>
      <div class="meta mono">Hunger ${c.trk.hunger} · Humanity ${c.trk.hum} · XP ${xpAvail(c)}</div>
      <div class="acts">${conf?`<span class="confirm">Smazat postavu? <button class="btn sm pri" data-act="delChar" data-id="${id}">Smazat</button><button class="btn sm" data-act="cancel">Ne</button></span>`:
      `<button class="btn sm" data-act="open" data-id="${id}" data-go="sheet">List</button><button class="btn sm" data-act="open" data-id="${id}" data-go="play">Hrát</button><button class="btn sm ghost" data-act="dupChar" data-id="${id}">Duplikovat</button><button class="btn sm ghost" data-act="askDel" data-id="${id}">Smazat</button>`}</div>
    </article>`}).join("");
  const d=S.draft;
  return `<section class="sec"><div class="sec-h"><h2>Tvoje postavy</h2><div class="inline"><button class="btn pri" data-act="wzStart">Nová postava s průvodcem</button><button class="btn" data-act="newChar">Prázdný list</button></div></div>
  ${d?`<div class="note" style="margin-bottom:16px"><div class="inline"><span>V průvodci máš rozpracovanou postavu <b>${esc(d.c.name||"bez jména")}</b> (krok ${d.step+1} z ${WSTEPS.length}).</span>${UI.confirm==="draft"?`<span class="confirm">Zahodit? <button class="btn sm pri" data-act="wzDiscard">Zahodit</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn sm pri" data-act="tab" data-tab="wiz">Pokračovat</button><button class="btn sm ghost" data-act="askDraft">Zahodit</button>`}</div></div>`:""}
  ${S.order.length?`<div class="cards">${cards}</div>`:`<div class="empty">Zatím tu nic není. Založ první postavu s průvodcem, nebo ji nahraj v záložce Záloha.</div>`}
  <p class="note" style="margin-top:18px">Každý hráč si tu vede vlastní postavy. Když jsi přihlášený, ukládají se do tvého účtu a vidíš je jen ty. Herní pojmy jsou anglicky s českým překladem pod nimi. Na podtržené pojmy najeď myší nebo klepni a uvidíš, k čemu slouží.</p></section>`;
}

/* ---- List postavy ---- */

/* ===================== TYP PREDÁTORA – co z něj postava má ===================== */
// c.predGrant = {pred, disc, spec:[skill,text]|null, hum, bp, adv:[{name,kind,v}], guess}
const predDiscNames=(pr,clan)=>predDiscOpts(pr,clan).map(o=>o.n);
function inferPredGrant(c){const pr=libFind("predators",c.predator);if(!pr)return null;
  const g={pred:pr.name,disc:"",spec:null,hum:+pr.hum||0,bp:+pr.bp||0,adv:[],guess:true};
  const opts=predDiscNames(pr,c.clan);g.disc=opts.find(n=>c.disc.some(d=>lc(d.name)===lc(n)&&(+d.v||0)>0))||"";
  for(const [sk,txt] of pr.specs||[]){if(String(c.skills[sk]?.spec||"").toLowerCase().includes(lc(txt))){g.spec=[sk,txt];break}}
  (pr.gain||[]).forEach(sl=>{const opts2=sl.split?sl.among.map(([n,k])=>({n,k,v:0})):sl;
    opts2.forEach(o=>{const a=c.adv.find(x=>lc(x.name)===lc(o.n)&&!x._pg);if(!a)return;if(!sl.split&&sl.length>1&&g.adv.some(x=>x.slot===sl))return;
      const v=sl.split?Math.min(+a.v||0,sl.split):Math.min(+a.v||0,+o.v||0);if(v<=0)return;a._pg=1;g.adv.push({name:a.name,kind:a.kind,v,slot:sl})})});
  c.adv.forEach(a=>delete a._pg);g.adv.forEach(x=>delete x.slot);return g}
function ensurePredGrant(c){if(!c||c.predGrant!==undefined)return;const g=inferPredGrant(c);c.predGrant=g||null;
  if(g)g.adv.forEach(x=>{const a=c.adv.find(y=>lc(y.name)===lc(x.name));if(a&&a.fromPred==null)a.fromPred=x.v});touch("c_"+c.id)}
function predGrantLines(c,g){if(!g)return [];const L=[];
  if(g.disc)L.push(`+1 tečka ${g.disc}`);if(g.spec)L.push(`Specialty ${SK[g.spec[0]]?.[1]||g.spec[0]}: ${g.spec[1]}`);
  g.adv.forEach(x=>L.push(`${x.name} ${"●".repeat(x.v)} (${(KINDS[x.kind]||[x.kind])[0]})`));
  if(g.hum)L.push(`Humanity ${g.hum>0?"+":""}${g.hum}`);if(g.bp)L.push(`Blood Potency ${g.bp>0?"+":""}${g.bp}`);return L}
function predBox(c){ensurePredGrant(c);const g=c.predGrant;if(!c.predator)return "";
  const L=predGrantLines(c,g);
  return `<div class="note predbox" style="margin-top:12px"><div class="inline"><b>Z typu predátora ${esc(c.predator)} máš:</b>${g?.guess?'<span class="small muted" title="Postava vznikla dřív nebo byla importovaná – aplikace to odhadla podle knihovny">odhadnuto</span>':""}<span style="margin-left:auto">${c.xpMode?'<span class="small muted">Změna typu jen po odemčení (dohoda s Vypravěčem)</span>':`<button class="btn sm" data-act="predChangeOpen">Změnit typ predátora…</button>`}</span></div>
   ${L.length?`<ul class="predl">${L.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:`<p class="small muted" style="margin:6px 0 0">${libFind("predators",c.predator)?"Nic se nepodařilo dohledat – při změně typu se nic neodebere.":"Typ není v knihovně, výhody nejde dohledat."}</p>`}</div>`}
// ---- modal změny
function predModal(c){const M=UI.predChange;if(!M)return "";const old=c.predGrant,pr=libFind("predators",M.to);
  const preds=S.lib.predators.filter(p=>!(p.noClans||[]).map(lc).includes(lc(c.clan)));
  const lose=predGrantLines(c,old),dopt=pr?predDiscNames(pr,c.clan):[];
  const slots=pr?(pr.gain||[]).map((sl,i)=>{if(sl.split){const sp=M.split[i]||{},sum=Object.values(sp).reduce((a,b)=>a+(+b||0),0);
      return `<div class="small"><b>Rozděl ${sl.split} ${plural(sl.split,"tečku","tečky","teček")}</b> (${sum}/${sl.split}): ${sl.among.map(([n])=>`<label class="inline" style="gap:4px">${esc(n)} <input type="number" min="0" max="${sl.split}" value="${+sp[n]||0}" data-pm="split.${i}.${n}" style="width:56px"></label>`).join(" ")}</div>`}
    if(sl.length===1)return `<div class="small">${esc(sl[0].n)} ${"●".repeat(sl[0].v)} <span class="muted">${(KINDS[sl[0].k]||[sl[0].k])[0]}${sl[0].note?" · "+esc(sl[0].note):""}</span></div>`;
    return `<label class="small inline">Vyber: <select data-pm="pick.${i}">${sl.map((o,j)=>`<option value="${j}"${(+M.pick[i]||0)===j?" selected":""}>${esc(o.n)} ${"●".repeat(o.v)}</option>`).join("")}</select></label>`}).join(""):"";
  return `<div class="modal-bg" data-act="predChangeClose"><div class="modal" style="max-width:620px" role="dialog" aria-modal="true" data-act="modalNoop">
  <h3>Změna typu predátora</h3>
  <label class="field"><span class="label">Nový typ</span><select data-pm="to">${preds.map(p=>`<option${p.name===M.to?" selected":""}>${esc(p.name)}</option>`).join("")}</select></label>
  <div class="grid g2" style="margin-top:10px;gap:14px"><div><b>Přijdeš o (${esc(c.predator||"—")}):</b>${lose.length?`<ul class="predl lose">${lose.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:'<p class="small muted">nic dohledaného</p>'}
    ${old?.adv?.length?`<p class="small muted">Tečky, které sis k těmto výhodám přikoupil sám, zůstanou.</p>`:""}</div>
   <div><b>Získáš (${esc(M.to)}):</b>${pr?`<div class="list" style="gap:6px;margin-top:6px">
     ${dopt.length?`<label class="small inline">Disciplína +1: <select data-pm="disc">${dopt.map(n=>`<option${n===M.disc?" selected":""}>${esc(n)}</option>`).join("")}</select></label>`:""}
     ${(pr.specs||[]).length?`<label class="small inline">Specialty: <select data-pm="spec">${pr.specs.map(([sk,t],j)=>`<option value="${j}"${(+M.spec||0)===j?" selected":""}>${esc(SK[sk]?.[1]||sk)}: ${esc(t)}</option>`).join("")}</select></label>`:""}
     ${slots}${pr.hum?`<div class="small">Humanity ${pr.hum>0?"+":""}${pr.hum}</div>`:""}${pr.bp?`<div class="small">Blood Potency ${pr.bp>0?"+":""}${pr.bp}</div>`:""}</div>`:""}</div></div>
  <p class="small muted" style="margin-top:10px">Změna se zapíše do Deníku a XP. Nepřesná místa pak ukáže Kontrola postavy.</p>
  <div class="inline" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-act="predChangeClose">Zrušit</button><button class="btn pri" data-act="predChangeApply">Změnit typ</button></div></div></div>`}
function applyPredChange(c,M){const old=c.predGrant,pr=libFind("predators",M.to),log=[];
  // 1) odebrat staré
  if(old){if(old.disc){const d=c.disc.find(x=>lc(x.name)===lc(old.disc));if(d){d.v=Math.max(0,(+d.v||0)-1);log.push(`${d.name} −1`)}}
    if(old.spec){const s=c.skills[old.spec[0]];if(s)s.spec=String(s.spec||"").split(",").map(x=>x.trim()).filter(x=>x&&lc(x)!==lc(old.spec[1])).join(", ")}
    old.adv.forEach(x=>{const i=c.adv.findIndex(a=>lc(a.name)===lc(x.name));if(i<0)return;const a=c.adv[i],take=Math.min(+a.v||0,a.fromPred!=null?+a.fromPred:+x.v);a.v=(+a.v||0)-take;a.fromPred=0;a.note=String(a.note||"").replace(/z predátora( · )?/,"").trim();if(a.v<=0)c.adv.splice(i,1)});
    c.trk.hum=Math.max(0,Math.min(10,(+c.trk.hum||0)-(+old.hum||0)));c.bp=Math.max(0,Math.min(10,(+c.bp||0)-(+old.bp||0)))}
  // 2) přidat nové
  const g={pred:pr.name,disc:"",spec:null,hum:+pr.hum||0,bp:+pr.bp||0,adv:[]};
  if(M.disc){let d=c.disc.find(x=>lc(x.name)===lc(M.disc));if(!d){d={id:uid(),name:M.disc,v:0,known:[],custom:[],rituals:[]};c.disc.push(d)}d.v=Math.min(5,(+d.v||0)+1);g.disc=d.name}
  const sp=(pr.specs||[])[+M.spec||0];if(sp){const s=c.skills[sp[0]];if(s){s.spec=s.spec?s.spec+", "+sp[1]:sp[1]}g.spec=[sp[0],sp[1]]}
  const gains=[];(pr.gain||[]).forEach((sl,i)=>{if(sl.split){Object.entries(M.split[i]||{}).forEach(([n,v])=>{v=+v||0;const k=sl.among.find(x=>x[0]===n)?.[1]||"background";if(v>0)gains.push({name:n,kind:k,v,note:""})});return}
    const o=sl[sl.length===1?0:(+M.pick[i]||0)];if(o)gains.push({name:o.n,kind:o.k,v:+o.v||1,note:o.note||""})});
  gains.forEach(x=>{const m=libFind("merits",x.name),max=m?Math.max(...m.dots):5;let a=c.adv.find(y=>lc(y.name)===lc(x.name)&&!m?.multi);
    if(a){const add=Math.min(x.v,max-(+a.v||0));a.v=(+a.v||0)+add;a.fromPred=(+a.fromPred||0)+add;g.adv.push({name:a.name,kind:a.kind,v:add})}
    else{c.adv.push({id:uid(),kind:x.kind,name:x.name,v:x.v,note:["z predátora",x.note].filter(Boolean).join(" · "),fromPred:x.v,det:{}});g.adv.push({name:x.name,kind:x.kind,v:x.v})}});
  c.trk.hum=Math.max(0,Math.min(10,(+c.trk.hum||0)+g.hum));c.bp=Math.max(0,Math.min(10,(+c.bp||0)+g.bp));
  const from=c.predator;c.predator=pr.name;c.predGrant=g;
  c.xp.push({id:uid(),date:today(),amt:0,note:`Typ predátora ${from||"—"} → ${pr.name}`,key:"pred",lvl:0})}
function predModalInit(c,to){const pr=libFind("predators",to)||S.lib.predators[0];const M={to:pr.name,disc:predDiscNames(pr,c.clan)[0]||"",spec:0,pick:{},split:{}};UI.predChange=M}
function clanInfoHtml(c){const cl=libFind("clans",c.clan),pr=libFind("predators",c.predator);
  if(!cl&&!pr)return "";
  const bane=cl?(c.baneV==="variant"&&cl.vbane?cl.vbane:cl.bane):null;
  return `<div class="grid g2" style="margin-top:14px">${cl?`<div class="note"><b>${esc(cl.name)}</b> ${srcChip(cl.source)}<br>${Ti("Disciplines","Disciplíny")}: ${esc(cl.disciplines)}<br>${Ti("Bane","Prokletí",GL.Bane[1])}: <b>${esc(bane?.n||"")}</b> – ${esc(bane?.t||"")}${cl.vbane?`<br><label class="small inline" style="margin-top:6px">Verze: <select data-f="baneV" style="width:auto"${c.xpMode?" disabled":""}><option value="core"${c.baneV!=="variant"?" selected":""}>základní (${esc(cl.bane.n)})</option><option value="variant"${c.baneV==="variant"?" selected":""}>alternativní (${esc(cl.vbane.n)})</option></select></label>`:""}${cl.comp?`<br>${Ti("Compulsion","Nutkání",GL.Compulsion[1])}: <b>${esc(cl.comp.n)}</b> – ${esc(cl.comp.t)}`:""}</div>`:""}${pr?`<div class="note"><b>${esc(pr.name)}</b> ${srcChip(pr.source)}<br>${Ti("Hunting pool","Pool lovu")}: ${esc(pr.pool)}<br>${esc(pr.desc)}</div>`:""}</div>`}
function vSheet(){
  const c=cur(),dm=discMapOf(c.disc);
  const f=(p,en,ph="",list="")=>{const lk=c.xpMode&&!["ambition","desire"].includes(p);return `<label class="field${lk?" ro":""}"><span class="label">${G(en)}${lk?' <span class="lockic" title="Uzamčeno – změnu udělej přes Odemknout volné úpravy">🔒</span>':""}</span><input type="text" data-f="${p}" value="${esc(getPath(c,p))}" placeholder="${esc(lk?"":ph)}"${list&&!lk?` list="${list}"`:""}${lk?" readonly tabindex=\"-1\"":""}></label>`};
  let h=`${c.example?`<p class="note" style="margin-bottom:18px"><b>Ukázková postava.</b> Uprav ji, nebo založ vlastní v záložce Postavy.</p>`:""}
  ${c.xpMode?`<div class="note xpnote lock"><span><b>Režim XP:</b> zvyšování teček, nové specializace, rituály a Merits stojí XP podle pravidel V5. K dispozici máš <b class="mono">${xpAvail(c)} XP</b>. Každý nákup se zapíše do Deníku a XP.</span><button class="btn sm ghost" data-act="askUnlock">Odemknout volné úpravy</button></div>`:`<div class="note xpnote"><span><b>Režim tvorby:</b> změny jsou zdarma. Až bude postava hotová, uzamkni ji – pak se nákupy budou hlídat a zapisovat.</span><button class="btn sm pri" data-act="xpLock">Uzamknout postavu</button></div>`}
  ${auditBox(c)}
  <section class="sec"><div class="sec-h"><h2>${G("Identity")}</h2><span class="hint">${c.xpMode?"Postava je uzamčená – měnit jde jen Ambition a Desire, Blood Potency za XP":"Klan a typ predátora nabízí knihovna, ale můžeš napsat cokoli"}</span></div>
  <div class="portrow"><label class="avatar big${c.portrait?"":" empty"}" data-act="pickPortrait" title="${c.portrait?"Změnit obrázek":"Nahrát obrázek postavy"}">${c.portrait?`<img src="${c.portrait}" alt="Obrázek postavy">`:`<span>${esc((c.name||"?").trim().charAt(0).toUpperCase())}</span><em>+ obrázek</em>`}<input type="file" accept="image/*" data-act-change="portrait" data-id="${c.id}" hidden></label>
   <div class="small muted">Obrázek postavy – fotka, kresba nebo grafika. Uloží se zmenšený, jen do aplikace (do PDF nejde).${c.portrait?` <button class="btn sm ghost" data-act="rmPortrait">Odebrat obrázek</button>`:""}</div></div>
  <div class="grid g4">${f("name","Name")}${f("player","Player")}${f("chronicle","Chronicle")}${f("concept","Concept")}${f("clan","Clan","","dl-clans")}${f("predator","Predator Type","","dl-pred")}${f("generation","Generation","13th")}${f("sire","Sire")}${f("ambition","Ambition")}${f("desire","Desire")}${f("embrace","Embraced")}
  <div class="field"><span class="label">${G("Blood Potency")}</span>${dots("bp",c.bp,10)}</div></div>
  ${assignBox(c)}<div id="clanInfo">${clanInfoHtml(c)}</div>${predBox(c)}</section>
  <section class="sec"><div class="sec-h"><h2>${T("Look & History","Vzhled a příběh")}</h2><span class="hint">Zůstává odemčené i u zamčené postavy</span></div>
  <div class="grid g2">${STORY.map(([k,en,cz,hint])=>`<label class="field"><span class="label">${T(en,cz,hint)}</span><textarea data-f="story.${k}" rows="3" placeholder="${esc(hint)}">${esc((c.story||{})[k]||"")}</textarea></label>`).join("")}</div></section>
  <section class="sec"><div class="sec-h"><h2>${G("Description")}</h2><span class="hint">Popis postavy – jde i na 4. stranu PDF${c.xpMode?" · zůstává odemčený":""}</span></div>
  <div class="grid g4">${PROF.map(([k,cz,en])=>`<label class="field"><span class="label">${esc(en)}<span class="small muted" style="display:block;text-transform:none;letter-spacing:0">${esc(cz)}</span></span><input type="text" data-f="profile.${k}" value="${esc((c.profile||{})[k]||"")}"${k==="dod"&&c.embrace?` placeholder="${esc(c.embrace)}"`:""}></label>`).join("")}</div></section>`;
  h+=`<section class="sec"><div class="sec-h"><h2>${G("Attributes")}</h2></div><div class="grid g3">${ATTRS.map(([g1,gc,a])=>`<div class="trait-col"><span class="label">${T(g1,gc)}</span>${a.map(([k,n,cz,ds])=>`<div class="row">${T(n,cz,ds)}${dots("attrs."+k,c.attrs[k])}</div>`).join("")}</div>`).join("")}</div></section>`;
  h+=`<section class="sec"><div class="sec-h"><h2>${G("Skills")}</h2><span class="hint">Pod dovedností zapiš ${Ti("Specialty","specializaci",GL.Specialty[1])} – nabídka se ukáže při psaní</span></div><div class="grid g3">${SKILLS.map(([g1,gc,a])=>`<div class="trait-col"><span class="label">${T(g1,gc)}</span>${a.map(([k,n,cz,ds,sp])=>`<div class="skill">${T(n,cz,ds+"\nSpecializace: "+sp.join(", "))}${dots("skills."+k+".v",c.skills[k].v)}${c.xpMode?`<div class="specro">${c.skills[k].spec?`<span>${esc(c.skills[k].spec)}</span>`:""}${c.skills[k].v>0?`<button class="btn sm ghost" data-act="specBuy" data-k="${k}">+ specialty (3 XP)</button>`:""}</div>`:`<input type="text" data-f="skills.${k}.spec" value="${esc(c.skills[k].spec)}" placeholder="+ specialty" list="sp-${k}" aria-label="Specialty ${n}">`}</div>`).join("")}</div>`).join("")}</div>
  ${SKILL_LIST.map(([k,,,,sp])=>`<datalist id="sp-${k}">${sp.map(x=>`<option value="${esc(x)}"></option>`).join("")}</datalist>`).join("")}</section>`;
  h+=`<section class="sec"><div class="sec-h"><h2>${G("Disciplines")}</h2><div class="inline"><select id="addDisc" aria-label="Disciplína z knihovny">${[["V5","V5"],["Homebrew","Homebrew"],["V20","V20"]].map(([src,lbl])=>{const xs=S.lib.disciplines.filter(d=>(d.source==="V5"||d.source==="V20"?d.source:"Homebrew")===src);return xs.length?`<optgroup label="${lbl}">${xs.map(d=>`<option value="${esc(d.name)}">${esc(d.name)}</option>`).join("")}</optgroup>`:""}).join("")}<option value="">— prázdná —</option></select><button class="btn" data-act="addDisc">Přidat</button></div></div><div class="list">`;
  h+=c.disc.length?c.disc.map((d,i)=>{const L=libFind("disciplines",d.name);const pw=L?L.powers.slice().sort((a,b)=>a.level-b.level):[];
    return `<div class="card"><div class="card-h"><input type="text" data-f="disc.${i}.name" value="${esc(d.name)}" list="dl-disc" data-rr="1" style="flex:1 1 180px;font-weight:600" aria-label="Název disciplíny">${isClanDisc(c,d.name)?'<span class="chip clan" title="Klanová disciplína">in-clan</span>':""}${L?srcChip(L.source):'<span class="chip">mimo knihovnu</span>'}${dots("disc."+i+".v",d.v)}<button class="btn sm ghost" data-act="rm" data-path="disc" data-i="${i}">Odebrat</button></div>
    ${L?.desc?`<p class="ddesc">${esc(L.desc)}</p>`:""}${discInfo(L,false)}
    ${pw.length?`<span class="label">${G("Powers")}</span><div class="powers">${pw.map(p=>{const amOk=!p.req||reqOk(p.req,dm);return `<label class="pw${p.level>d.v||!amOk?" locked":""}" data-tip="${esc(powerTip(p))}"><input type="checkbox" data-act="power" data-i="${i}" data-name="${esc(p.name)}" ${d.known.includes(p.name)?"checked":""}><span class="lvl">${p.level}</span><span>${esc(p.name)}${p.src==="Homebrew"?' <span class="chip hb">HB</span>':""}${p.req?`<span class="req">amalgam · ${esc(p.req)}</span>`:""}<span class="pline">${esc(pLine(p))}</span></span></label>`}).join("")}</div>`:`<p class="small muted">Knihovna pro tuto disciplínu nemá síly. Přidej je v Knihovně nebo jako vlastní níže.</p>`}
    ${L&&L.rituals?.length?ritSection(c,d,i,L):""}
    <div style="margin-top:10px">${d.custom.map((p,j)=>`<div class="inline" style="margin-bottom:6px"><input type="number" min="1" max="10" data-f="disc.${i}.custom.${j}.level" value="${esc(p.level)}" style="width:64px" aria-label="Level"><input type="text" class="grow" data-f="disc.${i}.custom.${j}.name" value="${esc(p.name)}" placeholder="Power / Ritual"><input type="text" class="grow" data-f="disc.${i}.custom.${j}.note" value="${esc(p.note)}" placeholder="Pool, cost, poznámka"><button class="btn sm ghost" data-act="rm" data-path="disc.${i}.custom" data-i="${j}">×</button></div>`).join("")}
    <button class="btn sm" data-act="addPower" data-i="${i}">${c.xpMode?"+ Vlastní ritual / power (level × 3 XP)":"+ Vlastní power / ritual"}</button></div></div>`}).join(""):`<div class="empty">Postava zatím nemá žádné disciplíny.</div>`;
  h+=`</div></section>`;
  const ctx={clan:c.clan,discs:dm};
  h+=`<section class="sec"><div class="sec-h"><h2>${G("Merits, Flaws & Backgrounds")}</h2>${UI.pick.open&&UI.pick.ctx==="sheet"?"":`<button class="btn" data-act="pickOpen" data-ctx="sheet">+ Přidat z knihovny</button>`}</div>
  ${UI.pick.open&&UI.pick.ctx==="sheet"?advPicker(c.adv,ctx,""):""}
  <div>${c.adv.length?c.adv.map((a,i)=>advRow(a,i,"adv","",false)).join(""):`<p class="muted small">Zatím nic.</p>`}</div></section>`;
  h+=`<section class="sec"><div class="sec-h"><h2>${G("Equipment")}</h2><button class="btn" data-act="addItem">+ Předmět</button></div>
  <p class="small muted" style="margin:0 0 8px">Vyber z nabídky (doplní typ, Damage a Armor), nebo napiš cokoli vlastního. <b>Damage</b> se přičte k úspěchům při zásahu, <b>Armor</b> sníží zranění.</p>
  ${c.items.length?`<div class="tr items ih"><span>Předmět</span><span>Typ</span><span>Damage</span><span>Armor</span><span>Poznámka</span><span></span></div>`+c.items.map((it,i)=>`<div class="tr items"><input type="text" data-f="items.${i}.name" value="${esc(it.name)}" list="dl-items" placeholder="Předmět" data-item="1"><select data-f="items.${i}.cat"><option value="">—</option>${Object.entries(ICAT).map(([k,l])=>`<option value="${k}"${it.cat===k?" selected":""}>${l}</option>`).join("")}</select><input type="text" data-f="items.${i}.dmg" value="${esc(it.dmg||"")}" placeholder="—" aria-label="Damage"><input type="text" data-f="items.${i}.armor" value="${esc(it.armor||"")}" placeholder="—" aria-label="Armor"><input type="text" data-f="items.${i}.note" value="${esc(it.note)}" placeholder="Poznámka"><button class="btn sm ghost" data-act="rm" data-path="items" data-i="${i}">×</button></div>`).join(""):`<p class="muted small">Zatím nic.</p>`}</section>`;
  h+=`<section class="sec"><div class="sec-h"><h2>Vlastní sekce</h2><span class="hint">Cokoli navíc: Blood Pool z V20, Ceremonies, Rituals, Blood Bonds…</span></div><div class="list">${c.sections.map((s,i)=>vSection(s,i)).join("")}</div><button class="btn" style="margin-top:12px" data-act="addSection">+ Nová sekce</button></section>`;
  h+=`<section class="sec"><div class="sec-h"><h2>${G("Convictions & Touchstones")}</h2></div><div class="grid g2"><label class="field"><span class="label">${G("Convictions")}</span><textarea data-f="convictions">${esc(c.convictions)}</textarea></label><label class="field"><span class="label">${G("Touchstones")}</span><textarea data-f="touchstones">${esc(c.touchstones)}</textarea></label></div>
  <label class="field" style="margin-top:10px"><span class="label">Poznámky ke Convictions a Touchstones${c.xpMode?' <span class="small muted">(zůstávají odemčené)</span>':""}</span><textarea data-f="convNotes" placeholder="Jak se vztah vyvíjí, co se stalo…">${esc(c.convNotes||"")}</textarea></label></section>`;
  h+=predModal(c);
  return h;
}
const FTYPES={text:"Text",long:"Dlouhý text",number:"Číslo",dots:"Tečky",track:"Políčka",check:"Zaškrtávátko"};
function vSection(s,i){
  return `<div class="card"><div class="card-h"><input type="text" data-f="sections.${i}.title" value="${esc(s.title)}" placeholder="Název sekce" style="flex:1 1 200px;font-family:var(--f-display);font-size:1.2rem;font-weight:600"><button class="btn sm ghost" data-act="rm" data-path="sections" data-i="${i}">Odebrat sekci</button></div>
  ${s.fields.map((fl,j)=>{const p=`sections.${i}.fields.${j}`;let w="";
    if(fl.type==="text")w=`<input type="text" data-f="${p}.value" value="${esc(fl.value)}">`;
    else if(fl.type==="long")w=`<textarea data-f="${p}.value">${esc(fl.value)}</textarea>`;
    else if(fl.type==="number")w=`<input type="number" data-f="${p}.value" value="${esc(fl.value)}" style="max-width:120px">`;
    else if(fl.type==="dots")w=dots(p+".value",+fl.value||0,Math.min(+fl.max||5,20));
    else if(fl.type==="track")w=dots(p+".value",+fl.value||0,Math.min(+fl.max||10,30),"sq");
    else w=`<input type="checkbox" data-f="${p}.value" ${fl.value?"checked":""} style="width:20px;height:20px;accent-color:var(--blood)">`;
    return `<div class="tr items" style="grid-template-columns:minmax(0,1fr) minmax(0,2fr) auto"><input type="text" data-f="${p}.label" value="${esc(fl.label)}" placeholder="Popisek"><div class="inline">${w}${["dots","track"].includes(fl.type)?`<label class="small muted inline">max <input type="number" min="1" max="30" data-f="${p}.max" data-rr="1" value="${esc(fl.max)}" style="width:64px"></label>`:""}</div><button class="btn sm ghost" data-act="rm" data-path="sections.${i}.fields" data-i="${j}">×</button></div>`}).join("")}
  <div class="inline" style="margin-top:10px"><select id="ft-${i}" aria-label="Typ pole">${Object.entries(FTYPES).map(([k,l])=>`<option value="${k}">${l}</option>`).join("")}</select><button class="btn sm" data-act="addField" data-i="${i}">+ Pole</button></div></div>`;
}

/* ---- Hra ---- */
function poolOptions(c){
  const g1=[];
  g1.push(["Attributes",ATTR_LIST.map(([k,n,cz])=>["attr:"+k,`${n} · ${cz}`,c.attrs[k]])]);
  g1.push(["Skills",SKILL_LIST.map(([k,n,cz])=>["skill:"+k,`${n} · ${cz}`,c.skills[k].v])]);
  if(c.disc.length)g1.push(["Disciplines",c.disc.map(d=>["disc:"+d.id,d.name||"Discipline",d.v])]);
  const cf=[];c.sections.forEach(s=>s.fields.forEach(fl=>{if(["dots","number","track"].includes(fl.type))cf.push(["cf:"+fl.id,`${s.title||"Sekce"}: ${fl.label||"pole"}`,+fl.value||0])}));
  if(cf.length)g1.push(["Vlastní",cf]);
  return g1;
}
function poolVal(c,key){if(!key)return 0;const [t,k]=key.split(":");
  if(t==="attr")return c.attrs[k]||0;if(t==="skill")return c.skills[k]?.v||0;
  if(t==="disc")return c.disc.find(d=>d.id===k)?.v||0;
  if(t==="cf"){for(const s of c.sections)for(const f of s.fields)if(f.id===k)return +f.value||0}return 0}
function poolName(c,key){if(!key)return "";for(const [,arr] of poolOptions(c))for(const o of arr)if(o[0]===key)return o[1].split(" · ")[0];return ""}
function vPlay(){
  const c=cur(),t=c.trk,R0=UI.roller;
  const hm=hpMax(c),wm=wpMax(c);
  const dmgBoxes=(o,max,kind)=>{let h=`<div class="boxes">`;for(let i=0;i<max;i++){const cls=i<o.agg?"agg":i<o.agg+o.sup?"sup":"";h+=`<span class="box ${cls}" aria-hidden="true"></span>`}return h+`</div><div class="inline"><button class="btn sm" data-act="dmg" data-k="${kind}" data-t="sup" title="Povrchové poškození">+ Superficial</button><button class="btn sm" data-act="dmg" data-k="${kind}" data-t="agg" title="Těžké poškození">+ Aggravated</button><button class="btn sm ghost" data-act="heal" data-k="${kind}" data-t="sup" title="Vyléčit povrchové">− Superficial</button><button class="btn sm ghost" data-act="heal" data-k="${kind}" data-t="agg" title="Vyléčit těžké">− Aggravated</button><label class="small muted inline">bonus <input type="number" data-f="trk.${kind}.bonus" data-rr="1" value="${esc(o.bonus)}" style="width:60px"></label></div>`};
  let hum=`<div class="boxes">`;for(let i=1;i<=10;i++){const stain=i>10-t.stains;hum+=`<button class="box${i<=t.hum?" on":""}${stain?" stain":""}" data-act="hum" data-v="${i}" aria-label="Humanity ${i}"></button>`}hum+=`</div>`;
  let hun=`<div class="boxes">`;for(let i=1;i<=5;i++)hun+=`<button class="box hun${i<=t.hunger?" on":""}" data-act="hunger" data-v="${i}" aria-label="Hunger ${i}"></button>`;hun+=`</div>`;
  const hpFull=t.hp.sup+t.hp.agg>=hm, wpFull=t.wp.sup+t.wp.agg>=wm;
  const opts=poolOptions(c);
  const sel=(id,v)=>`<select data-r="${id}" aria-label="Pool"><option value="">—</option>${opts.map(([g1,a])=>`<optgroup label="${g1}">${a.map(o=>`<option value="${o[0]}"${o[0]===v?" selected":""}>${esc(o[1])} (${o[2]})</option>`).join("")}</optgroup>`).join("")}</select>`;
  const rb=resBonus(c,R0),pb=bpBonus(c,R0),sb=R0.surge?bpRow(c)[0]:0,ab=actBonus(c,R0),aap=actApplicable(c,R0),acts=actList(c),pool=Math.max(0,poolVal(c,R0.a)+poolVal(c,R0.b)+(+R0.mod||0)+(R0.spec?1:0)+rb+pb+sb+ab.reduce((s,x)=>s+x.v,0));
  const hung=R0.hunger==null?t.hunger:R0.hunger,hd=Math.min(hung,Math.max(pool,1)),last=c.rolls[0];
  return `<div class="play"><section><div class="sec-h"><h2>Stavy</h2><span class="hint">Klikni na políčko</span></div>
  <div class="trk"><div class="trk-h"><h3>${G("Hunger")}</h3><span class="big">${t.hunger} / 5</span></div>${hun}${t.hunger>=4?`<span class="warnline">Hunger ${t.hunger}: ${t.hunger>=5?"neúspěšný Rouse check znamená test hladové Frenzy (obt. 4).":"krev na dosah znamená test hladové Frenzy."} <button class="btn sm" data-act="frzHunger">Na Frenzy</button></span>`:""}<div class="inline"><button class="btn" data-act="rouse" data-tip="Hod jednou kostkou, když používáš moc krve. 6+ = bez změny, jinak Hunger +1.">Rouse check</button><label class="small inline">pro sílu levelu <select id="rouseLvl" style="width:auto"><option value="0">—</option>${[1,2,3,4,5].map(l=>`<option${UI.rouseLvl===l?" selected":""}>${l}</option>`).join("")}</select></label><span class="small muted">6+ = bez změny, jinak Hunger +1</span></div></div>
  <div class="trk"><div class="trk-h"><h3>${G("Health")}</h3><span class="big mono">${t.hp.sup} sup · ${t.hp.agg} agg / ${hm}</span></div>${dmgBoxes(t.hp,hm,"hp")}<div class="inline"><button class="btn sm" data-act="mend" ${t.hp.sup?"":"disabled"} data-tip="Rouse check a vyléčíš ${bpRow(c)[1]} Superficial (podle Blood Potency). Těžká zranění léčí jen odpočinek a víc Rouse checků – domluv s Vypravěčem.">Mend: Rouse → −${bpRow(c)[1]} Superficial</button></div>${hpFull?`<span class="warnline">${t.hp.agg>=hm?"Torpor nebo Final Death.":"Impaired: −2 kostky k fyzickým akcím."}</span>`:""}</div>
  <div class="trk"><div class="trk-h"><h3>${G("Willpower")}</h3><span class="big mono">${wm-t.wp.sup-t.wp.agg} zbývá / ${wm}</span></div>${dmgBoxes(t.wp,wm,"wp")}${wpFull?'<span class="warnline">Impaired: −2 kostky ke společenským a duševním akcím.</span>':""}</div>
  <div class="trk"><div class="trk-h"><h3>${G("Humanity")}</h3><span class="big mono">${t.hum} · Stains ${t.stains}</span></div>${hum}<div class="inline"><button class="btn sm" data-act="stain" data-d="1" title="Přidat skvrnu">+ Stain</button><button class="btn sm ghost" data-act="stain" data-d="-1" title="Odebrat skvrnu">− Stain</button><button class="btn sm" data-act="remorse" data-tip="Na konci sezení (nebo když Stains přetečou) hodíš tolik kostek, kolik je prázdných políček Humanity (bez skvrn), minimálně 1. Aspoň jedna 6+ = Humanity zůstane. Jinak ztratíš 1 Humanity. Stains se v obou případech smažou." ${t.stains?"":"disabled"}>Hodit Remorse (${Math.max(1,10-t.hum-t.stains)} ${plural(Math.max(1,10-t.hum-t.stains),"kostka","kostky","kostek")})</button>${t.stains>0&&t.stains>10-t.hum?`<span class="warnline">Skvrny přesahují volná políčka – hoď Remorse.</span>`:""}</div></div>
  ${frzBlock(c)}
  ${vBP(c)}
  ${vResonance(c)}
  </section>
  <section><div class="sec-h"><h2>Hod kostkami</h2><span class="hint">Hunger dice se berou z aktuálního hladu</span></div>
  <div class="roller"><div class="grid g2">${sel("a",R0.a)}${sel("b",R0.b)}</div>
    <div class="inline"><label class="small inline">${G("Modifier")} <input type="number" data-r="mod" value="${esc(R0.mod)}" style="width:72px"></label>
    <label class="small inline"><input type="checkbox" data-r="spec" ${R0.spec?"checked":""} style="accent-color:var(--blood)"> ${G("Specialty")} +1</label>
    <label class="small inline" data-tip="Vyburcuješ krev: +${bpRow(c)[0]} kostky k jednomu hodu. Stojí Rouse check (hodí se sám)."><input type="checkbox" data-r="surge" ${R0.surge?"checked":""} style="accent-color:var(--blood)"> Blood Surge +${bpRow(c)[0]}</label>
    <label class="small inline">${G("Difficulty")} <input type="number" min="0" data-r="diff" value="${esc(R0.diff)}" style="width:64px"></label>
    <label class="small inline">${G("Hunger dice")} <input type="number" min="0" max="5" data-r="hunger" value="${esc(hung)}" style="width:60px"></label></div>
    <div class="poolsum"><span class="n mono">${pool}</span><span class="muted small">${plural(pool,"kostka","kostky","kostek")}${hung?` · z toho ${hd} hunger`:""}${rb?` · +1 rezonance`:""}${pb?` · +${pb} Blood Potency`:""}${sb?` · +${sb} Blood Surge`:""}${ab.map(x=>` · +${x.v} ${esc(x.n)}`).join("")}</span><button class="btn pri" data-act="roll" style="margin-left:auto">Hodit</button></div>
    ${aap.length?`<div class="inline small" style="margin-top:6px;flex-wrap:wrap;gap:10px">${aap.map(x=>`<label class="inline" data-tip="${esc(x.b.note)}"><input type="checkbox" data-act="skipAct" data-n="${esc(x.n)}" ${(R0.skipAct||[]).includes(x.n)?"":"checked"} style="accent-color:var(--blood)"> ${esc(x.n)} +${x.v}</label>`).join("")}</div>`:""}
    ${acts.length?`<div class="actbar"><span class="label">Aktivní síly</span>${acts.map(x=>`<span class="chip act" data-tip="${esc(x.b?.note||"Síla je zapnutá.")}">${esc(x.n)}${x.v?` +${x.v}`:""}<button class="x" data-act="actOff" data-d="${x.d.id}" data-n="${esc(x.n)}" aria-label="Vypnout">×</button></span>`).join("")}<button class="btn sm ghost" data-act="actClear" style="margin-left:auto">Konec scény – vypnout vše</button></div>`:""}</div>
  ${abilitiesPlay(c)}
  ${helpersPlay(c)}
  ${last?vRoll(last,true):""}
  ${c.rolls.length>1?`<div style="margin-top:18px"><span class="label">Předchozí hody</span><div class="hist">${c.rolls.slice(1,12).map(r=>`<div class="h"><span class="t">${esc(r.time)}</span><span>${esc(r.label)}</span><span class="mono">${esc(r.summary)}</span></div>`).join("")}</div><button class="btn sm ghost" data-act="clearRolls">Vymazat historii</button></div>`:""}
  </section></div>`;
}
// Blood Potency podle V5: [surge, mend, power bonus, rouse re-roll do levelu, bane severity, o kolik méně nasytí člověk, minimum Hunger bez zabití, zvířecí a konzervy]
const BPT=[[1,1,0,0,1,0,1,"plně"],[2,1,0,1,2,0,1,"plně"],[2,2,1,1,2,0,1,"jen polovinu"],[3,2,1,2,3,0,1,"vůbec"],[3,3,2,2,3,1,1,"vůbec"],[4,3,2,3,4,1,2,"vůbec"],[4,3,3,3,4,2,2,"vůbec"],[5,3,3,4,4,2,2,"vůbec"],[5,4,4,4,5,2,3,"vůbec"],[6,4,4,5,6,2,3,"vůbec"],[6,5,5,5,6,3,3,"vůbec"]];
const bpRow=c=>BPT[Math.max(0,Math.min(10,+c.bp||0))];
function discInPool(c,R0){return [R0.a,R0.b].some(k=>k&&k.startsWith("disc:"))}
const bpBonus=(c,R0)=>discInPool(c,R0)?bpRow(c)[2]:0;
// ---- Frenzy (V5): Willpower (zbývající) + třetina Humanity proti obtížnosti podle spouštěče
const FRZ={fury:["Hněv (Fury)","Šelma chce zničit toho, kdo ji provokuje.",[["Urážka od někoho „pod tebou“",2],["Fyzická provokace nebo obtěžování",2],["Veřejné ponížení",2],["Zabití přítele",2],["Zranění milence nebo Touchstone",3],["Zabití milence nebo Touchstone",4]]],
 terror:["Strach – Rötschreck (Terror)","Šelma prchá před ohněm, sluncem a smrtelným nebezpečím.",[["Oheň nablízku (táborák, pochodeň)",2],["Popálení",2],["Uvnitř hořící budovy",3],["Zastřené sluneční světlo",3],["Přímé slunce",4],["Vážné zranění (obtížnost určí Vypravěč)",3]]],
 hunger:["Hlad (Hunger)","Šelma chce krev – test přichází od Hunger 4.",[["Otevřená rána nebo silný pach krve (Hunger 4+)",2],["Chuť krve (Hunger 4+)",3],["Neúspěšný Rouse check při Hunger 5",4]]]};
function frzState(c){const F=UI.frz||(UI.frz={t:"fury",k:0,d:null}),T=FRZ[F.t]||FRZ.fury,tr=T[2][F.k]||T[2][0],diff=F.d||tr[1];
  const wp=Math.max(0,wpMax(c)-c.trk.wp.sup-c.trk.wp.agg),h3=Math.floor((+c.trk.hum||0)/3);
  const br=F.t==="fury"&&lc(c.clan||"")==="brujah"&&c.baneV!=="variant"?bpRow(c)[4]:0;
  return {F,T,tr,diff,wp,h3,br,pool:Math.max(1,wp+h3-br)}}
function frzBlock(c){const s=frzState(c),hu=c.trk.hunger;
  return `<div class="trk" id="frzBox"><div class="trk-h"><h3>Frenzy <span class="small muted" style="font-weight:400">šílenství</span></h3><span class="big mono">${s.pool} ${plural(s.pool,"kostka","kostky","kostek")}</span></div>
  <div class="inline" style="flex-wrap:wrap;gap:8px"><select data-act-change="frzT" aria-label="Druh Frenzy" style="width:auto">${Object.entries(FRZ).map(([k,x])=>`<option value="${k}"${k===s.F.t?" selected":""}>${esc(x[0])}</option>`).join("")}</select>
   <select data-act-change="frzK" aria-label="Spouštěč" style="width:auto;max-width:100%">${s.T[2].map(([n,d],i)=>`<option value="${i}"${i===s.F.k?" selected":""}>${esc(n)} – obt. ${d}</option>`).join("")}</select>
   <label class="small inline">Obtížnost <input type="number" min="1" max="9" data-act-change="frzD" value="${s.diff}" style="width:60px"></label>
   <button class="btn pri" data-act="frzRoll">Hodit na odolání</button></div>
  <p class="small muted" style="margin:6px 0 0">${esc(s.T[1])} Pool: Willpower ${s.wp} (zbývající) + Humanity/3 ${s.h3}${s.br?` − ${s.br} Brujah Bane (Violent Temper)`:""}. Úspěch = odoláš, ale ztratíš tah; kritický úspěch = bez ztráty tahu. Hunger kostky se nepoužívají.</p>
  ${s.F.t==="hunger"&&hu<4?`<p class="small" style="margin:4px 0 0;color:var(--blood)">Hladová Frenzy se podle pravidel testuje od Hunger 4 – teď máš ${hu}. Hodit můžeš, pokud to Vypravěč chce.</p>`:""}</div>`}
function frzAt5(){UI.frz={t:"hunger",k:2,d:null};toast("Neúspěšný Rouse při Hunger 5 – hoď na hladovou Frenzy (obtížnost 4) v části Frenzy")}
function vBP(c){const r=bpRow(c),bp=Math.max(0,Math.min(10,+c.bp||0));
  const items=[["Blood Surge",`+${r[0]} ${plural(r[0],"kostka","kostky","kostek")} k jednomu hodu, stojí Rouse check`],["Mend",`vyléčí ${r[1]} Superficial za každý Rouse check`],["Power bonus",r[2]?`+${r[2]} ${plural(r[2],"kostka","kostky","kostek")} k hodům s disciplínou (přičte se samo)`:"žádný"],["Rouse re-roll",r[3]?`u sil levelu ${r[3]} a nižších hodíš Rouse check dvakrát a bereš lepší`:"žádný"],["Bane Severity",`${r[4]}`],["Krmení",`zvířecí a konzervovaná krev nasytí ${r[7]}${r[5]?` · člověk nasytí o ${r[5]} Hunger méně`:""}${r[6]>1?` · pod Hunger ${r[6]} se dostaneš jen zabitím`:""}`]];
  return `<div class="trk"><div class="trk-h"><h3>${G("Blood Potency")}</h3><span class="big mono">${bp}</span></div>
  <div class="note resbox">${items.map(([en,t])=>`<span><b>${en}:</b> ${esc(t)}</span>`).join("")}</div>
  <details class="small"><summary style="cursor:pointer">Celá tabulka Blood Potency (V5)</summary><div style="overflow-x:auto;margin-top:6px"><table class="bpt"><thead><tr><th>BP</th><th>Surge</th><th>Mend</th><th>Power</th><th>Re-roll</th><th>Bane</th><th>Člověk −</th><th>Min. Hunger</th></tr></thead><tbody>${BPT.map((x,i)=>`<tr${i===bp?' class="cur"':""}><td>${i}</td><td>+${x[0]}</td><td>${x[1]}</td><td>${x[2]?"+"+x[2]:"–"}</td><td>${x[3]?"≤"+x[3]:"–"}</td><td>${x[4]}</td><td>${x[5]||"–"}</td><td>${x[6]}</td></tr>`).join("")}</tbody></table></div><p class="muted" style="margin-top:4px">Podle VTM Wiki (V5 corebook).</p></details></div>`}
function resBonus(c,R0){const r=c.res||{};if(!RES[r.type]||!["Intense","Acute"].includes(r.temp)||c.trk.hunger>=5)return 0;
  const names=[R0.a,R0.b].filter(k=>k&&k.startsWith("disc:")).map(k=>c.disc.find(d=>d.id===k.slice(5))?.name).filter(Boolean).map(lc);
  return RES[r.type][2].map(lc).some(n=>names.includes(n))?1:0}
// predátorský pool → možnosti hodu [klíč A, klíč B, text]
function huntPools(c){const pr=libFind("predators",c.predator);if(!pr||!pr.pool||pr.pool==="—")return [];
  const key=n=>{n=lc(n);const a=ATTR_LIST.find(x=>lc(x[1])===n);if(a)return "attr:"+a[0];const k=SK_BY_EN[n];return k?"skill:"+k:null};
  const parts=pr.pool.split("/").map(x=>x.trim()),pairs=[];
  parts.forEach((pt,i)=>{if(pt.includes("+")){const [x,y]=pt.split("+").map(z=>z.trim());pairs.push([x,y])}else{const nx=parts.slice(i+1).find(q=>q.includes("+"));if(nx)pairs.push([pt,nx.split("+")[1].trim()])}});
  return pairs.map(([x,y])=>[key(x),key(y),`${x} + ${y}`]).filter(p=>p[0]&&p[1])}
function vResonance(c){const r=c.res||{},R1=RES[r.type],T1=TEMP[r.temp],act=R1&&["Intense","Acute"].includes(r.temp);
  const hp=huntPools(c);
  return `<div class="trk"><div class="trk-h"><h3>${G("Resonance")}</h3><span class="big">${R1?`${esc(r.type)} · ${esc(r.temp||"?")}`:"žádná"}</span></div>
  ${R1?`<div class="note resbox"><span><b>${R1[0]}</b> – ${R1[1]}. Posiluje: <b>${R1[2].join(", ")}</b>.</span>${T1?`<span>${esc(r.temp)} (${T1[0]}): ${T1[1]}.</span>`:""}${act&&c.trk.hunger>=5?`<span class="warnline">Při Hunger 5 bonus nefunguje.</span>`:""}${r.temp==="Acute"?`<span>Dyscrasia: domluv s Vypravěčem konkrétní účinek.</span>`:""}</div>`:`<p class="small muted">Rezonanci získáš krmením. Platí do dalšího krmení.</p>`}
  <div class="grid g2"><select data-f="res.type" aria-label="Typ rezonance"><option value="">— typ —</option>${Object.entries(RES).map(([k,v])=>`<option value="${k}"${r.type===k?" selected":""}>${k} · ${v[0]}</option>`).join("")}</select><select data-f="res.temp" aria-label="Síla rezonance"><option value="">— síla —</option>${Object.entries(TEMP).map(([k,v])=>`<option value="${k}"${r.temp===k?" selected":""}>${k} · ${v[0]}</option>`).join("")}</select></div>
  <div class="inline" style="gap:8px"><input type="text" class="grow" data-f="res.note" value="${esc(r.note||"")}" placeholder="Z koho: oběť, emoce, Dyscrasia…"><button class="btn sm" data-act="resRand" title="Náhodná rezonance podle V5 (50 % žádná, 30 % Fleeting, 16 % Intense, 4 % Acute) a oběť">🎲 Náhodně</button></div>
  ${vFeed(c,hp)}</div>`}
// ---- krmení podle V5 ----
const VCOND={healthy:["Zdravý dospělý","běžný člověk v dobré kondici"],weak:["Slabý / nemocný","bezdomovec, nemocný, starý, podvyživený, opilý do bezvědomí"]};
function feedRisk(n,cond,kill,h){const out=[];
  if(kill)out.push(["blood","Zabiješ oběť. Dostaneš Stain a hrozí odhalení Maškarády."]);
  else if(n<=1)out.push(["good","Bezpečné – 1 Hunger z kohokoliv nikomu neublíží."]);
  else if(n===2)out.push(cond==="weak"?["blood","Nebezpečné – slabá nebo nemocná oběť může zkolabovat a potřebovat lékaře."]:["warn","Zdravá oběť to vydrží, ale bude zesláblá."]);
  else out.push(["blood","Riziko u kohokoliv – oběť bude v ohrožení života."+(cond==="weak"?" Slabá oběť pravděpodobně zemře.":"")]);
  if(!kill&&h-n<1)out.push(["warn",`Bez zabití Hunger neklesne pod 1 – nasytíš jen ${Math.max(0,h-1)}.`]);
  if(h>=4)out.push(["blood","Krmíš se s Hunger "+h+": při přerušení krmení hrozí hladová Frenzy – po nakrmení hoď na odolání."]);
  return out}
function bpFeedWarn(c,n,kill){const r=bpRow(c),out=[];if(r[5])out.push(["warn",`Blood Potency ${c.bp}: z člověka nasytíš o ${r[5]} Hunger méně (za ${n} Hunger krve jen ${Math.max(0,n-r[5])}).`]);
  if(!kill&&r[6]>1)out.push(["warn",`Blood Potency ${c.bp}: pod Hunger ${r[6]} se bez zabití nedostaneš.`]);return out}
function victimState(n,cond,kill){if(kill)return "Mrtvá. Tělo je potřeba ukrýt nebo zakrýt stopy, jinak hrozí odhalení.";
  if(n<=0)return "Beze změny.";if(n===1)return "Lehce oslabená, chvíli se jí točí hlava. Na kousnutí si díky Polibku nepamatuje.";
  if(n===2)return cond==="weak"?"Ve vážném stavu – bledá, může omdlít, potřebuje lékařskou péči.":"Unavená a bledá, pár dní se bude zotavovat.";
  if(n===3)return cond==="weak"?"Kritický stav – bez okamžité pomoci zemře.":"Vážná ztráta krve, v bezvědomí, potřebuje nemocnici a transfuzi.";
  return "Smrtelná ztráta krve – bez okamžité lékařské pomoci zemře."}
function vFeed(c,hp){const F=UI.feed,h=c.trk.hunger,maxN=Math.max(1,F.kill?h:h-1),n=Math.min(F.n,Math.max(1,h)),fl=F.kill?0:bpRow(c)[6],risk=(h<=fl?[["warn",`Hunger ${h}: nakrmit se můžeš, ale hlad bez zabití neklesne pod ${fl}${fl>1?` (Blood Potency ${c.bp})`:""}. Zapíše se rezonance a stav oběti.`]]:[]).concat(feedRisk(n,F.cond,F.kill,h).filter(x=>!(h<=fl&&/neklesne/.test(x[1])))).concat(bpFeedWarn(c,n,F.kill)),lf=c.lastFeed;
  return `<div class="card" style="padding:12px"><span class="label">Lov a krmení${c.predator?` · ${esc(c.predator)}`:""}</span>
   <div class="inline" style="margin-top:8px">${hp.map(([a,b,t])=>`<button class="btn sm" data-act="huntPrep" data-a="${a}" data-b="${b}">Připravit hod: ${esc(t)}</button>`).join("")||`<span class="small muted">${c.predator?"Typ predátora nemá hod lovu.":"Nastav typ predátora na listu."}</span>`}</div>
   <div class="grid g2" style="margin-top:10px"><label class="field"><span class="label">Kolik Hunger nasytit</span><select data-fd="n">${[1,2,3,4,5].map(x=>`<option value="${x}"${n===x?" selected":""}${x>Math.max(1,h)?" disabled":""}>${x}${x>maxN&&!F.kill?" (jen se zabitím)":""}</option>`).join("")}</select></label>
   <label class="field"><span class="label">Oběť</span><select data-fd="cond">${Object.entries(VCOND).map(([k,v])=>`<option value="${k}"${F.cond===k?" selected":""}>${v[0]}</option>`).join("")}</select></label></div>
   <label class="small inline" style="margin-top:8px"><input type="checkbox" data-fd="kill" ${F.kill?"checked":""} style="accent-color:var(--blood)"> Vysát oběť do mrtva (Hunger může klesnout na 0)</label>
   ${F.kill?`<label class="small inline" style="margin-top:6px">Stains za zabití <select data-fd="ks" style="width:auto">${[1,2,3].map(x=>`<option${F.ks===x?" selected":""}>${x}</option>`).join("")}</select> <span class="muted">(podle zásad kroniky, obvykle 1)</span></label>`:""}
   <div class="verdict" style="margin-top:10px;flex-direction:column;align-items:flex-start">${risk.map(([k,t])=>`<span class="small" style="color:var(--${k==="good"?"ok":k==="warn"?"warn":"blood"})">• ${esc(t)}</span>`).join("")}</div>
   <div class="inline" style="margin-top:10px"><button class="btn pri" data-act="feed">Nakrmit se</button><button class="btn sm ghost" data-act="resRoll">Jen hodit rezonanci</button><button class="btn sm ghost" data-act="resClear">Vymazat rezonanci</button></div>
   ${lf?`<div class="note resbox" style="margin-top:10px"><span><b>Poslední krmení:</b> Hunger ${lf.from} → ${lf.to}${lf.killed?" · oběť zemřela":""}</span><span><b>Stav oběti:</b> ${esc(lf.state)}</span>${lf.res?`<span><b>Rezonance:</b> ${esc(lf.res)}</span>`:""}${lf.frenzy?`<span class="warnline">Hrozí hladová Frenzy (krmení s Hunger ${lf.from}).</span><span class="inline"><label class="small inline">Obtížnost <input type="number" id="frDiff" value="3" min="1" style="width:60px"></label><button class="btn sm pri" data-act="frenzyRoll">Hodit na odolání Frenzy</button></span>`:""}</div>`:""}
   <p class="small muted" style="margin-top:6px">Rezonance po krmení se určí náhodně podle V5 (polovina krve nemá žádnou). Vypravěč ji může přepsat.</p></div>`}
/* ===== XP: ceny podle V5 ===== */
function traitInfo(c,path){let m;
  if(m=path.match(/^attrs\.(\w+)$/)){const a=ATTR_LIST.find(x=>x[0]===m[1]);return {key:"attr:"+m[1],label:a[1],cost:l=>l*5,note:"Attribute: nová úroveň × 5"}}
  if(m=path.match(/^skills\.(\w+)\.v$/)){return {key:"skill:"+m[1],label:SK[m[1]][1],cost:l=>l*3,note:"Skill: nová úroveň × 3"}}
  if(m=path.match(/^disc\.(\d+)\.v$/)){const d=c.disc[+m[1]];const thin=/thin/i.test(c.clan||"")&&/thin-blood alchemy/i.test(d.name||"");const inc=isClanDisc(c,d.name)||thin,cait=/caitiff/i.test(c.clan||"");const mult=inc?5:cait?6:7;
    return {key:"disc:"+d.id,label:d.name||"Disciplína",cost:l=>l*mult,note:inc?"in-clan: nová úroveň × 5":cait?"Caitiff: nová úroveň × 6":"out-of-clan: nová úroveň × 7"}}
  if(path==="bp")return {key:"bp",label:"Blood Potency",cost:l=>l*10,note:"nová úroveň × 10"};
  if(m=path.match(/^adv\.(\d+)\.v$/)){const a=c.adv[+m[1]];if(!a||a.kind==="flaw")return null;return {key:"adv:"+a.id,label:a.name||"Advantage",cost:()=>3,note:"3 XP za tečku"}}
  return null}
function xpGuard(path,old,nv){const c=cur(),ti=traitInfo(c,path);if(!ti||nv===old)return false;
  if(nv>old){const steps=[];for(let l=old+1;l<=nv;l++)steps.push({l,c:ti.cost(l)});const cost=steps.reduce((a,x)=>a+x.c,0),av=xpAvail(c);
    if(cost>av){toast(`${ti.label} ${old} → ${nv} stojí ${cost} XP, máš jen ${av} XP.`);return true}
    UI.buy={kind:"up",path,from:old,to:nv,cost,label:ti.label,key:ti.key,note:ti.note,steps};render();return true}
  const back=-c.xp.filter(x=>x.key===ti.key&&x.lvl>nv).reduce((a,x)=>a+(+x.amt||0),0);
  UI.buy={kind:"down",path,from:old,to:nv,cost:back,label:ti.label,key:ti.key};render();return true}
function buyBar(){const b=UI.buy,c=cur();if(!b||!c||(UI.tab!=="sheet"&&b.kind!=="hum"))return "";
  if(b.kind==="hum")return `<div class="buybar"><div class="inner"><span class="bmsg">Zvýšit <b>Humanity</b> ${b.from} → ${b.to}? Ve V5 se Humanity za XP nekupuje – přidává se jen <b>po dohodě s Vypravěčem</b>. Změna se zapíše do deníku.</span><span class="inline"><button class="btn pri" data-act="humGift">Přidat (schváleno Vypravěčem)</button><button class="btn" data-act="buyCancel">Zrušit</button></span></div></div>`;const av=xpAvail(c);let msg="",inp="",ok="Potvrdit";
  if(b.kind==="up"){msg=`Koupit <b>${esc(b.label)}</b> ${b.from} → ${b.to} za <b>${b.cost} XP</b> <span class="muted small">(${esc(b.note)}${b.steps.length>1?": "+b.steps.map(x=>x.c).join(" + "):""})</span>. Máš ${av} XP, zbude ${av-b.cost}.`;ok="Koupit"}
  else if(b.kind==="down")msg=b.cost?`Snížit <b>${esc(b.label)}</b> na ${b.to} a vrátit <b>${b.cost} XP</b>?`:`Snížit <b>${esc(b.label)}</b> na ${b.to}? Za tyto tečky nejsou zapsané XP, nic se nevrátí.`;
  else if(b.kind==="spec"){msg=`Nová specializace pro <b>${esc(SK[b.sk][1])}</b> za <b>3 XP</b>. Máš ${av} XP.`;inp=`<input type="text" id="buySpec" list="sp-${b.sk}" placeholder="název specializace" style="max-width:220px">`;ok="Koupit"}
  else if(b.kind==="ritual"){msg=`Nový Ritual / Ceremony / Formula pro <b>${esc(c.disc[b.i]?.name||"")}</b>. Cena = level × 3 XP, level nesmí být vyšší než tečky disciplíny (${c.disc[b.i]?.v||0}). Máš ${av} XP.`;inp=`<input type="text" id="buyRitN" placeholder="název" style="max-width:200px"><input type="number" id="buyRitL" min="1" max="5" value="1" style="width:64px" aria-label="Level">`;ok="Koupit"}
  else if(b.kind==="adv"){msg=b.cost?`Koupit <b>${esc(b.label)}</b> za <b>${b.cost} XP</b>. Máš ${av} XP, zbude ${av-b.cost}.`:`Přidat <b>${esc(b.label)}</b>? ${b.free||""}`;ok=b.cost?"Koupit":"Přidat"}
  else if(b.kind==="rm"||b.kind==="rm2")msg=b.msg;
  else if(b.kind==="unlock")msg=`Odemknout volné úpravy? Změny teček pak nebudou stát XP – hodí se pro opravy s Vypravěčem.`;
  return `<div class="buybar"><div class="inner"><span class="bmsg">${msg}</span>${inp}<span class="inline"><button class="btn pri" data-act="buyOk">${ok}</button><button class="btn" data-act="buyCancel">Zrušit</button></span></div></div>`}
function evalRoll(dice,diff){
  const succ=dice.filter(d=>d.v>=6).length,tens=dice.filter(d=>d.v===10).length,pairs=Math.floor(tens/2);
  const total=succ+pairs*2,crit=pairs>0,messy=crit&&dice.some(d=>d.h&&d.v===10),hOne=dice.some(d=>d.h&&d.v===1);
  const win=diff>0?total>=diff:total>0,v=[];
  if(diff>0)v.push(win?["good",`Win (margin ${total-diff})`,`Úspěch o ${total-diff}`]:["bad","Failure","Neúspěch"]);
  if(win&&messy)v.push(["blood","Messy Critical","Špinavý kritický úspěch – uspěješ, ale Šelma se projeví (Compulsion)."]);else if(win&&crit)v.push(["good","Critical Win","Kritický úspěch – výjimečný výsledek."]);
  if(!win&&hOne)v.push(["blood","Bestial Failure","Bestiální selhání – neuspěješ a Šelma se projeví."]);
  else if(hOne&&diff===0)v.push(["warn","Hunger 1","Hladová jednička – při neúspěchu je to Bestial Failure."]);
  return {total,crit,messy,hOne,win,v};
}
function vRoll(r,main){
  if(r.kind==="use")return `<div class="card" style="margin-top:16px"><div class="card-h"><span class="label">${esc(r.label)}</span><span class="muted small mono" style="margin-left:auto">${esc(r.time)}</span></div><p>${esc(r.text||"")}</p></div>`;
  const ev=evalRoll(r.dice,r.diff),canRR=main&&r.kind==="roll"&&!r.rerolled&&r.dice.some(d=>!d.h);
  return `<div class="card" style="margin-top:16px"><div class="card-h"><span class="label">${esc(r.label)}</span><span class="muted small mono" style="margin-left:auto">${esc(r.time)}</span></div>
  <div class="dice${UI.fresh?" fresh":""}">${r.dice.map((d,i)=>`<button class="die${d.h?" hunger":""}${d.v<6?" fail":""}${d.rr?" rr":""}${canRR&&!d.h?" pick":""}${UI.rrSel.includes(i)?" sel":""}" ${canRR&&!d.h?`data-act="selDie" data-i="${i}"`:"tabindex=\"-1\""} title="${dieName(d)}" aria-label="${dieName(d)}">${dieFace(d)}</button>`).join("")}</div>
  ${main?`<div style="margin-top:8px">${diceLegend()}</div>`:""}
  <div class="inline" style="margin-top:12px"><span class="result-n mono">${r.kind==="rouse"?(Math.max(...r.dice.map(d=>d.v))>=6?"OK":"+1 Hunger"):ev.total}</span>${r.kind==="rouse"?"":`<span class="muted small">${plural(ev.total,"úspěch","úspěchy","úspěchů")}${r.diff?` · difficulty ${r.diff}`:""}</span>`}<div class="verdict">${r.kind==="rouse"?"":ev.v.map(([k,en,cz])=>`<span class="vd ${k}" tabindex="0" data-tip="${esc(cz)}">${esc(en)}</span>`).join("")}</div></div>
  ${canRR?`<div class="inline" style="margin-top:12px"><button class="btn" data-act="reroll" ${UI.rrSel.length?"":"disabled"}>Přehodit vybrané za 1 Willpower (${UI.rrSel.length}/3)</button><span class="small muted">Vyber až 3 černé kostky</span></div>`:""}
  ${r.text?`<p style="margin-top:8px;font-weight:600;color:var(--${/Frenzy!|Rötschreck!|→/.test(r.text)?"blood":"ok"})">${esc(r.text)}</p>`:""}
  ${r.rerolled?`<p class="small muted" style="margin-top:8px">Přehozeno za Willpower (↻).</p>`:""}</div>`;
}
const d10=()=>1+Math.floor(Math.random()*10);
// symbol na kostce: 1–5 prázdné, 6–9 ankh, 10 kritická; hladová 1 = lebka, hladová 10 = tesáky
const dieSym=d=>d.v===10?(d.h?"g-messy":"g-crit"):d.v>=6?"g-ankh":(d.h&&d.v===1?"g-skull":"");
const dieName=d=>d.v===10?(d.h?"hladová 10 – Messy Critical":"10 – kritická"):d.v>=6?`${d.v} – úspěch`:(d.h&&d.v===1?"hladová 1 – Bestial Failure":`${d.v} – neúspěch`);
const dieFace=d=>{const sy=dieSym(d);return `<span class="face">${sy?`<svg aria-hidden="true"><use href="#${sy}"/></svg>`:""}</span>${UI.diceNums?`<span class="num">${d.v}</span>`:""}`};
const diceLegend=()=>`<div class="dlegend">${[["g-ankh","","úspěch (6–9)"],["g-crit","","10 – pár desítek = kritický"],["g-skull","h","hladová 1 – Bestial Failure"],["g-messy","h","hladová 10 – Messy Critical"]].map(([sy,h,t])=>`<span><span class="mini ${h}"><span class="face"><svg><use href="#${sy}"/></svg></span></span>${t}</span>`).join("")}<button class="btn sm ghost" data-act="diceNums">${UI.diceNums?"Skrýt čísla":"Ukázat čísla"}</button></div>`;
// V5: polovina krve bez rezonance, 30 % Fleeting, 16 % Intense, 4 % Acute; typ náhodně (Vypravěč může určit)
const RES_VICTIM={Sanguine:["Zamilovaný student po rande","Rozjařená nevěsta na svatbě","Euforický raver v Crossu","Muž, který právě vyhrál v kasinu","Pár líbající se na Karlově mostě"],
 Choleric:["Opilý fotbalový fanoušek po prohraném zápase","Agresivní řidič po bouračce","Vyhazovač po rvačce","Rozzuřená manažerka po výpovědi","Demonstrant po střetu s policií"],
 Melancholic:["Vdova na Olšanském hřbitově","Osamělý muž v nonstopu","Vyhořelá sestra po noční službě","Student, který právě neprošel státnicemi","Stařenka, která čeká na vnuka, co nepřijde"],
 Phlegmatic:["Unavený noční hlídač","Jogínka po meditaci","Úředník, kterému je všechno jedno","Rybář na náplavce","Pacient po sedativech"],
 Animal:["Toulavý pes","Krysa z kanálu","Kočka ze dvora"],Empty:["Chladný nájemný vrah","Sociopatický makléř"],
 "":["Obyčejný kolemjdoucí bez výrazných emocí","Turista cestou na hotel","Pasažér nočního autobusu"]};
function rollRes(){const t=d10();if(t<=5)return {type:"",temp:"",note:"Zanedbatelná rezonance"};let temp=t<=8?"Fleeting":"Intense";if(temp==="Intense"&&d10()>=9)temp="Acute";
  const types=["Sanguine","Choleric","Melancholic","Phlegmatic"];return {type:types[Math.floor(Math.random()*4)],temp,note:""}}
function stamp(){return new Date().toLocaleTimeString("cs-CZ",{hour:"2-digit",minute:"2-digit"})}
function summ(r){if(r.text)return r.text;if(r.kind==="rouse")return Math.max(...r.dice.map(d=>d.v))>=6?"bez změny":"Hunger +1";const e=evalRoll(r.dice,r.diff);return `${e.total} ${plural(e.total,"úspěch","úspěchy","úspěchů")}${e.v.length?" · "+e.v.map(x=>x[1]).join(", "):""}`}

/* ---- Deník a XP ---- */
const xpGain=c=>c.xp.filter(x=>x.amt>0).reduce((a,x)=>a+ +x.amt,0);
const xpSpent=c=>-c.xp.filter(x=>x.amt<0).reduce((a,x)=>a+ +x.amt,0);
const xpAvail=c=>xpGain(c)-xpSpent(c);
function vLog(){
  const c=cur(),X=UI.xpCalc,ct=XP_COSTS.find(x=>x[0]===X.t),cost=ct[2](+X.l||1);
  return `<section class="sec"><div class="sec-h"><h2>${G("Experience")}</h2></div>
  <div class="xpsum"><div><span class="label">Získáno</span><span class="v mono">${xpGain(c)}</span></div><div><span class="label">Utraceno</span><span class="v mono">${xpSpent(c)}</span></div><div><span class="label">K dispozici</span><span class="v av mono">${xpAvail(c)}</span></div></div>
  <div class="grid g2" style="margin-top:18px">
    <div class="card"><span class="label">Zapsat zisk nebo útratu</span><div class="inline" style="margin-top:8px"><input type="number" id="xpAmt" value="1" style="width:84px" aria-label="Počet XP"><input type="text" id="xpNote" class="grow" placeholder="Za co (např. Sezení 4)"></div><div class="inline" style="margin-top:8px"><button class="btn pri" data-act="xpAdd" data-s="1">+ Získat</button><button class="btn" data-act="xpAdd" data-s="-1">− Utratit</button></div></div>
    <div class="card"><span class="label">Kalkulačka ceny (V5)</span><div class="inline" style="margin-top:8px"><select data-x="t" class="grow" aria-label="Co kupuješ">${XP_COSTS.map(x=>`<option value="${x[0]}"${x[0]===X.t?" selected":""}>${x[1]}</option>`).join("")}</select><label class="small inline">level <input type="number" min="1" max="10" data-x="l" value="${esc(X.l)}" style="width:62px"></label></div>
    <div class="inline" style="margin-top:8px"><span class="result-n mono">${cost} XP</span><button class="btn" data-act="xpBuy" ${cost>xpAvail(c)?"disabled":""}>Zapsat jako útratu</button>${cost>xpAvail(c)?'<span class="small muted">Nedostatek XP</span>':""}</div></div>
  </div>
  <div class="log" style="margin-top:16px">${c.xp.length?c.xp.slice().reverse().map(x=>`<div class="h"><span class="mono small muted">${esc(x.date)}</span><span class="mono ${x.amt>=0?"plus":"minus"}">${x.amt>=0?"+":""}${x.amt}</span><span>${esc(x.note)}</span><button class="btn sm ghost" data-act="rmId" data-path="xp" data-id="${x.id}">×</button></div>`).join(""):`<p class="muted small">Zatím žádné záznamy.</p>`}</div></section>
  <section class="sec"><div class="sec-h"><h2>Deník</h2><button class="btn" data-act="addJournal">+ Nový zápis</button></div>
  ${c.journal.length?c.journal.map((j,i)=>`<div class="jr"><div class="inline"><input type="text" data-f="journal.${i}.date" value="${esc(j.date)}" style="width:130px" aria-label="Datum"><input type="text" class="grow" data-f="journal.${i}.title" value="${esc(j.title)}" placeholder="Název zápisu" style="font-weight:600"><button class="btn sm ghost" data-act="rm" data-path="journal" data-i="${i}">Smazat</button></div><textarea data-f="journal.${i}.text" placeholder="Co se stalo…">${esc(j.text)}</textarea></div>`).join(""):`<p class="muted small">Zápisy ze sezení, jména NPC, stopy.</p>`}
  <label class="field" style="margin-top:16px"><span class="label">Volné poznámky</span><textarea data-f="notes">${esc(c.notes)}</textarea></label></section>`;
}

/* ---- Knihovna ---- */
const LCATS=[["disciplines","Disciplines","Disciplíny"],["clans","Clans & Bloodlines","Klany a rodokmeny"],["merits","Merits & Flaws","Výhody, slabosti, zázemí"],["predators","Predator Types","Typy predátorů"],["items","Equipment","Vybavení"]];
const discToText=arr=>(arr||[]).map(d=>Array.isArray(d)?`${d[0]} (${d[1]})`:d).join(", ");
const textToDisc=t=>t.split(",").map(s=>s.trim()).filter(Boolean).map(s=>{const m=s.match(/^(.*?)\s*\((.*)\)$/);return m?[m[1].trim(),m[2].trim()]:s});
const specsToText=a=>(a||[]).map(([k,t])=>`${SK[k]?SK[k][1]:k}: ${t}`).join("\n");
const textToSpecs=t=>t.split("\n").map(l=>l.trim()).filter(Boolean).map(l=>{const [s,...r]=l.split(":");return [SK_BY_EN[lc(s)]||lc(s),r.join(":").trim()]});
const gainToText=a=>(a||[]).map(sl=>sl.split?`split ${sl.split}: ${sl.among.map(([n,k])=>`${n}/${k}`).join(", ")}`:sl.map(o=>[o.n,o.k,o.v,o.note].filter(x=>x!==""&&x!=null).join("/")).join(" | ")).join("\n");
const textToGain=t=>t.split("\n").map(l=>l.trim()).filter(Boolean).map(l=>{const sp=l.match(/^split\s+(\d+)\s*:\s*(.*)$/i);if(sp)return {split:+sp[1],among:sp[2].split(",").map(x=>x.trim().split("/")).filter(x=>x[0]).map(([n,k])=>[n.trim(),(k||"background").trim()])};
  return l.split("|").map(o=>{const [n,k,v,...note]=o.split("/").map(x=>x.trim());return g(n,k||"merit",+v||1,note.join("/"))})});
function vLib(){
  const cat=UI.libCat,arr=S.lib[cat],q=lc(UI.libQ);
  const items=arr.filter(x=>!q||lc(x.name).includes(q)||lc(x.cz).includes(q)).sort((a,b)=>a.name.localeCompare(b.name,"cs"));
  const selI=arr.findIndex(x=>x.id===UI.libSel);
  return `<section class="sec"><div class="sec-h"><h2>Knihovna</h2><span class="hint">Vlastní a homebrew obsah se nabízí ve všech postavách i v průvodci</span></div>
  <div class="pills">${LCATS.map(([k,l,cz])=>`<button class="pill" data-act="libCat" data-c="${k}" aria-pressed="${k===cat}">${l} <span class="muted small">${cz} · ${S.lib[k].length}</span></button>`).join("")}</div>
  <div class="lib"><div><div class="inline" style="margin-bottom:8px"><input type="text" id="libQ" value="${esc(UI.libQ)}" placeholder="Hledat…" class="grow" aria-label="Hledat"><button class="btn pri" data-act="libNew">+ Nový</button></div>
  <div class="libl">${items.map(x=>`<button data-act="libSel" data-id="${x.id}" aria-current="${x.id===UI.libSel}"><span>${esc(x.name||"Bez názvu")}${cat==="merits"?` <span class="muted small">${(KINDS[x.kind]||[""])[0]}</span>`:""}</span>${cat==="items"?"":srcChip(x.source)}</button>`).join("")||`<p class="small muted" style="padding:12px">Nic nenalezeno.</p>`}</div></div>
  <div>${selI<0?`<div class="empty">Vyber položku vlevo, nebo vytvoř novou.</div>`:vLibEdit(cat,selI)}</div></div></section>`;
}
function vLibEdit(cat,i){
  const x=S.lib[cat][i],p=f=>`${cat}.${i}.${f}`;
  const inp=(f,en,cz,ph="")=>`<label class="field"><span class="label">${T(en,cz)}</span><input type="text" data-lf="${p(f)}" value="${esc(getPath(x,f))}" placeholder="${esc(ph)}"${f==="name"?' data-rr="1"':""}></label>`;
  const ta=(f,en,cz,val,ph,conv)=>`<label class="field"><span class="label">${T(en,cz)}</span><textarea data-lt="${p(f)}" data-conv="${conv}" placeholder="${esc(ph)}">${esc(val)}</textarea></label>`;
  const src=cat==="items"?"":`<label class="field"><span class="label">${G("Source")}</span><select data-lf="${p("source")}" data-rr="1">${[...new Set(["V5","V20","Homebrew",x.source||"Homebrew"])].map(s=>`<option${(x.source||"Homebrew")===s?" selected":""}>${esc(s)}</option>`).join("")}</select></label>`;
  let h=`<div class="card"><div class="grid g2">${inp("name","Name","Název")}${src}`;
  if(cat==="clans")h+=`${inp("disciplines","In-clan Disciplines","Klanové disciplíny","oddělené čárkou")}${inp("bane.n","Bane","Prokletí – název")}${inp("bane.t","Bane effect","Prokletí – účinek")}${inp("vbane.n","Variant Bane","Alternativní – název")}${inp("vbane.t","Variant effect","Alternativní – účinek")}${inp("comp.n","Compulsion","Nutkání – název")}${inp("comp.t","Compulsion effect","Nutkání – účinek")}`;
  if(cat==="items")h+=`<label class="field"><span class="label">Typ</span><select data-lf="${p("cat")}"><option value="">—</option>${Object.entries(ICAT).map(([k,l])=>`<option value="${k}"${x.cat===k?" selected":""}>${l}</option>`).join("")}</select></label>${inp("dmg","Damage","Poškození","+2")}${inp("armor","Armor","Zbroj","2")}`;
  if(cat==="disciplines")h+=`${inp("type","Type","Typ","Mental / Physical / Sorcery")}${inp("masq","Masquerade threat","Ohrožení Maškarády","Low / Medium / High")}${inp("reson","Resonance","Rezonance","Sanguine, Choleric…")}${inp("dpool","Dice pool","Typický pool")}${inp("dresist","Resistance","Hod proti")}${inp("note","Note","Poznámka ke zdroji")}`;
  if(cat==="merits")h+=`${inp("cz","Czech name","Český název")}<label class="field"><span class="label">${G("Type")}</span><select data-lf="${p("kind")}">${Object.entries(KINDS).map(([k,l])=>`<option value="${k}"${x.kind===k?" selected":""}>${l[0]} · ${l[1]}</option>`).join("")}</select></label>${inp("group","Group","Skupina","např. Haven, Looks")}
   <label class="field"><span class="label">${G("Dots")}</span><input type="text" data-lt="${p("dots")}" data-conv="dots" value="${esc(x.dots.join(","))}" placeholder="např. 1,2,3 nebo 2,4"></label>
   <label class="field"><span class="label">${G("Excludes")}</span><input type="text" data-lt="${p("excl")}" data-conv="list" value="${esc((x.excl||[]).join(", "))}" placeholder="názvy oddělené čárkou"></label>${inp("req","Requires","Vyžaduje","např. Haven 2 nebo Dominate; !Dominate = bez")}${inp("reqClan","Clan only","Jen pro klan")}`;
  if(cat==="predators")h+=`${inp("pool","Hunting pool","Pool lovu")}<label class="field"><span class="label">${T("Humanity change","Změna Humanity")}</span><input type="number" data-lf="${p("hum")}" value="${esc(x.hum)}"></label><label class="field"><span class="label">${T("Blood Potency change","Změna Blood Potency")}</span><input type="number" data-lf="${p("bp")}" value="${esc(x.bp)}"></label>
   <label class="field"><span class="label">${T("Disciplines","Disciplíny na výběr")}</span><input type="text" data-lt="${p("disc")}" data-conv="disc" value="${esc(discToText(x.disc))}" placeholder="Celerity, Blood Sorcery (Tremere/Banu Haqim)"></label>
   <label class="field"><span class="label">${T("Not for clans","Ne pro klany")}</span><input type="text" data-lt="${p("noClans")}" data-conv="list" value="${esc((x.noClans||[]).join(", "))}"></label>`;
  h+=`</div><label class="field" style="margin-top:12px"><span class="label">${G("Description")}</span><textarea data-lf="${p("desc")}">${esc(x.desc)}</textarea></label>`;
  if(cat==="disciplines")h+=`<label class="field" style="margin-top:12px"><span class="label">${T("How & when","Kdy a jak se používá")}</span><textarea data-lf="${p("use")}">${esc(x.use||"")}</textarea></label>`;
  if(cat==="merits")h+=`<div style="margin-top:12px">${ta("lv","Levels","Co dává na úrovních",Object.entries(x.lv||{}).map(([k,v])=>`${k}: ${v}`).join("\n"),"1: co dává jedna tečka\n2: co dávají dvě tečky","lv")}</div>`;
  if(cat==="predators")h+=`<div class="grid g2" style="margin-top:12px">${ta("specs","Specialties","Specializace (dovednost: text)",specsToText(x.specs),"Intimidation: Stickups\nBrawl: Grappling","specs")}${ta("gain","Gains","Výhody a slabosti",gainToText(x.gain),"Contacts/background/3/zločinci\nDark Secret/flaw/2 | Shunned/flaw/2\nsplit 3: Fame/background, Herd/background","gain")}</div><p class="small muted">Každý řádek je jeden zisk. „|“ odděluje možnosti na výběr, „split N:“ znamená rozdělit N teček mezi uvedené.</p>`;
  if(cat==="disciplines"){
    h+=`<div style="margin-top:16px"><span class="label">${G("Powers")}</span>${x.powers.map((pw,j)=>`<div class="prow"><input type="number" min="1" max="10" data-lf="${p("powers")}.${j}.level" value="${esc(pw.level)}" aria-label="Level"><input type="text" data-lf="${p("powers")}.${j}.name" value="${esc(pw.name)}" placeholder="Power name"><input type="text" class="rq" data-lf="${p("powers")}.${j}.req" value="${esc(pw.req||"")}" placeholder="Amalgam, např. Obfuscate 2"><button class="btn sm ghost" data-act="libRmPower" data-j="${j}">×</button><div class="pmeta"><input type="text" data-lf="${p("powers")}.${j}.cost" value="${esc(pw.cost||"")}" placeholder="Cena (1 Rouse)" aria-label="Cena"><input type="text" data-lf="${p("powers")}.${j}.pool" value="${esc(pw.pool||"")}" placeholder="Dice pool" aria-label="Dice pool"><input type="text" data-lf="${p("powers")}.${j}.resist" value="${esc(pw.resist||"")}" placeholder="Hod proti" aria-label="Hod proti"><input type="text" data-lf="${p("powers")}.${j}.dur" value="${esc(pw.dur||"")}" placeholder="Trvání" aria-label="Trvání"></div>${pw.src==="Homebrew"?'<span class="chip hb" style="grid-column:1/-1;justify-self:start">Homebrew síla</span>':""}<textarea data-lf="${p("powers")}.${j}.desc" placeholder="Co síla umí">${esc(pw.desc)}</textarea></div>`).join("")}
    <button class="btn sm" style="margin-top:8px" data-act="libAddPower">+ Power</button></div>
    <div style="margin-top:16px"><div class="grid g2">${inp("ritKind","Ritual type","Druh rituálů","Ritual / Ceremony – prázdné = žádné")}${inp("ritPool","Ritual pool","Pool rituálů","Intelligence + Blood Sorcery")}</div>
    <span class="label" style="display:block;margin-top:10px">${T("Rituals / Ceremonies","Rituály / ceremonie")}</span>${(x.rituals||[]).map((r,j)=>`<div class="prow"><input type="number" min="1" max="5" data-lf="${p("rituals")}.${j}.level" value="${esc(r.level)}" aria-label="Level"><input type="text" data-lf="${p("rituals")}.${j}.name" value="${esc(r.name)}" placeholder="Název"><input type="text" class="rq" data-lf="${p("rituals")}.${j}.pre" value="${esc(r.pre||"")}" placeholder="Vyžaduje sílu (A / B, A + B)"><button class="btn sm ghost" data-act="libRmRit" data-j="${j}">×</button><div class="pmeta"><input type="text" data-lf="${p("rituals")}.${j}.cost" value="${esc(r.cost||"")}" placeholder="Cena"><input type="text" data-lf="${p("rituals")}.${j}.pool" value="${esc(r.pool||"")}" placeholder="Pool (jinak výchozí)"><input type="text" data-lf="${p("rituals")}.${j}.resist" value="${esc(r.resist||"")}" placeholder="Hod proti"><input type="text" data-lf="${p("rituals")}.${j}.src" value="${esc(r.src||"")}" placeholder="Zdroj"></div><textarea data-lf="${p("rituals")}.${j}.desc" placeholder="Co ritual dělá">${esc(r.desc||"")}</textarea></div>`).join("")}
    <button class="btn sm" style="margin-top:8px" data-act="libAddRit">+ Ritual / Ceremony</button></div>`;
  }
  h+=`<div class="inline" style="margin-top:16px">${UI.confirm==="lib:"+x.id?`<span class="confirm">Smazat z knihovny? Postavy si hodnoty ponechají. <button class="btn sm pri" data-act="libDel">Smazat</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn ghost" data-act="askLibDel">Smazat položku</button>`}<button class="btn" data-act="libDup">Duplikovat</button></div></div>`;
  return h;
}
function convLib(conv,val){
  if(conv==="dots")return val.split(/[,\s]+/).map(Number).filter(n=>n>=1&&n<=10).sort((a,b)=>a-b).filter((v,i,a)=>a.indexOf(v)===i);
  if(conv==="list")return val.split(",").map(s=>s.trim()).filter(Boolean);
  if(conv==="lv"){const o={};val.split("\n").forEach(l=>{const m=l.match(/^\s*(\d+)\s*[:.)-]\s*(.*)$/);if(m)o[m[1]]=m[2]});return o}
  if(conv==="disc")return textToDisc(val);if(conv==="specs")return textToSpecs(val);if(conv==="gain")return textToGain(val);return val}

/* ---- Záloha ---- */
function vIO(){
  const c=cur(),io=UI.io,pi=UI.pendingImport;
  return `<section class="sec"><div class="sec-h"><h2>Export</h2><span class="hint">Soubor .json – pošli ho Vypravěči nebo si ho schovej</span></div>
  <div class="inline"><button class="btn pri" data-act="exp" data-k="character" ${c?"":"disabled"}>Exportovat postavu${c?` „${esc(c.name||"Bez jména")}“`:""}</button><button class="btn" data-act="exp" data-k="library">Exportovat knihovnu</button><button class="btn" data-act="exp" data-k="backup">Záloha všeho</button></div>
  <div class="sec-h" style="margin-top:22px"><h2>Character sheet</h2><span class="hint">List postavy ve stylu klasického V5 listu – A4, 4 strany</span></div>
  <div class="inline"><button class="btn pri" data-act="sheetPdf" ${c?"":"disabled"}>${UI.busy?esc(UI.busy):"Stáhnout PDF"}</button><button class="btn" data-act="sheetHtml" ${c?"":"disabled"}>Tisknutelný list (.html)</button><button class="btn ghost" data-act="sheetPrev" ${c?"":"disabled"}>${UI.sheetPrev?"Skrýt náhled":"Náhled"}</button></div>
  <div class="card" style="margin-top:14px"><div class="card-h"><span class="label">Vyplnit do oficiálního V5 listu</span></div>
   <p class="small muted" style="margin:4px 0 10px">Vyber svůj interaktivní 4stránkový V5 list (PDF „Winter's Teeth“). Aplikace do něj vepíše postavu a stáhne hotový list k tisku (už ne interaktivní). Health a Willpower: / = Superficial, X = Aggravated, šedá políčka = nad maximem. Prázdný list se nikam neukládá, jen do zavření stránky.</p>
   <div class="inline"><label class="btn${c?"":" disabled"}" style="cursor:pointer">Vybrat PDF list…<input type="file" accept="application/pdf,.pdf" data-act-change="wtFile" style="display:none" ${c?"":"disabled"}></label>
   ${WT_TPL?`<button class="btn pri" data-act="wtAgain" ${c?"":"disabled"}>Vyplnit znovu („${esc(WT_TPL.name)}“)</button>`:""}</div></div>
  ${UI.sheetPrev&&c?`<div class="sheetprev"><style>${SHEET_CSS}</style><div class="sheetscale">${sheetHTML(c)}</div></div>`:""}
  ${io?`<div class="card" style="margin-top:14px"><div class="card-h"><span class="label">${esc(io.name)}</span><button class="btn sm" data-act="copyJson" style="margin-left:auto">Kopírovat</button><button class="btn sm ghost" data-act="closeIo">Zavřít</button></div><pre class="json" id="jsonOut">${esc(io.text)}</pre><p class="small muted">Pokud se soubor nestáhl, zkopíruj text a ulož ho jako .json, nebo ho rovnou pošli.</p></div>`:""}
  </section>
  <section class="sec"><div class="sec-h"><h2>Import</h2><span class="hint">Postava, knihovna nebo celá záloha</span></div>
  <div class="grid g2"><div class="card"><span class="label">Ze souboru</span><input type="file" id="impFile" accept=".json,application/json" style="margin-top:8px;max-width:100%"></div>
  <div class="card"><span class="label">Vložit text</span><textarea id="impText" placeholder="Sem vlož exportovaný JSON" style="margin-top:8px"></textarea><button class="btn" data-act="impText" style="margin-top:8px">Importovat</button></div></div>
  ${pi?`<div class="note" style="margin-top:14px">Postava <b>${esc(pi.data.name||"Bez jména")}</b> už v archivu je. <span class="inline" style="margin-top:8px"><button class="btn sm pri" data-act="impResolve" data-m="over">Přepsat</button><button class="btn sm" data-act="impResolve" data-m="copy">Importovat jako kopii</button><button class="btn sm ghost" data-act="impResolve" data-m="cancel">Zrušit</button></span></div>`:""}
  <p class="note" style="margin-top:14px">Import knihovny přidá nové položky a přepíše ty se stejným názvem. Záloha všeho sloučí postavy i knihovnu.</p></section>`;
}
function pack(kind){const base={app:"nocni-archiv",version:2,kind,exported:new Date().toISOString()};
  if(kind==="character")return {...base,data:cur()};if(kind==="library")return {...base,data:S.lib};
  return {...base,data:{chars:S.order.map(id=>S.chars[id]).filter(Boolean),lib:S.lib}}}
const slug=s=>(s||"postava").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-|-$/g,"").toLowerCase()||"postava";
async function doExport(kind){
  const text=JSON.stringify(pack(kind),null,2);
  const name=kind==="character"?`vtm-${slug(cur().name)}.json`:kind==="library"?"vtm-knihovna.json":`vtm-zaloha-${today()}.json`;
  UI.io={name,text};render();
  try{const dl=window.claude?.use?await claude.use("downloads"):null;if(dl){await dl.save({filename:name,data:text});toast("Soubor uložen")}}catch(e){if(e&&e.code!=="declined")toast("Stažení není dostupné – zkopíruj text")}
}

