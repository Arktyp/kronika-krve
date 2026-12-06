/* ===================== NPC KRONIKY ===================== */
// chronicles/<id>/npcs/<nid>   = úplné NPC (čte a píše jen Vypravěč a admin)
// chronicles/<id>/npcPub/<nid> = jen odhalené údaje (čtou hráči kroniky); když není odhaleno nic, dokument neexistuje
// chronicles/<id>/tv/now       = co je právě promítnuté na TV
const NPC_F=[ // klíč, anglicky, česky, víceřádkové
  ["name","Name","Jméno"],["nick","Alias","Přezdívka"],["faction","Faction","Frakce"],["haven","Haven / Domain","Útočiště / území"],
  ["role","Role","Funkce"],["sect","Sect","Sekta"],["clan","Clan","Klan"],["gen","Generation","Generace"],["desc","Description","Popis",1]];
const NPC_CFG_DEF={nick:"on",faction:"on",haven:"on",role:"on",sect:"on",clan:"st",gen:"st",desc:"on",imgs:"on"};
const NPC_CFGABLE=["nick","faction","haven","role","sect","clan","gen","desc","imgs"];
const npcCfg=m=>({...NPC_CFG_DEF,...((m&&m.npcFields)||{}),name:"on",img:"on"});
const NPCED={id:null,data:null,dirty:false,t:null};
CH.npcs=[];CH.pub=[];CH.tv=null;
// odkaz z Google Disku → obrázek, který jde zobrazit (soubor musí být sdílený „kdokoli s odkazem“)
function driveImg(u){u=String(u||"").trim();if(!u)return "";const m=u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=|thumbnail\?id=)([\w-]{20,})/)||u.match(/docs\.google\.com\/uc\?.*id=([\w-]{20,})/);
  return m?`https://drive.google.com/thumbnail?id=${m[1]}&sz=w1600`:u}
const imgTag=(u,cls="")=>`<img class="${cls}" src="${esc(driveImg(u))}" alt="" referrerpolicy="no-referrer" loading="lazy" onerror="this.classList.add('imgbad');this.alt='Obrázek se nenačetl – je soubor sdílený pro kohokoli s odkazem?'">`;
const NPC_SIL=`<svg class="npcsil" viewBox="0 0 100 120" aria-hidden="true"><path fill="currentColor" d="M50 14c-14 0-24 11-24 26 0 10 5 19 12 23-17 5-29 18-31 40h86c-2-22-14-35-31-40 7-4 12-13 12-23 0-15-10-26-24-26z"/></svg><span class="npcq">???</span>`;
// veřejná verze NPC = jen odhalené a povolené údaje
function npcPubOf(n,m){const cfg=npcCfg(m),r=n.rev||{},o={id:n.id};let any=false;
  if(r.img&&n.img){o.img=n.img;any=true}if(r.name&&n.name){o.name=n.name;any=true}
  NPC_F.forEach(([k])=>{if(k==="name")return;if(cfg[k]==="on"&&r[k]&&String(n[k]||"").trim()){o[k]=n[k];any=true}});
  if(cfg.imgs==="on"&&r.imgs&&(n.imgs||[]).filter(Boolean).length){o.imgs=n.imgs.filter(Boolean);any=true}
  if(any&&n.bx!=null){o.bx=n.bx;o.by=n.by}
  return any?o:null}
function npcLive(chid,manage){const col=x=>cloud.db.collection(`chronicles/${chid}/${x}`);if(!col("npcPub").onSnapshot)return;
  if(manage){LIVE.ch.push(col("npcs").onSnapshot(q=>{if(CH.open!==chid)return;CH.npcs=q.docs.map(d=>({id:d.id,...d.data()})).sort(npcSort);
      if(NPCED.id&&!NPCED.dirty){const n=CH.npcs.find(x=>x.id===NPCED.id);if(n)NPCED.data=clone(n)}if(liveTab("chron")&&(UI.chTab==="npc"||UI.chTab==="board"))liveRender()},()=>{}));
    LIVE.ch.push(cloud.db.doc(`chronicles/${chid}/tv/now`).onSnapshot(d=>{if(CH.open!==chid)return;CH.tv=d.exists?d.data():null;if(typeof mapTvSync==="function")mapTvSync();if(typeof boardTvSync==="function")boardTvSync();if(liveTab("chron")&&UI.chTab==="npc")liveRender()},()=>{}))}
  else LIVE.ch.push(col("npcPub").onSnapshot(q=>{if(CH.open!==chid)return;const old=new Set(CH.pub.map(x=>x.id));CH.pub=q.docs.map(d=>({id:d.id,...d.data()})).sort(npcSort);
    const nw=CH.pub.filter(x=>!old.has(x.id));if(CH.pubInit&&nw.length)toast(`Nová postava v kronice: ${nw.map(x=>x.name||"Neznámý").join(", ")}`);CH.pubInit=true;
    if(liveTab("chron"))liveRender()},()=>{}))}
const npcSort=(a,b)=>(!a.name)-(!b.name)||String(a.name||"").localeCompare(String(b.name||""),"cs");

// ---------- ukládání (Vypravěč) ----------
async function npcSaveNow(){if(!NPCED.data||!CH.open)return;clearTimeout(NPCED.t);const chid=CH.open,n=NPCED.data,m=CH.d?.meta;n.updated=Date.now();NPCED.dirty=false;
  try{const pub=npcPubOf(n,m),pref=cloud.db.doc(`chronicles/${chid}/npcPub/${n.id}`);if(pub&&!n.firstRev)n.firstRev=Date.now();
    const body={...n};delete body.id;await cloud.db.doc(`chronicles/${chid}/npcs/${n.id}`).set(body);
    if(pub){pub.at=n.firstRev;await pref.set(pub)}else await pref.delete().catch(()=>{});
    if(CH.tv&&CH.tv.kind==="npc"&&CH.tv.npc?.id===n.id)await tvSet({kind:"npc",npc:pub||{id:n.id}});
    {const i=CH.npcs.findIndex(x=>x.id===n.id);if(i>=0)CH.npcs[i]=clone(n);else CH.npcs.push(clone(n))}
    if(typeof mapRepublishForNpc==="function")await mapRepublishForNpc(n.id);
    npcStatus("Uloženo")}
  catch(e){NPCED.dirty=true;npcStatus("Uložení se nepovedlo – nahrál jsi nová pravidla Firestore?",true)}}
function npcStatus(t,bad){const el=document.getElementById("npcState");if(el){el.textContent=t;el.className="need"+(bad?" over":" ok")}}
function npcTouch(){NPCED.dirty=true;npcStatus("Ukládám…");clearTimeout(NPCED.t);NPCED.t=setTimeout(npcSaveNow,700)}
async function npcNew(){const id=uid()+uid();NPCED.id=id;NPCED.data={id,name:"",rev:{},created:Date.now()};CH.npcs=[NPCED.data,...CH.npcs];render();await npcSaveNow();document.getElementById("npc_name")?.focus()}
async function npcDelete(){const n=NPCED.data,chid=CH.open;if(!n)return;UI.confirm=null;
  try{await cloud.db.doc(`chronicles/${chid}/npcPub/${n.id}`).delete().catch(()=>{});await cloud.db.doc(`chronicles/${chid}/npcs/${n.id}`).delete();
    if(CH.tv?.npc?.id===n.id)await tvSet({kind:"clear"});CH.npcs=CH.npcs.filter(x=>x.id!==n.id);NPCED.id=null;NPCED.data=null;if(typeof mapRepublishForNpc==="function")await mapRepublishAll();toast("NPC smazáno")}catch(e){toast("Smazání se nepovedlo.")}render()}
function npcSelect(id){if(NPCED.dirty)npcSaveNow();const n=CH.npcs.find(x=>x.id===id);NPCED.id=id;NPCED.data=n?clone(n):null;NPCED.dirty=false;UI.confirm=null;render()}
function npcRevAll(on){const n=NPCED.data;if(!n)return;const cfg=npcCfg(CH.d?.meta);n.rev=n.rev||{};["img","name",...NPC_CFGABLE].forEach(k=>{if(cfg[k]==="on")n.rev[k]=on});npcSaveNow();render()}
async function tvSet(o){await cloud.db.doc(`chronicles/${CH.open}/tv/now`).set({...o,at:Date.now()})}
async function npcProject(){const n=NPCED.data;if(!n)return;if(NPCED.dirty)await npcSaveNow();const pub=npcPubOf(n,CH.d?.meta)||{id:n.id};
  try{await tvSet({kind:"npc",npc:pub});toast(`Na TV: ${pub.name||"Neznámý"}`)}catch(e){toast("Promítnutí se nepovedlo – nahrál jsi nová pravidla Firestore?")}}
async function tvClear(){try{await tvSet({kind:"clear"});toast("TV zatemněna")}catch(e){toast("Nepovedlo se.")}}
function tvOpenWin(){tvSet({kind:"clear"}).catch(()=>{});if(typeof MAPS!=="undefined")MAPS.tv=false;if(typeof BOARD!=="undefined")BOARD.tv=false;const w=window.open(location.pathname+"?tv="+encodeURIComponent(CH.open),"kk-tv","width=1280,height=720");if(!w)toast("Prohlížeč okno zablokoval – povol vyskakovací okna pro tuto stránku.")}

// ---------- zobrazení ----------
function chNav(m){const n=chCanManage(m)?CH.npcs.length:CH.pub.length;const nm=chCanManage(m)?CH.maps.length:CH.mapPub.length;const tabs=[["over","Přehled"],["npc",`NPC${n?` (${n})`:""}`],["board","Board postav"],["maps",`Mapy${nm?` (${nm})`:""}`],["hd",(()=>{const k=chCanManage(m)?CH.hds.length:CH.hdPub.length;return `Handouty${k?` (${k})`:""}`})()]];if(!chCanManage(m)&&m&&m.netPub)tabs.push(["net","Síť vztahů"]);if(chCanManage(m))tabs.push(["net","Síť vztahů"],["gen","🎲 Inspirace"],["music",(typeof MUS!=="undefined"&&MUS.playing)?"🎵 Hudba ♪":"🎵 Hudba"]);
  return `<div class="inline chnav" style="gap:6px;margin:0 0 14px;flex-wrap:wrap">${tabs.map(([k,l])=>`<button class="btn${(UI.chTab||"over")===k?" pri":""}" data-act="chTab" data-v="${k}">${l}</button>`).join("")}
   ${chCanManage(m)?`<span style="margin-left:auto" class="inline"><button class="btn" data-act="tvOpen" title="Otevři na druhé obrazovce nebo na TV">📺 Otevřít TV okno</button><button class="btn ghost" data-act="tvClear">Zatemnit TV</button></span>`:""}</div>`}
function npcCardPub(o,big){const f=NPC_F.filter(([k])=>k!=="name"&&o[k]);
  return `<article class="npccard${big?" big":""}" ${big?"":`data-act="npcView" data-id="${esc(o.id)}" tabindex="0"`}><div class="npcimg">${o.img?imgTag(o.img):NPC_SIL}</div>
   <div class="npcbody"><h3 class="npcname${o.name?"":" unk"}">${esc(o.name||"Neznámý")}</h3>${o.nick?`<div class="npcnick">„${esc(o.nick)}“</div>`:""}
   ${f.filter(([k])=>k!=="nick"&&k!=="desc").map(([k,en,cz])=>`<div class="npcf">${T(en,cz)}<span class="npcv">${esc(o[k])}</span></div>`).join("")}
   ${o.desc?`<p class="npcdesc">${esc(big?o.desc:o.desc.length>140?o.desc.slice(0,140)+"…":o.desc)}</p>`:""}
   ${big&&o.imgs?.length?`<div class="npcimgs">${o.imgs.map(u=>imgTag(u)).join("")}</div>`:""}</div></article>`}
function vNpcPl(){const P=CH.pub;const sel=UI.npcView&&P.find(x=>x.id===UI.npcView);
  return `${sel?`<div class="modal-bg" data-act="npcViewClose"><div class="modal npcmodal" data-stop="1">${npcCardPub(sel,true)}<div class="inline" style="margin-top:12px"><button class="btn" data-act="npcViewClose">Zavřít</button></div></div></div>`:""}
   ${P.length?`<div class="npcgrid">${P.map(o=>npcCardPub(o)).join("")}</div>`:`<div class="empty">Zatím jste nepotkali žádnou důležitou postavu.</div>`}
   <p class="small muted" style="margin-top:14px">Vidíš jen to, co vám Vypravěč odhalil. Vlastní poznámky si o postavách piš u sebe.</p>`}
function vNpcST(m){const cfg=npcCfg(m),q=lc(UI.npcQ2||""),list=CH.npcs.filter(n=>!q||lc([n.name,n.nick,n.faction,n.role].join(" ")).includes(q)),E=NPCED.data,r=E?.rev||{};
  const onTv=id=>CH.tv?.kind==="npc"&&CH.tv.npc?.id===id;
  const item=n=>{const rv=n.rev||{},pub=!!npcPubOf(n,m);return `<button class="npcli${n.id===NPCED.id?" cur":""}" data-act="npcSel" data-id="${esc(n.id)}"><span class="npcth">${n.img?imgTag(n.img):NPC_SIL}</span><span class="grow" style="min-width:0;text-align:left"><b>${esc(n.name||"Bez jména")}</b><span class="small muted" style="display:block">${esc([n.faction,n.role].filter(Boolean).join(" · ")||"—")}</span></span>${onTv(n.id)?'<span class="chip chron">TV</span>':""}<span class="chip${pub?" chron":""}" title="${pub?"Hráči NPC vidí":"Hráči o NPC neví"}">${pub?(rv.name&&rv.img?"odhaleno":"částečně"):"skryto"}</span></button>`};
  const rev=(k)=>cfg[k]==="on"?`<label class="revt${r[k]?" on":""}" title="${r[k]?"Hráči vidí – klikni pro skrytí":"Skryto – klikni pro odhalení"}"><input type="checkbox" data-act="npcRev" data-k="${k}"${r[k]?" checked":""}><span>${r[k]?"👁 odhaleno":"skryto"}</span></label>`:`<span class="revt st">jen pro ST</span>`;
  const field=([k,en,cz,ml])=>cfg[k]==="off"?"":`<div class="npcrow"><label class="field grow"><span class="label">${T(en,cz)}</span>${ml?`<textarea id="npc_${k}" data-npc="${k}" rows="4">${esc(E[k]||"")}</textarea>`:`<input type="text" id="npc_${k}" data-npc="${k}" value="${esc(E[k]||"")}">`}</label>${rev(k)}</div>`;
  const ed=E?`<div class="card npced"><div class="inline" style="gap:8px;flex-wrap:wrap;margin-bottom:10px"><b class="grow">${esc(E.name||"Nové NPC")}</b><span id="npcState" class="need ok">${NPCED.dirty?"Neuloženo":"Uloženo"}</span></div>
     <div class="inline" style="gap:6px;flex-wrap:wrap;margin-bottom:12px"><button class="btn pri" data-act="npcProject">📺 Promítnout na TV</button><button class="btn" data-act="npcRevAll" data-on="1">Odhalit vše</button><button class="btn" data-act="npcRevAll" data-on="">Skrýt vše</button>
      <span style="margin-left:auto">${UI.confirm==="npcdel"?`<span class="confirm">Smazat NPC? <button class="btn sm pri" data-act="npcDelete">Smazat</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn ghost" data-act="askCh" data-k="npcdel">Smazat</button>`}</span></div>
     ${typeof npcStatsHtml==="function"?npcStatsHtml(E):""}
     <div class="npc-info-h">Informace o NPC</div>
     <div class="npcedgrid"><div><div class="npcimg edit">${E.img?imgTag(E.img):NPC_SIL}</div>
       <div class="npcrow" style="margin-top:8px"><label class="field grow"><span class="label">${T("Portrait","Fotka / obrázek")}</span><input type="text" id="npc_img" data-npc="img" value="${esc(E.img||"")}" placeholder="odkaz z Google Disku"></label>${rev("img")}</div>
       <p class="small muted" style="margin:4px 0 0">Na Google Disku: Sdílet → Kdokoli s odkazem → Kopírovat odkaz.</p>
       ${cfg.imgs!=="off"?`<div class="npcrow" style="margin-top:10px"><label class="field grow"><span class="label">${T("More images","Další obrázky")}</span><textarea id="npc_imgs" data-npc="imgs" rows="2" placeholder="jeden odkaz na řádek">${esc((E.imgs||[]).join("\n"))}</textarea></label>${rev("imgs")}</div>`:""}</div>
      <div>${NPC_F.map(field).join("")}
       <label class="field" style="margin-top:10px"><span class="label">${T("Storyteller notes","Poznámky Vypravěče")} <span class="small muted">– hráči nikdy neuvidí</span></span><textarea id="npc_notes" data-npc="notes" rows="4">${esc(E.notes||"")}</textarea></label></div></div>
     ${typeof relEditor==="function"?relEditor(E):""}
     <details class="card" id="npcPrevD" style="margin-top:12px"><summary style="cursor:pointer"><b>Jak to vidí hráči</b></summary><div style="margin-top:10px">${npcPubOf(E,m)?npcCardPub(npcPubOf(E,m)):'<p class="small muted">Hráči o tomto NPC zatím nevědí – v jejich seznamu není.</p>'}</div></details></div>`
    :`<div class="empty">Vyber NPC vlevo, nebo založ nové.</div>`;
  return `${CH.tv?.kind==="npc"?`<div class="note" style="margin-bottom:12px">📺 Na TV je právě: <b>${esc(CH.tv.npc?.name||"Neznámý")}</b></div>`:""}
   ${typeof vImport==="function"?vImport():""}<div class="inline npcio" style="gap:6px;flex-wrap:wrap;margin-bottom:10px"><span class="small muted">Excel:</span><button class="btn sm" data-act="npcTpl" title="Prázdná šablona se 100 řádky, návodem a příkladem">⬇ Stáhnout šablonu</button><button class="btn sm" data-act="npcImp">⬆ Import z Excelu / CSV</button><button class="btn sm" data-act="npcExp"${CH.npcs.length?"":" disabled"}>⬇ Export NPC do Excelu</button><input type="file" id="npcImpFile" accept=".xlsx,.csv" hidden></div>
   <div class="npcst"><div class="npclist"><div class="inline" style="gap:6px;margin-bottom:8px"><input type="text" id="npcQ2" placeholder="Hledat…" value="${esc(UI.npcQ2||"")}" style="flex:1;min-width:0"><button class="btn pri" data-act="npcNew">+ Nové NPC</button></div>
    ${list.length?list.map(item).join(""):`<p class="small muted">${CH.npcs.length?"Nic nenalezeno.":"Zatím žádná NPC."}</p>`}</div><div>${ed}</div></div>`}
function npcCfgBox(m){const cfg=npcCfg(m),lab=k=>k==="imgs"?["More images","Další obrázky"]:NPC_F.find(x=>x[0]===k).slice(1,3);
  return `<div style="margin-top:14px"><b>Údaje NPC</b><p class="small muted" style="margin:2px 0 8px">Jméno a fotka jsou vždy. U ostatních vyber, jestli je používáš a jestli je smíš hráčům odhalit.</p>
   <div class="npccfg">${NPC_CFGABLE.map(k=>`<label class="inline" style="gap:8px"><span class="grow">${T(...lab(k))}</span><select id="chNF_${k}"><option value="on"${cfg[k]==="on"?" selected":""}>lze odhalit hráčům</option><option value="st"${cfg[k]==="st"?" selected":""}>jen pro ST</option><option value="off"${cfg[k]==="off"?" selected":""}>nepoužívat</option></select></label>`).join("")}</div></div>`}
// po změně nastavení polí přepočítej veřejné verze všech NPC
async function npcRepublish(chid,m){for(const n of CH.npcs){const pub=npcPubOf(n,m),ref=cloud.db.doc(`chronicles/${chid}/npcPub/${n.id}`);try{if(pub){pub.at=n.firstRev||Date.now();await ref.set(pub)}else await ref.delete()}catch(e){}}
  if(CH.d)CH.d.meta=m;if(typeof mapRepublishAll==="function")await mapRepublishAll()}

document.addEventListener("input",e=>{const t=e.target;
  if(t.dataset&&t.dataset.npc&&NPCED.data){const k=t.dataset.npc;NPCED.data[k]=k==="imgs"?t.value.split(/\n+/).map(x=>x.trim()).filter(Boolean):t.value;npcTouch();
    if(k==="img"){const box=document.querySelector(".npcimg.edit");if(box)box.innerHTML=t.value?imgTag(t.value):NPC_SIL}}
  else if(t.id==="npcQ2"){UI.npcQ2=t.value;liveRender()}});
Object.assign(A,{
  chTab:t=>{UI.chTab=t.dataset.v;UI.confirm=null;render()},tvOpen:()=>tvOpenWin(),tvClear:()=>tvClear(),
  npcNew:()=>npcNew(),npcSel:t=>npcSelect(t.dataset.id),npcDelete:()=>npcDelete(),npcProject:()=>npcProject(),npcRevAll:t=>npcRevAll(!!t.dataset.on),
  npcRev:t=>{const n=NPCED.data;if(!n)return;n.rev=n.rev||{};n.rev[t.dataset.k]=!!t.checked;npcSaveNow().then(render)},
  npcView:t=>{UI.npcView=t.dataset.id;render()},npcViewClose:(t,e)=>{if(e&&e.target.closest("[data-stop]")&&!t.matches("button"))return;UI.npcView=null;render()}});
