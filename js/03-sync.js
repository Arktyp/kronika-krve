/* ===================== SAVE / SYNC ===================== */
// Vypravěč (vlastník stránky) vidí postavy všech hráčů: každý hráč si do roster/<své id> zapíše seznam svých postav,
// samotné postavy zůstávají v jeho data/users/<id>/ – pravidla db je otevírají jen vlastníkovi.
const ST={owner:false,loading:false,players:null,names:{},view:null,err:""};let lastRoster="";
// ukázka, kterou hráč přepsal na svou postavu (jiné jméno nebo klan) – i ta se Vypravěči ukáže
const draftUsed=d=>!!d&&(!!String(d.c?.name||"").trim()||(+d.step||0)>0);
const charSum=c=>({id:c.id,name:c.name||"",clan:c.clan||"",concept:c.concept||"",pred:c.predator||"",xp:xpAvail(c),hum:c.trk?.hum??"",locked:!!c.xpMode,...(c.example?{ex:true}:{}),...(c.archived?{arch:true}:{})});
const draftSum=d=>({name:d.c?.name||"",clan:d.c?.clan||"",step:(d.step||0)+1,of:WSTEPS.length});
const isEditedSample=c=>!!c.example&&(lc(c.name||"")!=="viktor hrabal"||lc(c.clan||"")!=="brujah");
async function updateRoster(){if(!cloud?.db||!cloud.id)return;const body={chars:S.order.map(i=>S.chars[i]).filter(c=>c&&(!c.example||isEditedSample(c))).map(charSum),
    draft:draftUsed(S.draft)?draftSum(S.draft):null};
  if(cloud.dispName)body.who=cloud.dispName;const js=JSON.stringify(body);if(js===lastRoster)return;try{await cloud.db.doc("roster/"+cloud.id).set({...body,updated:Date.now()});lastRoster=js}catch(e){}}
async function stLoad(){if(!cloud?.db||!ST.owner)return;ST.loading=true;ST.err="";render();
  try{const snap=await cloud.db.collection("roster").get();const players=snap.docs.filter(d=>d.exists&&d.id!==cloud.id).map(d=>({uid:d.id,...d.data()}));
    try{const ps=await cloud.user.profiles(players.map(p=>p.uid));players.forEach(p=>ST.names[p.uid]=(ps&&ps[p.uid]&&ps[p.uid].name)||p.who||"")}catch(e){players.forEach(p=>ST.names[p.uid]=p.who||"")}
    await Promise.all(players.map(async p=>{try{const sn=await cloud.db.collection("data/users/"+p.uid).get();const chars=[];let draft=null,last=0;
      sn.docs.forEach(d=>{if(!d.exists)return;const v=d.data()||{};let o;try{o=JSON.parse(v.json)}catch(e){return}last=Math.max(last,+v.updated||0);
        if(d.id==="draft"){if(draftUsed(o))draft=draftSum(o)}else if(d.id.startsWith("c_")){const c=fixChar(o);if(!c.example||isEditedSample(c))chars.push({...charSum(c),upd:+v.updated||0})}});
      chars.sort((a,b)=>(b.upd||0)-(a.upd||0));p.chars=chars;p.draft=draft;p.direct=true;if(last>(p.updated||0))p.updated=last}catch(e){p.direct=false}}));
    ST.players=players.sort((a,b)=>(b.updated||0)-(a.updated||0))}catch(e){ST.err="Seznam hráčů se nepodařilo načíst."}
  ST.loading=false;render()}
async function stOpen(uid,cid){ST.view={uid,cid,loading:true};render();
  try{const dr=cid==="__draft",d=await cloud.db.doc(`data/users/${uid}/${dr?"draft":"c_"+cid}`).get();if(!d.exists)throw 0;const o=JSON.parse(d.data().json);ST.view={uid,cid,c:fixChar(dr?o.c:o),draft:dr,updated:d.data().updated}}catch(e){ST.view={uid,cid,err:"Postavu se nepodařilo načíst (hráč ji mohl smazat)."}}
  render()}
function vST(){if(ST.players===null&&!ST.loading)setTimeout(stLoad,0);
  const pname=stPName;const V=ST.view;
  const mineBtn=c=>`<button class="pitem mine" style="text-align:left" data-act="open" data-id="${esc(c.id)}" data-go="sheet"><span class="pn">${esc(c.name||"Bez jména")}<span class="cz">${esc([c.clan,c.predator].filter(Boolean).join(" · "))}</span><span class="cz" style="color:var(--blood)">· u tebe</span></span><span class="small muted">${esc(c.concept||"")}</span><span class="mono small">XP ${xpAvail(c)} · Humanity ${c.trk.hum}${c.xpMode?"":" · neuzamčená"}</span></button>`;
  const matched=new Set();(ST.players||[]).forEach(p=>mineFor(p).forEach(c=>matched.add(c.id)));
  const orphan={};S.order.map(i=>S.chars[i]).filter(c=>c&&!c.example&&c.player&&!matched.has(c.id)).forEach(c=>{(orphan[c.player]=orphan[c.player]||[]).push(c)});
  if(V){const c=V.c;return `<section class="sec"><div class="sec-h"><h2>${c?esc(c.name||"Bez jména"):"Postava"}</h2><span class="hint">${esc(pname(V.uid))}${V.draft?" · rozpracovaná v průvodci":""}${V.updated?" · uloženo "+new Date(V.updated).toLocaleString("cs-CZ"):""}</span></div>
    <div class="inline" style="margin-bottom:12px"><button class="btn" data-act="stBack">← Všichni hráči</button>${c?`<button class="btn" data-act="stReload">Načíst znovu</button><button class="btn pri" data-act="stFull">Otevřít celou postavu${V.draft?"":" / upravit"}</button><button class="btn" data-act="stJson">Stáhnout JSON</button><button class="btn" data-act="stPdf">Stáhnout PDF</button><button class="btn ghost" data-act="stCopy">Uložit kopii k sobě</button>`:""}</div>
    ${V.loading?`<p class="muted">Načítám…</p>`:V.err?`<p class="note">${esc(V.err)}</p>`:`${(()=>{const n=auditCount(c);return `<div class="note" style="margin-bottom:12px">Kontrola postavy: ${n.err+n.warn?`<b>${n.err} ${plural(n.err,"chyba","chyby","chyb")}, ${n.warn} k doplnění</b> – ${esc(n.all.filter(x=>x.lvl!=="info").slice(0,4).map(x=>x.msg).join(" · "))}${n.err+n.warn>4?"…":""}`:"vše v pořádku"} · XP k dispozici ${xpAvail(c)} · Hunger ${c.trk.hunger} · Humanity ${c.trk.hum}</div>`})()}<div class="sheetprev"><style>${SHEET_CSS}</style><div class="sheetscale">${sheetHTML(c)}</div></div>`}</section>`}
  return `<section class="sec"><div class="sec-h"><h2>Postavy hráčů</h2><span class="inline"><button class="btn sm" data-act="stRefresh">${ST.loading?"Načítám…":"Obnovit"}</button></span></div>
   <div class="card" style="margin-bottom:12px"><div class="card-h"><span class="label">Pravidla stolu</span><span class="small muted" style="margin-left:auto">výchozí pro postavy mimo kroniku – kronika si je může nastavit jinak</span></div>
    <label style="display:flex;flex-wrap:nowrap;gap:10px;align-items:flex-start;cursor:pointer"><input type="checkbox" style="margin-top:4px;flex:none" data-act-change="tableExtra"${TABLE_G.extraAdv?" checked":""}><span><b>Výhody navíc za Flaws navíc (1 : 1)</b><br><span class="small muted">Vypnuto = přesně 7 teček Merits a Backgrounds a 2 tečky Flaws (Ancilla +2 / +2), jak říkají pravidla V5. Zapnuto = výhod smí být víc, ale každá tečka navíc potřebuje tečku Flaws navíc.</span></span></label></div>
   <p class="small muted" style="margin:0 0 12px">Vidíš to jen ty jako vlastník stránky. Hráči vidí jen své postavy. Seznam se aktualizuje, když hráč aplikaci otevře a uloží změnu.</p>
   ${ST.err?`<p class="note">${esc(ST.err)}</p>`:""}
   ${ST.players===null?`<p class="muted">Načítám…</p>`:ST.players.length?ST.players.map(p=>`<div class="card" style="margin-bottom:12px"><div class="card-h"><span class="label">${esc(pname(p.uid))}</span><span class="small muted" style="margin-left:auto">${p.updated?"naposledy "+new Date(p.updated).toLocaleString("cs-CZ"):""}</span></div>
     ${(p.chars||[]).length||mineFor(p).length||p.draft?`<div class="grid g3 stgrid" style="gap:10px">${mineFor(p).map(mineBtn).join("")}${p.draft?`<button class="pitem" style="text-align:left" data-act="stOpen" data-u="${esc(p.uid)}" data-c="__draft"><span class="pn">${esc(p.draft.name||"Bez jména")}<span class="cz">${esc(p.draft.clan||"")}</span><span class="cz" style="color:var(--blood)">· rozpracovaná</span></span><span class="small muted">v průvodci, krok ${esc(p.draft.step)} z ${esc(p.draft.of)}</span></button>`:""}${(p.chars||[]).map(ch=>`<button class="pitem" style="text-align:left" data-act="stOpen" data-u="${esc(p.uid)}" data-c="${esc(ch.id)}"><span class="pn">${esc(ch.name||"Bez jména")}<span class="cz">${esc([ch.clan,ch.pred].filter(Boolean).join(" · "))}</span>${ch.ex?'<span class="cz" style="color:var(--blood)">· upravená ukázka</span>':""}</span><span class="small muted">${esc(ch.concept||"")}</span><span class="mono small">XP ${esc(ch.xp)} · Humanity ${esc(ch.hum)}${ch.locked?"":" · neuzamčená"}</span></button>`).join("")}</div>`:`<p class="small muted">${p.direct?"V účtu tohoto hráče není uložená žádná postava. Pokud ji hráč vidí, má ji nejspíš jen v prohlížeči (nepřihlášený) nebo v jiném účtu.":"Zatím žádná postava."}</p>`}</div>`).join(""):""}
   ${Object.keys(orphan).map(n=>`<div class="card" style="margin-bottom:12px"><div class="card-h"><span class="label">${esc(n)}</span><span class="small muted" style="margin-left:auto">zatím bez účtu – postavy máš u sebe</span></div><div class="grid g3 stgrid" style="gap:10px">${orphan[n].map(mineBtn).join("")}</div></div>`).join("")}
   ${ST.players&&!ST.players.length&&!Object.keys(orphan).length?`<div class="note">Zatím se nepřipojil žádný hráč. Pošli hráčům odkaz (viz Sdílení s hráči níže) – jakmile aplikaci otevřou a uloží postavu, objeví se tady. Postavu, kterou máš u sebe, můžeš hráči přiřadit na Listu postavy v části Identity.</div>`:""}
   ${typeof WEB!=="undefined"&&WEB.on?`<details class="card" style="margin-top:16px"><summary style="cursor:pointer"><b>Sdílení s hráči – jak na to</b></summary><ol class="small" style="margin:8px 0 0;padding-left:18px;line-height:1.6"><li>Pošli hráčům adresu této stránky.</li><li>Každý se přihlásí přes Google, nebo si vytvoří účet e-mailem a heslem.</li><li>Jakmile si uloží postavu, objeví se tady. Cizí postavy hráči nevidí.</li></ol></details>`:""}
   ${typeof WEB!=="undefined"&&WEB.on?"":`<details class="card" style="margin-top:16px"><summary style="cursor:pointer"><b>Sdílení s hráči – jak na to</b></summary><ol class="small" style="margin:8px 0 0;padding-left:18px;line-height:1.6">
    <li>Otevři menu <b>Sdílet</b> u této stránky v Claude.</li>
    <li>Pozvi každého hráče e-mailem. Aby mohl ukládat, potřebuje úroveň, která smí zapisovat: v týmovém plánu <b>Contributor</b>, v osobním plánu <b>Editor</b> pozvaný e-mailem (a stránka nesmí být zároveň sdílená veřejným odkazem).</li>
    <li>Hráč se přihlásí svým účtem Claude, otevře odkaz a vytváří postavy. Ukládají se do jeho účtu – ostatní hráči je nevidí, ty ano.</li>
   </ol></details>`}</section>`}

// ---- přiřazení postavy hráči (vidí a mění jen Vypravěč)
const stPName=uid=>ST.names[uid]||(ST.players||[]).find(p=>p.uid===uid)?.who||"Hráč "+String(uid).slice(0,6);
const mineFor=p=>S.order.map(i=>S.chars[i]).filter(c=>c&&!c.example&&(c.playerUid?c.playerUid===p.uid:(c.player&&lc(c.player)===lc(stPName(p.uid)))));
function assignBox(c){if(!ST.owner||PEEK)return "";if(ST.players===null&&!ST.loading)setTimeout(stLoad,0);
  const ps=ST.players||[],canGive=typeof WEB!=="undefined"&&WEB.on&&c.playerUid&&ps.some(p=>p.uid===c.playerUid);
  const sel=c.playerUid&&ps.some(p=>p.uid===c.playerUid)?c.playerUid:(c.player||UI.assignName===c.id?"__name":"");
  return `<div class="note assign" style="margin-top:12px"><div class="inline" style="flex-wrap:wrap;gap:8px"><b>Postava hráče</b><span class="small muted">vidíš jen ty jako Vypravěč – postava se pak ukáže v záložce Vypravěč u daného hráče</span></div>
   <div class="inline" style="flex-wrap:wrap;gap:8px;margin-top:8px"><select data-act-change="assignP" aria-label="Přiřadit hráči"><option value=""${sel===""?" selected":""}>— moje postava (NPC / bez hráče) —</option>${ps.map(p=>`<option value="${esc(p.uid)}"${sel===p.uid?" selected":""}>${esc(stPName(p.uid))}</option>`).join("")}<option value="__name"${sel==="__name"?" selected":""}>hráč bez účtu – jen jméno…</option></select>
    ${sel==="__name"?`<input type="text" data-f="player" value="${esc(c.player||"")}" placeholder="Jméno hráče" style="max-width:220px">`:""}
    ${ST.loading?'<span class="small muted">načítám hráče…</span>':!ps.length?'<span class="small muted">Zatím se nepřihlásil žádný hráč – můžeš zadat jen jméno.</span>':""}
    ${canGive?(UI.confirm==="give"?`<span class="confirm">Předat ${esc(c.name||"postavu")} do účtu hráče ${esc(stPName(c.playerUid))}? Hráč ji uvidí po dalším otevření aplikace, u tebe zmizí ze seznamu (najdeš ji v záložce Vypravěč). <button class="btn sm pri" data-act="stGive">Předat</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn sm" data-act="askGive">Předat do účtu hráče…</button>`):""}</div></div>`}
async function stGive(){const c=cur();if(!c||!c.playerUid||!cloud?.db)return;const to=c.playerUid,nm=stPName(to);UI.confirm=null;UI.busy=true;render();
  try{const n=fixChar(clone(c));n.id=uid();n.player=nm;n.playerUid=to;n.xp=n.xp||[];n.xp.push({id:uid(),date:today(),amt:0,note:"Postavu předal Vypravěč",key:"note",lvl:0});
    const now=Date.now();await cloud.db.doc(`data/users/${to}/c_${n.id}`).set({json:JSON.stringify(n),updated:now});
    try{const r=await cloud.db.doc("roster/"+to).get();const b=r.exists?r.data():{chars:[]};const chars=(b.chars||[]).filter(x=>x.id!==n.id);
      chars.push({id:n.id,name:n.name||"",clan:n.clan||"",concept:n.concept||"",pred:n.predator||"",xp:xpAvail(n),hum:n.trk?.hum??"",locked:!!n.xpMode});
      await cloud.db.doc("roster/"+to).set({...b,chars,updated:now})}catch(e){}
    delete S.chars[c.id];S.order=S.order.filter(x=>x!==c.id);S.cur=S.order[0]||null;touch("c_"+c.id);
    UI.busy=false;UI.tab="st";ST.view=null;await stLoad();toast(`Předáno hráči ${nm}`)}
  catch(e){UI.busy=false;render();toast("Předání se nepovedlo – nahrál jsi nová pravidla Firestore?")}}

function peekBar(){const P=PEEK,canSave=typeof WEB!=="undefined"&&WEB.on&&!P.ro;
  return `<div class="note peekbar" style="margin-bottom:16px;border-left:4px solid var(--blood)"><div class="inline" style="flex-wrap:wrap;gap:8px"><span><b>Postava hráče ${esc(P.who||stPName(P.uid))}</b> – máš ji otevřenou jako Vypravěč${P.ro?" (rozpracovaná v průvodci – jen náhled)":""}. ${canSave?"Změny se hráči uloží až tlačítkem <b>Uložit hráči</b>.":"Změny se nikam neukládají."}</span>
   <span id="peekState" class="${P.dirty?"need":"need ok"}">${P.dirty?"Neuložené změny":"Beze změn"}</span>
   <span style="margin-left:auto" class="inline">${P.conflict?`<span class="confirm">Hráč postavu mezitím změnil (${new Date(P.conflict).toLocaleString("cs-CZ")}). <button class="btn sm pri" data-act="peekSave" data-force="1">Přepsat jeho změny</button><button class="btn sm" data-act="peekReload">Načíst jeho verzi</button></span>`:""}
    ${canSave&&!P.conflict?`<button class="btn sm pri" id="peekSaveBtn" data-act="peekSave"${P.dirty?"":" disabled"}>Uložit hráči</button>`:""}<button class="btn sm" data-act="peekJson">Stáhnout JSON</button><button class="btn sm ghost" data-act="peekClose">Zavřít</button></span></div>
   ${P.askClose?`<div class="confirm" style="margin-top:8px">Máš neuložené změny. <button class="btn sm pri" data-act="peekClose" data-force="1">Zahodit a zavřít</button><button class="btn sm" data-act="cancelPeekClose">Zpět</button></div>`:""}</div>`}
async function peekOpen(uid,cid,c,updated,chid,who){const pc=fixChar(clone(c));PEEK={uid,c:pc,loaded:+updated||0,dirty:false,chid:chid||null,who:who||""};ensurePredGrant(pc);PEEK.dirty=false;UI.rrSel=[];UI.buy=null;UI.tab="sheet";render();window.scrollTo(0,0)}
async function peekSave(force){const P=PEEK;if(!P||!cloud?.db)return;const ref=cloud.db.doc(`data/users/${P.uid}/c_${P.c.id}`);
  try{if(!force){const d=await ref.get();const u=d.exists?+d.data().updated||0:0;if(u>P.loaded){P.conflict=u;render();return}}
    P.c.xp.push({id:uid(),date:today(),amt:0,note:"Úpravu udělal Vypravěč",key:"note",lvl:0});
    const now=Date.now();await ref.set({json:JSON.stringify(P.c),updated:now},{merge:true});P.loaded=now;P.dirty=false;P.conflict=0;
    if(ST.owner)try{const r=await cloud.db.doc("roster/"+P.uid).get();if(r.exists){const b=r.data();const chars=(b.chars||[]).filter(x=>x.id!==P.c.id);chars.push(charSum(P.c));await cloud.db.doc("roster/"+P.uid).set({...b,chars})}}catch(e){}
    if(P.chid)try{await chSumWrite(P.chid,P.uid,P.c,P.who)}catch(e){}
    render();toast(`Uloženo do účtu hráče ${stPName(P.uid)}`)}
  catch(e){toast("Uložení se nepovedlo – zkontroluj pravidla Firestore")}}
async function peekReload(){const P=PEEK;if(!P)return;try{const d=await cloud.db.doc(`data/users/${P.uid}/c_${P.c.id}`).get();if(!d.exists)throw 0;await peekOpen(P.uid,P.c.id,JSON.parse(d.data().json),d.data().updated,P.chid,P.who);toast("Načtena aktuální verze hráče")}catch(e){toast("Postavu se nepodařilo načíst")}}
const jsonOf=c=>JSON.stringify({app:"nocni-archiv",version:2,kind:"character",exported:new Date().toISOString(),data:c},null,2);
function closePeek(){if(PEEK?.chid){const ch=PEEK.chid;PEEK=null;UI.tab="chron";UI.buy=null;chOpen(ch);window.scrollTo(0,0);return}PEEK=null;UI.tab="st";UI.buy=null;if(ST.view)stOpen(ST.view.uid,ST.view.cid);else render();window.scrollTo(0,0)}

let cloud=null, dirty=new Set(), saveT=null, cloudNote="", LAST_PULL=0;
// po návratu do aplikace (jiná karta, odemčený mobil) si stáhni změny od Vypravěče
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&cloud&&!dirty.size&&!PEEK&&Date.now()-LAST_PULL>15000){LAST_PULL=Date.now();initCloud()}});
function touch(key){if(PEEK&&key==="c_"+PEEK.c.id){PEEK.dirty=true;const el=document.getElementById("peekState");if(el){el.textContent="Neuložené změny";el.className="need"}const sb=document.getElementById("peekSaveBtn");if(sb)sb.disabled=false;return}S.stamps[key]=Date.now();dirty.add(key);scheduleSave()}
const touchChar=()=>{if(cur())touch("c_"+cur().id)};
function scheduleSave(){clearTimeout(saveT);setStatus("busy","Ukládám…");saveT=setTimeout(saveNow,500)}
async function saveNow(){
  try{localStorage.setItem(LKEY,JSON.stringify(S))}catch(e){}
  if(!cloud){setStatus("local",cloudNote||"Uloženo v tomto prohlížeči");dirty.clear();return}
  const keys=[...dirty];dirty.clear();
  try{
    S.pulled=S.pulled||{};
    for(const k of keys){const ref=cloud.col.doc(k);
      if(k.startsWith("c_")&&!S.chars[k.slice(2)]){await chOnDelete(k,ref);await ref.delete();delete S.synced[k];delete S.pulled[k];continue}
      if(k==="draft"&&!S.draft){await ref.delete();delete S.synced[k];continue}
      const obj=k==="lib"?S.lib:k==="music"?S.music:k==="tables"?S.tables:k==="npcs"?S.npcs:k==="draft"?S.draft:S.chars[k.slice(2)];if(!obj)continue;
      // postava v kronice: Vypravěč ji mohl mezitím upravit (např. přidat XP) → jeho XP zápisy se přidají
      if(k.startsWith("c_")&&(obj.chron||obj.chronReq))await chMergeRemote(k,ref,obj);
      const up=S.stamps[k]||Date.now();
      // pole chron/chronReq se tady nepřepisují (merge) – mění je jen přihláška, schválení a odchod z kroniky
      await ref.set({json:JSON.stringify(obj),updated:up},{merge:true});S.synced[k]=true;if(k.startsWith("c_"))S.pulled[k]=up;
      if(k.startsWith("c_")&&obj.chron)try{await chSumWrite(obj.chron,cloud.id,obj,cloud.dispName)}catch(e){}}
    try{localStorage.setItem(LKEY,JSON.stringify(S))}catch(e){}
    setStatus("cloud","Uloženo ve tvém účtu");if(keys.some(k=>k.startsWith("c_")||k==="draft"))updateRoster();
  }catch(e){keys.forEach(k=>dirty.add(k));setStatus("local","Účet nedostupný – uloženo v prohlížeči")}
}
async function initCloud(){
  if(!window.claude||!window.claude.use){setStatus("local","Uloženo v tomto prohlížeči");return}
  try{
    const [db,user]=await Promise.all([claude.use("db"),claude.use("user")]);
    const id=user?await user.id():null;
    if(!db||!id){cloudNote="Uloženo jen v tomto prohlížeči";setStatus("local",cloudNote);return}
    const col=db.collection("data/users/"+id);
    const snap=await col.get();
    const remote={};snap.docs.forEach(d=>{if(d.exists)remote[d.id]=d.data()});
    let changed=false;
    S.pulled=S.pulled||{};
    for(const k in remote){const r=remote[k];let obj;try{obj=JSON.parse(r.json)}catch(e){continue}
      const lt=S.stamps[k]||0;
      if(k.startsWith("c_")){obj.chron=r.chron||null;obj.chronReq=r.chronReq||null;obj.rb=r.rb||null;const lc0=S.chars[k.slice(2)];
        if(lc0&&((lc0.chron||null)!==obj.chron||(lc0.chronReq||null)!==obj.chronReq||(lc0.rb||null)!==obj.rb)){lc0.chron=obj.chron;lc0.chronReq=obj.chronReq;lc0.rb=obj.rb;changed=true}}
      if((r.updated||0)>lt||(k.startsWith("c_")&&!S.chars[k.slice(2)]&&!S.synced[k])){
        if(k==="lib")S.lib=obj;else if(k==="tables")S.tables=obj;else if(k==="music"){S.music=obj;if(typeof musSynced==="function")setTimeout(musSynced)}else if(k==="npcs")S.npcs=Array.isArray(obj)?obj:[];else if(k==="draft"){try{S.draft=fixDraft(obj)}catch(e){}}else if(k.startsWith("c_")){S.chars[obj.id]=obj;if(!S.order.includes(obj.id))S.order.push(obj.id)}
        S.stamps[k]=r.updated||Date.now();S.synced[k]=true;changed=true;if(k.startsWith("c_"))S.pulled[k]=r.updated||0;
      }else if((r.updated||0)<lt)dirty.add(k);else S.synced[k]=true}
    if(snap.docs.some(d=>d.id.startsWith("c_")))for(const cid of [...S.order]){const c=S.chars[cid];if(c&&c.example&&!S.synced["c_"+cid]&&!remote["c_"+cid]){delete S.chars[cid];S.order=S.order.filter(x=>x!==cid);changed=true}}
    for(const cid of [...S.order]){const k="c_"+cid;if(!remote[k]){if(S.synced[k]){delete S.chars[cid];S.order=S.order.filter(x=>x!==cid);delete S.synced[k];changed=true}else dirty.add(k)}}
    if(!remote.lib)dirty.add("lib");if(!remote.draft&&S.draft){if(S.synced.draft){S.draft=null;delete S.synced.draft;changed=true}else if(draftUsed(S.draft))dirty.add("draft")}if(!remote.npcs&&S.npcs.length)dirty.add("npcs");if(!remote.tables&&S.tables&&((S.tables.custom||[]).length||Object.keys(S.tables.extra||{}).length))dirty.add("tables");if(!remote.music&&S.music&&(S.music.tracks||[]).length)dirty.add("music");
    if(upgradeLib(S.lib)){S.stamps.lib=Date.now();dirty.add("lib");changed=true}
    if(S.cur&&!S.chars[S.cur])S.cur=S.order[0]||null;
    cloud={db,col,id,user,dispName:user._name||""};loadTable();try{ST.owner=!!(await user.isOwner())}catch(e){ST.owner=false}
    LAST_PULL=Date.now();chAfterLogin();
    if(changed||ST.owner)render();updateRoster();
    if(dirty.size)await saveNow();else setStatus("cloud","Uloženo ve tvém účtu");
  }catch(e){cloud=null;cloudNote="Účet nedostupný – uloženo v prohlížeči";setStatus("local",cloudNote)}
}
function setStatus(kind,text){const el=document.getElementById("status");el.className="status "+kind;el.querySelector("span").textContent=text}
let toastT;function toast(t){const el=document.getElementById("toast");el.textContent=t;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>el.hidden=true,2600)}

