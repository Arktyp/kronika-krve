/* ===================== HELPERS ===================== */
function getPath(o,p){return p.split(".").reduce((a,k)=>a==null?a:a[k],o)}
function setPath(o,p,v){const ks=p.split(".");let a=o;for(let i=0;i<ks.length-1;i++){if(a[ks[i]]==null)a[ks[i]]={};a=a[ks[i]]}a[ks[ks.length-1]]=v}
const lc=s=>String(s||"").trim().toLowerCase();
const libFind=(cat,name)=>S.lib[cat].find(x=>lc(x.name)===lc(name));
const srcChip=s=>`<span class="chip ${s==="V5"?"v5":s==="V20"?"v20":"hb"}">${esc(s||"Homebrew")}</span>`;
const kindChip=k=>`<span class="chip k-${k}" title="${(KINDS[k]||["",""])[1]}">${(KINDS[k]||[k])[0]}</span>`;
function plural(n,a,b,c){n=Math.abs(n);return n===1?a:(n>=2&&n<=4?b:c)}
function dots(path,val,max=5,cls="",scope="",allowed=null){let h=`<span class="dots ${cls}${max>5?" gap5":""}" role="group">`;for(let i=1;i<=max;i++){const ok=!allowed||allowed.includes(i);h+=`<button class="dot${i<=val?" on":""}" data-act="dot" data-path="${path}" data-v="${i}"${scope?` data-scope="${scope}"`:""}${allowed?` data-al="${allowed.join(",")}"`:""}${ok?"":" disabled"} aria-label="${i}"></button>`}return h+"</span>"}
const clanDiscs=cl=>cl&&!/libovoln/i.test(cl.disciplines)?cl.disciplines.split(",").map(x=>x.trim()).filter(Boolean):[];
function isClanDisc(c,dname){return clanDiscs(libFind("clans",c.clan)).map(lc).includes(lc(dname))}
const hpMax=c=>(c.attrs.sta||0)+3+(+c.trk.hp.bonus||0);
const wpMax=c=>(c.attrs.com||0)+(c.attrs.res||0)+(+c.trk.wp.bonus||0);
const discDesc=n=>libFind("disciplines",n)?.desc||"";
function parseReq(req){return String(req||"").split(",").map(s=>s.trim()).filter(Boolean).map(s=>{const neg=s.startsWith("!");s=s.replace(/^!/,"");const m=s.match(/^(.*?)\s*(\d+)?$/);return {neg,name:m[1].trim(),lvl:m[2]?+m[2]:1}})}
// amalgam: má postava potřebné tečky?
function reqOk(req,discDots){return parseReq(req).every(r=>r.neg?!(discDots[lc(r.name)]>0):(discDots[lc(r.name)]||0)>=r.lvl)}
const MQ={Low:"nízké",Medium:"střední",High:"vysoké",Varied:"proměnlivé"},RS={Animal:"zvířecí krev",Phlegmatic:"flegmatická",Sanguine:"sangvinická",Choleric:"cholerická",Melancholic:"melancholická",Empty:"prázdná",Varied:"proměnlivá"},TY={Mental:"duševní",Physical:"fyzická",Sorcery:"čarodějná",Varied:"proměnlivý"};
const czMulti=(v,map)=>String(v||"").split("–").map(x=>map[x.trim()]||x.trim()).join("–");
const pLine=p=>{const pool=p.pool&&p.pool!=="—"?p.pool:"bez hodu";return `${pool}${p.resist&&p.resist!=="—"?" vs "+p.resist:""}${p.cost?" · "+p.cost:""}${p.gen?" *":""}`};
function powerTip(p){return `Level ${p.level}${p.cost?` · Cena: ${p.cost}`:""}${p.dur?` · Trvání: ${p.dur}`:""}\nDice pool: ${p.pool&&p.pool!=="—"?p.pool:"bez hodu"}${p.resist&&p.resist!=="—"?`\nHod proti: ${p.resist}`:""}\n\n${p.desc||"Bez popisu – doplň v Knihovně."}${p.req?`\nAmalgam: vyžaduje ${p.req}`:""}${p.src==="Homebrew"?"\nHomebrew síla – ověř s Vypravěčem.":""}${p.gen?"\n* Údaje dotvořeny (pool, cena, trvání).":""}`}
function discInfo(L,compact){if(!L)return "";const row=(en,cz,v)=>v?`<span>${Ti(en,cz)}: <b>${esc(v)}</b></span>`:"";
  const meta=`<div class="dmeta">${row("Type","Typ",L.type?`${L.type} (${czMulti(L.type,TY)})`:"")}${row("Masquerade threat","Ohrožení Maškarády",L.masq?`${L.masq} (${czMulti(L.masq,MQ)})`:"")}${row("Resonance","Rezonance",L.reson?`${L.reson} (${czMulti(L.reson,RS)})`:"")}</div>`;
  if(compact)return `<div class="dinfo compact">${meta}</div>`;
  return `<div class="dinfo">${meta}${L.use?`<details><summary>Kdy a jak se používá</summary><p>${esc(L.use)}</p>${L.note?`<p class="dnote">${esc(L.note)}</p>`:""}</details>`:""}</div>`}
const ritLabel=L=>L?.ritKind==="Ceremony"?["Ceremonies","Ceremonie"]:L?.ritKind==="Formula"?["Formulae","Formule"]:["Rituals","Rituály"];
const ritPoolOf=(L,r)=>r.pool||L.ritPool||"—";
const isFormula=L=>L?.ritKind==="Formula";
function ritTip(L,r){if(isFormula(L))return `Formula level ${r.level} · ${r.cost||"1 Rouse"}${r.dur?` · Trvání: ${r.dur}`:""}\nDice pool: ${ritPoolOf(L,r)==="—"?"bez hodu":ritPoolOf(L,r)}${r.resist?`\nHod proti: ${r.resist}`:""}\nPřed použitím je potřeba formuli připravit (destilace).\n\n${r.desc}\nZdroj: ${r.src||"—"}`;return `${L.ritKind||"Ritual"} level ${r.level} · ${r.cost||"1 Rouse"} · ${r.level*5} min\nDice pool: ${r.pool||L.ritPool||"—"} vs obtížnost ${r.level+1}${r.resist?`\nHod proti: ${r.resist}`:""}${r.pre?`\nVyžaduje sílu: ${r.pre}`:""}\n\n${r.desc}\nZdroj: ${r.src||"—"} (VTM Wiki)`}
function ritBlock(r,dots,known){if(r.level>dots)return `potřebuješ úroveň ${r.level}`;if(r.pre){const kn=(known||[]).map(lc);if(!r.pre.split("/").some(alt=>alt.split("+").every(x=>kn.includes(lc(x)))))return `vyžaduje sílu ${r.pre}`}return ""}
function ritSection(c,d,i,L){const [en,cz]=ritLabel(L),kn=d.rituals||[],open=UI.ritOpen===d.id,cer=L.ritKind==="Ceremony",frm=isFormula(L);
  const rows=kn.map(n=>{const r=L.rituals.find(x=>x.name===n);return `<div class="pw" data-tip="${esc(r?ritTip(L,r):n)}"><span class="lvl">${r?r.level:"?"}</span><span style="flex:1;min-width:0">${esc(n)}${r?`<span class="pline">${esc(isFormula(L)?`${ritPoolOf(L,r)==="—"?"bez hodu":ritPoolOf(L,r)}${r.resist?" vs "+r.resist:""} · ${r.cost||"1 Rouse"}`:`${ritPoolOf(L,r)} vs ${r.level+1} · ${r.cost||"1 Rouse"} · ${r.level*5} min`)}</span>`:""}</span><button class="btn sm ghost" data-act="ritForget" data-i="${i}" data-n="${esc(n)}" aria-label="Zapomenout">×</button></div>`}).join("");
  const list=open?`<div class="plist" style="max-height:340px;margin-top:8px">${[1,2,3,4,5].map(lv=>{const rs=L.rituals.filter(r=>r.level===lv);return rs.length?`<div class="pgrp">Level ${lv}</div>${rs.map(r=>{const why=kn.includes(r.name)?"už znáš":ritBlock(r,d.v,d.known);return `<button class="pitem" data-act="ritLearn" data-i="${i}" data-n="${esc(r.name)}" ${why?"disabled":""} data-tip="${esc(ritTip(L,r))}"><span class="pn">${esc(r.name)}</span><span class="mono small">${c.xpMode?`${r.level*3} XP`:""}</span><span class="pd">${esc(r.desc)}${r.pre?` · vyžaduje ${esc(r.pre)}`:""} · ${esc(r.src)}</span>${why?`<span class="pw2">${esc(why)}</span>`:""}</button>`}).join("")}`:""}).join("")}</div>`:"";
  return `<div style="margin-top:12px"><div class="inline"><span class="label">${T(en,cz,frm?"Formule: každá tečka Thin-Blood Alchemy dá jednu formuli zdarma, další stojí level × 3 XP. Před použitím ji připravíš destilací (např. Intelligence + Alchemy a Rouse check).":cer?"Ceremonie: hod Resolve + Oblivion proti obtížnosti level + 1, 5 minut za level, obvykle 1 Rouse. Každá vyžaduje znát určitou sílu Oblivion.":"Rituály: hod Intelligence + Blood Sorcery proti obtížnosti level + 1, 5 minut za level, obvykle 1 Rouse a ingredience.")}</span><button class="btn sm" data-act="ritOpen" data-id="${d.id}">${open?"Zavřít nabídku":`+ Naučit se ${frm?"formuli":cer?"ceremonii":"ritual"}${c.xpMode?" (level × 3 XP)":""}`}</button></div>
  ${kn.length?`<div class="powers" style="grid-template-columns:1fr">${rows}</div>`:`<p class="small muted">Zatím žádné${frm?" formule":cer?" ceremonie":" rituály"}.</p>`}${list}</div>`}
// pool z textu ("Charisma + Dominate", "Manipulation / Charisma + Animalism") → klíče hodu
function poolKeys(c,pool){if(!pool||pool==="—"||!pool.includes("+"))return null;const [l,r]=pool.split("+");const first=x=>x.split("/")[0].replace(/\(.*\)/,"").trim();
  const key=n=>{const ln=lc(n);const a=ATTR_LIST.find(x=>lc(x[1])===ln);if(a)return "attr:"+a[0];if(SK_BY_EN[ln])return "skill:"+SK_BY_EN[ln];const dn=ln==="alchemy"?"thin-blood alchemy":ln;const d=c.disc.find(x=>lc(x.name)===dn);return d?"disc:"+d.id:null};
  const a=key(first(l)),b=key(first(r));return a&&b?[a,b]:null}
const rouseCount=cost=>{const t=lc(cost);if(!t||t.startsWith("zdarma")||t==="—")return 0;const m=t.match(/(\d+)\s*(?:[–-]\s*\d+\s*)?\+?\s*rouse/);return m?+m[1]:(t.includes("rouse")?1:0)};
function payCost(c,d,level,cost,n,msgs){const it={level,cost};if(UI.autoRouse){const rc=rouseCount(it.cost),obl=lc(d.name)==="oblivion";for(let i=0;i<rc;i++){let v=d10();const dice=[{v,h:false}];if(v<6&&it.level&&it.level<=bpRow(c)[3]){const v2=d10();dice.push({v:v2,h:false,rr:true});v=Math.max(v,v2)}
      if(v<6){if(c.trk.hunger<5)c.trk.hunger++;msgs.push("Hunger +1")}if(obl&&dice.some(x=>x.v===1||x.v===10)){c.trk.stains=Math.min(10,c.trk.stains+1);msgs.push("Oblivion: +1 Stain")}
      const r={id:uid(),kind:"rouse",label:`Rouse check – ${n}`,time:stamp(),dice,diff:0};r.summary=summ(r);c.rolls.unshift(r)}
      if(/willpower/i.test(it.cost||""))msgs.push("nezapomeň odečíst Willpower");}}
// Síly, které se zapínají a dokud běží, přidávají kostky (V5). on = klíče hodu, v = "disc" (tečky disciplíny) nebo číslo
const PBON={
 "Awe":{on:["skill:pers","skill:per","attr:cha"],v:"disc",excl:["Daunt"],note:"Presence se přičte k hodům na Persuasion, Performance a Charisma."},
 "Daunt":{on:["skill:inti"],v:"disc",excl:["Awe"],note:"Presence se přičte k hodům na Intimidation. Nejde kombinovat s Awe."},
 "Heightened Senses":{on:["skill:awa"],v:"disc",note:"Auspex se přičte k hodům na vnímání (Wits/Resolve + Awareness)."},
 "Fleetness":{on:["attr:dex"],v:"disc",note:"Celerity se přičte k nebojovým hodům na Dexterity a k obraně (uhýbání). Ne k útoku!"},
 "Prowess":{on:["attr:str"],v:"disc",note:"Potence se přičte k hodům na sílu (feats of Strength). V boji se přičítá k poškození, ne k hodu – tam bonus odškrtni."},
 "Shadow Cloak":{on:["skill:ste","skill:inti"],v:2,note:"+2 ke Stealth a +2 k Intimidation proti smrtelníkům."},
 "Toughness":{on:[],v:0,note:"Od každého povrchového zranění odečti Fortitude (min. 1)."},
 "Feral Weapons":{on:[],v:0,note:"Drápy/tesáky – zranění podle popisu síly (aggravated proti smrtelníkům)."},
 "Gaoler's Bane":{on:["skill:ath"],v:2,note:"+2 k úniku z pout a sevření."},
 "Mirror of Trust":{on:["skill:pers","skill:inti"],v:3,note:"+3 k přemlouvání nebo zastrašování k upřímnosti."},
 "Moment of Clarity":{on:["attr:int","attr:wit","attr:res"],v:4,note:"+4 k duševním hodům a disciplínám."}};
const isToggle=p=>!!PBON[p.name]||((!p.pool||p.pool==="—")&&/scéna|nevypneš|neukončíš|libovolně/.test(p.dur||""));
function actList(c){c.active=c.active||[];return c.active.map(a=>{const d=c.disc.find(x=>x.id===a.d);if(!d)return null;const L=libFind("disciplines",d.name);
  const p=L?.powers.find(x=>x.name===a.n)||L?.rituals?.find(x=>x.name===a.n);if(!p)return null;const b=PBON[a.n],v=b?(b.v==="disc"?(+d.v||0):b.v):0;return {d,n:a.n,b,v}}).filter(Boolean)}
function actBonus(c,R0){const skip=R0.skipAct||[];return actList(c).filter(x=>x.v&&x.b.on.some(k=>k===R0.a||k===R0.b)&&!skip.includes(x.n))}
const actSum=(c,R0)=>actBonus(c,R0).reduce((s,x)=>s+x.v,0);
function actApplicable(c,R0){return actList(c).filter(x=>x.v&&x.b.on.some(k=>k===R0.a||k===R0.b))}
function abilitiesPlay(c){const groups=[];
  c.disc.forEach(d=>{const L=libFind("disciplines",d.name);const items=[];
    (d.known||[]).forEach(n=>{const p=L?.powers.find(x=>x.name===n);if(p)items.push({kind:"p",n,level:p.level,pool:p.pool,cost:p.cost,resist:p.resist,tip:powerTip(p)+(PBON[n]?"\n\nKdyž je zapnutá: "+PBON[n].note:""),tog:isToggle(p),on:(c.active||[]).some(a=>a.d===d.id&&a.n===n)})});
    (d.rituals||[]).forEach(n=>{const r=L?.rituals?.find(x=>x.name===n);if(r)items.push({kind:"r",n,level:r.level,pool:ritPoolOf(L,r),cost:r.cost||"1 Rouse",resist:r.resist,tip:ritTip(L,r)+(PBON[n]?"\n\nKdyž je aktivní: "+PBON[n].note:""),diff:isFormula(L)?0:r.level+1,tog:!!PBON[n],on:(c.active||[]).some(a=>a.d===d.id&&a.n===n)})});
    (d.custom||[]).filter(x=>x.name).forEach(x=>items.push({kind:"c",n:x.name,level:x.level,pool:"",cost:"",resist:"",tip:x.note||""}));
    if(items.length)groups.push([d,L,items])});
  if(!groups.length)return "";
  return `<div class="card" style="margin-top:12px;padding:12px"><div class="inline"><span class="label">Schopnosti postavy</span><label class="small inline" style="margin-left:auto"><input type="checkbox" data-uv="autoRouse" ${UI.autoRouse?"checked":""} style="accent-color:var(--blood)"> hodit Rouse check automaticky</label></div>
  <p class="small muted" style="margin:4px 0 8px">„Zapnout“ aktivuje sílu na scénu – její bonus se pak sám přičte k hodům, kterých se týká. Klikni na „Použít“: aplikace hodí Rouse checky podle ceny a pak pool síly. Obtížnost a modifikátor se berou z hodu výše.</p>
  ${groups.map(([d,L,items])=>`<div style="margin-top:8px"><b>${esc(d.name)}</b> <span class="mono small">${"●".repeat(+d.v||0)}</span><div class="list" style="gap:4px;margin-top:4px">${items.map(it=>{const pk=poolKeys(c,it.pool);return `<div class="inline" data-tip="${esc(it.tip)}"><span class="lvl">${it.level||""}</span><span class="grow" style="min-width:0">${esc(it.n)}${it.kind==="r"?` <span class="chip">${esc(L?.ritKind||"Ritual")}</span>`:""}<span class="pline">${esc(it.pool&&it.pool!=="—"?it.pool:"bez hodu")}${it.resist&&it.resist!=="—"?" vs "+esc(it.resist):""}${it.cost?" · "+esc(it.cost):""}</span></span>${it.tog?`<button class="btn sm${it.on?" on":""}" data-act="actToggle" data-d="${d.id}" data-n="${esc(it.n)}" data-k="${it.kind}">${it.on?"Zapnuto ✓":"Zapnout"}</button>`:""}${it.tog&&!pk?"":`<button class="btn sm${pk?" pri":""}" data-act="usePower" data-d="${d.id}" data-n="${esc(it.n)}" data-k="${it.kind}">${pk?"Použít a hodit":"Použít"}</button>`}</div>`}).join("")}</div></div>`).join("")}</div>`}
function ritPlay(c){const rows=[];c.disc.forEach(d=>{const L=libFind("disciplines",d.name);(d.rituals||[]).forEach(n=>{const r=L?.rituals?.find(x=>x.name===n);if(r)rows.push([d,L,r])})});if(!rows.length)return "";
  return `<div class="card" style="margin-top:12px;padding:12px"><span class="label">Rituály a ceremonie</span><div class="list" style="gap:6px;margin-top:6px">${rows.map(([d,L,r])=>`<div class="inline" data-tip="${esc(ritTip(L,r))}"><span class="lvl">${r.level}</span><span class="grow">${esc(r.name)} <span class="muted small">· ${esc(d.name)} · ${esc(r.cost||"1 Rouse")}</span></span><button class="btn sm" data-act="ritPrep" data-d="${d.id}" data-n="${esc(r.name)}">Připravit hod</button></div>`).join("")}</div></div>`}
function meritTip(m){if(!m)return "";let t=m.desc||"";const lv=Object.entries(m.lv||{});if(lv.length)t+="\n"+lv.map(([k,v])=>`${"●".repeat(+k)} ${v}`).join("\n");if(m.req)t+=`\nVyžaduje: ${m.req.replace(/!/g,"bez ")}`;if(m.reqClan)t+=`\nJen pro: ${m.reqClan}`;if(m.excl?.length)t+=`\nNelze s: ${m.excl.join(", ")}`;return t}
function gainText(m,v){if(!m)return "";return (m.lv&&m.lv[v])||m.desc||""}
const discMapOf=list=>Object.fromEntries(list.map(d=>[lc(d.name),+d.v||0]));

/* ===== výhody: vylučování a požadavky ===== */
// rows: [{name,kind,v}], ctx: {clan, discs:{lc:dots}}
function advBlock(m,rows,ctx){
  const same=rows.filter(r=>lc(r.name)===lc(m.name));
  if(!m.multi&&same.length){
    if(same.some(r=>!r.pred))return "Už máš – přidej tečky přímo v řádku";
    if(same.reduce((x,r)=>x+(+r.v||0),0)>=Math.max(...m.dots))return "Už máš maximum";}
  const upg=(m.upg||[]).map(lc);
  for(const r of rows){if(lc(r.name)===lc(m.name))continue;const rm=libFind("merits",r.name);
    if(upg.includes(lc(r.name)))continue;
    if((rm?.upg||[]).map(lc).includes(lc(m.name)))return `Už máš lepší ${r.name}`;
    if(m.excl.map(lc).includes(lc(r.name))||(rm&&rm.excl.map(lc).includes(lc(m.name))))return `Nelze s ${r.name}`}
  if(m.reqClan&&!lc(ctx.clan).includes(lc(m.reqClan)))return `Jen pro ${m.reqClan}`;
  for(const r of parseReq(m.req)){
    const isDisc=!!libFind("disciplines",r.name);
    if(isDisc){const d=ctx.discs[lc(r.name)]||0;if(r.neg&&d>0)return `Jen bez ${r.name}`;if(!r.neg&&d<r.lvl)return `Vyžaduje ${r.name}${r.lvl>1?" "+r.lvl:""}`}
    else{const have=rows.filter(x=>lc(x.name)===lc(r.name)).reduce((x,y)=>x+(+y.v||0),0);if(!r.neg&&have<r.lvl)return `Vyžaduje ${r.name}${r.lvl>1?" "+r.lvl:""}`}}
  return "";
}
// kladná nápověda: vylepšení nebo rozšíření
function advHint(m,rows){const p=rows.find(r=>r.pred&&lc(r.name)===lc(m.name)&&!m.multi);if(p)return `Přidá tečky k ${p.name} z predátora`;
  const u=rows.find(r=>(m.upg||[]).map(lc).includes(lc(r.name)));return u?`Nahradí ${u.name}${u.pred?" z predátora":""}`:""}
function advPicker(rows,ctx,scope){
  const P=UI.pick,q=lc(P.q);
  const items=S.lib.merits.filter(m=>m.kind===P.kind&&(!q||lc(m.name).includes(q)||lc(m.cz).includes(q)||lc(m.desc).includes(q)));
  const groups=[...new Set(items.map(m=>m.group||"Ostatní"))];
  const sc=scope?` data-scope="${scope}"`:"";
  return `<div class="picker"><div class="inline">${Object.entries(KINDS).map(([k,l])=>`<button class="pill" data-act="pickKind" data-k="${k}" aria-pressed="${P.kind===k}">${l[0]}s <span class="muted small">${l[1]}</span></button>`).join("")}<input type="text" id="pickQ" class="grow" placeholder="Hledat…" value="${esc(P.q)}" aria-label="Hledat"><button class="btn sm ghost" data-act="pickClose">Zavřít</button></div>
  <div class="plist">${groups.map(gname=>`<div class="pgrp">${esc(gname)}</div>${items.filter(m=>(m.group||"Ostatní")===gname).map(m=>{const why=advBlock(m,rows,ctx);
    return `<button class="pitem" data-act="pickAdv" data-id="${m.id}"${sc} ${why?"disabled":""} data-tip="${esc(meritTip(m))}"><span class="pn">${esc(m.name)}<span class="cz">${esc(m.cz||"")}</span></span><span class="mono small">${m.dots.length>1&&m.dots.every((d,i)=>i===0||d===m.dots[i-1]+1)?"●".repeat(m.dots[0])+"–"+"●".repeat(m.dots[m.dots.length-1]):m.dots.map(d=>"●".repeat(d)).join(" / ")}</span><span class="pd">${esc(m.desc)}${m.source==="Homebrew"?" · Homebrew":""}</span>${why?`<span class="pw2">${esc(why)}</span>`:(advHint(m,rows)?`<span class="pw2 ok">${esc(advHint(m,rows))}</span>`:"")}</button>`}).join("")}`).join("")||`<p class="small muted" style="padding:10px">Nic nenalezeno.</p>`}</div>
  <div class="inline small muted">Nenašel jsi to? <select id="custKind" aria-label="Druh vlastní položky">${Object.entries(KINDS).map(([k,l])=>`<option value="${k}"${UI.custKind===k?" selected":""}>${l[0]}</option>`).join("")}</select><button class="btn sm" data-act="addAdvCustom"${sc}>+ Vlastní položka</button></div></div>`;
}
// řádek výhody (druh je pevný, tečky jen povolené hodnoty, pod tím co to dává)
// rel: {ext: řádek z predátora, který tento rozšiřuje; up: řádek z predátora, který nahrazuje}; extra: html tlačítek

/* ===================== ROZPIS BACKGROUNDS / MERITS / FLAWS ===================== */
// Pravidla rozpisu (pooly pomocníků, spolehlivost) jsou dotvořená pro Kronika krve – V5 je přesně nečísluje.
const SPHERES=["Policie","Politika a úřady","Média","Zdravotnictví","Podsvětí","Finance a byznys","Univerzita a věda","Církev","Umění a kultura","Doprava a logistika","Technologie","Armáda a bezpečnost","Ulice a noční život","Právo a soudy"];
const SECTS=["Camarilla","Anarchs","Sabbat","Nezávislí","Bez sekty"];
const RES_OPT=["Sanguine","Choleric","Melancholic","Phlegmatic","smíšená"];
const NPC_KIND=["Smrtelník","Ghúl","Zvíře"];
// [klíč, popisek, typ, volby, povinné, nápověda]
const BGD={
 allies:{npc:"allies",f:[["who","Jméno / skupina","text",0,1,"Např. Mirek Šafránek nebo Odboráři z ČKD"],["role","Kdo to je","text",0,1,"Povolání nebo co je to za skupinu"]]},
 retainers:{npc:"retainers",f:[["who","Jméno","text",0,1,"Jak se služebník jmenuje"],["type","Typ","sel",NPC_KIND,1],["role","Role / povolání","text",0,1,"Řidič, bodyguard, sekretářka…"]]},
 contacts:{f:[["who","Jméno / síť","text",0,1,"Kdo to je"],["field","Oblast","sel",SPHERES,1],["gives","Co umí sehnat","text",0,1,"Informace, zbraně, doklady, krev…"]]},
 herd:{herd:1,f:[["who","Název stáda","text",0,1,"Např. Kroužek kolem DJe Saši"],["kind","Jací lidé to jsou","text",0,1,"Klubová scéna, sekta, pacienti…"],["where","Kde se scházejí","text",0,0],["res","Převládající Resonance","sel",RES_OPT,0]]},
 haven:{f:[["who","Kde to je","text",0,1,"Adresa nebo popis místa"],["kind","Typ úkrytu","text",0,0,"Byt, krypta, sklep, továrna…"],["sec","Zabezpečení","text",0,0]]},
 resources:{f:[["src","Odkud peníze jsou","text",0,1,"Dědictví, firma, kriminalita…"],["life","Životní styl","text",0,0]]},
 influence:{f:[["sphere","Oblast vlivu","sel",SPHERES,1],["where","Kde přesně","text",0,1,"Úřad, instituce, čtvrť"]]},
 fame:{f:[["as","Čím jsi známý","text",0,1],["aud","Kdo tě zná","text",0,0]]},
 mask:{f:[["who","Falešné jméno","text",0,1],["cover","Krycí profese / doklady","text",0,0]]},
 mawla:{f:[["who","Jméno patrona","text",0,1],["clan","Klan","text",0,0],["pos","Postavení","text",0,0,"Primogen, Šerif, Baron…"]]},
 status:{f:[["sect","Sekta","sel",SECTS,1],["title","Titul / pověst","text",0,0]]},
 domain:{f:[["who","Které území","text",0,1,"Ulice, čtvrť, městská část"]]},
 linguistics:{f:[["who","Které jazyky","text",0,1,"Jeden jazyk za tečku"]]},
 enemy:{f:[["who","Kdo to je","text",0,1],["why","Proč ti jde po krku","text",0,1]]},
 adversary:{f:[["who","Kdo to je","text",0,1],["clan","Klan","text",0,0],["why","Proč tě nenávidí","text",0,1]]},
 stalkers:{f:[["who","Kdo tě pronásleduje","text",0,1]]},
 "dark secret":{f:[["who","Jaké tajemství","text",0,1],["know","Kdo o něm ví","text",0,0]]},
 infamy:{f:[["who","Co o tobě lidé vědí","text",0,1]]},
 disliked:{f:[["who","Která skupina","text",0,1]]},
 despised:{f:[["who","Která skupina / oblast","text",0,1]]},
 suspect:{f:[["sect","Sekta","sel",SECTS,1]]},
 shunned:{f:[["sect","Sekta","sel",SECTS,1]]},
 "prey exclusion":{f:[["who","Na kom se nekrmíš","text",0,1]]},
 addiction:{f:[["who","Jaká droga","text",0,1]]},
 "hopeless addiction":{f:[["who","Jaká droga","text",0,1]]},
 "known corpse":{f:[["who","Kdo tě znal","text",0,0]]},
 "shameful childe":{f:[["who","Jméno potomka","text",0,1]]},
 "secret master":{f:[["who","Kdo je tvůj pán","text",0,0]]}
};
const detSchema=a=>a&&BGD[lc(a.name)]||null;
// pooly pomocníků podle úrovně (Retainers = tečky, Allies = Effectiveness)
const NPC_LV={1:{top:3,gen:[2,2,2],hp:4,wp:2,n:1,cz:"slabý / nezkušený"},2:{top:5,gen:[3,2,2],hp:5,wp:3,n:2,cz:"průměrný profesionál"},3:{top:6,gen:[3,3,3],hp:6,wp:4,n:3,cz:"zkušený odborník"},4:{top:7,gen:[4,3,3],hp:7,wp:5,n:3,cz:"špička v oboru"}};
const REL_TXT=["Pomůže jen výjimečně – skoro vždy má výmluvu.","Pomůže, když se mu to hodí (zhruba v polovině případů).","Obvykle pomůže, ale život riskovat nebude.","Spolehlivý – přijde a riskuje pro tebe."];
const ANIMAL_SK=["ath","bra","ste","sur","awa","inti"];
function allySplit(a,d){const v=Math.max(1,+a.v||1),e=Math.max(1,Math.min(4,v,+d.e||Math.min(4,Math.max(1,v-1))));return {e,r:Math.min(3,v-e)}}
function npcInfo(a,d,c){const S0=detSchema(a);if(!S0||!S0.npc)return null;d=d||{};
  let lv,extra=[],kind=d.type||"Smrtelník";
  if(S0.npc==="allies"){const sp=allySplit(a,d);lv=sp.e;extra.push(`Effectiveness ${sp.e} · Reliability ${sp.r}: ${REL_TXT[sp.r]}`)}
  else lv=Math.max(1,Math.min(3,+a.v||1));
  const L=NPC_LV[lv],nSk=L.n,sk=(d.skills||[]).slice(0,nSk);
  const gen=kind==="Zvíře"?[L.top-1,1,1]:L.gen.slice();
  const rows=sk.map(k=>[SK[k]?SK[k][1]:k,L.top]);
  rows.push(["Physical",gen[0]],["Social",gen[1]],["Mental",gen[2]]);
  let hp=L.hp+(kind==="Ghúl"?1:0)+(kind==="Zvíře"?-1:0);
  if(kind==="Ghúl"){if(d.disc)rows.push([`${d.disc} (●)`,Math.max(gen[0],gen[2])+1]);extra.push("Ghúl: léčí se vitae, stárne pomalu, je vázaný tvou krví.")}
  return {lv,cz:L.cz,nSk,rows,hp,wp:L.wp,extra,kind}}
function detMissing(a,d){const S0=detSchema(a);if(!S0)return [];d=d||{};const out=S0.f.filter(f=>f[4]&&!String(d[f[0]]||"").trim()).map(f=>f[1]);
  if(S0.npc){const ni=npcInfo(a,d);if((d.skills||[]).length<ni.nSk)out.push(`${ni.nSk} ${plural(ni.nSk,"dovednost","dovednosti","dovedností")}`);if(d.type==="Ghúl"&&(+a.v||0)>=2&&!d.disc&&S0.npc==="retainers")out.push("disciplína ghúla")}
  return out}
function detSummary(a,d){const S0=detSchema(a);if(!S0||!d)return "";const parts=S0.f.map(f=>d[f[0]]).filter(x=>String(x||"").trim());
  const ni=npcInfo(a,d);if(ni)parts.push(ni.rows.map(r=>`${r[0]} ${r[1]}`).join(", "));return parts.join(" · ")}
function detLines(a,d){const S0=detSchema(a);if(!S0||!d)return [];const L=[];S0.f.forEach(f=>{const v=String(d[f[0]]||"").trim();if(v)L.push(`${f[1]}: ${v}`)});
  const ni=npcInfo(a,d);if(ni){ni.extra.forEach(x=>L.push(x));L.push(`${ni.kind}, ${ni.cz} · Health ${ni.hp} · WP ${ni.wp}`);L.push("Pooly: "+ni.rows.map(r=>`${r[0]} ${r[1]}`).join(", "))}
  if(d.note)L.push(d.note);return L}
// formulář; scope "f" = postava (data-f), "d" = průvodce (data-df)
function detForm(a,d,path,scope,c){const S0=detSchema(a);if(!S0)return "";d=d||{};const at=scope==="d"?"data-df":"data-f";
  const fld=f=>{const [k,l,t,o,req,hint]=f,v=d[k]||"",p=`${path}.${k}`;
    const inp=t==="sel"?`<select ${at}="${p}"><option value="">— vyber —</option>${o.map(x=>`<option${x===v?" selected":""}>${esc(x)}</option>`).join("")}</select>`:`<input type="text" ${at}="${p}" value="${esc(v)}" placeholder="${esc(hint||"")}">`;
    return `<label class="detf"><span>${esc(l)}${req?' <b class="req">*</b>':""}</span>${inp}</label>`};
  const anyEmpty=detMissing(a,d).length||S0.f.some(f=>!String(d[f[0]]||"").trim());
  let h=`<div class="inline" style="margin-top:8px"><button class="btn sm" data-act="detRand" data-p="${path}" data-s="${scope}" data-n="${esc(a.name)}" data-v="${+a.v||1}" data-all="${anyEmpty?"":"1"}">🎲 ${anyEmpty?"Náhodně doplnit prázdné":"Vymyslet znovu"}</button>${!anyEmpty?`<span class="small muted">přepíše všechno v tomto rozpisu</span>`:""}</div><div class="detgrid">${S0.f.map(fld).join("")}`;
  if(S0.npc){const ni=npcInfo(a,d,c);
    if(S0.npc==="allies"){const sp=allySplit(a,d),v=Math.max(1,+a.v||1);
      h+=`<label class="detf"><span>Effectiveness / Reliability</span><select ${at}="${path}.e">${Array.from({length:Math.min(4,v)},(_,i)=>i+1).filter(e=>v-e<=3).map(e=>`<option value="${e}"${e===sp.e?" selected":""}>${e} / ${v-e} – ${NPC_LV[e].cz}</option>`).join("")}</select></label>`}
    if(d.type==="Ghúl"&&S0.npc==="retainers"){const ds=(c?.disc||[]).map(x=>x.name).filter(Boolean);
      h+=`<label class="detf"><span>Disciplína ghúla${(+a.v||0)>=2?' <b class="req">*</b>':""}</span><select ${at}="${path}.disc"><option value="">—</option>${ds.map(x=>`<option${x===d.disc?" selected":""}>${esc(x)}</option>`).join("")}</select></label>`}
    h+=`</div><div class="detsk"><span class="small">Hlavní ${plural(ni.nSk,"dovednost","dovednosti","dovedností")} (${(d.skills||[]).length}/${ni.nSk}) <b class="req">*</b></span>
      <div class="chips">${(d.type==="Zvíře"?ANIMAL_SK:SKILL_LIST.map(s=>s[0])).map(k=>{const on=(d.skills||[]).includes(k);return `<button class="pill sm" aria-pressed="${on}" data-act="detSkill" data-p="${path}" data-s="${scope}" data-k="${k}" data-max="${ni.nSk}">${esc(SK[k][1])}</button>`}).join("")}</div>
      <div class="detnpc">${ni.extra.map(x=>`<div>${esc(x)}</div>`).join("")}<div><b>${esc(ni.kind)}</b>, ${esc(ni.cz)} · Health ${ni.hp} · Willpower ${ni.wp}</div><div class="mono small">${ni.rows.map(r=>`${esc(r[0])} <b>${r[1]}</b>`).join(" · ")}</div><div class="dnote">Pooly pomocníků jsou dotvořené pro Kronika krve.</div></div></div>`}
  else h+=`</div>`;
  return h}
function detBlock(a,path,scope,c){const S0=detSchema(a);if(!S0)return "";const miss=detMissing(a,a.det);
  return `<details class="det"${miss.length?" open":""}><summary>${miss.length?`<span class="need over">doplň: ${esc(miss.join(", "))}</span>`:`<span class="small">${esc(detSummary(a,a.det)).slice(0,140)}</span>`}</summary>${detForm(a,a.det,path,scope,c)}</details>`}
function pdfDetLines(a,d){const S0=detSchema(a);if(!S0||!d)return [];const ni=npcInfo(a,d);
  if(ni){const L=[`${d.who||a.name}${d.role?" – "+d.role:""} (${ni.kind})`,"Pooly: "+ni.rows.map(r=>`${r[0]} ${r[1]}`).join(", ")];
    const sp=S0.npc==="allies"?allySplit(a,d):null;L.push(`${sp?`Effect. ${sp.e} · Reliab. ${sp.r} · `:""}Health ${ni.hp} · WP ${ni.wp}`);return L}
  return S0.f.map(f=>String(d[f[0]]||"").trim()?(f[0]==="who"?d.who:`${f[1]}: ${d[f[0]]}`):"").filter(Boolean)}
// průvodce: klíče podle pořadí ve výsledném seznamu
function detKeys(list){const cnt={};return list.map(a=>{const n=lc(a.name);cnt[n]=(cnt[n]||0)+1;return n+"~"+(cnt[n]-1)})}
function wzDetSection(){const w=S.draft.wz;w.det=w.det||{};const fin=wzFinalAdv(),keys=detKeys(fin);const rows=fin.map((a,i)=>[a,keys[i]]).filter(([a])=>detSchema(a));
  if(!rows.length)return "";
  return `<div class="card" style="margin-top:16px"><div class="card-h"><span class="label">Rozepiš je</span><span class="small muted" style="margin-left:auto">Kdo, co, jací – povinné je označené *</span></div>
  ${rows.map(([a,k])=>{const d=w.det[k]||{},miss=detMissing(a,d);return `<div class="detcard"><div class="inline"><b>${esc(a.name)}</b> <span class="mono">${"●".repeat(+a.v||0)}</span>${a.pred?' <span class="chip">z predátora</span>':""}${miss.length?`<span class="need over" style="margin-left:auto">chybí: ${esc(miss.join(", "))}</span>`:'<span class="need ok" style="margin-left:auto">hotovo</span>'}</div>${detForm(a,d,"wz.det."+k,"d",{disc:Object.keys(wzDiscDots()).map(n=>({name:n}))})}</div>`}).join("")}</div>`}
// ---- náhodný rozpis (tlačítko 🎲) ----
const RR={
 roles:[["řidič",["drv","fir","str2"]],["bodyguard",["bra","fir","awa"]],["sekretářka",["eti","fin","sub"]],["hacker",["tec","inv","sci"]],["zdravotní sestra",["med","ins","awa"]],["advokát",["pol","pers","aca"]],["správce domu",["cra","lar","awa"]],["kurýr",["drv","ath","str2"]],["vyhazovač",["bra","inti","awa"]],["noční recepční",["eti","ins","sub"]],["soukromý detektiv",["inv","ste","fir"]],["bývalý voják",["fir","mel","sur"]],["kapsář",["lar","ste","str2"]],["barmanka",["pers","ins","str2"]],["hrobník",["cra","sur","occ"]],["účetní",["fin","aca","sub"]],["fotograf",["cra","ste","awa"]],["kněz",["aca","occ","ins"]]],
 animals:[["Pes",["bra","awa","sur"]],["Krysy",["ste","sur","awa"]],["Havran",["awa","ste","ath"]],["Kočka",["ste","ath","awa"]],["Netopýři",["awa","ste","ath"]]],
 groups:[["Odboráři z ČKD","dělníci a staří odboráři",["bra","lea","cra"]],["Gang z Řepor","drobní dealeři a zloději aut",["lar","str2","drv"]],["Tým z Motola","sestry a lékaři z nočních služeb",["med","ins","sci"]],["Taxikáři z Hlavního nádraží","noční taxikáři",["drv","str2","awa"]],["Spolek přátel Vyšehradu","starousedlíci a historici",["aca","occ","inv"]],["Squat na Smíchově","aktivisté a punkáči",["str2","tec","per"]],["Redakce Pražského kurýru","novináři bulváru",["inv","pers","tec"]],["Ochranka klubu Hvězda","vyhazovači a security",["bra","inti","awa"]]],
 contacts:{"Policie":["informace z vyšetřování","záznamy z kamer","varování před razií"],"Politika a úřady":["razítka a povolení","informace z magistrátu"],"Média":["drby a zákulisí","umlčení článku"],"Zdravotnictví":["krevní konzervy","léky a záznamy pacientů"],"Podsvětí":["zbraně a drogy","informace z ulice"],"Finance a byznys":["praní peněz","informace o firmách"],"Univerzita a věda":["odborné posudky","přístup do knihovny a laboratoří"],"Církev":["přístup do kostelů a krypt","staré matriky"],"Umění a kultura":["pozvánky na vernisáže","padělky a starožitnosti"],"Doprava a logistika":["přeprava čehokoli","jízdní řády a trasy"],"Technologie":["hacknuté účty","odposlechy"],"Armáda a bezpečnost":["vojenské vybavení","bezpečnostní prověrky"],"Ulice a noční život":["kdo je ve městě nový","místa na krmení"],"Právo a soudy":["spisy a rozsudky","právní kličky"]},
 herd:[["Kroužek kolem DJe Saši","klubová scéna a ravery","klub Cross na Pankráci"],["Bratrstvo Svaté Ludmily","sekta, která tě uctívá","sklep kostela na Vinohradech"],["Noční směna z pekárny","pekaři a řidiči rozvozů","pekárna v Holešovicích"],["Pacienti doktora Mráze","lidé na dialýze","soukromá klinika"],["Studenti z Albertova","vysokoškoláci na koleji","kolej na Strahově"],["Hráči z herny U Bažanta","gambleři a štamgasti","herna na Florenci"]],
 haven:[["Sklep pod antikvariátem v Libni","sklep","zamčené dveře a pes"],["Byt v paneláku na Jižním Městě","byt","zatemněná okna"],["Krypta zrušeného kostela na Malé Straně","krypta","staré mříže a tajný vchod"],["Opuštěná továrna v Karlíně","továrna","hlídač a kamery"],["Podkroví činžáku na Žižkově","podkroví","zesílené dveře"],["Vila v Troji","vila","alarm a ochranka"]],
 money:["dědictví po rodině","malá firma","nelegální obchody","investice z minulého života","plat ze zaměstnání","vydírání"],
 inflWhere:{"Policie":"obvodní služebna Praha 3","Politika a úřady":"magistrát","Média":"bulvární deník","Zdravotnictví":"nemocnice Na Bulovce","Podsvětí":"gangy na Florenci","Finance a byznys":"banka v centru","Univerzita a věda":"Filozofická fakulta","Církev":"farnost na Vinohradech","Umění a kultura":"Národní divadlo","Doprava a logistika":"Dopravní podnik","Technologie":"IT firma v Karlíně","Armáda a bezpečnost":"soukromá bezpečnostní agentura","Ulice a noční život":"kluby na Dlouhé","Právo a soudy":"Městský soud"},
 fame:[["zpěvák alternativní kapely","fanoušci undergroundu"],["influencerka","sledující na sítích"],["herec seriálu","diváci televize"],["bývalý sportovec","fotbaloví fanoušci"],["autor detektivek","čtenáři"]],
 cover:["účetní na volné noze","noční hlídač","překladatel","IT konzultant","majitel antikvariátu"],
 pos:["Primogen","Šerif","Harpie","Keeper of Elysium","Baron","Biskup","respektovaný ancilla"],
 titles:["Neonate v dobré pověsti","Strážce Elysia","Pobočník Šerifa","Uznávaný Anarch","Nováček s ochráncem"],
 domain:["pár ulic kolem Náměstí Míru","Holešovické nádraží","nábřeží v Podolí","sídliště Černý Most","Vinohradská třída"],
 langs:["němčina","angličtina","ruština","francouzština","italština","latina","hebrejština","arabština","vietnamština","polština"],
 enemyWhy:["zabil jsi mu bratra","ví, co jsi zač","dlužíš mu peníze","připravil jsi ho o kariéru","viní tě z požáru"],
 enemyRole:["policejní detektiv","novinář","lovec upírů","šéf gangu","kněz"],
 secret:[["zabil jsi svého otce","nikdo"],["jsi napojený na Inkvizici","tvůj sire"],["zradil jsi coterii","jeden Nosferatu"],["pomohl jsi diableristovi","Šerif to tuší"]],
 infamy:["víš se o tobě, že jsi zabil smrtelníka v Elysiu","říká se, že zrazuješ svůj klan","jsi známý jako udavač"],
 groupsBad:["Tremere z kapituly","policie Praha 1","Anarchové ze Smíchova","Nosferatu z kanálů","noviny Blesk"],
 prey:["bezdomovci","děti","kněží","zdravotníci","dělníci","studenti"],
 drugs:["heroin","kokain","alkohol","pervitin","LSD","prášky na spaní"]
};
function rndField(a,k,cur0,ctx){const n=lc(a.name),S0=detSchema(a),f=S0.f.find(x=>x[0]===k);
  const isGroup=ctx.group,role=ctx.role;
  switch(n){
   case "allies":if(k==="who")return isGroup?isGroup[0]:rndName();if(k==="role")return isGroup?isGroup[1]:role[0];break;
   case "retainers":if(k==="who")return ctx.type==="Zvíře"?pick(["Bestie","Stín","Rex","Dráp","Noční"]):rndName();if(k==="type")return ctx.type;if(k==="role")return ctx.type==="Zvíře"?role[0]:role[0];break;
   case "contacts":{if(k==="who")return rndName();if(k==="field")return ctx.field;if(k==="gives")return pick(RR.contacts[ctx.field]||["informace"]);break}
   case "herd":{const h=ctx.herd;if(k==="who")return h[0];if(k==="kind")return h[1];if(k==="where")return h[2];if(k==="res")return pick(RES_OPT);break}
   case "haven":{const h=ctx.haven;return k==="who"?h[0]:k==="kind"?h[1]:h[2]}
   case "resources":return k==="src"?pick(RR.money):(libFind("merits","Resources")?.lv?.[+a.v||1]||"");
   case "influence":return k==="sphere"?ctx.field:(RR.inflWhere[ctx.field]||"");
   case "fame":{const fm=ctx.fame;return k==="as"?fm[0]:fm[1]}
   case "mask":return k==="who"?rndName():pick(RR.cover);
   case "mawla":return k==="who"?rndName():k==="clan"?pick(S.lib.clans.map(x=>x.name)):pick(RR.pos);
   case "status":return k==="sect"?pick(["Camarilla","Anarchs"]):pick(RR.titles);
   case "domain":return pick(RR.domain);
   case "linguistics":return shuf(RR.langs).slice(0,Math.max(1,+a.v||1)).join(", ");
   case "enemy":return k==="who"?`${rndName()}, ${pick(RR.enemyRole)}`:pick(RR.enemyWhy);
   case "adversary":return k==="who"?rndName():k==="clan"?pick(S.lib.clans.map(x=>x.name)):pick(RR.enemyWhy);
   case "stalkers":return `${rndName()}, ${pick(["bývalá oběť","fanynka","zvědavý soused","závislý na tvé krvi"])}`;
   case "dark secret":{const s0=ctx.secret;return k==="who"?s0[0]:s0[1]}
   case "infamy":return pick(RR.infamy);
   case "disliked":case "despised":return pick(RR.groupsBad);
   case "suspect":case "shunned":return pick(["Camarilla","Anarchs"]);
   case "prey exclusion":return pick(RR.prey);
   case "addiction":case "hopeless addiction":return pick(RR.drugs);
   case "known corpse":return pick(["rodina a sousedé","bývalí kolegové","celé město – byl to známý případ"]);
   case "shameful childe":case "secret master":return rndName();
  }
  if(f&&f[2]==="sel")return pick(f[3]);return ""}
function rndDet(a,c,old){const S0=detSchema(a);if(!S0)return null;old=old||{};const d={...old};const keep=k=>String(old[k]||"").trim();
  const ctx={type:old.type||(S0.npc==="retainers"?pick(["Smrtelník","Smrtelník","Ghúl","Zvíře"]):"Smrtelník"),field:old.field||old.sphere||pick(SPHERES),herd:pick(RR.herd),haven:pick(RR.haven),fame:pick(RR.fame),secret:pick(RR.secret)};
  if(S0.npc==="allies")ctx.group=keep("who")?null:(Math.random()<.5?pick(RR.groups):null);
  ctx.role=ctx.type==="Zvíře"?pick(RR.animals):pick(RR.roles);
  if(ctx.group)ctx.role=[ctx.group[1],ctx.group[2]];
  if(keep("role")){const r=RR.roles.concat(RR.animals).find(x=>lc(x[0])===lc(old.role));if(r)ctx.role=r}
  S0.f.forEach(([k])=>{if(!keep(k))d[k]=rndField(a,k,old,ctx)});
  if(S0.npc){if(S0.npc==="retainers")d.type=d.type||ctx.type;if(S0.npc==="allies"&&!old.e){const v=Math.max(1,+a.v||1),es=Array.from({length:Math.min(4,v)},(_,i)=>i+1).filter(e=>v-e<=3);d.e=pick(es)}
    const ni=npcInfo(a,d);const pool=d.type==="Zvíře"?ANIMAL_SK:SKILL_LIST.map(s=>s[0]);
    let sk=(old.skills||[]).filter(x=>pool.includes(x)).slice(0,ni.nSk);for(const k of shuf(ctx.role[1]).concat(shuf(pool))){if(sk.length>=ni.nSk)break;if(pool.includes(k)&&!sk.includes(k))sk.push(k)}d.skills=sk;
    if(d.type==="Ghúl"&&!d.disc){const ds=(c?.disc||[]).map(x=>x.name).filter(Boolean);d.disc=ds.length?pick(ds):"Potence"}}
  return d}

function helpersPlay(c){const rows=c.adv.map((a,i)=>[a,i]).filter(([a])=>{const S0=detSchema(a);return S0&&(S0.npc||S0.herd||lc(a.name)==="contacts")});if(!rows.length)return "";
  return `<div class="card" style="margin-top:12px;padding:12px"><span class="label">Pomocníci a zdroje</span><div class="list" style="gap:8px;margin-top:6px">${rows.map(([a,i])=>{const d=a.det||{},S0=detSchema(a),nm=esc(d.who||a.name);
    if(S0.npc){const ni=npcInfo(a,d,c);return `<div><b>${nm}</b> <span class="small muted">${esc(a.name)} ${"●".repeat(+a.v||0)} · ${esc(ni.kind)}${d.role?" · "+esc(d.role):""}</span>${ni.extra.length?`<div class="small muted">${esc(ni.extra[0])}</div>`:""}<div class="chips" style="margin-top:4px">${ni.rows.map(r=>`<button class="pill sm" data-act="helperRoll" data-n="${r[1]}" data-l="${esc((d.who||a.name)+": "+r[0])}">${esc(r[0])} ${r[1]}</button>`).join("")}</div></div>`}
    if(S0.herd)return `<div class="inline"><span class="grow"><b>${nm}</b> <span class="small muted">Herd ${"●".repeat(+a.v||0)}${d.res&&d.res!=="smíšená"?" · "+esc(d.res):""}${d.used?" · naposledy "+esc(d.used):""}</span></span><button class="btn sm" data-act="herdFeed" data-i="${i}">Nakrmit se ze stáda</button></div>`;
    return `<div class="inline"><span class="grow"><b>${nm}</b> <span class="small muted">Contacts ${"●".repeat(+a.v||0)}${d.field?" · "+esc(d.field):""}${d.gives?" · "+esc(d.gives):""}</span></span><button class="btn sm${d.usedStory?" on":""}" data-act="contactUse" data-i="${i}">${d.usedStory?"Použito v příběhu ✓":"Použít"}</button></div>`}).join("")}</div>
  <p class="small muted" style="margin:8px 0 0">Hody za pomocníky jsou bez hladových kostek; obtížnost se bere z hodu výše.</p></div>`}
function advRow(a,i,pfx,scope,locked,rel={},extra="",replacedBy=""){
  const m=libFind("merits",a.name),at=scope?"data-df":"data-f",sc=scope?` data-scope="${scope}"`:"";
  let al=m?m.dots:R(1,5),shownV=a.v;
  if(rel.ext&&m){al=m.dots.filter(d=>d>rel.ext.v).map(d=>d-rel.ext.v);if(!al.length)al=[1];shownV=rel.ext.v+(+a.v||0)}
  const cont=al.every((d,j)=>j===0||d===al[j-1]+1)&&al[0]===1;
  const nameHtml=m?`<span class="termi" data-tip="${esc(meritTip(m))}" tabindex="0">${esc(a.name)}</span><span class="small muted">${esc(m.cz||"")}</span>`:(locked?esc(a.name):`<input type="text" ${at}="${pfx}.${i}.name" value="${esc(a.name)}" placeholder="Název" style="max-width:220px">`);
  return `<div class="adv${locked?" locked":""}${replacedBy?" replaced":""}"><div class="nm">${kindChip(a.kind)}${nameHtml}${rel.ext?`<span class="small muted">+ k predátorovi</span>`:""}</div>${locked?`<span class="mono">${"●".repeat(a.v)}</span>`:dots(pfx+"."+i+".v",a.v,Math.max(...al),"",scope,cont?null:al)}${locked?"<span></span>":`<button class="btn sm ghost" data-act="rm" data-path="${pfx}" data-i="${i}"${sc} aria-label="Odebrat">×</button>`}
  ${m&&!replacedBy?`<div class="gain">${esc(gainText(m,shownV))}</div>`:""}
  ${rel.ext?`<div class="rel">Celkem s predátorem: ${"●".repeat(shownV)} (${rel.ext.v} z predátora + ${a.v} tvoje)</div>`:""}
  ${rel.up?`<div class="rel">Nahrazuje ${esc(rel.up.name)} z predátora – stojí tě jen ${Math.max(0,a.v-rel.up.v)} ${plural(Math.max(0,a.v-rel.up.v),"tečku","tečky","teček")}.</div>`:""}
  ${replacedBy?`<div class="gain">Nahrazeno: ${esc(replacedBy)}</div>`:""}
  ${locked?(a.note&&!replacedBy?`<div class="gain muted">${esc(a.note)}</div>`:""):`<div class="note-in"><input type="text" ${at}="${pfx}.${i}.note" value="${esc(a.note||"")}" placeholder="Poznámka (kdo, co, kde)"></div>`}
  ${!scope&&!locked&&pfx==="adv"?detBlock(a,`${pfx}.${i}.det`,"f",cur()):""}
  ${extra?`<div class="acts2">${extra}</div>`:""}</div>`;
}

