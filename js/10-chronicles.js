/* ===================== KRONIKY ===================== */
// Kronika = svět jednoho Vypravěče. Postava hráče patří do kroniky, když má v databázi pole chron = id kroniky.
// Hráč se do kroniky hlásí (chronReq + chronicles/<id>/requests), Vypravěč přihlášku schválí nebo zamítne.
// chronicles/<id>/chars/c_<id> = souhrn postavy pro Vypravěče, chronicles/<id>/members/<uid> = hráči kroniky.
const CH={list:null,meta:{},open:null,d:null,loading:false,err:"",sel:{},reqFor:null};
const chMe=()=>cloud?.id||null;
const chIsST=m=>!!m&&!!chMe()&&m.st===chMe();
const chCanManage=m=>chIsST(m)||!!ST.owner;
const chName=id=>(CH.meta[id]&&CH.meta[id].name)||"neznámá kronika";
const chSum=(u,c,who)=>({uid:u,cid:c.id,name:c.name||"",clan:c.clan||"",concept:c.concept||"",pred:c.predator||"",xp:xpAvail(c),hum:c.trk?.hum??"",locked:!!c.xpMode,who:who||"",updated:Date.now()});
function chChip(c){if(!c||c.example)return "";
  if(c.chron)return `<span class="chip chron" title="Postava je v kronice">⚜ ${esc(chName(c.chron))}</span>`;
  if(c.chronReq)return `<span class="chip warnchip" title="Čeká na schválení Vypravěčem">⏳ ${esc(chName(c.chronReq))}</span>`;return ""}
const myFree=()=>S.order.map(i=>S.chars[i]).filter(c=>c&&!c.example&&!c.chron&&!c.chronReq&&!c.archived);

async function chAfterLogin(){if(typeof TVMODE!=="undefined"&&TVMODE){tvStart();return}if(typeof mapCfgLoad==="function")mapCfgLoad();await chLoadList();liveStart()}

/* ---------- živé aktualizace (bez F5) ---------- */
const LIVE={uid:null,list:null,own:null,ch:[],chid:null};
// překreslí, ale zachová rozepsané hodnoty v polích, kurzor a rozbalené části
function liveRender(){const v=document.getElementById("view");if(!v)return;if(typeof BOARD!=="undefined"&&BOARD.ptr){BOARD.pending=true;return}const keep={},det={};
  v.querySelectorAll("input[id],textarea[id],select[id]").forEach(el=>keep[el.id]=el.type==="checkbox"?el.checked:el.value);
  v.querySelectorAll("details[id]").forEach(el=>det[el.id]=el.open);
  const a=document.activeElement,aid=a&&a.id&&v.contains(a)?a.id:null;let pos=null;try{pos=a.selectionStart}catch(e){}
  render();
  for(const id in keep){const el=document.getElementById(id);if(!el)continue;if(el.type==="checkbox")el.checked=keep[id];else el.value=keep[id]}
  for(const id in det){const el=document.getElementById(id);if(el)el.open=det[id]}
  if(aid){const el=document.getElementById(aid);if(el){el.focus();try{if(pos!=null)el.setSelectionRange(pos,pos)}catch(e){}}}}
const liveTab=(...t)=>t.includes(UI.tab)&&!PEEK;
function liveStart(){if(!cloud?.db||!cloud.db.collection("chronicles").onSnapshot)return;if(LIVE.uid===cloud.id)return;liveStop();LIVE.uid=cloud.id;
  // seznam kronik
  LIVE.list=cloud.db.collection("chronicles").onSnapshot(q=>{CH.list=q.docs.filter(d=>d.exists).map(d=>({id:d.id,...d.data()}));CH.meta={};CH.list.forEach(m=>CH.meta[m.id]=m);
    CH.list.sort((a,b)=>String(a.name||"").localeCompare(String(b.name||""),"cs"));CH.err="";
    if(CH.open&&CH.d&&CH.d.meta){if(CH.meta[CH.open])CH.d.meta={...CH.meta[CH.open]};else if(!CH.d.loading)CH.d={err:"Kronika už neexistuje."}}
    if(liveTab("chron","st","chars"))liveRender()},()=>{});
  // vlastní postavy: schválení, vyřazení a úpravy od Vypravěče se projeví hned
  LIVE.own=cloud.col.onSnapshot(q=>{let ch=false,msg="";S.pulled=S.pulled||{};
    const seen=new Set();
    q.docs.forEach(d=>{if(!d.exists||!d.id.startsWith("c_"))return;const r=d.data(),k=d.id,cid=k.slice(2),c=S.chars[cid];seen.add(k);
      if(!c){if(dirty.has(k)||S.stamps[k])return;let o;try{o=fixChar(JSON.parse(r.json))}catch(e){return}if(o.id!==cid)return;o.chron=r.chron||null;o.chronReq=r.chronReq||null;o.rb=r.rb||null;
        S.chars[cid]=o;if(!S.order.includes(cid))S.order.push(cid);S.stamps[k]=+r.updated||Date.now();S.pulled[k]=+r.updated||0;S.synced[k]=true;ch=true;msg=msg||`Do tvého účtu přibyla postava ${o.name||""}`;return}
      if((c.rb||null)!==(r.rb||null)){const was=c.rb||null;c.rb=r.rb||null;ch=true;if(c.rb==="ok")msg=`Vypravěč povolil přetvoření postavy ${c.name||""}`;else if(was==="req"&&!c.rb)msg=`Vypravěč žádost o přetvoření postavy ${c.name||""} zamítl`}
      const nc=r.chron||null,nr=r.chronReq||null;
      if((c.chron||null)!==nc||(c.chronReq||null)!==nr){if(!c.chron&&nc)msg=`${c.name||"Postava"} byla přijata do kroniky ${chName(nc)}`;else if(c.chron&&!nc)msg=`${c.name||"Postava"} už není v kronice`;c.chron=nc;c.chronReq=nr;ch=true}
      const up=+r.updated||0;
      if(up>(S.pulled[k]||0)&&up>(S.stamps[k]||0)&&!dirty.has(k)&&!(PEEK&&PEEK.c.id===cid)){let o;try{o=JSON.parse(r.json)}catch(e){return}
        o.chron=nc;o.chronReq=nr;S.chars[cid]=o;S.stamps[k]=up;S.pulled[k]=up;S.synced[k]=true;ch=true;o.rb=r.rb||null;msg=msg||`Vypravěč upravil postavu ${o.name||""}`}});
    if(!q.metadata||!q.metadata.fromCache)for(const cid of [...S.order]){const k="c_"+cid;if(S.synced[k]&&!dirty.has(k)&&!seen.has(k)&&!(PEEK&&PEEK.c.id===cid)){const nm=S.chars[cid]?.name||"";delete S.chars[cid];S.order=S.order.filter(x=>x!==cid);delete S.synced[k];delete S.pulled[k];delete S.stamps[k];if(S.cur===cid)S.cur=S.order[0]||null;ch=true;msg=msg||`Postava ${nm} byla z tvého účtu odebrána`}}
    if(ch){try{localStorage.setItem(LKEY,JSON.stringify(S))}catch(e){}if(msg)toast(msg);if(!PEEK)liveRender()}},()=>{})}
function liveStop(){[LIVE.list,LIVE.own].forEach(f=>{try{f&&f()}catch(e){}});LIVE.list=LIVE.own=null;LIVE.uid=null;chUnlive()}
// otevřená kronika (Vypravěč/admin): přihlášky, postavy a hráči
function chLive(chid){chUnlive();if(!cloud.db.collection("chronicles").onSnapshot)return;LIVE.chid=chid;
  ["requests","chars","members"].forEach(x=>{LIVE.ch.push(cloud.db.collection(`chronicles/${chid}/${x}`).onSnapshot(q=>{if(CH.open!==chid||!CH.d||!CH.d.meta)return;
    const arr=q.docs.map(d=>({id:d.id,...d.data()}));if(x==="chars"){arr.sort((a,b)=>String(a.name).localeCompare(String(b.name),"cs"));arr.forEach(y=>{if(CH.sel[y.id]===undefined)CH.sel[y.id]=true})}
    CH.d[x]=arr;if(liveTab("chron"))liveRender()},()=>{}))})}
function chUnlive(){LIVE.ch.forEach(f=>{try{f()}catch(e){}});LIVE.ch=[];LIVE.chid=null;if(typeof NPCED!=="undefined"&&NPCED.dirty)npcSaveNow()}
async function chLoadList(){if(!cloud?.db)return;CH.loading=true;
  try{const q=await cloud.db.collection("chronicles").get();CH.list=q.docs.filter(d=>d.exists).map(d=>({id:d.id,...d.data()}));CH.meta={};CH.list.forEach(m=>CH.meta[m.id]=m);
    CH.list.sort((a,b)=>String(a.name||"").localeCompare(String(b.name||""),"cs"));CH.err=""}
  catch(e){CH.err="Kroniky se nepodařilo načíst – nahrál jsi nová pravidla Firestore?";CH.list=CH.list||[]}
  CH.loading=false;render()}
async function chOpen(chid){try{localStorage.setItem(LKEY+"-lastch",chid)}catch(e){}if(LIVE.chid!==chid){chUnlive();CH.sel={};CH.npcs=[];CH.pub=[];CH.pubInit=false;CH.tv=null;NPCED.id=null;NPCED.data=null;UI.npcView=null;BOARD.open=null;BOARD.tv=false;BOARD.init=null;CH.maps=[];CH.mapItems=[];CH.mapPub=[];Object.assign(MAPS,{sel:null,item:null,mode:"select",draft:[],open:null,edit:false,tv:false,dirty:false});if(MAPS.map){MAPS.map.remove();MAPS.map=null;MAPS.mapId=null}CH.hds=[];CH.hdPub=[];CH.hdInit=false;HDED.id=null;HDED.data=null;HDED.dirty=false;UI.hdView=null}CH.open=chid;const tok=CH.tok=(CH.tok||0)+1;CH.d={loading:true,since:Date.now()};UI.confirm=null;render();setTimeout(()=>{if(CH.tok===tok&&CH.d&&CH.d.loading)render()},4500);
  const TO=(p)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),12000))]);
  try{const md=await TO(cloud.db.doc("chronicles/"+chid).get());if(CH.tok!==tok)return;if(!md.exists)throw new Error("gone");const meta={id:chid,...md.data()};CH.meta[chid]=meta;
    const d={meta,members:[],chars:[],requests:[]};
    if(chCanManage(meta)){const [m,c,r]=await TO(Promise.all(["members","chars","requests"].map(x=>cloud.db.collection(`chronicles/${chid}/${x}`).get())));if(CH.tok!==tok)return;
      d.members=m.docs.map(x=>({id:x.id,...x.data()}));d.chars=c.docs.map(x=>({id:x.id,...x.data()}));d.requests=r.docs.map(x=>({id:x.id,...x.data()}));
      d.chars.sort((a,b)=>String(a.name).localeCompare(String(b.name),"cs"));d.chars.forEach(x=>{if(CH.sel[x.id]===undefined)CH.sel[x.id]=true})}
    CH.d=d;if(LIVE.chid!==chid){if(chCanManage(meta)){chLive(chid);npcLive(chid,true);mapLive(chid,true);hdLive(chid,true)}else{chUnlive();LIVE.chid=chid;npcLive(chid,false);mapLive(chid,false);hdLive(chid,false)}}}
  catch(e){if(CH.tok!==tok)return;if(e.message==="timeout"&&!CH.retried){CH.retried=true;return chOpen(chid)}CH.d={err:e.message==="gone"?"Kronika už neexistuje.":e.message==="timeout"?"Načítání trvá moc dlouho – spojení je asi vytížené.":"Kroniku se nepodařilo načíst."}}
  CH.retried=false;render()}
const chRef=(u,docId)=>cloud.db.doc(`data/users/${u}/${docId}`);
async function chSumWrite(chid,u,c,who){await cloud.db.doc(`chronicles/${chid}/chars/c_${c.id}`).set(chSum(u,c,who),{merge:true})}

// před uložením postavy v kronice: přidej XP zápisy, které mezitím udělal Vypravěč
async function chMergeRemote(k,ref,obj){try{const d=await ref.get();if(!d.exists)return;const r=d.data();obj.chron=r.chron||null;obj.chronReq=r.chronReq||null;
  if((+r.updated||0)<=(S.pulled[k]||0))return;let o;try{o=JSON.parse(r.json)}catch(e){return}
  const have=new Set((obj.xp||[]).map(x=>x.id));const add=(o.xp||[]).filter(x=>x&&x.id&&!have.has(x.id));
  if(add.length){obj.xp=(obj.xp||[]).concat(add);toast(`Vypravěč mezitím upravil postavu ${obj.name||""} – přidáno ${add.length} ${plural(add.length,"zápis","zápisy","zápisů")} XP`);setTimeout(render,0)}
  S.pulled[k]=+r.updated||0}catch(e){}}
// hráč maže postavu → ukliď ji i z kroniky
async function chOnDelete(k,ref){try{const d=await ref.get();if(!d.exists)return;const r=d.data();
  if(r.chron)await cloud.db.doc(`chronicles/${r.chron}/chars/${k}`).delete().catch(()=>{});
  if(r.chronReq)await cloud.db.doc(`chronicles/${r.chronReq}/requests/${k}`).delete().catch(()=>{})}catch(e){}}

// ---------- hráč ----------
async function chRequest(chid,cid){const c=S.chars[cid];if(!c||!cloud)return;UI.busy=true;
  try{dirty.add("c_"+cid);await saveNow();const ref=cloud.col.doc("c_"+cid);
    await ref.set({chronReq:chid},{merge:true});
    await cloud.db.doc(`chronicles/${chid}/requests/c_${cid}`).set({uid:cloud.id,cid,name:c.name||"",clan:c.clan||"",concept:c.concept||"",who:cloud.dispName||"",at:Date.now()});
    c.chronReq=chid;CH.reqFor=null;try{localStorage.setItem(LKEY,JSON.stringify(S))}catch(e){}toast(`Přihláška odeslána – čeká na schválení Vypravěčem`)}
  catch(e){toast("Přihlášku se nepodařilo odeslat.")}
  UI.busy=false;render()}
async function chCancelReq(cid){const c=S.chars[cid];if(!c||!c.chronReq)return;const chid=c.chronReq;
  try{await cloud.db.doc(`chronicles/${chid}/requests/c_${cid}`).delete();await cloud.col.doc("c_"+cid).set({chronReq:null},{merge:true});c.chronReq=null;toast("Přihláška zrušena")}catch(e){toast("Nepodařilo se zrušit přihlášku.")}
  UI.confirm=null;render()}
async function chLeave(cid){const c=S.chars[cid];if(!c||!c.chron)return;const chid=c.chron;
  try{await cloud.col.doc("c_"+cid).set({chron:null},{merge:true});await cloud.db.doc(`chronicles/${chid}/chars/c_${cid}`).delete().catch(()=>{});c.chron=null;
    if(!S.order.some(i=>S.chars[i]?.chron===chid))await cloud.db.doc(`chronicles/${chid}/members/${cloud.id}`).delete().catch(()=>{});
    try{localStorage.setItem(LKEY,JSON.stringify(S))}catch(e){}toast(`${c.name||"Postava"} odešla z kroniky`)}catch(e){toast("Odchod z kroniky se nepovedl.")}
  UI.confirm=null;render()}

// ---------- Vypravěč ----------
async function chApprove(docId){const D=CH.d,chid=CH.open,rq=D.requests.find(x=>x.id===docId);if(!rq)return;
  try{const ref=chRef(rq.uid,docId);await ref.update({chron:chid,chronReq:null});
    await cloud.db.doc(`chronicles/${chid}/members/${rq.uid}`).set({name:rq.who||"",joined:Date.now()},{merge:true});
    let c=null;try{const d=await ref.get();c=fixChar(JSON.parse(d.data().json))}catch(e){}
    await cloud.db.doc(`chronicles/${chid}/chars/${docId}`).set(c?chSum(rq.uid,c,rq.who):{uid:rq.uid,cid:rq.cid,name:rq.name,clan:rq.clan,concept:rq.concept,who:rq.who,updated:Date.now()},{merge:true});
    await cloud.db.doc(`chronicles/${chid}/requests/${docId}`).delete();
    if(rq.uid===chMe()&&S.chars[rq.cid]){S.chars[rq.cid].chron=chid;S.chars[rq.cid].chronReq=null}
    toast(`${rq.name||"Postava"} je v kronice`)}
  catch(e){toast("Schválení se nepovedlo – hráč mezitím mohl přihlášku zrušit.")}
  chOpen(chid)}
async function chReject(docId){const chid=CH.open,rq=CH.d.requests.find(x=>x.id===docId);if(!rq)return;
  try{await chRef(rq.uid,docId).update({chronReq:null}).catch(()=>{});await cloud.db.doc(`chronicles/${chid}/requests/${docId}`).delete();toast("Přihláška zamítnuta")}catch(e){toast("Zamítnutí se nepovedlo.")}
  chOpen(chid)}
async function chKick(docId,chid,list,quiet){chid=chid||CH.open;list=list||CH.d.chars;const s=list.find(x=>x.id===docId);if(!s)return;
  try{await chRef(s.uid,docId).update({chron:null}).catch(()=>{});await cloud.db.doc(`chronicles/${chid}/chars/${docId}`).delete();
    if(!list.some(x=>x.uid===s.uid&&x.id!==docId))await cloud.db.doc(`chronicles/${chid}/members/${s.uid}`).delete().catch(()=>{});
    if(s.uid===chMe()&&S.chars[s.cid])S.chars[s.cid].chron=null;
    if(!quiet)toast(`${s.name||"Postava"} vyřazena z kroniky`)}catch(e){if(!quiet)toast("Vyřazení se nepovedlo.")}
  if(!quiet){UI.confirm=null;chOpen(chid)}}
async function chOpenChar(docId){const s=CH.d.chars.find(x=>x.id===docId);if(!s)return;
  if(s.uid===chMe()&&S.chars[s.cid]){S.cur=s.cid;UI.tab="sheet";render();return}
  try{const d=await chRef(s.uid,docId).get();if(!d.exists)throw 0;await peekOpen(s.uid,s.cid,JSON.parse(d.data().json),d.data().updated,CH.open,s.who)}
  catch(e){toast("Postavu se nepodařilo načíst (hráč ji mohl smazat).")}}
async function chXp(){const chid=CH.open,amt=Math.round(+document.getElementById("chXpAmt")?.value||0),note=(document.getElementById("chXpNote")?.value||"").trim()||"XP od Vypravěče";
  const ids=CH.d.chars.filter(x=>CH.sel[x.id]).map(x=>x.id);if(!amt){toast("Zadej počet XP.");return}if(!ids.length){toast("Vyber aspoň jednu postavu.");return}
  UI.busy=true;render();let ok=0,bad=0;const date=today();
  for(const docId of ids){const s=CH.d.chars.find(x=>x.id===docId);
    try{if(s.uid===chMe()&&S.chars[s.cid]){const c=S.chars[s.cid];c.xp.push({id:uid(),date,amt,note});touch("c_"+c.id);ok++;continue}
      const ref=chRef(s.uid,docId),d=await ref.get();if(!d.exists)throw 0;const c=fixChar(JSON.parse(d.data().json));
      c.xp.push({id:uid(),date,amt,note});await ref.set({json:JSON.stringify(c),updated:Date.now()},{merge:true});await chSumWrite(chid,s.uid,c,s.who);ok++}
    catch(e){bad++}}
  UI.busy=false;toast(`XP ${amt>0?"+":""}${amt} přidáno ${ok} ${plural(ok,"postavě","postavám","postavám")}${bad?` · ${bad} se nepovedlo`:""}`);chOpen(chid)}
async function chAddOwn(){const chid=CH.open,cid=document.getElementById("chOwnSel")?.value,c=S.chars[cid];if(!c){toast("Vyber postavu.");return}
  try{dirty.add("c_"+cid);await saveNow();const ref=cloud.col.doc("c_"+cid);
    await ref.set({chronReq:chid},{merge:true});await ref.update({chron:chid,chronReq:null});
    await cloud.db.doc(`chronicles/${chid}/members/${cloud.id}`).set({name:cloud.dispName||"",joined:Date.now()},{merge:true});
    await chSumWrite(chid,cloud.id,c,cloud.dispName);c.chron=chid;c.chronReq=null;toast(`${c.name||"Postava"} přidána do kroniky`)}
  catch(e){toast("Přidání se nepovedlo.")}
  chOpen(chid)}
async function chCreate(){const name=(document.getElementById("chNewName")?.value||"").trim(),desc=(document.getElementById("chNewDesc")?.value||"").trim();
  if(!name){toast("Kronika potřebuje název.");return}const id=uid()+uid();
  try{await cloud.db.doc("chronicles/"+id).set({name,desc,st:cloud.id,stName:cloud.dispName||"",created:Date.now(),open:true,table:{extraAdv:!!TABLE_G.extraAdv}});
    toast(`Kronika „${name}“ založena`);await chLoadList();chOpen(id)}catch(e){toast("Kroniku se nepodařilo založit – nahrál jsi nová pravidla Firestore?")}}
async function chSaveMeta(){const chid=CH.open,m=CH.d.meta;const v=id=>document.getElementById(id);
  const nf={};NPC_CFGABLE.forEach(k=>{const el=v("chNF_"+k);if(el)nf[k]=el.value});const nfChanged=JSON.stringify(npcCfg(m))!==JSON.stringify(npcCfg({npcFields:nf}));
  const upd={...m,name:(v("chMName").value||"").trim()||m.name,desc:(v("chMDesc").value||"").trim(),...(v("chMStName")?{stName:(v("chMStName").value||"").trim()||m.stName||""}:{}),open:!!v("chMOpen").checked,table:{...(m.table||{}),extraAdv:!!v("chMExtra").checked},npcFields:nf,updated:Date.now()};delete upd.id;
  try{await cloud.db.doc("chronicles/"+chid).set(upd);if(nfChanged)await npcRepublish(chid,upd);toast("Nastavení kroniky uloženo");await chLoadList();chOpen(chid)}catch(e){toast("Uložení se nepovedlo.")}}
// smaže kroniku včetně přihlášek a členů; postavy hráčů zůstanou hráčům (jen budou mimo kroniku)
async function chDeleteFull(chid){const sub=async x=>{try{return (await cloud.db.collection(`chronicles/${chid}/${x}`).get()).docs.map(d=>({id:d.id,...d.data()}))}catch(e){return []}};
  const [chars,reqs,mem,npcs,pubs,maps,mitems,mpubs]=await Promise.all([sub("chars"),sub("requests"),sub("members"),sub("npcs"),sub("npcPub"),sub("maps"),sub("mapItems"),sub("mapPub")]);
  const [hds,hdps]=await Promise.all([sub("handouts"),sub("handoutPub")]);
  for(const [col,arr] of [["mapPub",mpubs],["mapItems",mitems],["maps",maps],["handoutPub",hdps],["handouts",hds]])for(const x of arr)await cloud.db.doc(`chronicles/${chid}/${col}/${x.id}`).delete().catch(()=>{});
  for(const n of pubs)await cloud.db.doc(`chronicles/${chid}/npcPub/${n.id}`).delete().catch(()=>{});
  for(const n of npcs)await cloud.db.doc(`chronicles/${chid}/npcs/${n.id}`).delete().catch(()=>{});
  await cloud.db.doc(`chronicles/${chid}/tv/now`).delete().catch(()=>{});
  for(const s of chars)await chKick(s.id,chid,chars,true);
  for(const r of reqs){await chRef(r.uid,r.id).update({chronReq:null}).catch(()=>{});await cloud.db.doc(`chronicles/${chid}/requests/${r.id}`).delete().catch(()=>{})}
  for(const m of mem)await cloud.db.doc(`chronicles/${chid}/members/${m.id}`).delete().catch(()=>{});
  await cloud.db.doc("chronicles/"+chid).delete()}
async function chDelete(){const chid=CH.open,nm=chName(chid);UI.busy=true;render();
  try{await chDeleteFull(chid);CH.open=null;CH.d=null;toast(`Kronika „${nm}“ smazána`)}catch(e){toast("Smazání se nepovedlo.")}
  UI.busy=false;UI.confirm=null;await chLoadList()}
// admin: přesun libovolné postavy do kroniky (nebo ven, chid = "")
async function chAdminMove(u,cid,chid,who){const docId="c_"+cid,ref=chRef(u,docId);
  const d=await ref.get();if(!d.exists)throw new Error("Postava neexistuje");const r=d.data(),c=fixChar(JSON.parse(r.json));
  if(r.chron&&r.chron!==chid){await cloud.db.doc(`chronicles/${r.chron}/chars/${docId}`).delete().catch(()=>{})}
  if(r.chronReq)await cloud.db.doc(`chronicles/${r.chronReq}/requests/${docId}`).delete().catch(()=>{});
  await ref.update({chron:chid||null,chronReq:null});
  if(chid){await cloud.db.doc(`chronicles/${chid}/members/${u}`).set({name:who||"",joined:Date.now()},{merge:true});await chSumWrite(chid,u,c,who)}}

// ---------- zobrazení ----------
function chCard(m,body){const st=chIsST(m);return `<div class="card chcard" style="margin-bottom:12px"><div class="card-h"><span class="label">${esc(m.name||"Bez názvu")}</span>${st?'<span class="chip chron">Vypravěč</span>':""}${m.open===false?'<span class="chip">přihlášky zavřené</span>':""}<span class="small muted" style="margin-left:auto">Vypravěč: ${esc(st?"ty":m.stName||"—")}</span></div>${m.desc?`<p class="small" style="margin:0 0 8px;white-space:pre-wrap">${esc(m.desc)}</p>`:""}${body}</div>`}
function chReqBox(m){const free=myFree();
  if(CH.reqFor!==m.id)return `<button class="btn sm" data-act="chReqFor" data-id="${esc(m.id)}"${m.open===false?" disabled":""}>Přihlásit postavu…</button>`;
  if(!free.length)return `<span class="small muted">Nemáš volnou postavu (každá postava může být jen v jedné kronice). </span><button class="btn sm ghost" data-act="chReqFor" data-id="">Zavřít</button>`;
  return `<span class="inline" style="gap:8px;flex-wrap:wrap"><select id="chReqSel" aria-label="Postava">${free.map(c=>`<option value="${esc(c.id)}">${esc(c.name||"Bez jména")}${c.clan?" · "+esc(c.clan):""}</option>`).join("")}</select><button class="btn sm pri" data-act="chRequest" data-id="${esc(m.id)}">Odeslat přihlášku</button><button class="btn sm ghost" data-act="chReqFor" data-id="">Zrušit</button></span>`}
function vChron(){
  if(!cloud)return `<section class="sec"><div class="sec-h"><h2>Kroniky</h2></div><div class="empty">Kroniky fungují jen po přihlášení.</div></section>`;
  if(CH.open)return vChronOne();
  if(CH.list===null&&!CH.loading)setTimeout(chLoadList,0);if(!LIVE.list&&cloud)setTimeout(liveStart,0);
  const L=CH.list||[],me=chMe();
  const mine=L.filter(m=>m.st===me),play=L.filter(m=>m.st!==me&&(S.order.some(i=>S.chars[i]?.chron===m.id)||(CH.memb&&CH.memb.has(m.id)))),rest=L.filter(m=>!mine.includes(m)&&!play.includes(m));
  const pend=S.order.map(i=>S.chars[i]).filter(c=>c&&c.chronReq);
  const openBtn=m=>`<button class="btn sm pri" data-act="chOpen" data-id="${esc(m.id)}">Otevřít</button>`;
  return `<section class="sec"><div class="sec-h"><h2>Kroniky</h2><span class="inline"><button class="btn sm" data-act="chRefresh">${CH.loading?"Načítám…":"Obnovit"}</button></span></div>
   ${CH.err?`<p class="note">${esc(CH.err)}</p>`:""}
   <p class="small muted" style="margin:0 0 14px">Kronika je svět jednoho Vypravěče. Postavu do ní přihlásíš a Vypravěč přihlášku schválí. Postavu v kronice pak může Vypravěč upravovat. Ostatní hráči tvoje postavy nevidí.</p>
   ${pend.length?`<div class="note" style="margin-bottom:14px"><b>Čeká na schválení:</b> ${pend.map(c=>`${esc(c.name||"Bez jména")} → ${esc(chName(c.chronReq))} ${UI.confirm==="unreq:"+c.id?`<span class="confirm">Zrušit přihlášku? <button class="btn sm pri" data-act="chCancelReq" data-id="${esc(c.id)}">Zrušit</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn sm ghost" data-act="askCh" data-k="unreq:${esc(c.id)}">zrušit</button>`}`).join(" · ")}</div>`:""}
   ${mine.length?`<h3 class="chh">Moje kroniky <span class="cz">jsi Vypravěč</span></h3>${mine.map(m=>chCard(m,`<div class="inline">${openBtn(m)}</div>`)).join("")}`:""}
   ${play.length?`<h3 class="chh">Kroniky, kde hraji</h3>${play.map(m=>chCard(m,`<p class="small" style="margin:0 0 8px">${S.order.some(i=>S.chars[i]?.chron===m.id)?`Tvoje postavy: ${S.order.map(i=>S.chars[i]).filter(c=>c?.chron===m.id).map(c=>`<b>${esc(c.name||"Bez jména")}</b>`).join(", ")}`:"Jsi členem kroniky, zatím bez postavy."}</p><div class="inline" style="gap:8px;flex-wrap:wrap">${openBtn(m)}${chReqBox(m)}</div>`)).join("")}`:""}
   <h3 class="chh">${mine.length||play.length?"Další kroniky":"Kroniky"}</h3>
   ${rest.length?rest.map(m=>chCard(m,`<div class="inline" style="gap:8px;flex-wrap:wrap">${ST.owner?`<button class="btn sm" data-act="chOpen" data-id="${esc(m.id)}" title="Jako admin můžeš vstoupit do každé kroniky">🔑 Vstoupit jako admin</button>`:""}${chReqBox(m)}</div>`)).join(""):`<p class="small muted">${CH.list===null?"Načítám…":"Zatím tu žádná další kronika není."}</p>`}
   <details class="card" id="chNewD" style="margin-top:16px"${!L.length?" open":""}><summary style="cursor:pointer"><b>Založit novou kroniku</b> <span class="small muted">– staneš se jejím Vypravěčem</span></summary>
    <label class="field" style="margin-top:10px"><span class="label">Název</span><input type="text" id="chNewName" maxlength="60" placeholder="např. Louny by Night"></label>
    <label class="field" style="margin-top:8px"><span class="label">Popis pro hráče</span><textarea id="chNewDesc" rows="3" maxlength="1500" placeholder="O čem kronika je, kdy se hraje…"></textarea></label>
    <div class="inline" style="margin-top:10px"><button class="btn pri" data-act="chCreate">Založit kroniku</button></div></details></section>`}
function vChronOne(){const D=CH.d||{},m=D.meta||CH.meta[CH.open]||{};
  const back=`<button class="btn" data-act="chBack">← Všechny kroniky</button>`;
  if(D.loading)return `<section class="sec"><div class="inline" style="margin-bottom:12px">${back}</div><p class="muted">Načítám…</p>${Date.now()-(D.since||0)>4000?`<p class="small muted">Trvá to déle než obvykle. <button class="btn sm" data-act="chReload">Zkusit znovu</button></p>`:""}</section>`;
  if(D.err)return `<section class="sec"><div class="inline" style="margin-bottom:12px">${back}</div><p class="note">${esc(D.err)}</p>${/neexistuje/.test(D.err)?"":`<button class="btn" data-act="chReload">Zkusit znovu</button>`}</section>`;
  const head=`<div class="sec-h"><h2>${esc(m.name||"Kronika")}</h2><span class="hint">Vypravěč: ${esc(chIsST(m)?"ty":m.stName||"—")}</span></div><div class="inline" style="margin-bottom:12px;gap:8px">${back}${chCanManage(m)?`<button class="btn" data-act="chReload">Načíst znovu</button>`:""}</div>${m.desc?`<p style="white-space:pre-wrap;margin:0 0 14px">${esc(m.desc)}</p>`:""}`;
  const soon="";
  if(UI.chTab==="npc")return `<section class="sec">${head}${chNav(m)}${chCanManage(m)?vNpcST(m):vNpcPl()}</section>`;
  if(UI.chTab==="board")return `<section class="sec">${head}${chNav(m)}${vBoard(m)}</section>`;
  if(UI.chTab==="maps")return `<section class="sec">${head}${chNav(m)}${vMaps(m)}</section>`;
  if(UI.chTab==="music"&&chCanManage(m))return `<section class="sec">${head}${chNav(m)}${vMusic(true)}</section>`;
  if(UI.chTab==="gen"&&chCanManage(m))return `<section class="sec">${head}${chNav(m)}${vGen(m)}</section>`;
  if(UI.chTab==="net")return `<section class="sec">${head}${chNav(m)}${vNet(m)}</section>`;
  if(UI.chTab==="hd")return `<section class="sec">${head}${chNav(m)}${chCanManage(m)?vHdST():vHdPl()}</section>`;
  const nav=chNav(m);
  if(!chCanManage(m)){const my=S.order.map(i=>S.chars[i]).filter(c=>c&&c.chron===m.id),pend=S.order.map(i=>S.chars[i]).filter(c=>c&&c.chronReq===m.id);
    return `<section class="sec">${head}${nav}<div class="card"><div class="card-h"><span class="label">Moje postavy v kronice</span></div>
      ${my.length?`<div class="list" style="gap:8px">${my.map(c=>`<div class="inline" style="gap:8px;flex-wrap:wrap"><b class="grow">${esc(c.name||"Bez jména")}</b><span class="mono small">XP ${xpAvail(c)} · Humanity ${c.trk.hum}</span><button class="btn sm" data-act="open" data-id="${esc(c.id)}" data-go="sheet">List</button><button class="btn sm" data-act="open" data-id="${esc(c.id)}" data-go="play">Hrát</button>${UI.confirm==="leave:"+c.id?`<span class="confirm">Opravdu odejít z kroniky? Postava ti zůstane. <button class="btn sm pri" data-act="chLeave" data-id="${esc(c.id)}">Odejít</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn sm ghost" data-act="askCh" data-k="leave:${esc(c.id)}">Odejít z kroniky</button>`}</div>`).join("")}</div>`:`<p class="small muted">V této kronice zatím nemáš žádnou postavu.</p>`}
      ${pend.length?`<p class="small" style="margin-top:8px">Čeká na schválení: ${pend.map(c=>esc(c.name||"Bez jména")).join(", ")}</p>`:""}
      <div style="margin-top:10px">${chReqBox(m)}</div></div>${soon}</section>`}
  const sel=D.chars.filter(x=>CH.sel[x.id]).length,own=myFree();
  const reqs=D.requests.length?D.requests.map(r=>`<div class="inline" style="gap:8px;flex-wrap:wrap;padding:6px 0;border-bottom:1px solid var(--line,rgba(127,127,127,.2))"><span class="grow">${r.kind==="join"?`<b>Žádost o vstup do kroniky</b> <span class="chip">hráč</span>${r.msg?`<br><span class="small" style="white-space:pre-wrap">„${esc(r.msg)}“</span>`:""}`:`<b>${esc(r.name||"Bez jména")}</b> <span class="small muted">${esc([r.clan,r.concept].filter(Boolean).join(" · "))}</span>`}<br><span class="small">hráč: ${esc(r.who||"—")} · ${r.at?new Date(r.at).toLocaleString("cs-CZ"):""}</span></span><button class="btn sm pri" data-act="chApprove" data-id="${esc(r.id)}">Schválit</button><button class="btn sm" data-act="chReject" data-id="${esc(r.id)}">Zamítnout</button></div>`).join(""):`<p class="small muted">Žádné nové přihlášky.</p>`;
  const rows=D.chars.map(s=>`<tr><td><input type="checkbox" data-act="chSel" data-id="${esc(s.id)}"${CH.sel[s.id]?" checked":""} aria-label="Vybrat"></td><td><b>${esc(s.name||"Bez jména")}</b><br><span class="small muted">${esc([s.clan,s.pred].filter(Boolean).join(" · "))}</span></td><td>${typeof chWhoCell==="function"?chWhoCell(s):esc(s.uid===chMe()?"ty":s.who||"—")}</td><td class="mono">${esc(s.xp??"")}</td><td class="mono">${esc(s.hum??"")}</td>
    <td style="text-align:right;white-space:nowrap"><button class="btn sm" data-act="chOpenChar" data-id="${esc(s.id)}">Otevřít / upravit</button> ${UI.confirm==="kick:"+s.id?`<span class="confirm">Vyřadit? Postava zůstane hráči. <button class="btn sm pri" data-act="chKick" data-id="${esc(s.id)}">Vyřadit</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn sm ghost" data-act="askCh" data-k="kick:${esc(s.id)}">Vyřadit</button>`}</td></tr>`).join("");
  return `<section class="sec">${head}${nav}
   <div class="card" style="margin-bottom:12px"><div class="card-h"><span class="label">Přihlášky</span>${D.requests.length?`<span class="chip warnchip">${D.requests.length}</span>`:""}</div>${reqs}</div>
   <div class="card" style="margin-bottom:12px"><div class="card-h"><span class="label">Postavy v kronice</span><span class="small muted" style="margin-left:auto">${D.chars.length} ${plural(D.chars.length,"postava","postavy","postav")} · ${D.members.length} ${plural(D.members.length,"hráč","hráči","hráčů")}</span></div>
    ${D.chars.length?`<div style="overflow-x:auto"><table class="chtable"><thead><tr><th><input type="checkbox" data-act="chSelAll"${sel===D.chars.length?" checked":""} aria-label="Vybrat vše"></th><th>Postava</th><th>Hráč</th><th>XP</th><th>Humanity</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="inline" style="gap:8px;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid var(--line,rgba(127,127,127,.2))"><b>XP vybraným (${sel})</b><input type="number" id="chXpAmt" value="1" step="1" style="width:80px" aria-label="Počet XP"><input type="text" id="chXpNote" placeholder="Za co (např. Sezení 12. 12.)" style="flex:1;min-width:200px" aria-label="Poznámka"><button class="btn pri" data-act="chXp"${UI.busy?" disabled":""}>${UI.busy?"Přidávám…":"Přidat XP"}</button></div>
    <p class="small muted" style="margin:6px 0 0">Záporné číslo XP odebere. Zápis se objeví hráči v Deníku a XP.</p>`:`<p class="small muted">Zatím tu není žádná postava. Pošli hráčům adresu aplikace – v záložce Kroniky se přihlásí a ty přihlášku schválíš.</p>`}
    ${own.length?`<div class="inline" style="gap:8px;flex-wrap:wrap;margin-top:12px"><span class="small">Přidat vlastní postavu:</span><select id="chOwnSel" aria-label="Moje postava">${own.map(c=>`<option value="${esc(c.id)}">${esc(c.name||"Bez jména")}</option>`).join("")}</select><button class="btn sm" data-act="chAddOwn">Přidat</button></div>`:""}</div>
   ${typeof chNoCharHtml==="function"?chNoCharHtml():""}
   <details class="card" id="chSetD" style="margin-bottom:12px"><summary style="cursor:pointer"><b>Nastavení kroniky</b></summary>
    <label class="field" style="margin-top:10px"><span class="label">Název</span><input type="text" id="chMName" maxlength="60" value="${esc(m.name||"")}"></label>
    <label class="field" style="margin-top:8px"><span class="label">Jméno Vypravěče (jak ho uvidí hráči)</span><input type="text" id="chMStName" maxlength="40" value="${esc(m.stName||"")}" placeholder="např. Mary"></label>
    <label class="field" style="margin-top:8px"><span class="label">Popis pro hráče</span><textarea id="chMDesc" rows="3" maxlength="1500">${esc(m.desc||"")}</textarea></label>
    <label style="display:flex;gap:10px;margin-top:10px;cursor:pointer"><input type="checkbox" id="chMOpen"${m.open!==false?" checked":""}><span><b>Přijímat přihlášky</b><br><span class="small muted">Vypnuto = kroniku hráči vidí, ale nemohou se přihlásit.</span></span></label>
    <label style="display:flex;gap:10px;margin-top:10px;cursor:pointer"><input type="checkbox" id="chMExtra"${m.table?.extraAdv?" checked":""}><span><b>Výhody navíc za Flaws navíc (1 : 1)</b><br><span class="small muted">Pravidlo stolu pro postavy v této kronice.</span></span></label>
    ${npcCfgBox(m)}
    <div class="inline" style="margin-top:12px;gap:8px;flex-wrap:wrap"><button class="btn pri" data-act="chSaveMeta">Uložit nastavení</button><span style="margin-left:auto">${UI.confirm==="chdel"?`<span class="confirm">Smazat kroniku „${esc(m.name)}“? Postavy zůstanou hráčům, jen budou mimo kroniku. <button class="btn sm pri" data-act="chDelete">Smazat</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn ghost" data-act="askCh" data-k="chdel">Smazat kroniku…</button>`}</span></div></details>
   ${soon}</section>`}

Object.assign(A,{
  chRefresh:()=>chLoadList(),chOpen:t=>chOpen(t.dataset.id),chBack:()=>{chUnlive();CH.open=null;CH.d=null;UI.confirm=null;render();if(!LIVE.list)chLoadList()},chReload:()=>{CH.retried=false;chOpen(CH.open)},
  chReqFor:t=>{CH.reqFor=t.dataset.id||null;render()},chRequest:t=>{const v=document.getElementById("chReqSel")?.value;if(v)chRequest(t.dataset.id,v)},
  chCancelReq:t=>chCancelReq(t.dataset.id),chLeave:t=>chLeave(t.dataset.id),askCh:t=>{UI.confirm=t.dataset.k;render()},
  chApprove:t=>chApprove(t.dataset.id),chReject:t=>chReject(t.dataset.id),chKick:t=>chKick(t.dataset.id),chOpenChar:t=>chOpenChar(t.dataset.id),
  chSel:t=>{CH.sel[t.dataset.id]=!!t.checked;render()},chSelAll:t=>{(CH.d?.chars||[]).forEach(x=>CH.sel[x.id]=!!t.checked);render()},
  chXp:()=>chXp(),chAddOwn:()=>chAddOwn(),chCreate:()=>chCreate(),chSaveMeta:()=>chSaveMeta(),chDelete:()=>chDelete()});
