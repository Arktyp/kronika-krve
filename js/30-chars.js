/* ===================== SPRÁVA POSTAV: archiv, admin, přetvoření ===================== */
const RB={ask:null};

/* ---------- archiv u hráče ---------- */
{const _v=vChars;vChars=function(){const all=S.order,arch=all.filter(i=>S.chars[i]&&S.chars[i].archived);let h;
  S.order=all.filter(i=>!arch.includes(i));try{h=_v()}finally{S.order=all}
  h=h.replace(/<button class="btn sm ghost" data-act="askDel" data-id="([^"]+)">Smazat<\/button>/g,`<button class="btn sm ghost" data-act="charArch" data-id="$1" title="Schovat postavu do archivu – nic se nesmaže">Do archivu</button>$&`);
  if(!arch.length)return h;
  const card=id=>{const c=S.chars[id],conf=UI.confirm===id;return `<div class="archrow"><span class="grow"><b>${esc(c.name||"Bez jména")}</b> <span class="small muted">${esc([c.clan,c.concept].filter(Boolean).join(" · "))}</span> ${chChip(c)}</span>
    ${conf?`<span class="confirm">Smazat natrvalo? <button class="btn sm pri" data-act="delChar" data-id="${esc(id)}">Smazat</button><button class="btn sm" data-act="cancel">Ne</button></span>`:
    `<button class="btn sm" data-act="charUnarch" data-id="${esc(id)}">Vrátit z archivu</button><button class="btn sm ghost" data-act="open" data-id="${esc(id)}" data-go="sheet">Prohlédnout</button><button class="btn sm ghost" data-act="askDel" data-id="${esc(id)}">Smazat</button>`}</div>`};
  return h+`<details class="card archbox" style="margin-top:16px"${UI.archOpen?" open":""}><summary style="cursor:pointer"><b>Archiv</b> <span class="small muted">(${arch.length} ${plural(arch.length,"postava","postavy","postav")})</span></summary>
    <p class="small muted" style="margin:6px 0 8px">Postavy, se kterými už nehraješ. Nic se nesmazalo – kdykoli je vrátíš zpět.</p>${arch.map(card).join("")}</details>`}}

/* ---------- přetvoření postavy ---------- */
function rbRevert(c){const by={};
  (c.xp||[]).forEach(x=>{if((+x.amt||0)<0&&x.key)(by[x.key]=by[x.key]||[]).push(x)});
  const dropSpec=(s,t)=>{if(!s||!t)return;const a=String(s.spec||"").split(",").map(y=>y.trim()).filter(Boolean),i=a.lastIndexOf(t.trim());if(i>=0)a.splice(i,1);s.spec=a.join(", ")};
  for(const k in by){const L=by[k],min=Math.min(...L.map(x=>+x.lvl||0));let m;
    if(m=k.match(/^attr:(\w+)$/)){if(c.attrs[m[1]]!=null)c.attrs[m[1]]=Math.max(0,Math.min(+c.attrs[m[1]]||0,min-1))}
    else if(m=k.match(/^skill:(\w+)$/)){const s=c.skills[m[1]];if(s)s.v=Math.max(0,Math.min(+s.v||0,min-1))}
    else if(m=k.match(/^disc:(.+)$/)){const d=(c.disc||[]).find(x=>x.id===m[1]);if(d)d.v=Math.max(0,Math.min(+d.v||0,min-1))}
    else if(m=k.match(/^adv:(.+)$/)){const a=(c.adv||[]).find(x=>x.id===m[1]);if(a)a.v=Math.max(0,Math.min(+a.v||0,min-1))}
    else if(m=k.match(/^spec:(\w+)$/)){L.forEach(x=>dropSpec(c.skills[m[1]],(String(x.note||"").match(/\(([^()]*)\)\s*$/)||[])[1]))}
    else if(m=k.match(/^rit:(.+)$/)){const [a,...rest]=m[1].split(":"),nm=rest.join(":");(c.disc||[]).forEach(d=>{d.custom=(d.custom||[]).filter(r=>r.id!==a);if(d.id===a&&nm)d.rituals=(d.rituals||[]).filter(r=>(r&&r.name||r)!==nm)})}}
  c.disc=(c.disc||[]).filter(d=>(+d.v||0)>0);c.adv=(c.adv||[]).filter(a=>(+a.v||0)>0);return c}
const rbIsStart=x=>/^Startovní XP/.test(String(x&&x.note||""));
function rbDraftFrom(c0){const c=fixChar(clone(c0));ensurePredGrant(c);const origAdv=clone(c.adv||[]);rbRevert(c);
  const g=c.predGrant||null,pr=libFind("predators",c.predator);
  const w={predPick:{},predSplit:{},predSpecText:{},known:{},rit:{},seen:Object.fromEntries(WSTEPS.map(x=>[x[0],true]))};
  const st=(c0.xp||[]).find(rbIsStart);
  if(st){const en=(String(st.note).match(/\(([^)]+)\)/)||[])[1];const k=Object.keys(AGES).find(k=>AGES[k].en===en);if(k)w.age=k;w.xp=+st.amt||0}
  else{const k=Object.keys(AGES).find(k=>AGES[k].gen===c.generation);if(k)w.age=k;w.xp=0}
  // disciplíny: tečka z predátora pryč, zbytek = ●● a ●
  const pd=g&&g.disc||"";w.predDisc=pd;
  const dv=(c.disc||[]).map(d=>({n:d.name,v:(+d.v||0)-(pd&&lc(d.name)===lc(pd)?1:0)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v);
  if(dv[0]&&dv[0].v>=2){w.d2=dv[0].n;if(dv[1])w.d1=dv[1].n}else if(dv[0]){w.d1=dv[0].n;if(dv[1])w.d2=dv[1].n}
  (c.disc||[]).forEach(d=>{w.known[d.name]=(d.known||[]).slice(0,+d.v||0);const r=(d.rituals||[])[0];if(r)w.rit[d.name]=r});
  // specializace z predátora
  if(g&&Array.isArray(g.spec)&&g.spec[0]){const [sk,txt]=g.spec,s=c.skills[sk];
    if(s&&txt){const a=String(s.spec||"").split(",").map(y=>y.trim()).filter(Boolean),i=a.lastIndexOf(String(txt).trim());if(i>=0)a.splice(i,1);s.spec=a.join(", ")}
    const i=pr?(pr.specs||[]).findIndex(x=>x[0]===sk):-1;if(i>=0){w.predSpec=i;w.predSpecText[i]=txt}else{w.predSpec="other";w.predSkill=sk;w.predSpecFree=txt||""}}
  // výhody: část z predátora se znovu vybere v kroku predátora
  c.adv=(c.adv||[]).map(a=>{if(a.fromPred==null)return a;const own=(+a.v||0)-(+a.fromPred||0);if(own<=0)return null;
    const n={...a,v:own,note:String(a.note||"").replace(/^z predátora( · )?/,"")};delete n.fromPred;return n}).filter(Boolean);
  if(pr){const ga=(g&&g.adv)||[];(pr.gain||[]).forEach((sl,i)=>{
    if(sl.split){const sp={};sl.among.forEach(([n])=>{const f=ga.find(x=>lc(x.name)===lc(n));if(f)sp[n]=f.v});w.predSplit[i]=sp}
    else if(sl.length>1){const ix=sl.findIndex(o=>ga.some(x=>lc(x.name)===lc(o.n)));if(ix>=0)w.predPick[i]=ix}})}
  // přesvědčení a ukotvení
  const tl=String(c.touchstones||"").split("\n").map(s=>s.trim()).filter(Boolean),cl=String(c.convictions||"").split("\n").map(s=>s.trim()).filter(Boolean),used=new Set(),convs=[];
  tl.forEach(t=>{const i=t.indexOf(" – ");let tt=t,cc="";if(i>0){tt=t.slice(0,i);cc=t.slice(i+3)}if(cc)used.add(cc);convs.push({c:cc,t:tt})});
  cl.forEach(x=>{if(!used.has(x))convs.push({c:x,t:""})});w.convs=convs.length?convs:[{c:"",t:""}];
  const counts=cnt(SKILL_LIST.map(([k])=>+(c.skills[k]&&c.skills[k].v)||0));w.dist=Object.keys(SKILL_DIST).find(k=>needEq(SKILL_DIST[k].need,counts))||"balanced";
  c.disc=[];c.xp=[];c.xpMode=false;c.example=false;delete c.rb;delete c.archived;
  return {D:fixDraft({step:WSTEPS.length-1,c,wz:w}),origAdv}}
function rbStart(c,peek){if(!c)return;const old=S.draft,saved=old&&old.wz&&old.wz.rebuild?old.wz.rebuild.saved:(old?clone(old):null);
  const {D,origAdv}=rbDraftFrom(c);
  D.wz.rebuild={id:c.id,name:c.name||"",gains:clone((c.xp||[]).filter(x=>(+x.amt||0)>0&&!rbIsStart(x))),spent:xpSpent(c),chron:c.chron||null,chronReq:c.chronReq||null,saved,peek:peek||null,arch:!!c.archived};
  S.draft=D;
  try{const fin=wzFinalAdv(),K=detKeys(fin);D.wz.det={};fin.forEach((a,i)=>{const o=origAdv.find(x=>lc(x.name)===lc(a.name)&&x.kind===a.kind);if(o&&o.det&&Object.keys(o.det).length)D.wz.det[K[i]]=clone(o.det)})}catch(e){}
  RB.ask=null;UI.pick.open=false;UI.tab="wiz";wzSave();render();window.scrollTo(0,0)}
function rbCancel(){const rb=S.draft&&S.draft.wz&&S.draft.wz.rebuild;if(!rb)return;S.draft=rb.saved||null;wzSave();
  if(rb.peek){UI.tab="chars";toast("Přetvoření zrušeno – postava hráče zůstala beze změny")}else{if(S.chars[rb.id])S.cur=rb.id;UI.tab=S.chars[rb.id]?"log":"chars";toast("Přetvoření zrušeno – postava zůstala beze změny")}
  render()}
{const _f=wzFinish;wzFinish=function(){const D=S.draft,rb=D&&D.wz&&D.wz.rebuild;if(!rb)return _f.apply(this,arguments);
  const prevCur=S.cur,before=new Set(S.order);_f.apply(this,arguments);
  const tmp=S.order.find(i=>!before.has(i));const n=tmp&&S.chars[tmp];if(!n)return;
  delete S.chars[tmp];S.order=S.order.filter(x=>x!==tmp);dirty.delete("c_"+tmp);delete S.stamps["c_"+tmp];
  n.id=rb.id;n.xp=(n.xp||[]).concat(clone(rb.gains||[]));
  n.xp.push({id:uid(),date:today(),amt:0,note:`Postava přetvořena${rb.peek?" Vypravěčem":""} – vráceno ${rb.spent||0} XP`,key:"note",lvl:0});
  n.chron=rb.chron;n.chronReq=rb.chronReq;n.rb=null;if(rb.arch)n.archived=true;
  S.draft=rb.saved||null;touch("draft");
  if(rb.peek){S.cur=prevCur&&S.chars[prevCur]?prevCur:(S.order[0]||null);rbPeekSave(n,rb.peek);return}
  S.chars[n.id]=n;if(!S.order.includes(n.id))S.order.push(n.id);S.cur=n.id;S.pulled=S.pulled||{};S.pulled["c_"+n.id]=Date.now();touch("c_"+n.id);
  if(cloud&&cloud.col){cloud.col.doc("c_"+n.id).set({rb:null},{merge:true}).catch(()=>{});if(n.chron)cloud.db.doc(`chronicles/${n.chron}/chars/c_${n.id}`).set({rb:null,uid:cloud.id},{merge:true}).catch(()=>{})}
  UI.tab="sheet";render();window.scrollTo(0,0);toast(`Postava přetvořena – vráceno ${rb.spent||0} XP`)}}
async function rbPeekSave(n,P){if(!cloud||!cloud.db){toast("Bez účtu nejde postavu hráči uložit");return}
  const ref=cloud.db.doc(`data/users/${P.uid}/c_${n.id}`);
  try{const d=await ref.get();const r=d.exists?d.data():{};n.chron=r.chron||null;n.chronReq=r.chronReq||null;
    const now=Date.now();await ref.set({json:JSON.stringify(n),updated:now,rb:null},{merge:true});
    try{const rr=await cloud.db.doc("roster/"+P.uid).get();if(rr.exists){const b=rr.data();const chars=(b.chars||[]).filter(x=>x.id!==n.id);chars.push(charSum(n));await cloud.db.doc("roster/"+P.uid).set({...b,chars})}}catch(e){}
    if(n.chron)try{await cloud.db.doc(`chronicles/${n.chron}/chars/c_${n.id}`).set({...chSum(P.uid,n,P.who),rb:null},{merge:true})}catch(e){}
    toast(`Přetvořená postava uložena hráči ${P.who||stPName(P.uid)}`);await peekOpen(P.uid,n.id,n,now,n.chron||P.chid,P.who)}
  catch(e){toast("Uložení přetvořené postavy se nepovedlo – zkontroluj pravidla Firestore")}}
async function rbRequest(c,on){if(!c||!c.chron||!cloud||!cloud.col)return;const v=on?"req":null;
  try{await cloud.col.doc("c_"+c.id).set({rb:v},{merge:true});await cloud.db.doc(`chronicles/${c.chron}/chars/c_${c.id}`).set({rb:v,uid:cloud.id},{merge:true}).catch(()=>{});c.rb=v;
    toast(on?"Žádost odeslána Vypravěči":"Žádost zrušena")}catch(e){toast("Žádost se nepodařilo odeslat")}RB.ask=null;render()}
async function rbDecide(docId,ok){const s=(CH.d&&CH.d.chars||[]).find(x=>x.id===docId);if(!s)return;const v=ok?"ok":null;
  try{await cloud.db.doc(`data/users/${s.uid}/c_${s.cid}`).update({rb:v});await cloud.db.doc(`chronicles/${CH.open}/chars/${docId}`).set({rb:v},{merge:true});s.rb=v;
    toast(ok?"Přetvoření povoleno – hráč ho teď může spustit":"Žádost zamítnuta")}catch(e){toast("Nepovedlo se – postava je možná jen v prohlížeči hráče")}render()}
async function rbAllowPeek(){const P=PEEK;if(!P)return;try{await cloud.db.doc(`data/users/${P.uid}/c_${P.c.id}`).update({rb:"ok"});
  const d=await cloud.db.doc(`data/users/${P.uid}/c_${P.c.id}`).get();const ch=d.exists&&d.data().chron;if(ch)await cloud.db.doc(`chronicles/${ch}/chars/c_${P.c.id}`).set({rb:"ok"},{merge:true}).catch(()=>{});
  toast("Hráč si teď může postavu přetvořit sám")}catch(e){toast("Nepovedlo se")}}

function rbModal(){const a=RB.ask;if(!a)return "";const c=a.mode==="peek"?PEEK&&PEEK.c:cur();if(!c)return "";const sp=xpSpent(c),nm=esc(c.name||"Bez jména");
  const peek=a.mode==="peek",req=a.mode==="req";
  const title=peek?`Opravdu přetvořit postavu ${nm}?`:req?"Opravdu chcete přetvořit svou postavu?":"Opravdu chcete přetvořit svou postavu?";
  const lines=[`Postava se otevře v průvodci <b>předvyplněná</b> podle toho, co už má.`,`Všechno, co bylo koupeno za XP, se vrátí zpět a <b>${sp} utracených XP</b> bude znovu k dispozici. Získané XP i deník zůstanou.`,
    `Dokud průvodce nedokončíš, původní postava zůstane beze změny – přetvoření jde zrušit.`];
  if(req)lines.push(`Postava je v kronice <b>${esc(chName(c.chron))}</b>, takže přetvoření musí nejdřív <b>schválit Vypravěč</b>. Teď se mu jen odešle žádost.`);
  if(peek)lines.push(`Po dokončení se přetvořená postava uloží rovnou do účtu hráče <b>${esc(PEEK.who||stPName(PEEK.uid))}</b>.`);
  return `<div class="modal-bg rbmodal" style="z-index:70"><div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="rbT" style="max-width:560px;border:2px solid var(--blood)">
   <h3 id="rbT" style="font-size:1.6rem;margin:0 0 10px;color:var(--blood)">⚠ ${title}</h3>
   <ul class="small" style="margin:0 0 14px;padding-left:20px;line-height:1.55">${lines.map(l=>`<li>${l}</li>`).join("")}</ul>
   <label style="display:flex;gap:10px;align-items:flex-start;cursor:pointer;margin-bottom:14px"><input type="checkbox" id="rbOk" style="margin-top:3px;flex:none"><span><b>Ano, rozumím a chci postavu přetvořit.</b></span></label>
   <div class="inline" style="gap:8px;justify-content:flex-end"><button class="btn" data-act="rbAskNo">Ne, nechat jak je</button><button class="btn pri" id="rbGo" data-act="rbGo" disabled>${req?"Odeslat žádost Vypravěči":"Přetvořit postavu"}</button></div></div></div>`}
document.addEventListener("toggle",e=>{if(e.target.classList&&e.target.classList.contains("archbox"))UI.archOpen=e.target.open},true);
document.addEventListener("change",e=>{if(e.target.id==="rbOk"){const b=document.getElementById("rbGo");if(b)b.disabled=!e.target.checked}});

function rbCard(c){if(!c||PEEK)return "";const inCh=!!c.chron,rb=c.rb||null,sp=xpSpent(c);let body;
  if(!inCh)body=`<button class="btn" data-act="rbAsk" data-m="self">Přetvořit postavu…</button>`;
  else if(rb==="ok")body=`<p class="small" style="margin:0 0 8px"><b>Vypravěč přetvoření povolil.</b></p><button class="btn pri" data-act="rbAsk" data-m="self">Přetvořit teď…</button>`;
  else if(rb==="req")body=`<p class="small" style="margin:0 0 8px">⏳ Žádost o přetvoření čeká na schválení Vypravěčem.</p><button class="btn sm ghost" data-act="rbUnreq">Zrušit žádost</button>`;
  else body=`<button class="btn" data-act="rbAsk" data-m="req">Požádat Vypravěče o přetvoření…</button>`;
  return `<div class="card rbcard" style="margin-top:18px"><span class="label">Přetvořit postavu</span><p class="small muted" style="margin:6px 0 10px">Projdeš postavu znovu v průvodci, předvyplněnou podle toho, co už máš. Utracené XP (${sp}) se vrátí jako neutracené.${inCh?" Postava je v kronice, proto přetvoření musí schválit Vypravěč.":""}</p>${body}</div>`}
{const _l=vLog;vLog=function(){const h=_l.apply(this,arguments),card=rbCard(cur());if(!card)return h;const i=h.lastIndexOf("</section>");return i<0?h+card:h.slice(0,i)+card+h.slice(i)}}
{const _w=vWiz;vWiz=function(){const h=_w.apply(this,arguments),rb=S.draft&&S.draft.wz&&S.draft.wz.rebuild;if(!rb)return h;
  return `<div class="note rbbanner" style="margin-bottom:14px;border-left:4px solid var(--blood)"><div class="inline" style="gap:8px;flex-wrap:wrap"><span class="grow">Přetváříš postavu <b>${esc(rb.name||"Bez jména")}</b>${rb.peek?` hráče <b>${esc(rb.peek.who||stPName(rb.peek.uid))}</b>`:""}. Po dokončení průvodce nahradí původní postavu a vrátí se ${rb.spent||0} utracených XP.</span><button class="btn sm" data-act="rbCancel">Zrušit přetvoření</button></div></div>`+h}}
{const _p=peekBar;peekBar=function(){const h=_p.apply(this,arguments),P=PEEK;if(!P||P.ro||!(typeof WEB!=="undefined"&&WEB.on))return h;
  const add=`<div class="inline small rbpeek" style="gap:8px;flex-wrap:wrap;margin-top:8px"><span class="muted">Přetvoření:</span><button class="btn sm pri" data-act="rbAsk" data-m="peek">🛠 Přetvořit v průvodci…</button><button class="btn sm ghost" data-act="rbAllow">Povolit hráči přetvoření</button></div>`;
  const i=h.lastIndexOf("</div>");return h.slice(0,i)+add+h.slice(i)}}
{const _r=render;render=function(){_r.apply(this,arguments);if(RB.ask){const v=document.getElementById("view");if(v)v.insertAdjacentHTML("beforeend",rbModal())}}}
{const _cw=chWhoCell;chWhoCell=function(s){const h=_cw(s);if(s.rb==="req")return h+`<br><span class="chip warnchip">žádá o přetvoření</span> <button class="btn sm pri" data-act="rbYes" data-id="${esc(s.id)}">Schválit</button><button class="btn sm ghost" data-act="rbNo" data-id="${esc(s.id)}">Zamítnout</button>`;
  if(s.rb==="ok")return h+`<br><span class="chip">přetvoření povoleno</span>`;return h}}

/* ---------- admin: správa postav libovolného hráče ---------- */
async function admCharChron(u){try{const q=await cloud.db.collection("data/users/"+u).get();const o={};
  q.docs.forEach(d=>{if(!d.id.startsWith("c_"))return;const r=d.data()||{};let c={};try{c=JSON.parse(r.json)||{}}catch(e){}
    o[d.id.slice(2)]={chron:r.chron||"",chronReq:r.chronReq||"",rb:r.rb||null,name:c.name||"",clan:c.clan||"",arch:!!c.archived,ex:!!c.example,upd:+r.updated||0}});
  ADM.cc={u,o};render()}catch(e){}}
const admDoc=(u,cid)=>cloud.db.doc(`data/users/${u}/c_${cid}`);
const admUser=u=>(ADM.users||[]).find(y=>y.uid===u)||{uid:u};
async function admGetChar(u,cid){const d=await admDoc(u,cid).get();if(!d.exists)throw new Error("none");const r=d.data();return {r,c:fixChar(JSON.parse(r.json))}}
async function admRoster(u){try{const q=await cloud.db.collection("data/users/"+u).get();const chars=[];
  q.docs.forEach(d=>{if(!d.id.startsWith("c_"))return;try{const c=fixChar(JSON.parse(d.data().json));if(!c.example||isEditedSample(c))chars.push(charSum(c))}catch(e){}});
  const ref=cloud.db.doc("roster/"+u),r=await ref.get();await ref.set({...(r.exists?r.data():{}),chars,updated:Date.now()})}catch(e){}}
const admAfter=async(...us)=>{UI.confirm=null;for(const u of us)await admRoster(u);if(ADM.open)await admCharChron(ADM.open);admLoad();if(ST.players!==null)ST.players=null};
async function admArch(u,cid,on){try{const {c}=await admGetChar(u,cid);if(on)c.archived=true;else delete c.archived;delete c.chron;delete c.chronReq;delete c.rb;
  await admDoc(u,cid).set({json:JSON.stringify(c),updated:Date.now()},{merge:true});toast(on?`${c.name||"Postava"} je v archivu hráče`:`${c.name||"Postava"} vrácena z archivu`)}catch(e){toast("Nepovedlo se – postava je možná jen v prohlížeči hráče")}await admAfter(u)}
async function admDelChar(u,cid,quiet){const {r,c}=await admGetChar(u,cid);
  if(r.chron)await cloud.db.doc(`chronicles/${r.chron}/chars/c_${cid}`).delete().catch(()=>{});
  if(r.chronReq)await cloud.db.doc(`chronicles/${r.chronReq}/requests/c_${cid}`).delete().catch(()=>{});
  await admDoc(u,cid).delete();if(!quiet)toast(`${c.name||"Postava"} smazána z účtu ${admName(admUser(u))}`);return {r,c}}
async function admPut(to,n,note){const T=admUser(to);n.player=admName(T);n.playerUid=to;delete n.chron;delete n.chronReq;delete n.rb;n.example=false;n.xp=n.xp||[];
  if(note)n.xp.push({id:uid(),date:today(),amt:0,note,key:"note",lvl:0});
  await admDoc(to,n.id).set({json:JSON.stringify(n),updated:Date.now(),chron:null,chronReq:null});return n}
async function admCopy(u,cid,mv){const sel=document.getElementById("admTo_"+cid),to=sel&&sel.value;if(!to){toast("Vyber hráče");return}
  try{const {r,c}=await admGetChar(u,cid);const n=clone(c);n.id=mv?cid:uid();const T=admUser(to);
    await admPut(to,n,mv?`Postavu převedl admin od hráče ${admName(admUser(u))}`:`Kopii vytvořil admin z postavy hráče ${admName(admUser(u))}`);
    if(mv){if(r.chronReq)await cloud.db.doc(`chronicles/${r.chronReq}/requests/c_${cid}`).delete().catch(()=>{});await admDoc(u,cid).delete();
      if(r.chron)await chAdminMove(to,n.id,r.chron,admName(T))}
    toast(mv?`${c.name||"Postava"} předána hráči ${admName(T)}${r.chron?" (zůstává v kronice)":""}`:`Kopie postavy ${c.name||""} je u hráče ${admName(T)}`)}
  catch(e){toast("Nepovedlo se – postava je možná jen v prohlížeči hráče")}await admAfter(u,to)}
async function admAdd(u){const sel=document.getElementById("admAdd_"+u),v=sel?sel.value:"";
  try{let n;if(v&&S.chars[v]){n=fixChar(clone(S.chars[v]));n.id=uid()}else{n=newChar("Nová postava");n.id=n.id||uid()}
    await admPut(u,n,v?"Postavu přidal admin (kopie)":"Postavu založil admin");toast(`Postava ${n.name||""} přidána hráči ${admName(admUser(u))}`)}
  catch(e){toast("Přidání se nepovedlo")}await admAfter(u)}
async function admJson(u,file){let list=[];try{const o=JSON.parse(await file.text());
    const arr=Array.isArray(o)?o:Array.isArray(o.chars)?o.chars:o.chars&&typeof o.chars==="object"?Object.values(o.chars):o.c&&o.c.attrs?[o.c]:[o];list=arr.filter(x=>x&&typeof x==="object"&&(x.attrs||x.name))}catch(e){}
  if(!list.length){toast("V souboru jsem nenašel postavu");return}
  try{for(const x of list){const n=fixChar(clone(x));n.id=uid();await admPut(u,n,"Postavu nahrál admin ze souboru")}
    toast(`${list.length} ${plural(list.length,"postava přidána","postavy přidány","postav přidáno")} hráči ${admName(admUser(u))}`)}catch(e){toast("Nahrání se nepovedlo")}await admAfter(u)}
document.addEventListener("change",e=>{const t=e.target;if(t.classList&&t.classList.contains("admjson")&&t.files&&t.files[0]){admJson(t.dataset.u,t.files[0]);t.value=""}});
function admCharsDetail(u){const L=CH.list||[],cc=ADM.cc&&ADM.cc.u===u.uid?ADM.cc:null,cf=UI.confirm;
  const list=cc?Object.keys(cc.o).map(id=>({id,...cc.o[id]})).filter(c=>!c.ex||c.name).sort((a,b)=>(a.arch-b.arch)||(b.upd-a.upd)):(u.chars||[]).map(c=>({id:c.id,name:c.name,clan:c.clan,arch:!!c.arch}));
  const others=(ADM.users||[]).filter(x=>x.uid!==u.uid&&!(x.blocked&&x.blocked.deleted));
  const row=c=>{const curCh=c.chron||"",id=esc(c.id),U=esc(u.uid);
    return `<div class="admch" style="margin:6px 0;padding:6px 0;border-bottom:1px dashed var(--line,rgba(127,127,127,.2))"><div class="inline" style="gap:8px;flex-wrap:wrap"><b class="grow">${esc(c.name||"Bez jména")} <span class="small muted">${esc(c.clan||"")}</span>${c.arch?' <span class="chip">archiv</span>':""}${c.rb==="req"?' <span class="chip warnchip">žádá o přetvoření</span>':""}</b>
      ${cc?`<span class="small">${curCh?"⚜ "+esc(chName(curCh)):c.chronReq?"⏳ "+esc(chName(c.chronReq)):"mimo kroniku"}</span>`:""}
      <button class="btn sm" data-act="admOpenChar" data-u="${U}" data-c="${id}">Otevřít</button><button class="btn sm ghost" data-act="admArch" data-u="${U}" data-c="${id}" data-on="${c.arch?"":"1"}">${c.arch?"Vrátit z archivu":"Do archivu"}</button>
      ${cf==="admdel:"+c.id?`<span class="confirm">Smazat ${esc(c.name||"postavu")} z účtu hráče? Nejde vrátit. <button class="btn sm pri" data-act="admDelChar" data-u="${U}" data-c="${id}">Smazat</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn sm ghost" data-act="askCh" data-k="admdel:${id}">Smazat…</button>`}</div>
      <div class="inline small" style="gap:6px;flex-wrap:wrap;margin-top:4px"><span class="muted">Kronika:</span><select id="admMv_${id}" aria-label="Kronika"><option value="">— mimo kroniku —</option>${L.map(m=>`<option value="${esc(m.id)}"${m.id===curCh?" selected":""}>${esc(m.name)}</option>`).join("")}</select><button class="btn sm" data-act="admMove" data-u="${U}" data-c="${id}">Přesunout</button>
      ${others.length?`<span class="muted" style="margin-left:8px">Hráč:</span><select id="admTo_${id}" aria-label="Komu"><option value="">— vyber hráče —</option>${others.map(x=>`<option value="${esc(x.uid)}">${esc(admName(x))}</option>`).join("")}</select><button class="btn sm" data-act="admCopy" data-u="${U}" data-c="${id}" data-mv="">Kopírovat k hráči</button><button class="btn sm" data-act="admCopy" data-u="${U}" data-c="${id}" data-mv="1">Předat hráči</button>`:""}</div></div>`};
  const mine=S.order.map(i=>S.chars[i]).filter(c=>c&&!c.example);
  const add=`<div class="inline admadd" style="margin-top:10px;gap:8px;flex-wrap:wrap"><b class="small">Přidat postavu:</b><select id="admAdd_${esc(u.uid)}" aria-label="Jakou postavu"><option value="">Prázdná postava</option>${mine.map(c=>`<option value="${esc(c.id)}">Kopie mé postavy: ${esc(c.name||"Bez jména")}</option>`).join("")}</select><button class="btn sm pri" data-act="admAdd" data-u="${esc(u.uid)}">Přidat</button><label class="btn sm ghost" style="cursor:pointer">Nahrát JSON…<input type="file" accept=".json,application/json" hidden class="admjson" data-u="${esc(u.uid)}"></label></div>`;
  return `<div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--line,rgba(127,127,127,.2))">${list.length?list.map(row).join(""):`<p class="small muted">Žádné postavy v účtu.</p>`}${add}
   <p class="small muted" style="margin:8px 0 0"><b>Předat</b> = postava zmizí tomuto hráči a objeví se vybranému (v kronice zůstane). <b>Kopírovat</b> = oba ji budou mít. <b>Archiv</b> = hráč ji uvidí schovanou v Archivu, nic se nesmaže.</p></div>`}

Object.assign(A,{
  charArch:t=>{const c=S.chars[t.dataset.id];if(!c)return;c.archived=true;touch("c_"+c.id);if(S.cur===c.id)S.cur=S.order.find(i=>S.chars[i]&&!S.chars[i].archived)||c.id;UI.archOpen=false;render();toast(`${c.name||"Postava"} je v archivu`)},
  charUnarch:t=>{const c=S.chars[t.dataset.id];if(!c)return;delete c.archived;touch("c_"+c.id);render();toast(`${c.name||"Postava"} vrácena z archivu`)},
  rbAsk:t=>{RB.ask={mode:t.dataset.m};render()},rbAskNo:()=>{RB.ask=null;render()},
  rbGo:()=>{const a=RB.ask;if(!a)return;if(!document.getElementById("rbOk")?.checked)return;
    if(a.mode==="req"){rbRequest(cur(),true);return}
    if(a.mode==="peek"){const P=PEEK;if(!P)return;const c=clone(P.c),pk={uid:P.uid,chid:P.chid||null,who:P.who||""};PEEK=null;RB.ask=null;rbStart(c,pk);return}
    rbStart(cur(),null)},
  rbUnreq:()=>rbRequest(cur(),false),rbCancel:()=>rbCancel(),rbYes:t=>rbDecide(t.dataset.id,true),rbNo:t=>rbDecide(t.dataset.id,false),rbAllow:()=>rbAllowPeek(),
  admArch:t=>admArch(t.dataset.u,t.dataset.c,!!t.dataset.on),
  admDelChar:async t=>{const u=t.dataset.u;try{await admDelChar(u,t.dataset.c)}catch(e){toast("Smazání se nepovedlo")}await admAfter(u)},
  admCopy:t=>admCopy(t.dataset.u,t.dataset.c,!!t.dataset.mv),admAdd:t=>admAdd(t.dataset.u)});

// Administrace → náhled postavy hráče: tlačítko rovnou na přetvoření
{const _v=vST;vST=function(){const h=_v.apply(this,arguments),V=ST.view;if(!V||!V.c||V.draft||V.loading||!(typeof WEB!=="undefined"&&WEB.on))return h;
  const mark='<button class="btn" data-act="stJson">';const i=h.indexOf(mark);if(i<0)return h;
  return h.slice(0,i)+'<button class="btn" data-act="stRebuild" title="Otevře postavu v průvodci, předvyplněnou. Utracené XP se vrátí.">🛠 Přetvořit v průvodci…</button>'+h.slice(i)}}
A.stRebuild=async()=>{const V=ST.view;if(!V||!V.c||V.draft)return;await peekOpen(V.uid,V.cid,V.c,V.updated);if(PEEK){RB.ask={mode:"peek"};render()}};
// Kronika → tabulka postav: přetvoření jedním klikem
A.chRebuild=async t=>{await chOpenChar(t.dataset.id);if(PEEK){RB.ask={mode:"peek"};render()}};
{const _r=render;render=function(){_r.apply(this,arguments);if(UI.tab!=="chron"||!(typeof WEB!=="undefined"&&WEB.on))return;
  document.querySelectorAll('#view td [data-act="chOpenChar"]').forEach(b=>{if(b.nextElementSibling&&b.nextElementSibling.dataset.act==="chRebuild")return;
    b.insertAdjacentHTML("afterend",` <button class="btn sm ghost" data-act="chRebuild" data-id="${esc(b.dataset.id)}" title="Otevře postavu v průvodci, předvyplněnou. Utracené XP se vrátí.">🛠 Přetvořit…</button>`)})}}
