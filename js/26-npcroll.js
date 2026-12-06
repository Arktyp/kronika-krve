/* ================= Hody za NPC v kronice ================= */
/* Rychlý hod (zadáš počet kostek) + volitelné statistiky ve stylu V5 (Physical / Social / Mental, výjimečné hody,
   disciplíny, zdraví, vůle, hlad). Statistiky jde doplnit automaticky z klanu, generace a funkce NPC.
   Vše je v dokumentu npcs (jen Vypravěč), do npcPub se nikdy nedostane. */
UI.nq=UI.nq||{n:5,h:0,d:0,mod:0,hun:true};if(UI.nstOpen===undefined)UI.nstOpen=true;UI.nstHist=UI.nstHist||{};
const NST_CAT={Physical:"phys",Social:"soc",Mental:"ment"};
const NST_CATCZ={phys:["Physical","Fyzické"],soc:["Social","Společenské"],ment:["Mental","Mentální"]};
const NST_DCAT={animalism:"soc",auspex:"ment","blood sorcery":"ment",celerity:"phys",dominate:"soc",fortitude:"phys",obfuscate:"ment",oblivion:"ment",potence:"phys",presence:"soc",protean:"phys","thin-blood alchemy":"ment"};
const NST_TYPES=["mortal","ghoul","neonate","ancilla","elder"];
const NST_ROLE=[ // klíčová slova (bez diakritiky) → výjimečné dovednosti + zvýhodněná kategorie
 [["serif","sheriff","hound","bic","bodyguard","straz","polic","vojak","gang","scourge","bojov","vrah","zabij","bitk","hlidac","ochrank","vyhazov","boxer","zoldn"],["Brawl","Firearms","Melee","Intimidation","Athletics"],"phys"],
 [["princ","prince","senes","harp","keeper","primogen","obchod","zprostred","advok","diplom","politik","manaz","majitel","herec","umel","kurtiz","dvoran","barman","vudce","baron"],["Persuasion","Insight","Etiquette","Subterfuge","Leadership"],"soc"],
 [["hacker","lekar","dokt","vedec","profes","knez","detektiv","novinar","okult","alchym","student","archiv","knihov","ucitel","uredn"],["Investigation","Occult","Technology","Medicine","Academics","Awareness"],"ment"],
 [["zlodej","spion","informator","bezdom","kanal","stin","infiltr","pasak","dealer","kuryr"],["Stealth","Larceny","Streetwise","Awareness","Subterfuge"],"phys"],
 [["samot","autark","lovec","nomad","toulav","myslivec"],["Survival","Animal Ken","Awareness","Athletics","Stealth"],"phys"]];
const NST_CLAN={brujah:["phys",["Brawl","Intimidation"]],gangrel:["phys",["Survival","Animal Ken"]],nosferatu:["phys",["Stealth","Streetwise"]],toreador:["soc",["Performance","Persuasion"]],ventrue:["soc",["Leadership","Finance"]],
 "the ministry":["soc",["Subterfuge","Persuasion"]],lasombra:["soc",["Intimidation","Leadership"]],ravnos:["soc",["Subterfuge","Larceny"]],tremere:["ment",["Occult","Academics"]],malkavian:["ment",["Insight","Awareness"]],
 "banu haqim":["phys",["Melee","Stealth"]],hecata:["ment",["Occult","Medicine"]],tzimisce:["ment",["Medicine","Intimidation"]],salubri:["ment",["Medicine","Insight"]]};
const NST_SK=Object.fromEntries(SKILLS.flatMap(([g,,arr])=>arr.map(s=>[s[1],NST_CAT[g]])));

function nstClan(txt){const t=wNorm(txt||"").trim();if(!t)return null;return (S.lib.clans||[]).find(c=>{const n=wNorm(c.name);return t===n||t.includes(n)||n.includes(t)||(t.length>=5&&n.startsWith(t.slice(0,5)))})||null}
function nstGen(txt){const m=String(txt||"").match(/\d+/);return m?+m[0]:null}
/* automatické doplnění z klanu, generace a funkce */
function nstAuto(E){const cl=nstClan(E.clan),gen=nstGen(E.gen),role=wNorm([E.role,E.nick,E.desc].join(" ")),kin=/camarill|anarch|sabbat|hecata|kainit|upir|ministr/.test(wNorm([E.sect,E.faction].join(" ")));
  let type;const why=[];
  if(gen!=null){type=gen>=12?"neonate":gen>=10?"ancilla":"elder";why.push(`generace ${gen}`)}
  else if(/ghul|ghoul|sluzeb|ridic|bodyguard|hospod/.test(role)&&!cl){type="ghoul";why.push("funkce ghúla")}
  else if(cl||kin){type=/princ|prince|primogen|starsi|elder|metuzal/.test(role)?"elder":/senes|keeper|harp|serif|sheriff|baron|biskup|regent/.test(role)?"ancilla":"neonate";why.push(cl?`klan ${cl.name}`:"sekta / frakce")}
  else{type="mortal";why.push("bez klanu a generace → smrtelník")}
  if(cl&&gen!=null)why.push(`klan ${cl.name}`);
  const T0=NPC_TYPES[type],mid=a=>Math.round((a[0]+a[1])/2);let b=mid(T0.base);const st={type,phys:b,soc:b,ment:b,exc:[],disc:[],hp:mid(T0.hp),wp:mid(T0.wp),hunger:["mortal","ghoul"].includes(type)?0:2,bp:mid(T0.bp)};
  if(gen!=null&&type!=="mortal"&&type!=="ghoul")st.bp=gen>=14?0:gen>=12?1:gen>=10?2:gen>=8?3:gen>=6?4:5;
  const rl=NST_ROLE.find(([ks])=>ks.some(k=>role.includes(k))),cb=cl&&NST_CLAN[wNorm(cl.name)];
  if(rl){st[rl[2]]++;why.push(`funkce „${(E.role||"").trim()||"…"}“`)}else if(cb)st[cb[0]]++;else st.phys++;
  if(cb&&(!rl||rl[2]!==cb[0]))st[cb[0]]++;
  const pool=[...(rl?rl[1]:[]),...(cb?cb[1]:[]),...(type==="mortal"?["Streetwise","Drive","Awareness"]:["Awareness","Intimidation","Stealth"])];
  const uniq=[...new Set(pool)].filter(s=>NST_SK[s]);T0.exc.forEach((bon,i)=>{const s=uniq[i];if(s)st.exc.push({n:s,v:st[NST_SK[s]]+bon})});
  if(T0.disc.length){let ds=cl?clanDiscs(cl):[];if(!ds.length)ds=type==="ghoul"?["Potence","Fortitude"]:["Fortitude","Auspex","Presence"];
    const dots=type==="ghoul"?[1]:T0.disc.slice(0,Math.max(3,ds.length));ds.slice(0,dots.length).forEach((d,i)=>st.disc.push({n:d,v:dots[i]}))}
  return {st,why}}

function nstPool(st,cat){return Math.max(0,+st[cat]||0)}
function nstDiscPool(st,d){const c=NST_DCAT[wNorm(d.n)]||"ment";return {pool:nstPool(st,c)+(+d.v||0),cat:c}}

function npcStatsHtml(E){const st=E.st,Q=UI.nq,kin=st&&!["mortal","ghoul"].includes(st.type),H=UI.nstHist[E.id]||[];
  const rb=(lab,pool,hint)=>`<button class="btn sm nrb" data-act="nstRoll" data-l="${esc(lab)}" data-p="${pool}" title="${esc(hint||lab)}">🎲 ${pool}</button>`;
  const num=(k,v,min=0,max=15)=>`<input type="number" class="nnum" data-nst="${k}" value="${esc(v??"")}" min="${min}" max="${max}" aria-label="${esc(k)}">`;
  const sts=st?`<div class="nst-grid">
    <label class="field"><span class="label">Typ</span><select data-nst="type">${NST_TYPES.map(k=>`<option value="${k}"${st.type===k?" selected":""}>${NPC_TYPES[k].en} · ${NPC_TYPES[k].cz}</option>`).join("")}</select></label>
    ${["phys","soc","ment"].map(k=>`<div class="nst-pool"><span class="label">${T(NST_CATCZ[k][0],NST_CATCZ[k][1])}</span><div class="inline">${num(k,st[k],0,12)}${rb(NST_CATCZ[k][1],st[k])}</div></div>`).join("")}
    <div class="nst-pool"><span class="label">${T("Health","Zdraví")}</span>${num("hp",st.hp,1,20)}</div><div class="nst-pool"><span class="label">${T("Willpower","Vůle")}</span><div class="inline">${num("wp",st.wp,0,15)}${rb("Vůle (Willpower)",st.wp)}</div></div>
    ${kin?`<div class="nst-pool"><span class="label">${T("Hunger","Hlad")}</span>${num("hunger",st.hunger,0,5)}</div><div class="nst-pool"><span class="label">${T("Blood Potency","Síla krve")}</span>${num("bp",st.bp,0,10)}</div>`:""}</div>
   <div class="nst-lists"><div><div class="nst-h">${T("Exceptional pools","Výjimečné hody")}</div>${(st.exc||[]).map((x,i)=>`<div class="nst-row"><input type="text" data-nst="exc.${i}.n" value="${esc(x.n)}" list="nstSkills" placeholder="dovednost"><input type="number" class="nnum" data-nst="exc.${i}.v" value="${esc(x.v)}" min="1" max="15">${rb(x.n||"Výjimečný hod",x.v)}<button class="btn sm ghost" data-act="nstRm" data-k="exc" data-i="${i}" title="Odebrat">✕</button></div>`).join("")}<button class="btn sm ghost" data-act="nstAdd" data-k="exc">+ hod</button></div>
    <div><div class="nst-h">${T("Disciplines","Disciplíny")} <span class="small muted">(hod = kategorie + tečky)</span></div>${(st.disc||[]).map((x,i)=>{const dp=nstDiscPool(st,x);return `<div class="nst-row"><input type="text" data-nst="disc.${i}.n" value="${esc(x.n)}" list="nstDiscs" placeholder="disciplína"><input type="number" class="nnum" data-nst="disc.${i}.v" value="${esc(x.v)}" min="0" max="10">${rb(`${x.n} (${NST_CATCZ[dp.cat][1]} + ${x.v})`,dp.pool)}<button class="btn sm ghost" data-act="nstRm" data-k="disc" data-i="${i}" title="Odebrat">✕</button></div>`}).join("")}<button class="btn sm ghost" data-act="nstAdd" data-k="disc">+ disciplína</button></div></div>
   <datalist id="nstSkills">${Object.keys(NST_SK).map(s=>`<option value="${esc(s)}">`).join("")}</datalist><datalist id="nstDiscs">${(S.lib.disciplines||[]).map(d=>`<option value="${esc(d.name)}">`).join("")}</datalist>`
   :`<p class="small muted" style="margin:8px 0">NPC zatím nemá statistiky. Stačí ti rychlý hod výše, nebo je nech doplnit – vezmou se z klanu, generace a funkce, které máš vyplněné nahoře. Pak je můžeš libovolně upravit.</p>`;
  return `<details class="card nst-card" id="npcStD"${UI.nstOpen?" open":""}><summary style="cursor:pointer"><b>🎲 Hody a statistiky</b> <span class="small muted">– jen pro Vypravěče, hráči je nikdy neuvidí</span></summary>
   <div class="nq"><span class="label">Rychlý hod</span>
    <div class="inline nq-row"><button class="btn sm ghost" data-act="nqStep" data-d="-1" aria-label="Méně kostek">−</button><input type="number" id="nqN" class="nnum big" value="${Q.n}" min="1" max="30" aria-label="Počet kostek"><button class="btn sm ghost" data-act="nqStep" data-d="1" aria-label="Více kostek">+</button><span class="small">kostek</span>
     <label class="inline small">z toho hladových <input type="number" id="nqH" class="nnum" value="${Q.h}" min="0" max="5"></label><button class="btn pri" data-act="nqRoll">Hodit</button></div></div>
   <div class="inline nq-opts small"><label class="inline">Obtížnost <input type="number" id="nqD" class="nnum" value="${Q.d}" min="0" max="15"></label><span class="muted">0 = bez obtížnosti, jen počet úspěchů</span>
    <label class="inline">Postih / bonus <input type="number" id="nqM" class="nnum" value="${Q.mod}" min="-10" max="10"></label>${st&&kin?`<label class="inline"><input type="checkbox" id="nqHun"${Q.hun?" checked":""}> hladové kostky podle Hladu NPC</label>`:""}</div>
   <div class="nst-top"><span class="nst-h" style="margin:0">Statistiky</span><button class="btn sm" data-act="nstAuto" title="Doplní typ, hody, disciplíny, zdraví a vůli podle klanu, generace a funkce">✨ ${st?"Přepočítat automaticky":"Doplnit automaticky"}</button>${st?`<button class="btn sm ghost danger" data-act="nstClear">${UI.confirm==="nst:"+E.id?"Opravdu smazat?":"Smazat statistiky"}</button>`:`<button class="btn sm ghost" data-act="nstBlank">Vyplnit ručně</button>`}</div>
   ${UI.nstWhy&&UI.nstWhy.id===E.id?`<p class="small muted" style="margin:4px 0 0">Podle: ${esc(UI.nstWhy.t)}. Hodnoty jsou průměr pro daný typ – uprav podle sebe.</p>`:""}
   ${sts}
   ${H.length?`<div class="nst-hist"><div class="nst-h">Poslední hody</div>${H.map(h=>`<div class="small"><span class="muted mono">${esc(h.t)}</span> ${esc(h.l)} – <b>${esc(h.r)}</b></div>`).join("")}</div>`:""}</details>`}

function nstDoRoll(label,pool){const E=NPCED.data;if(!E)return;const Q=UI.nq,st=E.st;pool=Math.max(1,(+pool||0)+(+Q.mod||0));
  const hd=Math.min(pool,(st&&!["mortal","ghoul"].includes(st.type)&&Q.hun)?(+st.hunger||0):0);
  const dice=Array.from({length:pool},(_,i)=>({v:d10(),h:i>=pool-hd})).sort((a,b)=>(a.h-b.h)||(b.v-a.v));nstShow(E,label+(Q.mod?` ${Q.mod>0?"+":""}${Q.mod}`:""),dice)}
function nstShow(E,label,dice){const diff=+UI.nq.d||0,ev=evalRoll(dice,diff);
  const H=UI.nstHist[E.id]=UI.nstHist[E.id]||[];H.unshift({t:stamp().slice(-5),l:label,r:`${ev.total} ${plural(ev.total,"úspěch","úspěchy","úspěchů")}${ev.v.length?" · "+ev.v.map(v=>v[1]).join(", "):""}`});if(H.length>6)H.length=6;
  const was=DICE.on;diceShow({label,dice,diff,kind:"roll"},E.name||"NPC");if(!was){toast(`${E.name||"NPC"}: ${H[0].r}`)}render()}
function nstSet(path,val){const E=NPCED.data;if(!E||!E.st)return;const p=path.split(".");let o=E.st;for(let i=0;i<p.length-1;i++)o=o[p[i]];const k=p[p.length-1];
  o[k]=(k==="n"||k==="type")?val:Math.max(0,parseInt(val,10)||0);npcTouch()}
document.addEventListener("input",e=>{const t=e.target;if(t.dataset&&t.dataset.nst){nstSet(t.dataset.nst,t.value);return}
  const Q=UI.nq;if(t.id==="nqN")Q.n=Math.max(1,Math.min(30,+t.value||1));else if(t.id==="nqH")Q.h=Math.max(0,Math.min(5,+t.value||0));else if(t.id==="nqD")Q.d=Math.max(0,+t.value||0);else if(t.id==="nqM")Q.mod=+t.value||0});
document.addEventListener("change",e=>{const t=e.target;if(t.id==="nqHun")UI.nq.hun=t.checked;
  if(t.dataset&&t.dataset.nst==="type"){render()}else if(t.dataset&&t.dataset.nst&&/^(phys|soc|ment|wp|hunger)$|^(disc\.\d+\.[nv]|exc\.\d+\.[nv])$/.test(t.dataset.nst))render()});
document.addEventListener("toggle",e=>{if(e.target.id==="npcStD")UI.nstOpen=e.target.open},true);
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&["nqN","nqH","nqD","nqM"].includes(e.target.id)){e.preventDefault();A.nqRoll()}});
Object.assign(A,{
  nqStep:t=>{UI.nq.n=Math.max(1,Math.min(30,UI.nq.n+(+t.dataset.d)));const i=document.getElementById("nqN");if(i)i.value=UI.nq.n},
  nqRoll:()=>{const E=NPCED.data;if(!E)return;const Q=UI.nq,pool=Math.max(1,Q.n+(+Q.mod||0)),hd=Math.min(pool,Q.h);
    const dice=Array.from({length:pool},(_,i)=>({v:d10(),h:i>=pool-hd})).sort((a,b)=>(a.h-b.h)||(b.v-a.v));nstShow(E,`Hod ${Q.n} ${plural(Q.n,"kostkou","kostkami","kostkami")}${Q.mod?` ${Q.mod>0?"+":""}${Q.mod}`:""}`,dice)},
  nstRoll:t=>nstDoRoll(t.dataset.l,+t.dataset.p),
  nstAuto:()=>{const E=NPCED.data;if(!E)return;const r=nstAuto(E);E.st=r.st;UI.nstWhy={id:E.id,t:r.why.join(", ")};UI.nstOpen=true;UI.nq.hun=true;npcTouch();render()},
  nstBlank:()=>{const E=NPCED.data;if(!E)return;E.st={type:"neonate",phys:3,soc:3,ment:3,exc:[],disc:[],hp:6,wp:5,hunger:1,bp:1};UI.nstOpen=true;npcTouch();render()},
  nstClear:()=>{const E=NPCED.data;if(!E)return;if(UI.confirm!=="nst:"+E.id){UI.confirm="nst:"+E.id;render();return}UI.confirm=null;delete E.st;UI.nstWhy=null;npcTouch();render()},
  nstAdd:t=>{const E=NPCED.data;if(!E||!E.st)return;const k=t.dataset.k;(E.st[k]=E.st[k]||[]).push(k==="exc"?{n:"",v:(E.st.phys||3)+1}:{n:"",v:1});npcTouch();render()},
  nstRm:t=>{const E=NPCED.data;if(!E||!E.st)return;E.st[t.dataset.k].splice(+t.dataset.i,1);npcTouch();render()}
});

/* ---------- Moje NPC → kronika ---------- */
function npcToChList(){return (CH.list||[]).filter(m=>chCanManage(m))}
function npcToChPanel(n){if(UI.npcToCh!==n.id)return "";
  if(!(typeof WEB!=="undefined"&&WEB.on))return `<div class="note" style="margin:8px 0">Kroniky fungují jen po přihlášení. <button class="btn sm ghost" data-act="npcToChX">Zavřít</button></div>`;
  const ls=npcToChList();if(!ls.length)return `<div class="note" style="margin:8px 0">Nevedeš zatím žádnou kroniku. Založ ji v záložce Kroniky. <button class="btn sm ghost" data-act="npcToChX">Zavřít</button></div>`;
  const sel=UI.npcToChSel&&ls.some(m=>m.id===UI.npcToChSel)?UI.npcToChSel:(CH.open&&ls.some(m=>m.id===CH.open)?CH.open:ls[0].id);UI.npcToChSel=sel;
  return `<div class="card npctoch"><div class="inline" style="gap:8px;flex-wrap:wrap;align-items:flex-end"><label class="field" style="min-width:220px"><span class="label">Do kroniky</span><select id="npcToChSel">${ls.map(m=>`<option value="${esc(m.id)}"${m.id===sel?" selected":""}>${esc(m.name||"Kronika")}</option>`).join("")}</select></label>
   <label class="inline small" style="gap:6px"><input type="checkbox" id="npcToChKeep"${UI.npcToChKeep?" checked":""}> ponechat kopii v Moje NPC</label>
   <button class="btn pri" data-act="npcToChGo" data-id="${n.id}">${UI.npcToChKeep?"Zkopírovat":"Přesunout"}</button><button class="btn ghost" data-act="npcToChX">Zrušit</button></div>
   <p class="small muted" style="margin:6px 0 0">V kronice bude NPC zatím celé skryté. Statistiky, disciplíny a hody se přenesou do „Hody a statistiky“, povaha, motivace a tajemství do poznámek Vypravěče.</p></div>`}
function npcToChBody(n){const notes=[n.pers&&`Povaha: ${n.pers}`,n.motiv&&`Motivace: ${n.motiv}`,n.secret&&`Tajemství: ${n.secret}`,n.hum!=null&&n.type!=="mortal"&&`Humanita: ${n.hum}`,
   (n.disc||[]).some(d=>(d.powers||[]).length)&&`Síly: ${(n.disc||[]).map(d=>`${d.name} – ${(d.powers||[]).map(p=>p.name||p).join(", ")}`).join("; ")}`,n.notes&&`Poznámky: ${n.notes}`].filter(Boolean).join("\n");
  const g=nstGen(n.gen);const now=Date.now();
  return {name:n.name||"",role:n.role||"",clan:n.clan||"",gen:g?g+".":"",desc:n.looks?`Vzhled: ${n.looks}`:"",notes,rev:{},created:now,updated:now,
    st:{type:NST_TYPES.includes(n.type)?n.type:"neonate",phys:+n.phys||0,soc:+n.soc||0,ment:+n.ment||0,exc:(n.exc||[]).map(x=>({n:x.n||"",v:+x.v||0})),disc:(n.disc||[]).map(d=>({n:d.name||"",v:+d.v||0})),hp:+n.health||0,wp:+n.wp||0,hunger:+n.hunger||0,bp:+n.bp||0}}}
document.addEventListener("change",e=>{if(e.target.id==="npcToChSel")UI.npcToChSel=e.target.value;else if(e.target.id==="npcToChKeep"){UI.npcToChKeep=e.target.checked;render()}});
Object.assign(A,{
  npcToCh:t=>{UI.npcToCh=UI.npcToCh===t.dataset.id?null:t.dataset.id;render()},npcToChX:()=>{UI.npcToCh=null;render()},
  npcToChGo:async t=>{const n=S.npcs.find(x=>x.id===t.dataset.id),chid=UI.npcToChSel,m=(CH.list||[]).find(x=>x.id===chid);if(!n||!m)return;
    const id=uid()+uid();try{await cloud.db.doc(`chronicles/${chid}/npcs/${id}`).set(npcToChBody(n))}catch(e){toast("Nepovedlo se uložit do kroniky.");return}
    if(!UI.npcToChKeep){S.npcs=S.npcs.filter(x=>x.id!==n.id);touch("npcs")}UI.npcToCh=null;render();
    toast(`${n.name||"NPC"} ${UI.npcToChKeep?"zkopírováno":"přesunuto"} do kroniky „${m.name||"Kronika"}“`)}
});
