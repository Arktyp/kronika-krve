/* ===================== HANDOUTY ===================== */
// chronicles/<id>/handouts/<hid>   = handout (jen ST), včetně poznámek
// chronicles/<id>/handoutPub/<hid> = odhalený handout pro hráče (bez poznámek)
const HD_TPL={
  letter:{n:"Dopis",i:"✉",f:["from","to","place","date","body","img"],tip:"Podpis = Od koho. Oslovení napiš do textu."},
  news:{n:"Novinový výstřižek",i:"📰",f:["paper","date","title","body","img","caption"],tip:"Titulek je hlavní nadpis článku."},
  file:{n:"Policejní spis",i:"🗂",f:["fileno","subject","stamp","date","body","img"],tip:"Razítko se zobrazí přes spis (např. DŮVĚRNÉ)."},
  sms:{n:"SMS / zprávy",i:"📱",f:["from","date","body"],tip:"Každý řádek = jedna zpráva. Řádek začínající „>“ je odpověď (zobrazí se vpravo)."},
  note:{n:"Ručně psaná poznámka",i:"✎",f:["body","from","img"],tip:"Text se zobrazí jako psaný rukou."},
  plain:{n:"Vlastní (papír)",i:"▭",f:["title","body","img"],tip:"Obyčejný papír."}};
const HD_F={from:["From / Signature","Od koho / podpis"],to:["To","Komu"],place:["Place","Místo"],date:["Date","Datum"],body:["Text","Text"],img:["Image","Obrázek (Google Disk)"],
  paper:["Newspaper","Název novin"],title:["Headline / Title","Titulek"],caption:["Caption","Popisek obrázku"],fileno:["File no.","Číslo spisu"],subject:["Subject","Jméno / předmět"],stamp:["Stamp","Razítko"]};
const HDED={id:null,data:null,dirty:false,t:null};
CH.hds=[];CH.hdPub=[];
const hdName=h=>h.name||h.title||(HD_TPL[h.tpl]||HD_TPL.plain).n;
const nl=t=>esc(t||"");
// vzhled handoutu (stejný v náhledu, u hráčů i na TV)
function hdHtml(h){const t=h.tpl||"plain",img=h.img?`<div class="hdimg">${imgTag(h.img)}${h.caption?`<div class="hdcap">${nl(h.caption)}</div>`:""}</div>`:"";
  if(t==="letter")return `<div class="hd hd-letter">${h.place||h.date?`<div class="hdright">${nl([h.place,h.date].filter(Boolean).join(", "))}</div>`:""}${h.to?`<div class="hdto">${nl(h.to)}</div>`:""}<div class="hdbody">${nl(h.body)}</div>${img}${h.from?`<div class="hdsign">${nl(h.from)}</div>`:""}</div>`;
  if(t==="news")return `<div class="hd hd-news">${h.paper?`<div class="hdpaper">${nl(h.paper)}</div>`:""}${h.date?`<div class="hddate">${nl(h.date)}</div>`:""}${h.title?`<h2 class="hdhead">${nl(h.title)}</h2>`:""}${img}<div class="hdbody hdcols">${nl(h.body)}</div></div>`;
  if(t==="file")return `<div class="hd hd-file"><div class="hdfilehead"><span>${h.fileno?"Č. j. "+nl(h.fileno):"SPIS"}</span><span>${nl(h.date)}</span></div>${h.subject?`<div class="hdsubj">${nl(h.subject)}</div>`:""}${img}<div class="hdbody">${nl(h.body)}</div>${h.stamp?`<div class="hdstamp">${nl(h.stamp)}</div>`:""}</div>`;
  if(t==="sms"){const lines=String(h.body||"").split(/\n+/).filter(x=>x.trim());
    return `<div class="hd hd-sms"><div class="hdphone"><div class="hdsmshead">${nl(h.from||"Neznámé číslo")}</div>${h.date?`<div class="hdsmsdate">${nl(h.date)}</div>`:""}${lines.map(l=>{const me=/^\s*>/.test(l);return `<div class="hdmsg${me?" me":""}">${nl(l.replace(/^\s*>\s?/,""))}</div>`}).join("")}</div></div>`}
  if(t==="note")return `<div class="hd hd-note"><div class="hdbody">${nl(h.body)}</div>${img}${h.from?`<div class="hdsign">${nl(h.from)}</div>`:""}</div>`;
  return `<div class="hd hd-plain">${h.title?`<h2 class="hdhead">${nl(h.title)}</h2>`:""}${img}<div class="hdbody">${nl(h.body)}</div></div>`}
function hdPubOf(h){if(!h.rev)return null;const o={id:h.id,tpl:h.tpl||"plain",name:hdName(h)};Object.keys(HD_F).forEach(k=>{if(String(h[k]||"").trim())o[k]=h[k]});o.at=h.firstRev||Date.now();return o}
function hdLive(chid,manage){const col=x=>cloud.db.collection(`chronicles/${chid}/${x}`);if(!col("handoutPub").onSnapshot)return;
  if(manage)LIVE.ch.push(col("handouts").onSnapshot(q=>{if(CH.open!==chid)return;CH.hds=keepHd(q.docs.map(d=>({id:d.id,...d.data()}))).sort((a,b)=>(b.created||0)-(a.created||0));
    if(HDED.id&&!HDED.dirty){const h=CH.hds.find(x=>x.id===HDED.id);if(h)HDED.data=clone(h)}if(liveTab("chron")&&UI.chTab==="hd")liveRender()},()=>{}));
  else LIVE.ch.push(col("handoutPub").onSnapshot(q=>{if(CH.open!==chid)return;const old=new Set(CH.hdPub.map(x=>x.id));CH.hdPub=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.at||0)-(a.at||0));
    const nw=CH.hdPub.filter(x=>!old.has(x.id));if(CH.hdInit&&nw.length)toast(`Nový handout: ${nw.map(x=>x.name).join(", ")}`);CH.hdInit=true;if(liveTab("chron"))liveRender()},()=>{}))}
const HDPEND=new Set();function keepHd(fresh){const ids=new Set(fresh.map(x=>x.id));CH.hds.forEach(x=>{if(HDPEND.has(x.id)){if(ids.has(x.id))HDPEND.delete(x.id);else fresh.push(x)}});return fresh}

async function hdSaveNow(){const h=HDED.data,chid=CH.open;if(!h||!chid)return;clearTimeout(HDED.t);HDED.dirty=false;
  if(h.rev&&!h.firstRev)h.firstRev=Date.now();h.updated=Date.now();
  try{const body={...h};delete body.id;Object.keys(body).forEach(k=>{if(body[k]===undefined)delete body[k]});await cloud.db.doc(`chronicles/${chid}/handouts/${h.id}`).set(body);
    const pub=hdPubOf(h),ref=cloud.db.doc(`chronicles/${chid}/handoutPub/${h.id}`);if(pub)await ref.set(pub);else await ref.delete().catch(()=>{});
    const i=CH.hds.findIndex(x=>x.id===h.id);if(i>=0)CH.hds[i]=clone(h);
    if(CH.tv&&CH.tv.kind==="handout"&&CH.tv.h?.id===h.id){if(pub)await tvSet({kind:"handout",h:pub});else await tvSet({kind:"clear"})}
    const s=document.getElementById("hdState");if(s){s.textContent="Uloženo";s.className="need ok"}}
  catch(e){HDED.dirty=true;const s=document.getElementById("hdState");if(s){s.textContent="Uložení se nepovedlo – nahrál jsi nová pravidla Firestore?";s.className="need over"}}}
function hdTouch(){HDED.dirty=true;const s=document.getElementById("hdState");if(s){s.textContent="Ukládám…";s.className="need"}clearTimeout(HDED.t);HDED.t=setTimeout(hdSaveNow,700);
  const pv=document.getElementById("hdPrev");if(pv&&HDED.data)pv.innerHTML=hdHtml(HDED.data)}
async function hdNew(){const id=uid()+uid();HDED.id=id;HDED.data={id,tpl:"letter",name:"",body:"",rev:false,created:Date.now()};CH.hds=[clone(HDED.data),...CH.hds];HDPEND.add(id);render();await hdSaveNow();document.getElementById("hd_name")?.focus()}
function hdSelect(id){if(HDED.dirty)hdSaveNow();const h=CH.hds.find(x=>x.id===id);HDED.id=id;HDED.data=h?clone(h):null;HDED.dirty=false;UI.confirm=null;render()}
async function hdDelete(){const h=HDED.data,chid=CH.open;if(!h)return;UI.confirm=null;
  try{await cloud.db.doc(`chronicles/${chid}/handoutPub/${h.id}`).delete().catch(()=>{});await cloud.db.doc(`chronicles/${chid}/handouts/${h.id}`).delete();
    if(CH.tv?.kind==="handout"&&CH.tv.h?.id===h.id)await tvSet({kind:"clear"});CH.hds=CH.hds.filter(x=>x.id!==h.id);HDED.id=null;HDED.data=null;toast("Handout smazán")}catch(e){toast("Smazání se nepovedlo.")}render()}
async function hdProject(){const h=HDED.data;if(!h)return;if(!h.rev){h.rev=true;toast("Handout odhalen hráčům")}await hdSaveNow();
  try{await tvSet({kind:"handout",h:hdPubOf(h)});toast(`Na TV: ${hdName(h)}`)}catch(e){toast("Promítnutí se nepovedlo.")}render()}

function vHdST(){const E=HDED.data,tpl=E?HD_TPL[E.tpl]||HD_TPL.plain:null;
  const item=h=>`<button class="npcli${h.id===HDED.id?" cur":""}" data-act="hdSel" data-id="${esc(h.id)}"><span class="hdico">${(HD_TPL[h.tpl]||HD_TPL.plain).i}</span><span class="grow" style="min-width:0;text-align:left"><b>${esc(hdName(h))}</b><span class="small muted" style="display:block">${esc((HD_TPL[h.tpl]||HD_TPL.plain).n)}</span></span>${CH.tv?.kind==="handout"&&CH.tv.h?.id===h.id?'<span class="chip chron">TV</span>':""}<span class="chip${h.rev?" chron":""}">${h.rev?"odhaleno":"skryto"}</span></button>`;
  const fld=k=>{const [en,cz]=HD_F[k];return k==="body"?`<label class="field" style="margin-top:8px"><span class="label">${T(en,cz)}</span><textarea id="hd_body" data-hd="body" rows="${E.tpl==="news"||E.tpl==="letter"||E.tpl==="file"?10:6}">${esc(E.body||"")}</textarea></label>`
    :`<label class="field" style="margin-top:8px"><span class="label">${T(en,cz)}</span><input type="text" id="hd_${k}" data-hd="${k}" value="${esc(E[k]||"")}"${k==="stamp"?' placeholder="DŮVĚRNÉ"':""}></label>`};
  const ed=E?`<div class="card npced"><div class="inline" style="gap:8px;flex-wrap:wrap;margin-bottom:10px"><b class="grow">${esc(hdName(E))}</b><span id="hdState" class="need ok">${HDED.dirty?"Neuloženo":"Uloženo"}</span></div>
     <div class="inline" style="gap:6px;flex-wrap:wrap;margin-bottom:10px"><button class="btn pri" data-act="hdProject">📺 Promítnout na TV</button><label class="revt${E.rev?" on":""}"><input type="checkbox" data-act="hdRev"${E.rev?" checked":""}><span>${E.rev?"👁 hráči ho mají":"skryto – klikni pro odhalení"}</span></label>
      <span style="margin-left:auto">${UI.confirm==="hddel"?`<span class="confirm">Smazat handout? <button class="btn sm pri" data-act="hdDelete">Smazat</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn ghost" data-act="askCh" data-k="hddel">Smazat</button>`}</span></div>
     <div class="hdedgrid"><div>
      <label class="field"><span class="label">Název v seznamu</span><input type="text" id="hd_name" data-hd="name" value="${esc(E.name||"")}" placeholder="např. Dopis od Barona"></label>
      <div class="field" style="margin-top:8px"><span class="label">Vzhled</span><div class="inline" style="gap:4px;flex-wrap:wrap">${Object.entries(HD_TPL).map(([k,v])=>`<button class="btn sm${E.tpl===k?" pri":""}" data-act="hdTpl" data-k="${k}">${v.i} ${esc(v.n)}</button>`).join("")}</div><p class="small muted" style="margin:4px 0 0">${esc(tpl.tip)}</p></div>
      ${tpl.f.map(fld).join("")}
      <label class="field" style="margin-top:8px"><span class="label">${T("Storyteller notes","Poznámky Vypravěče")} <span class="small muted">– hráči nikdy neuvidí</span></span><textarea id="hd_notes" data-hd="notes" rows="2">${esc(E.notes||"")}</textarea></label></div>
     <div><span class="label">Náhled</span><div id="hdPrev" class="hdprev">${hdHtml(E)}</div></div></div></div>`
    :`<div class="empty">Vyber handout vlevo, nebo vytvoř nový.</div>`;
  return `${CH.tv?.kind==="handout"?`<div class="note" style="margin-bottom:12px">📺 Na TV je právě handout: <b>${esc(CH.tv.h?.name||"")}</b></div>`:""}
   <div class="npcst"><div class="npclist"><button class="btn pri" data-act="hdNew" style="margin-bottom:8px">+ Nový handout</button>${CH.hds.length?CH.hds.map(item).join(""):'<p class="small muted">Zatím žádné handouty.</p>'}</div><div>${ed}</div></div>`}
function vHdPl(){const P=CH.hdPub,sel=UI.hdView&&P.find(x=>x.id===UI.hdView);
  return `${sel?`<div class="modal-bg" data-act="hdViewClose"><div class="modal hdmodal" data-stop="1">${hdHtml(sel)}<div class="inline" style="margin-top:12px"><button class="btn" data-act="hdViewClose">Zavřít</button></div></div></div>`:""}
   ${P.length?`<div class="hdgrid">${P.map(h=>`<button class="hdcard" data-act="hdView" data-id="${esc(h.id)}"><span class="hdthumb">${hdHtml(h)}</span><span class="hdcardname">${(HD_TPL[h.tpl]||HD_TPL.plain).i} ${esc(h.name)}</span></button>`).join("")}</div>`:`<div class="empty">Zatím jste nedostali žádný handout.</div>`}`}

document.addEventListener("input",e=>{const t=e.target;if(t.dataset&&t.dataset.hd&&HDED.data){HDED.data[t.dataset.hd]=t.value;hdTouch()}});
Object.assign(A,{
  hdNew:()=>hdNew(),hdSel:t=>hdSelect(t.dataset.id),hdDelete:()=>hdDelete(),hdProject:()=>hdProject(),
  hdTpl:t=>{if(!HDED.data)return;HDED.data.tpl=t.dataset.k;hdTouch();render()},
  hdRev:t=>{if(!HDED.data)return;HDED.data.rev=!!t.checked;hdSaveNow().then(render)},
  hdView:t=>{UI.hdView=t.dataset.id;render()},hdViewClose:(t,e)=>{if(e&&e.target.closest("[data-stop]")&&!t.matches("button"))return;UI.hdView=null;render()}});
