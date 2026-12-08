/* ================= Herní dny ================= */
/* avail/{uid} = {name, days:{"2026-11-02":{s:"y|m|n|d",note}}, updated} – hráč zadává jednou, platí pro všechny jeho kroniky.
   Kronika (dokument chronicles/{id}) nese pole cal = {wd:[1..7], games:{datum:{t,note}}} a roster = [{uid,name,chars}]
   – roster udržuje Vypravěč, aby hráči věděli, kdo další v kronice hraje. */
const CAL={month:null,ch:null,av:{},subs:{},rosterDone:{},pop:null};
const CAL_ST={y:["Ano","Můžu hrát"],m:["M","Možná / komplikace"],n:["X","Nemůžu"],d:["D","Jen Discord"]};
const CAL_CYCLE=["y","m","n","d",""];
const CAL_WD=["Po","Út","St","Čt","Pá","So","Ne"],CAL_WDL=["pondělí","úterý","středa","čtvrtek","pátek","sobota","neděle"];
const CAL_MON=["leden","únor","březen","duben","květen","červen","červenec","srpen","září","říjen","listopad","prosinec"];
const calYmd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const calD=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const calIso=d=>((d.getDay()+6)%7)+1;
const calMe=()=>(typeof WEB!=="undefined"&&WEB.user&&WEB.user.uid)||null;
const calFmt=s=>{const d=calD(s);return `${CAL_WDL[calIso(d)-1]} ${d.getDate()}. ${d.getMonth()+1}.`};

/* české státní svátky */
function calEaster(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da)}
const CAL_HOL={"01-01":"Nový rok · Den obnovy samostatného českého státu","05-01":"Svátek práce","05-08":"Den vítězství","07-05":"Den slovanských věrozvěstů Cyrila a Metoděje","07-06":"Den upálení mistra Jana Husa","09-28":"Den české státnosti","10-28":"Den vzniku samostatného československého státu","11-17":"Den boje za svobodu a demokracii a Mezinárodní den studentstva","12-24":"Štědrý den","12-25":"1. svátek vánoční","12-26":"2. svátek vánoční"};
function calHoliday(s){const k=s.slice(5);if(CAL_HOL[k])return CAL_HOL[k];const y=+s.slice(0,4),e=calEaster(y),fr=new Date(e),mo=new Date(e);fr.setDate(e.getDate()-2);mo.setDate(e.getDate()+1);
  if(s===calYmd(fr))return "Velký pátek";if(s===calYmd(mo))return "Velikonoční pondělí";return null}

/* ---------- kroniky, hráči, data ---------- */
function calMine(){const me=calMe(),L=CH.list||[];if(!me)return [];
  return L.filter(m=>m.st===me||(m.roster||[]).some(r=>r.uid===me)||S.order.some(i=>S.chars[i]?.chron===m.id)).sort((a,b)=>(a.name||"").localeCompare(b.name||"","cs"))}
function calCfg(m){const c=(m&&m.cal)||{};return {wd:Array.isArray(c.wd)&&c.wd.length?c.wd:[1,2,3,4,5],games:c.games||{}}}
const calAv=uid=>CAL.av[uid]||{};
function calPeople(m){const me=calMe(),as=calAv(m.st),out=[{uid:m.st,name:m.stName||as.nick||"Vypravěč",chars:m.stLabel||(as.chars||{})[m.id]||"Vypravěč",st:1}];
  (m.roster||[]).forEach(r=>{if(!r.uid||r.uid===m.st)return;const a=calAv(r.uid);out.push({uid:r.uid,name:(r.alias?r.name:(a.nick||r.name))||"Hráč",chars:r.charLabel||(a.chars||{})[m.id]||(r.chars||[]).join(", ")})});
  if(me&&!out.some(p=>p.uid===me)){const a=calAv(me);out.push({uid:me,name:a.nick||WEB.user.displayName||"Já",chars:(a.chars||{})[m.id]||S.order.map(i=>S.chars[i]).filter(c=>c&&c.chron===m.id).map(c=>c.name).join(", ")})}return out}
async function calRoster(m){const me=calMe();if(m.st!==me||CAL.rosterDone[m.id])return;CAL.rosterDone[m.id]=1;
  try{const [mq,cq]=await Promise.all(["members","chars"].map(x=>cloud.db.collection(`chronicles/${m.id}/${x}`).get()));const chars=cq.docs.map(d=>d.data());
    const roster=mq.docs.map(d=>{const x=d.data();return {uid:d.id,name:(x.alias||x.name||"").trim()||"Hráč",...(x.alias?{alias:1}:{}),chars:chars.filter(c=>c.uid===d.id).map(c=>c.name||"").filter(Boolean),...(x.charLabel?{charLabel:x.charLabel}:{}),...(x.ord!=null?{ord:x.ord}:{})}}).sort((a,b)=>(a.ord??999)-(b.ord??999));
    if(JSON.stringify(roster)!==JSON.stringify(m.roster||[])){await WEB.fs.doc("chronicles/"+m.id).set({roster},{merge:true});m.roster=roster;render()}}catch(e){}}
function calSub(uid){if(!uid||CAL.subs[uid])return;CAL.subs[uid]=WEB.fs.doc("avail/"+uid).onSnapshot(d=>{CAL.av[uid]=d.exists?d.data():{days:{}};if(UI.tab==="cal"&&!CAL.pop)render();else if(UI.tab==="home")0},()=>{CAL.av[uid]=CAL.av[uid]||{days:{}}})}
function calEnsure(){if(!calMe())return;if(!CH.list&&!CH.loading&&typeof chLoadList==="function")chLoadList();const ms=calMine();calSub(calMe());ms.forEach(m=>{calRoster(m);calPeople(m).forEach(p=>calSub(p.uid))})}
const calCell=(uid,s)=>((CAL.av[uid]||{}).days||{})[s]||null;
function calEff(uid,s){const c=calCell(uid,s);if(c)return c;const w=((CAL.av[uid]||{}).week||{})[calIso(calD(s))];return w?{s:w,auto:1}:null}
async function calSaveMine(){const me=calMe(),a=CAL.av[me]||{days:{}};a.name=WEB.user.displayName||(WEB.user.email||"").split("@")[0]||"";a.updated=Date.now();CAL.av[me]=a;
  try{await WEB.fs.doc("avail/"+me).set({name:a.name,days:a.days||{},week:a.week||{},updated:a.updated})}catch(e){toast("Uložení se nepovedlo"+(e.code==="permission-denied"?" – chybí nová pravidla Firestore.":"."))}}
async function calSaveCh(m,cfg){m.cal=cfg;try{await WEB.fs.doc("chronicles/"+m.id).update({cal:cfg})}catch(e){toast("Uložení se nepovedlo.")}render()}

/* příští hra */
function calNext(){const today=calYmd(new Date());let best=null;calMine().forEach(m=>Object.entries(calCfg(m).games).forEach(([d,g])=>{if(d>=today&&(!best||d<best.d||(d===best.d&&(g.t||"")<(best.g.t||""))))best={d,g,m}}));return best}
function calNextTxt(){const n=calNext();return n?`příští hra ${calFmt(n.d)}${n.g.t?" "+n.g.t:""} · ${n.m.name||""}`:""}

/* ---------- pohled ---------- */
function calMonthDays(){const [y,mo]=CAL.month.split("-").map(Number),out=[];const d=new Date(y,mo-1,1);while(d.getMonth()===mo-1){out.push(calYmd(d));d.setDate(d.getDate()+1)}return out}
function calCellHtml(uid,s,mine,others){const c=calEff(uid,s),st=c&&c.s;const elsewhere=mine&&others.length?`<span class="calels" title="Ten den se hraje jinde">🎲 ${others.map(esc).join(", ")}</span>`:"";
  return `<td class="calc${st?" s-"+st:""}${mine?" mine":""}${c&&c.auto?" auto":""}"${mine?` data-act="calPick" data-d="${s}" tabindex="0" role="button" aria-label="${calFmt(s)}: ${st?CAL_ST[st][1]:"nevyplněno"}"`:""} title="${c&&c.note?esc(c.note):c&&c.auto?"podle běžného týdne":""}">${st?CAL_ST[st][0]:mine?'<span class="calempty">·</span>':""}${c&&c.note?`<span class="caln">${esc(c.note)}</span>`:""}${elsewhere}</td>`}
function calGamesElsewhere(s,exceptId){return calMine().filter(m=>m.id!==exceptId&&calCfg(m).games[s]).map(m=>m.name||"kronika")}
function calWeekHtml(){const me=calMe(),a=CAL.av[me]||{},w=a.week||{},open=UI.calWeekOpen!=null?UI.calWeekOpen:!Object.keys(w).length;
  return `<details class="card calweek" id="calWeekD"${open?" open":""}><summary style="cursor:pointer"><b>Můj běžný týden</b> <span class="small muted">– vyplní všechny týdny najednou, jednotlivé dny pak jen upravíš</span></summary>
   <div class="calwk">${CAL_WD.map((d,i)=>{const v=w[i+1]||"";return `<div class="calwkd"><span>${d}</span><div class="calwkopts">${["y","m","n","d",""].map(k=>`<button class="calc s-${k||"none"}${v===k?" on":""}" data-act="calWeek" data-w="${i+1}" data-s="${k}" title="${k?CAL_ST[k][1]:"nevyplněno"}">${k?CAL_ST[k][0]:"–"}</button>`).join("")}</div></div>`}).join("")}</div>
   <div class="calbulk"><span class="small"><b>Hromadně</b> (dovolená, směny…):</span> od <input type="date" id="calB1"> do <input type="date" id="calB2">
    <select id="calBS">${["y","m","n","d"].map(k=>`<option value="${k}">${CAL_ST[k][0]} – ${CAL_ST[k][1]}</option>`).join("")}<option value="">↺ vrátit na běžný týden</option></select>
    <input type="text" id="calBN" placeholder="poznámka (nepovinné)" maxlength="60"><button class="btn sm" data-act="calBulk">Použít</button></div>
   <p class="small muted" style="margin:6px 0 0">Dny z běžného týdne mají v tabulce přerušovaný rámeček. Když jeden den vyplníš ručně, má přednost.</p></details>`}
function vCal(){const me=calMe();
  if(!me)return `<section class="sec"><div class="sec-h"><h2>${T("Game days","Herní dny")}</h2></div><div class="empty">Herní dny fungují po přihlášení.</div></section>`;
  if(!CAL.month){const d=new Date();CAL.month=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`}
  calEnsure();const ms=calMine();if(CAL.ch&&CAL.ch!=="me"&&!ms.some(m=>m.id===CAL.ch))CAL.ch=null;if(!CAL.ch)CAL.ch=CH.open&&ms.some(m=>m.id===CH.open)?CH.open:ms.length===1?ms[0].id:"me";
  const [y,mo]=CAL.month.split("-").map(Number),nx=calNext();
  const head=`<div class="calhead"><div class="inline calnav"><button class="btn sm" data-act="calMon" data-d="-1" aria-label="Předchozí měsíc">‹</button><b class="calmon">${CAL_MON[mo-1]} ${y}</b><button class="btn sm" data-act="calMon" data-d="1" aria-label="Další měsíc">›</button><button class="btn sm ghost" data-act="calMon" data-d="0">Dnes</button></div>
    <div class="pills">${ms.length>1||!ms.length?`<button class="pill" data-act="calCh" data-id="me" aria-pressed="${CAL.ch==="me"}">Moje dny</button>`:""}${ms.map(m=>`<button class="pill" data-act="calCh" data-id="${esc(m.id)}" aria-pressed="${CAL.ch===m.id}">${esc(m.name||"Kronika")}${m.st===me?' <span class="muted small">ST</span>':""}</button>`).join("")}</div>
    <button class="btn sm ghost" data-act="calIcs" title="Stáhne naplánované hry jako soubor pro Google / Outlook / Apple kalendář" style="margin-left:auto">📅 Do kalendáře (.ics)</button></div>
   ${nx?`<div class="nextgame">🎲 Příští hra: <b>${esc(calFmt(nx.d))}${nx.g.t?" v "+esc(nx.g.t):""}</b> · ${esc(nx.m.name||"")}${nx.g.note?` – ${esc(nx.g.note)}`:""}</div>`:""}
   ${calWeekHtml()}
   <div class="callegend small">${Object.entries(CAL_ST).map(([k,[a,b]])=>`<span class="calc s-${k} lg">${a}</span> ${b}`).join(" ")} <span class="calc hol lg"></span> Svátek <span class="calc lg gamechip">🎲</span> Hraje se</div>`;
  let body;
  if(CAL.ch==="me"){const wds=new Set(ms.length?ms.flatMap(m=>calCfg(m).wd):[1,2,3,4,5,6,7]);const days=calMonthDays().filter(s=>wds.has(calIso(calD(s)))||ms.some(m=>calCfg(m).games[s]));
    body=`<p class="small muted" style="margin:4px 0 10px">Klikni do svého sloupce a vyber, jestli můžeš. Platí to pro všechny tvoje kroniky – každý Vypravěč to uvidí u sebe.${ms.length?"":" Zatím nejsi v žádné kronice, ale dny si vyplnit můžeš."}</p>
     <div class="calwrap"><table class="caltab fixed" style="min-width:${180+(ms.length+1)*110}px"><colgroup><col class="cold"><col>${ms.map(()=>"<col>").join("")}</colgroup><thead><tr><th class="cald">Datum</th><th>Já</th>${ms.map(m=>`<th>${esc(m.name||"Kronika")}</th>`).join("")}</tr></thead><tbody>
     ${calRows(days,s=>calCellHtml(me,s,true,[])+ms.map(m=>{const g=calCfg(m).games[s];return `<td class="calg">${g?`<span class="gamechip">🎲 ${esc(g.t||"hraje se")}</span>`:""}</td>`}).join(""))}</tbody></table></div>`}
  else{const m=ms.find(x=>x.id===CAL.ch),cfg=calCfg(m),isST=m.st===me||chCanManage(m),ppl=calPeople(m);
    const days=calMonthDays().filter(s=>cfg.wd.includes(calIso(calD(s)))||cfg.games[s]);
    body=`${isST?`<div class="inline calwd small"><span class="muted">Hrací dny v týdnu:</span>${CAL_WD.map((w,i)=>`<label class="netlg${cfg.wd.includes(i+1)?"":" off"}"><input type="checkbox" data-act="calWd" data-w="${i+1}"${cfg.wd.includes(i+1)?" checked":""}>${w}</label>`).join("")}<span class="muted">· Kliknutím na 🎲 v posledním sloupci naplánuješ hru.</span></div>`:""}
     <div class="calwrap"><table class="caltab fixed" style="min-width:${180+ppl.length*96+120}px"><colgroup><col class="cold">${ppl.map(()=>"<col>").join("")}<col class="cols"></colgroup><thead><tr><th class="cald">Datum</th>${ppl.map(p=>`<th class="${p.uid===me?"me":""}"><b>${esc(p.name)}</b>${isST||p.uid===me?`<button class="calren" data-act="calPerson" data-uid="${esc(p.uid)}" title="Upravit jméno a postavu">✎</button>`:""}${p.chars?`<br><i>${esc(p.chars)}</i>`:""}</th>`).join("")}<th class="calsum">Může</th></tr></thead><tbody>
     ${calRows(days,s=>{const g=cfg.games[s],yes=ppl.filter(p=>(calEff(p.uid,s)||{}).s==="y").length,no=ppl.filter(p=>(calEff(p.uid,s)||{}).s==="n").length;
       return ppl.map(p=>calCellHtml(p.uid,s,p.uid===me,p.uid===me?calGamesElsewhere(s,m.id):[])).join("")+`<td class="calsum${yes===ppl.length?" all":no?" some":""}">${g?`<button class="gamechip${isST?"":" ro"}" ${isST?`data-act="calGame" data-d="${s}"`:"disabled"} title="${esc(g.note||"")}">🎲 ${esc(g.t||"hraje se")}</button>`:isST?`<button class="btn sm ghost calplan" data-act="calGame" data-d="${s}" title="Naplánovat hru">🎲</button>`:""}<span class="small muted">${yes}/${ppl.length}</span></td>`},s=>cfg.games[s])}</tbody></table></div>
     ${m.roster?"":`<p class="small muted">Seznam hráčů doplní Vypravěč, až si otevře Herní dny nebo svou kroniku.</p>`}`}
  return `<section class="sec"><div class="sec-h"><h2>${T("Game days","Herní dny")}</h2><span class="hint">Kdy můžeš hrát a kdy se hraje</span></div>${head}${body}</section>`}
function calRows(days,cells,isGame){const today=calYmd(new Date());let lastW=null;return days.map(s=>{const d=calD(s),w=Math.floor((d.getDate()+((new Date(d.getFullYear(),d.getMonth(),1).getDay()+6)%7)-1)/7),hol=calHoliday(s);
  const sep=lastW!==null&&w!==lastW;lastW=w;const g=isGame&&isGame(s);
  return `<tr class="${sep?"wsep ":""}${s===today?"today ":""}${s<today?"past ":""}${g?"game ":""}${hol?"holr":""}"><th class="cald${hol?" hol":""}" title="${hol?esc(hol):""}">${d.getDate()}. ${d.getMonth()+1}. <span>${CAL_WDL[calIso(d)-1]}</span>${hol?`<em>${esc(hol)}</em>`:""}</th>${cells(s)}</tr>`}).join("")||`<tr><td class="empty" colspan="20">V tomhle měsíci nejsou žádné hrací dny.</td></tr>`}

/* ---------- vyskakovací volba ---------- */
function calPopClose(){const p=document.getElementById("calPop");if(p)p.remove();CAL.pop=null}
function calPopAt(el,html,state){calPopClose();CAL.pop=state;const p=document.createElement("div");p.id="calPop";p.className="calpop";p.innerHTML=html;document.body.appendChild(p);
  const r=el.getBoundingClientRect(),w=p.offsetWidth,h=p.offsetHeight;let x=r.left+r.width/2-w/2,yy=r.bottom+6;x=Math.max(8,Math.min(window.innerWidth-w-8,x));if(yy+h>window.innerHeight-8)yy=r.top-h-6;p.style.left=x+"px";p.style.top=Math.max(8,yy)+"px";
  setTimeout(()=>{const i=p.querySelector("input");if(i&&window.innerWidth>700)i.focus()},30)}
document.addEventListener("pointerdown",e=>{const p=document.getElementById("calPop");if(p&&!p.contains(e.target)&&!e.target.closest("[data-act=calPick],[data-act=calGame]"))calPopClose()},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape")calPopClose();if(e.key==="Enter"&&e.target.id==="calNote")A.calSet({dataset:{s:"__keep"}});if(e.key==="Enter"&&(e.target.id==="calGT"||e.target.id==="calGN"))A.calGameSave()});

/* ---------- .ics ---------- */
function calIcs(){const ev=[];const stamp=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"");
  calMine().forEach(m=>Object.entries(calCfg(m).games).forEach(([d,g])=>{const dd=d.replace(/-/g,"");let st,en;
    if(/^\d{1,2}:\d{2}$/.test(g.t||"")){const [h,mi]=g.t.split(":");st=`DTSTART;TZID=Europe/Prague:${dd}T${h.padStart(2,"0")}${mi}00`;const e=new Date(calD(d));e.setHours(+h+4,+mi);en=`DTEND;TZID=Europe/Prague:${calYmd(e).replace(/-/g,"")}T${String(e.getHours()).padStart(2,"0")}${String(e.getMinutes()).padStart(2,"0")}00`}
    else{const e=calD(d);e.setDate(e.getDate()+1);st=`DTSTART;VALUE=DATE:${dd}`;en=`DTEND;VALUE=DATE:${calYmd(e).replace(/-/g,"")}`}
    const esc2=s=>String(s||"").replace(/[\\;,]/g,m=>"\\"+m).replace(/\n/g,"\\n");
    ev.push(["BEGIN:VEVENT",`UID:${m.id}-${dd}@kronika-krve`,`DTSTAMP:${stamp}`,st,en,`SUMMARY:${esc2("VtM: "+(m.name||"Kronika"))}`,g.note?`DESCRIPTION:${esc2(g.note)}`:"","END:VEVENT"].filter(Boolean).join("\r\n"))}));
  if(!ev.length){toast("Zatím nejsou naplánované žádné hry.");return}
  const txt=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Kronika krve//CS","CALSCALE:GREGORIAN",...ev,"END:VCALENDAR"].join("\r\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"text/calendar"}));a.download="Kronika krve - herni dny.ics";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}

Object.assign(A,{
  calMon:t=>{const d=+t.dataset.d;if(!d){const n=new Date();CAL.month=`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}`}else{const [y,m]=CAL.month.split("-").map(Number),n=new Date(y,m-1+d,1);CAL.month=`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}`}render()},
  calCh:t=>{CAL.ch=t.dataset.id;render()},
  calWd:t=>{const m=(CH.list||[]).find(x=>x.id===CAL.ch);if(!m)return;const c=calCfg(m),w=+t.dataset.w;let wd=c.wd.includes(w)?c.wd.filter(x=>x!==w):[...c.wd,w].sort();if(!wd.length){toast("Aspoň jeden den musí zůstat.");render();return}calSaveCh(m,{wd,games:c.games})},
  calPick:t=>{const s=t.dataset.d,c=calCell(calMe(),s)||{},wk=((CAL.av[calMe()]||{}).week||{})[calIso(calD(s))];
    calPopAt(t,`<div class="small muted" style="margin-bottom:6px">${esc(calFmt(s))}${calHoliday(s)?" · "+esc(calHoliday(s)):""}</div><div class="calopts">${CAL_CYCLE.map(k=>`<button class="calc s-${k||"none"}${(c.s||"")===k?" on":""}" data-act="calSet" data-s="${k}">${k?CAL_ST[k][0]:"↺"}<small>${k?CAL_ST[k][1]:wk?"podle týdne":"nevím"}</small></button>`).join("")}</div>
      <input type="text" id="calNote" value="${esc(c.note||"")}" placeholder="poznámka, např. až od 19:00" maxlength="60" style="width:100%;margin-top:8px"><div class="small muted" style="margin-top:4px">Klikni na stav – uloží se i poznámka.${wk?` Běžně v tento den: <b>${CAL_ST[wk][0]}</b>.`:""}</div>`,{d:s})},
  calSet:t=>{const s=CAL.pop&&CAL.pop.d;if(!s)return;const me=calMe(),a=CAL.av[me]=CAL.av[me]||{days:{}};a.days=a.days||{};const cur=a.days[s]||{};const note=(document.getElementById("calNote")?.value||"").trim();
    const st=t.dataset.s==="__keep"?(cur.s||""):t.dataset.s;if(!st&&!note)delete a.days[s];else a.days[s]={s:st,...(note?{note}:{})};calPopClose();render();calSaveMine()},
  calGame:t=>{const m=(CH.list||[]).find(x=>x.id===CAL.ch);if(!m)return;const s=t.dataset.d,g=calCfg(m).games[s]||{};
    calPopAt(t,`<div style="margin-bottom:6px"><b>${esc(calFmt(s))}</b> <span class="small muted">· ${esc(m.name||"")}</span></div><label class="field"><span class="label">Čas</span><input type="time" id="calGT" value="${esc(g.t||"18:00")}"></label>
      <label class="field" style="margin-top:6px"><span class="label">Poznámka pro hráče</span><input type="text" id="calGN" value="${esc(g.note||"")}" placeholder="např. u Patrika, kapitola 3" maxlength="80"></label>
      <div class="inline" style="gap:6px;margin-top:10px"><button class="btn sm pri" data-act="calGameSave">${calCfg(m).games[s]?"Uložit":"🎲 Hraje se"}</button>${calCfg(m).games[s]?`<button class="btn sm ghost danger" data-act="calGameDel">Zrušit hru</button>`:""}</div>`,{d:s,game:1})},
  calGameSave:()=>{const m=(CH.list||[]).find(x=>x.id===CAL.ch),s=CAL.pop&&CAL.pop.d;if(!m||!s)return;const c=calCfg(m),games={...c.games};const t0=(document.getElementById("calGT")?.value||"").trim(),n=(document.getElementById("calGN")?.value||"").trim();
    games[s]={...(t0?{t:t0}:{}),...(n?{note:n}:{})};calPopClose();calSaveCh(m,{wd:c.wd,games});toast(`Hra naplánovaná: ${calFmt(s)}`)},
  calGameDel:()=>{const m=(CH.list||[]).find(x=>x.id===CAL.ch),s=CAL.pop&&CAL.pop.d;if(!m||!s)return;const c=calCfg(m),games={...c.games};delete games[s];calPopClose();calSaveCh(m,{wd:c.wd,games})},
  calIcs:()=>calIcs(),
  calWeek:t=>{const me=calMe(),a=CAL.av[me]=CAL.av[me]||{days:{}};a.week={...(a.week||{})};const w=t.dataset.w,k=t.dataset.s;if(k)a.week[w]=k;else delete a.week[w];render();calSaveMine()},
  calBulk:()=>{const d1=document.getElementById("calB1").value,d2=document.getElementById("calB2").value||d1,k=document.getElementById("calBS").value,n=(document.getElementById("calBN").value||"").trim();
    if(!d1){toast("Vyber datum „od“.");return}const a=calD(d1<=d2?d1:d2),b=calD(d1<=d2?d2:d1);if((b-a)/864e5>400){toast("Rozsah je moc dlouhý (max. rok).");return}
    const me=calMe(),av=CAL.av[me]=CAL.av[me]||{days:{}};av.days={...(av.days||{})};let cnt=0;for(const x=new Date(a);x<=b;x.setDate(x.getDate()+1)){const s=calYmd(x);if(k)av.days[s]={s:k,...(n?{note:n}:{})};else delete av.days[s];cnt++}
    render();calSaveMine();toast(`${k?"Nastaveno":"Vráceno na běžný týden"}: ${cnt} ${plural(cnt,"den","dny","dní")}`)}
});

/* „Příští hra“ v kronice – nad záložkami kroniky */
{const _n=chNav;chNav=function(m){const h=_n(m);if(!m||!CH.open)return h;const today=calYmd(new Date()),cm=(CH.list||[]).find(x=>x.id===CH.open)||m,gs=Object.entries(calCfg(cm).games).filter(([d])=>d>=today).sort();
  if(!gs.length)return h;const [d,g]=gs[0];return `<div class="nextgame inline" style="gap:8px">🎲 Příští hra: <b>${esc(calFmt(d))}${g.t?" v "+esc(g.t):""}</b>${g.note?` – ${esc(g.note)}`:""}<button class="btn sm ghost" data-act="calOpenCh" style="margin-left:auto">Herní dny</button></div>`+h}}
A.calOpenCh=()=>{CAL.ch=CH.open;A.tab({dataset:{tab:"cal"}})};
/* „Příští hra“ v hlavním menu */
{const _h=vHome;vHome=function(){const h=_h();if(!calMe())return h;calEnsure();const n=calNext();if(!n)return h;
  const b=`<button class="nextgame home" data-act="tab" data-tab="cal">🎲 Příští hra: <b>${esc(calFmt(n.d))}${n.g.t?" v "+esc(n.g.t):""}</b> · ${esc(n.m.name||"")}</button>`;
  const i=h.indexOf('<div class="hubgrid');return i>=0?h.slice(0,i)+b+h.slice(i):b+h}}
document.addEventListener("toggle",e=>{if(e.target.id==="calWeekD")UI.calWeekOpen=e.target.open},true);

/* přejmenování hráče Vypravěčem: pole alias v members/{uid} (hráčovo vlastní name se při přihlášení přepisuje, alias ne) */
async function chRename(chid,uid,name){name=String(name||"").trim().slice(0,40);
  await cloud.db.doc(`chronicles/${chid}/members/${uid}`).set({alias:name},{merge:true});
  const m=(CH.list||[]).find(x=>x.id===chid);if(m&&m.roster){const roster=m.roster.map(r=>r.uid===uid?{...r,name:name||r.name}:r);await WEB.fs.doc("chronicles/"+chid).set({roster},{merge:true});m.roster=roster}
  if(CH.d&&CH.open===chid){(CH.d.members||[]).forEach(x=>{if(x.id===uid)x.alias=name})}CAL.rosterDone[chid]=0;render();toast(name?`Hráč přejmenován na „${name}“`:"Jméno vráceno na původní")}
function chWhoCell(s){const me=chMe();if(s.uid===me)return "ty";const mem=((CH.d&&CH.d.members)||[]).find(x=>x.id===s.uid),nm=(mem&&mem.alias)||s.who||(mem&&mem.name)||"—";
  if(UI.chRen===s.uid)return `<span class="inline" style="gap:4px"><input type="text" id="chRenIn" value="${esc(nm==="—"?"":nm)}" maxlength="40" style="width:130px" aria-label="Jméno hráče"><button class="btn sm pri" data-act="chRenSave" data-uid="${esc(s.uid)}">OK</button><button class="btn sm ghost" data-act="chRenX">×</button></span>`;
  return `${esc(nm)}${mem&&mem.alias&&s.who&&mem.alias!==s.who?` <span class="small muted" title="Jméno účtu">(${esc(s.who)})</span>`:""} <button class="calren" data-act="chRen" data-uid="${esc(s.uid)}" title="Přejmenovat hráče v této kronice">✎</button>`}
Object.assign(A,{
  chRen:t=>{UI.chRen=t.dataset.uid;render();setTimeout(()=>{const i=document.getElementById("chRenIn");if(i){i.focus();i.select()}},30)},
  chRenX:()=>{UI.chRen=null;render()},
  chRenSave:t=>{const v=document.getElementById("chRenIn")?.value||"";UI.chRen=null;chRename(CH.open,t.dataset.uid,v).catch(()=>toast("Přejmenování se nepovedlo."))},
});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="chRenIn"){const b=document.querySelector("[data-act=chRenSave]");if(b)b.click()}});

/* Vypravěč: vlastní jméno, pořadí sloupců, odebrání člena bez postavy */
async function calSetST(chid,name){name=String(name||"").trim().slice(0,40);if(!name){toast("Jméno nesmí být prázdné.");return}
  await WEB.fs.doc("chronicles/"+chid).set({stName:name},{merge:true});const m=(CH.list||[]).find(x=>x.id===chid);if(m)m.stName=name;if(CH.d&&CH.open===chid&&CH.d.meta)CH.d.meta.stName=name;render();toast("Jméno Vypravěče změněno")}
async function calMoveP(chid,uid,d){const m=(CH.list||[]).find(x=>x.id===chid);if(!m||!m.roster)return;const r=m.roster.slice(),i=r.findIndex(x=>x.uid===uid),j=i+d;if(i<0||j<0||j>=r.length)return;
  [r[i],r[j]]=[r[j],r[i]];const roster=r.map((x,k)=>({...x,ord:k}));m.roster=roster;render();
  try{await Promise.all(roster.map(x=>cloud.db.doc(`chronicles/${chid}/members/${x.uid}`).set({ord:x.ord},{merge:true})));await WEB.fs.doc("chronicles/"+chid).set({roster},{merge:true})}catch(e){toast("Pořadí se nepodařilo uložit.")}}
async function calKickP(chid,uid){const m=(CH.list||[]).find(x=>x.id===chid);try{await cloud.db.doc(`chronicles/${chid}/members/${uid}`).delete();if(m&&m.roster){m.roster=m.roster.filter(x=>x.uid!==uid);await WEB.fs.doc("chronicles/"+chid).set({roster:m.roster},{merge:true})}
  if(CH.d&&CH.open===chid)CH.d.members=(CH.d.members||[]).filter(x=>x.id!==uid);render();toast("Odebráno z kroniky")}catch(e){toast("Odebrání se nepovedlo.")}}
Object.assign(A,{
  calMove:t=>{calPopClose();calMoveP(CAL.ch,t.dataset.uid,+t.dataset.d)},
  calKick:t=>{if(!t.dataset.sure){t.dataset.sure="1";t.textContent="Opravdu odebrat?";return}calPopClose();calKickP(CAL.ch,t.dataset.uid)},
  chKickMem:t=>{if(UI.confirm!=="km:"+t.dataset.uid){UI.confirm="km:"+t.dataset.uid;render();return}UI.confirm=null;calKickP(CH.open,t.dataset.uid)}
});
/* Přehled kroniky: hráči bez postavy (dají se odebrat) */
function chNoCharHtml(){const D=CH.d;if(!D||!chCanManage(D.meta))return "";const xs=(D.members||[]).filter(x=>!(D.chars||[]).some(c=>c.uid===x.id));if(!xs.length)return "";
  return `<div class="card" style="margin-bottom:12px"><div class="card-h"><span class="label">Členové bez postavy</span><span class="small muted" style="margin-left:auto">${xs.length}</span></div>
   <p class="small muted" style="margin:0 0 8px">Jsou v kronice (a v Herních dnech), ale nemají tu postavu – třeba tvůj druhý účet nebo hráč, který odešel.</p>
   ${xs.map(x=>`<div class="inline" style="gap:8px;padding:6px 0;border-bottom:1px solid var(--line)"><span class="grow"><b>${esc(x.alias||x.name||"Hráč")}</b>${x.alias&&x.name&&x.alias!==x.name?` <span class="small muted">(${esc(x.name)})</span>`:""}</span><button class="btn sm ghost danger" data-act="chKickMem" data-uid="${esc(x.id)}">${UI.confirm==="km:"+x.id?"Opravdu odebrat?":"Odebrat z kroniky"}</button></div>`).join("")}</div>`}

/* ---------- úprava jména a postavy přímo v kalendáři ----------
   Vypravěč / admin: u kohokoli (jméno a popisek postavy v této kronice; u sebe jméno Vypravěče).
   Hráč: jen u sebe – přezdívka (platí v celé aplikaci) a jméno postavy v této kronice. */
async function calMemberSet(chid,uid,patch){await cloud.db.doc(`chronicles/${chid}/members/${uid}`).set(patch,{merge:true});
  const m=(CH.list||[]).find(x=>x.id===chid);if(m&&m.roster){const roster=m.roster.map(r=>{if(r.uid!==uid)return r;const o={...r};if("alias" in patch){if(patch.alias){o.name=patch.alias;o.alias=1}else{delete o.alias;CAL.rosterDone[chid]=0}}if("charLabel" in patch){if(patch.charLabel)o.charLabel=patch.charLabel;else delete o.charLabel}return o});
    await WEB.fs.doc("chronicles/"+chid).set({roster},{merge:true});m.roster=roster}
  if(CH.d&&CH.open===chid)(CH.d.members||[]).forEach(x=>{if(x.id===uid)Object.assign(x,patch)})}
async function calNickSet(nick){nick=String(nick||"").trim().slice(0,40);const me=calMe(),a=CAL.av[me]=CAL.av[me]||{days:{}};const old=cloud.dispName;
  a.nick=nick;await WEB.fs.doc("avail/"+me).set({nick},{merge:true});try{await WEB.fs.doc("users/"+me).set({nick},{merge:true})}catch(e){}
  cloud.dispName=nick||WEB.user.displayName||WEB.user.email||"";nickUi();
  for(const m of (CH.list||[]).filter(x=>x.st===me&&(!x.stName||x.stName===old||x.stName===WEB.user.email))){try{await WEB.fs.doc("chronicles/"+m.id).set({stName:cloud.dispName},{merge:true});m.stName=cloud.dispName}catch(e){}}}
async function calCharLabelSet(chid,label){const me=calMe(),a=CAL.av[me]=CAL.av[me]||{days:{}};const chars={...(a.chars||{})};label=String(label||"").trim().slice(0,60);if(label)chars[chid]=label;else delete chars[chid];a.chars=chars;
  await WEB.fs.doc("avail/"+me).set({chars},{merge:true})}
Object.assign(A,{
  calPerson:t=>{const m=(CH.list||[]).find(x=>x.id===CAL.ch);if(!m)return;const me=calMe(),uid=t.dataset.uid,isST=m.st===me||chCanManage(m),ppl=calPeople(m),p=ppl.find(x=>x.uid===uid)||{},r=(m.roster||[]).find(x=>x.uid===uid),av=calAv(uid);
    const inp=(id,lab,val,ph,hint)=>`<label class="field" style="margin-top:8px"><span class="label">${lab}</span><input type="text" id="${id}" value="${esc(val||"")}" placeholder="${esc(ph||"")}" maxlength="60"></label>${hint?`<div class="small muted" style="margin-top:2px">${hint}</div>`:""}`;
    let h,st;
    if(isST&&uid===m.st){st={mode:"st"};h=`<b>Vypravěč v této kronice</b>${inp("cpName","Jméno",m.stName,"např. Patrik")}${inp("cpChar","Popisek pod jménem",m.stLabel,"Vypravěč")}${uid===me?inp("cpNick","Moje přezdívka v celé aplikaci",av.nick,WEB.user.displayName||"","Takhle tě aplikace oslovuje všude."):""}`}
    else if(isST){const idx=(m.roster||[]).findIndex(x=>x.uid===uid),n=(m.roster||[]).length,noch=!r||!(r.chars||[]).length;st={mode:"stp",uid};
      h=`<b>${esc(p.name||"Hráč")}</b>${inp("cpName","Jméno v této kronice",r&&r.alias?r.name:"",av.nick||(r&&r.name)||"","Prázdné = jeho přezdívka / jméno účtu.")}${inp("cpChar","Postava (popisek)",r&&r.charLabel||"",(av.chars||{})[m.id]||(r&&r.chars||[]).join(", "),"Prázdné = jméno postavy z listu.")}
       <div class="inline" style="gap:6px;margin-top:10px"><button class="btn sm" data-act="calMove" data-uid="${esc(uid)}" data-d="-1"${idx<=0?" disabled":""}>◀ posunout</button><button class="btn sm" data-act="calMove" data-uid="${esc(uid)}" data-d="1"${idx<0||idx>=n-1?" disabled":""}>posunout ▶</button></div>
       ${uid!==me?`<div style="margin-top:10px;padding-top:8px;border-top:1px dashed var(--line)">${noch?`<button class="btn sm ghost danger" data-act="calKick" data-uid="${esc(uid)}">Odebrat z kroniky</button><p class="small muted" style="margin:4px 0 0">Nemá v kronice žádnou postavu.</p>`:`<p class="small muted" style="margin:0">Má v kronice postavu – odebereš ho vyřazením postav v Přehledu.</p>`}</div>`:""}`}
    else{st={mode:"me"};h=`<b>Ty v této kronice</b>${inp("cpNick","Moje přezdívka (v celé aplikaci)",av.nick,WEB.user.displayName||"","Takhle tě uvidí ostatní a aplikace tě tak bude oslovovat.")}${inp("cpChar","Jméno postavy v této kronice",(av.chars||{})[m.id]||"",p.chars||"","Prázdné = jméno postavy z listu.")}`}
    CAL.pop=null;calPopAt(t,`${h}<div class="inline" style="gap:6px;margin-top:10px"><button class="btn sm pri" data-act="calPersonSave">Uložit</button><button class="btn sm ghost" data-act="calPersonX">Zrušit</button></div>`,{person:st})},
  calPersonX:()=>calPopClose(),
  calPersonSave:async()=>{const P=CAL.pop&&CAL.pop.person,m=(CH.list||[]).find(x=>x.id===CAL.ch);if(!P||!m)return;const v=id=>{const e=document.getElementById(id);return e?e.value.trim():null};const nm=v("cpName"),ch=v("cpChar"),nk=v("cpNick");calPopClose();
    try{if(P.mode==="st"){const patch={};if(nm!==null&&nm)patch.stName=nm;if(ch!==null)patch.stLabel=ch;await WEB.fs.doc("chronicles/"+m.id).set(patch,{merge:true});Object.assign(m,patch);if(CH.d&&CH.open===m.id&&CH.d.meta)Object.assign(CH.d.meta,patch);if(nk!==null&&nk!==(calAv(calMe()).nick||""))await calNickSet(nk)}
      else if(P.mode==="stp"){await calMemberSet(m.id,P.uid,{alias:nm||"",charLabel:ch||""})}
      else{if(nk!==null&&nk!==(calAv(calMe()).nick||""))await calNickSet(nk);if(ch!==null)await calCharLabelSet(m.id,ch)}
      render();toast("Uloženo")}catch(e){toast("Uložení se nepovedlo"+(e.code==="permission-denied"?" – chybí oprávnění.":"."))}}
});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&["cpName","cpChar","cpNick"].includes(e.target.id))A.calPersonSave()});

/* ---------- přezdívka v celé aplikaci ---------- */
function nickUi(){const b=document.getElementById("fbOut");if(b&&cloud&&cloud.dispName)b.textContent=`Odhlásit (${cloud.dispName})`}
async function nickLoad(){const me=calMe();if(!me||!WEB.fs)return;try{const d=await WEB.fs.doc("avail/"+me).get();const a=d.exists?d.data():{};CAL.av[me]=CAL.av[me]||a;
  if(a.nick&&typeof cloud!=="undefined"&&cloud){cloud.dispName=a.nick;nickUi()}}catch(e){}}
{const _ic=initCloud;initCloud=async function(){const r=await _ic.apply(this,arguments);try{await nickLoad();render()}catch(e){}return r}}
{const _vs=vSet;vSet=function(){const h=_vs();if(!calMe())return h;const n=calAv(calMe()).nick||"";
  const card=`<div class="card"><div class="card-h"><span class="label">Jak tě oslovovat</span></div><label class="field"><span class="label">Přezdívka</span><input type="text" id="setNick" value="${esc(n)}" maxlength="40" placeholder="${esc(WEB.user.displayName||WEB.user.email||"")}"></label>
   <p class="small muted" style="margin:6px 0 10px">Takhle tě aplikace oslovuje a takhle tě uvidí ostatní v kronikách a Herních dnech. Vypravěč si tě v kronice může pojmenovat po svém.</p><button class="btn sm pri" data-act="setNickSave">Uložit</button></div>`;
  const i=h.indexOf('<div class="card"><div class="card-h"><span class="label">Účet</span>');return i>=0?h.slice(0,i)+card+h.slice(i):h+card}}
A.setNickSave=async()=>{const v=document.getElementById("setNick")?.value||"";try{await calNickSet(v);render();toast(v.trim()?`Budeme ti říkat „${v.trim()}“`:"Přezdívka smazána")}catch(e){toast("Uložení se nepovedlo.")}};
