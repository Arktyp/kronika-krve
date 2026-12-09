/* ===================== ADMINISTRACE ===================== */
// Jen pro admina: uživatelé (blokace, smazání dat, role admina), postavy hráčů (původní přehled Vypravěče), všechny kroniky.
const ADM={view:"users",users:null,roles:[],loading:false,err:"",open:null};
const ROOT_ADMINS=()=>typeof STORYTELLER_UIDS!=="undefined"?STORYTELLER_UIDS:[];
async function admLoad(){if(!cloud?.db||!ST.owner)return;ADM.loading=true;ADM.err="";render();
  const all=async p=>{try{return (await cloud.db.collection(p).get()).docs.map(d=>({id:d.id,...d.data()}))}catch(e){return null}};
  const [users,roster,blocked]=await Promise.all([all("users"),all("roster"),all("blocked")]);
  if(users===null||blocked===null)ADM.err="Seznam uživatelů se nepodařilo načíst – nahrál jsi nová pravidla Firestore?";
  try{const r=await cloud.db.doc("config/roles").get();ADM.roles=r.exists?(r.data().admins||[]):[]}catch(e){ADM.roles=[]}
  const by={};const get=id=>by[id]=by[id]||{uid:id};
  (users||[]).forEach(u=>Object.assign(get(u.id),{name:u.name,email:u.email,lastSeen:u.lastSeen}));
  (roster||[]).forEach(r=>{const x=get(r.id);x.chars=r.chars||[];x.who=r.who;x.rUpd=r.updated});
  (blocked||[]).forEach(b=>{const x=get(b.id);x.blocked=b;if(!x.name)x.name=b.name;if(!x.email)x.email=b.email});
  ADM.users=Object.values(by).sort((a,b)=>(b.lastSeen||b.rUpd||0)-(a.lastSeen||a.rUpd||0));
  await chLoadList();ADM.loading=false;render()}
const admName=u=>u.name||u.who||u.email||("Účet "+String(u.uid).slice(0,6));
const admIsAdmin=u=>ROOT_ADMINS().includes(u.uid)||ADM.roles.includes(u.uid);
async function admBlock(u,on){const x=ADM.users.find(y=>y.uid===u);if(!x)return;
  try{if(on)await cloud.db.doc("blocked/"+u).set({at:Date.now(),by:cloud.id,name:admName(x),email:x.email||"",deleted:false});else await cloud.db.doc("blocked/"+u).delete();
    toast(on?`${admName(x)} zablokován`:`${admName(x)} odblokován`)}catch(e){toast("Nepovedlo se.")}UI.confirm=null;admLoad()}
async function admRole(u,on){const list=new Set(ADM.roles);on?list.add(u):list.delete(u);
  try{await cloud.db.doc("config/roles").set({admins:[...list],updated:Date.now()});toast(on?"Přidán admin":"Admin odebrán")}catch(e){toast("Nepovedlo se.")}UI.confirm=null;admLoad()}
// smaže všechna data účtu, vyřadí ho ze všech kronik, smaže jeho kroniky a zablokuje ho
async function admDelete(u){const x=ADM.users.find(y=>y.uid===u);if(!x||u===cloud.id||ROOT_ADMINS().includes(u))return;UI.busy=true;render();let bad=0;
  const del=async p=>{try{await cloud.db.doc(p).delete()}catch(e){bad++}};
  try{const L=CH.list||[];
    for(const m of L.filter(m=>m.st===u))try{await chDeleteFull(m.id)}catch(e){bad++}
    for(const m of L.filter(m=>m.st!==u)){for(const sub of ["chars","requests"]){try{const q=await cloud.db.collection(`chronicles/${m.id}/${sub}`).get();for(const d of q.docs)if(d.data().uid===u)await del(`chronicles/${m.id}/${sub}/${d.id}`)}catch(e){bad++}}
      await cloud.db.doc(`chronicles/${m.id}/members/${u}`).delete().catch(()=>{})}
    try{const q=await cloud.db.collection("data/users/"+u).get();for(const d of q.docs)await del(`data/users/${u}/${d.id}`)}catch(e){bad++}
    await del("roster/"+u);await del("users/"+u);
    if(ADM.roles.includes(u))await cloud.db.doc("config/roles").set({admins:ADM.roles.filter(y=>y!==u),updated:Date.now()}).catch(()=>{bad++});
    await cloud.db.doc("blocked/"+u).set({at:Date.now(),by:cloud.id,name:admName(x),email:x.email||"",deleted:true});
    toast(bad?`Smazáno, ale ${bad} ${plural(bad,"krok se nepovedl","kroky se nepovedly","kroků se nepovedlo")}`:`Účet ${admName(x)} smazán a zablokován`)}
  catch(e){toast("Smazání se nepovedlo.")}
  UI.busy=false;UI.confirm=null;ADM.open=null;admLoad()}
async function admMove(u,cid){const sel=document.getElementById("admMv_"+cid);if(!sel)return;const chid=sel.value,x=ADM.users.find(y=>y.uid===u);
  try{await chAdminMove(u,cid,chid,admName(x));toast(chid?`Přesunuto do kroniky ${chName(chid)}`:"Postava je mimo kroniku")}catch(e){toast("Přesun se nepovedl – postava je možná jen v prohlížeči hráče.")}admLoad()}
async function admCharChron(u){try{const q=await cloud.db.collection("data/users/"+u).get();const o={};q.docs.forEach(d=>{if(d.id.startsWith("c_"))o[d.id.slice(2)]={chron:d.data().chron||"",chronReq:d.data().chronReq||""}});ADM.cc={u,o};render()}catch(e){}}

function vAdmin(){if(!ST.owner)return "";
  const sub=[["users","Uživatelé"],["players","Postavy hráčů"],["chron","Kroniky"],["set","Nastavení"]];
  const nav=`<div class="inline admnav" style="gap:6px;margin-bottom:14px;flex-wrap:wrap">${sub.map(([k,l])=>`<button class="btn${ADM.view===k?" pri":""}" data-act="admView" data-v="${k}">${l}</button>`).join("")}</div>`;
  if(ADM.view==="players")return nav+vST();
  if(ADM.view==="set"){if(typeof musCfgLoad==="function"&&!MUSCFG.loaded)musCfgLoad().then(render)}
  if(ADM.view==="set")return nav+`<section class="sec"><div class="sec-h"><h2>Nastavení aplikace</h2></div>
    <div class="card"><div class="card-h"><span class="label">Hudba z Google Disku</span><span class="small muted" style="margin-left:auto">${MUSCFG.driveKey?"klíč nastaven":"bez vlastního klíče"}</span></div>
     <p class="small" style="margin:0 0 8px">Disk běžné přehrávání v aplikacích často blokuje. Spolehlivě to jde přes <b>Google Drive API</b> s klíčem (zdarma):</p>
     <ol class="small" style="margin:0 0 8px;padding-left:20px"><li>Otevři <b>console.cloud.google.com</b> a nahoře vyber projekt <b>kronika-krve</b>.</li><li><b>APIs &amp; Services → Library</b> → vyhledej <b>Google Drive API</b> → <b>Enable</b>.</li><li><b>APIs &amp; Services → Credentials → Create credentials → API key</b>.</li><li>U klíče nastav <b>Website restrictions</b> na adresu aplikace (např. <span class="mono">https://arktyp.github.io/*</span>) a <b>API restrictions</b> jen na Google Drive API.</li><li>Klíč vlož sem a ulož.</li></ol>
     <div class="inline" style="gap:8px;flex-wrap:wrap"><input type="text" id="admDrive" value="${esc(MUSCFG.driveKey)}" placeholder="API klíč Google Drive" style="flex:1;min-width:240px"><button class="btn pri" data-act="admDriveSave">Uložit</button></div>
     <p class="small muted" style="margin:8px 0 0">Klíč čte jen soubory sdílené „Kdokoli s odkazem“, k ničemu jinému se nedostane. Bez klíče aplikace zkusí jiné cesty a nakonec vložený přehrávač Disku (bez smyčky).</p></div>
    <div class="card"><div class="card-h"><span class="label">Mapový podklad</span><span class="small muted" style="margin-left:auto">${MAPCFG.cartoKey?"používá se tmavá mapa CARTO":"používá se OpenStreetMap ztmavený filtrem"}</span></div>
     <p class="small" style="margin:0 0 8px">Nepovinné. S klíčem od CARTO budou mapy v hezčím tmavém stylu (Dark Matter). Klíč je zdarma a bez registrace: otevři <b>carto.com/basemaps/apikey</b>, vyplň formulář a jako web zadej adresu aplikace. Klíč sem vlož a ulož. Bez klíče mapy fungují dál, jen v jednodušším ztmaveném stylu.</p>
     <div class="inline" style="gap:8px;flex-wrap:wrap"><input type="text" id="admCarto" value="${esc(MAPCFG.cartoKey)}" placeholder="API klíč CARTO" style="flex:1;min-width:240px"><button class="btn pri" data-act="admCartoSave">Uložit</button></div></div></section>`;
  if(ADM.users===null&&!ADM.loading)setTimeout(admLoad,0);
  if(ADM.view==="chron"){const L=CH.list||[];
    return nav+`<section class="sec"><div class="sec-h"><h2>Všechny kroniky</h2><button class="btn sm" data-act="admRefresh">Obnovit</button></div>
     ${L.length?L.map(m=>`<div class="card" style="margin-bottom:10px"><div class="inline" style="gap:8px;flex-wrap:wrap"><b class="grow">${esc(m.name||"Bez názvu")}</b><span class="small muted">Vypravěč: ${esc(m.stName||m.st)}${m.created?" · založena "+new Date(m.created).toLocaleDateString("cs-CZ"):""}</span>
      <button class="btn sm pri" data-act="admOpenCh" data-id="${esc(m.id)}">Otevřít</button>${UI.confirm==="admch:"+m.id?`<span class="confirm">Smazat kroniku? Postavy zůstanou hráčům. <button class="btn sm pri" data-act="admDelCh" data-id="${esc(m.id)}">Smazat</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn sm ghost" data-act="askCh" data-k="admch:${esc(m.id)}">Smazat</button>`}</div></div>`).join(""):`<p class="small muted">Zatím žádná kronika.</p>`}</section>`}
  const U=ADM.users||[],me=chMe(),L=CH.list||[];
  const row=u=>{const self=u.uid===me,root=ROOT_ADMINS().includes(u.uid),adm=admIsAdmin(u),b=u.blocked,stOf=L.filter(m=>m.st===u.uid),open=ADM.open===u.uid,cf=UI.confirm;
    const acts=self||root?`<span class="small muted">${self?"to jsi ty":"hlavní admin"}</span>`:
      cf==="del:"+u.uid?`<span class="confirm">Smazat všechna data účtu ${esc(admName(u))}? Smažou se jeho postavy${stOf.length?` a ${stOf.length} ${plural(stOf.length,"kronika","kroniky","kronik")}, kterou vede`:""}, vyřadí se ze všech kronik a účet se zablokuje. Nejde vrátit. <button class="btn sm pri" data-act="admDelete" data-u="${esc(u.uid)}"${UI.busy?" disabled":""}>${UI.busy?"Mažu…":"Smazat"}</button><button class="btn sm" data-act="cancel">Ne</button></span>`:
      `${b?`<button class="btn sm" data-act="admUnblock" data-u="${esc(u.uid)}">Odblokovat</button>`:`<button class="btn sm" data-act="admBlock" data-u="${esc(u.uid)}">Zablokovat</button>`}<button class="btn sm" data-act="admRole" data-u="${esc(u.uid)}" data-on="${adm?"":"1"}">${adm?"Odebrat admina":"Udělat adminem"}</button>${b?.deleted?"":`<button class="btn sm ghost" data-act="askCh" data-k="del:${esc(u.uid)}">Smazat účet…</button>`}`;
    const chars=u.chars||[];
    const detail=open?`<div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--line,rgba(127,127,127,.2))">${chars.length?chars.map(c=>{const cc=ADM.cc?.u===u.uid?ADM.cc.o[c.id]:null;const curCh=cc?cc.chron:"";
        return `<div class="inline" style="gap:8px;flex-wrap:wrap;margin:4px 0"><b class="grow">${esc(c.name||"Bez jména")} <span class="small muted">${esc(c.clan||"")}</span></b>${cc?`<span class="small">${curCh?"⚜ "+esc(chName(curCh)):cc.chronReq?"⏳ "+esc(chName(cc.chronReq)):"mimo kroniku"}</span>`:""}
        <select id="admMv_${esc(c.id)}" aria-label="Kronika"><option value="">— mimo kroniku —</option>${L.map(m=>`<option value="${esc(m.id)}"${m.id===curCh?" selected":""}>${esc(m.name)}</option>`).join("")}</select><button class="btn sm" data-act="admMove" data-u="${esc(u.uid)}" data-c="${esc(c.id)}">Přesunout</button><button class="btn sm" data-act="admOpenChar" data-u="${esc(u.uid)}" data-c="${esc(c.id)}">Otevřít</button></div>`}).join(""):`<p class="small muted">Žádné postavy v účtu.</p>`}</div>`:"";
    return `<div class="card" style="margin-bottom:10px${b?";opacity:.75":""}"><div class="inline" style="gap:8px;flex-wrap:wrap"><span class="grow"><b>${esc(admName(u))}</b> ${adm?'<span class="chip chron">admin</span>':""}${b?`<span class="chip warnchip">${b.deleted?"smazán":"zablokován"}</span>`:""}${stOf.length?`<span class="chip">Vypravěč: ${stOf.map(m=>esc(m.name)).join(", ")}</span>`:""}<br><span class="small muted">${esc(u.email||"")}${u.lastSeen?" · naposledy "+new Date(u.lastSeen).toLocaleString("cs-CZ"):u.rUpd?" · naposledy "+new Date(u.rUpd).toLocaleString("cs-CZ"):""} · ${chars.length} ${plural(chars.length,"postava","postavy","postav")}</span></span>
      ${b?.deleted?"":`<button class="btn sm ghost" data-act="admToggle" data-u="${esc(u.uid)}">${open?"Skrýt postavy":"Postavy…"}</button>`}${acts}</div>${detail}</div>`};
  return nav+`<section class="sec"><div class="sec-h"><h2>Uživatelé</h2><button class="btn sm" data-act="admRefresh">${ADM.loading?"Načítám…":"Obnovit"}</button></div>
   ${ADM.err?`<p class="note">${esc(ADM.err)}</p>`:""}
   <p class="small muted" style="margin:0 0 12px"><b>Zablokovat</b> = účet se nedostane do aplikace, data mu zůstanou. <b>Smazat účet</b> = smaže všechna jeho data v aplikaci a zablokuje ho. Přihlašovací účet ve Firebase Authentication tím nezmizí, ale do aplikace se už nedostane. Hráči, kteří se od nové verze ještě nepřihlásili, tu mají jen jméno z přehledu postav.</p>
   ${ADM.users===null?`<p class="muted">Načítám…</p>`:U.length?U.map(row).join(""):`<p class="small muted">Zatím žádní uživatelé.</p>`}</section>`}

Object.assign(A,{
  admView:t=>{ADM.view=t.dataset.v;UI.confirm=null;render()},
  admDriveSave:async()=>{const k=(document.getElementById("admDrive")?.value||"").trim();try{await cloud.db.doc("config/media").set({driveKey:k,updated:Date.now()});MUSCFG.driveKey=k;MUSCFG.loaded=true;toast(k?"Klíč uložen – hudba z Disku půjde přes Drive API":"Klíč odebrán");render()}catch(e){toast("Uložení se nepovedlo.")}},
  admCartoSave:async()=>{const k=(document.getElementById("admCarto")?.value||"").trim();try{await cloud.db.doc("config/maps").set({cartoKey:k,updated:Date.now()});MAPCFG.cartoKey=k;if(MAPS.map){MAPS.map.remove();MAPS.map=null;MAPS.mapId=null}toast(k?"Klíč uložen – mapy použijí CARTO":"Klíč smazán – mapy použijí OpenStreetMap");render()}catch(e){toast("Uložení se nepovedlo.")}},admRefresh:()=>admLoad(),
  admBlock:t=>admBlock(t.dataset.u,true),admUnblock:t=>admBlock(t.dataset.u,false),admRole:t=>admRole(t.dataset.u,!!t.dataset.on),admDelete:t=>admDelete(t.dataset.u),
  admToggle:t=>{ADM.open=ADM.open===t.dataset.u?null:t.dataset.u;if(ADM.open)admCharChron(ADM.open);render()},
  admMove:t=>admMove(t.dataset.u,t.dataset.c),admOpenChar:t=>{ADM.view="players";stOpen(t.dataset.u,t.dataset.c)},
  admOpenCh:t=>{UI.tab="chron";chOpen(t.dataset.id)},admDelCh:async t=>{UI.confirm=null;try{await chDeleteFull(t.dataset.id);toast("Kronika smazána")}catch(e){toast("Smazání se nepovedlo.")}admLoad()}});
