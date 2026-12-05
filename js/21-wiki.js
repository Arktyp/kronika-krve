/* ================= Wiki k pročítání ================= */
/* Čte jen z dat, která aplikace už má: S.lib (klany, disciplíny, výhody, predátoři, vybavení),
   GL (pojmy), ATTRS/SKILLS, XP_COSTS, AGES, SKILL_DIST. Nic se nepíše dvakrát. */
UI.wiki=UI.wiki||{cat:"clans",k:null,q:"",hist:[]};
const WCATS=[["clans","Clans","Klany"],["disciplines","Disciplines","Disciplíny"],["merits","Merits & Flaws","Výhody a slabosti"],["predators","Predator Types","Typy predátorů"],
 ["traits","Attributes & Skills","Atributy a dovednosti"],["items","Equipment","Vybavení"],["terms","Glossary","Pojmy"],["rules","Rules","Pravidla"]];
const WCAT=Object.fromEntries(WCATS.map(c=>[c[0],c]));
const wNorm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const wDots=n=>"●".repeat(Math.max(0,+n||0));
const wKind=k=>(KINDS[k]||["",""]);
const WRULES=[{k:"xp",name:"Experience costs",cz:"Ceny zkušeností",sub:"Kolik stojí zlepšení"},{k:"ages",name:"Age of the Kindred",cz:"Stáří upíra",sub:"Mládě, novorozenec, ancilla…"},{k:"skilldist",name:"Skill distribution",cz:"Rozdělení dovedností",sub:"Tři způsoby při tvorbě postavy"}];

function wikiEntries(cat){
  const L=S.lib||{};
  if(cat==="clans")return (L.clans||[]).map(x=>({k:x.name,id:x.id,name:x.name,sub:x.disciplines,src:x.source,text:[x.desc,x.bane?.n,x.bane?.t,x.vbane?.n,x.vbane?.t,x.comp?.n,x.comp?.t].join(" ")}));
  if(cat==="disciplines")return (L.disciplines||[]).map(x=>({k:x.name,id:x.id,name:x.name,sub:[x.type,x.masq?`Maškaráda: ${x.masq}`:""].filter(Boolean).join(" · "),src:x.source,text:[x.desc,x.use,...(x.powers||[]).map(p=>p.name+" "+p.desc),...(x.rituals||[]).map(r=>r.name+" "+r.desc)].join(" ")}));
  if(cat==="merits")return (L.merits||[]).map(x=>({k:x.name,id:x.id,name:x.name,cz:x.cz,grp:wKind(x.kind)[1]||"Ostatní",go:{background:0,merit:1,flaw:2}[x.kind]??3,sub:`${wKind(x.kind)[1]}${x.dots?.length?" · "+x.dots.map(wDots).join(" / "):""}`,src:x.source,text:[x.desc,x.group,...Object.values(x.lv||{})].join(" ")}));
  if(cat==="predators")return (L.predators||[]).map(x=>({k:x.name,id:x.id,name:x.name,sub:x.pool,src:x.source,text:x.desc}));
  if(cat==="traits")return [...ATTRS.flatMap(([g,gc,xs])=>xs.map(a=>({k:a[0],name:a[1],cz:a[2],grp:`Atributy · ${gc}`,sub:`Atribut · ${gc}`,text:a[3]}))),
    ...SKILLS.flatMap(([g,gc,xs])=>xs.map(s=>({k:s[0],name:s[1],cz:s[2],grp:`Dovednosti · ${gc}`,sub:`Dovednost · ${gc}`,text:s[3]+" "+(s[4]||[]).join(" ")})))];
  if(cat==="items")return (L.items||[]).map(x=>({k:x.name,id:x.id,name:x.name,grp:ICAT[x.cat]||"Ostatní",sub:[ICAT[x.cat],x.dmg?`poškození ${x.dmg}`:"",x.armor?`zbroj ${x.armor}`:""].filter(Boolean).join(" · "),text:x.desc}));
  if(cat==="terms")return Object.entries(GL).filter(([en,v])=>v[1]).map(([en,v])=>({k:en,name:en,cz:v[0],text:v[1]}));
  if(cat==="rules")return WRULES.map(r=>({...r,text:r.sub}));
  return [];
}
const wSort=a=>a.slice().sort((x,y)=>((x.go??0)-(y.go??0))||(x.grp||"").localeCompare(y.grp||"","cs")||x.name.localeCompare(y.name,"en"));
function wikiFind(cat,k){return wikiEntries(cat).find(e=>e.k===k)}

/* odkazy */
const wl=(cat,k,label)=>`<button class="wlink" data-act="wikiGo" data-c="${cat}" data-k="${esc(k)}">${esc(label??k)}</button>`;
function wLinkName(n){const s=String(n).trim();if(!s)return "";for(const c of ["clans","disciplines","merits","predators"]){const e=wikiFind(c,s)||wikiEntries(c).find(x=>wNorm(x.name)===wNorm(s));if(e)return wl(c,e.k,s)}return esc(s)}
/* automatické prolinkování názvů klanů a disciplín v textu */
let WLX=null;
function wLinkify(txt,self){
  const src=(S.lib?.clans||[]).length+":"+(S.lib?.disciplines||[]).length;
  if(!WLX||WLX.src!==src){const names=[...(S.lib?.clans||[]).map(x=>["clans",x.name]),...(S.lib?.disciplines||[]).map(x=>["disciplines",x.name])].filter(([c,n])=>n&&n.length>=4).sort((a,b)=>b[1].length-a[1].length);
    WLX={src,map:Object.fromEntries(names.map(([c,n])=>[n.toLowerCase(),[c,n]])),re:names.length?new RegExp(`(^|[^\\p{L}])(${names.map(([,n])=>n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")})(?![\\p{L}])`,"gu"):null}}
  let h=esc(txt||"");if(!WLX.re)return h;const used=new Set([self]);
  return h.replace(WLX.re,(m,pre,n)=>{const e=WLX.map[n.toLowerCase()];if(!e||used.has(e[1]))return m;used.add(e[1]);return pre+wl(e[0],e[1],n)});
}
const wPara=(t,self)=>t?String(t).split(/\n+/).filter(Boolean).map(p=>`<p>${wLinkify(p,self)}</p>`).join(""):"";
const wRow=(en,cz,val)=>val?`<div class="wkv"><span class="wk">${T(en,cz)}</span><span class="wv">${val}</span></div>`:"";

/* ---------- články ---------- */
function wikiArt(cat,k){
  const L=S.lib||{},e=wikiFind(cat,k);if(!e)return `<div class="empty">Heslo „${esc(k)}“ nenalezeno.</div>`;
  const head=(en,cz,extra="")=>`<header class="wart-h"><div class="wcat">${esc(WCAT[cat][1])} · ${esc(WCAT[cat][2])}</div><h2 class="wt">${esc(en)}</h2>${cz?`<div class="wcz">${esc(cz)}</div>`:""}<div class="inline wmeta">${extra}</div></header>`;
  const edit=e.id?`<button class="btn sm ghost" data-act="wikiEdit" data-c="${cat}" data-id="${e.id}">Upravit v knihovně</button>`:"";
  if(cat==="clans"){const x=L.clans.find(c=>c.name===k),cd=clanDiscs(x);
    const preds=(L.predators||[]).filter(p=>(p.noClans||[]).map(wNorm).includes(wNorm(k)));
    const merits=(L.merits||[]).filter(m=>m.reqClan&&wNorm(m.reqClan).split(/[,/]/).map(s=>s.trim()).includes(wNorm(k)));
    return head(x.name,"",srcChip(x.source)+edit)+wPara(x.desc,k)+
    `<div class="wbox">${wRow("Disciplines","Klanové disciplíny",cd.length?cd.map(n=>wLinkName(n)).join(", "):esc(x.disciplines))}</div>`+
    (x.bane?.n?`<section class="wsec"><h3>${T("Bane","Prokletí")}</h3><div class="wcard"><strong>${esc(x.bane.n)}</strong>${wPara(x.bane.t,k)}</div>${x.vbane?.n?`<div class="wcard alt"><span class="muted small">Alternativní prokletí</span><strong>${esc(x.vbane.n)}</strong>${wPara(x.vbane.t,k)}</div>`:""}</section>`:"")+
    (x.comp?.n?`<section class="wsec"><h3>${T("Compulsion","Nutkání")}</h3><div class="wcard"><strong>${esc(x.comp.n)}</strong>${wPara(x.comp.t,k)}</div></section>`:"")+
    (merits.length?`<section class="wsec"><h3>${T("Clan Merits & Flaws","Klanové výhody a slabosti")}</h3><p>${merits.map(m=>wl("merits",m.name,m.name+(m.cz?` (${m.cz})`:""))).join(", ")}</p></section>`:"")+
    (preds.length?`<section class="wsec"><h3>${T("Unavailable Predator Types","Nedostupné typy predátorů")}</h3><p>${preds.map(p=>wl("predators",p.name)).join(", ")}</p></section>`:"");
  }
  if(cat==="disciplines"){const x=L.disciplines.find(d=>d.name===k);
    const clans=(L.clans||[]).filter(c=>clanDiscs(c).map(wNorm).includes(wNorm(k)));
    const preds=(L.predators||[]).filter(p=>(p.disc||[]).some(d=>wNorm(Array.isArray(d)?d[0]:d)===wNorm(k)));
    const lvls=(arr,lab)=>[1,2,3,4,5,6,7,8,9,10].map(lv=>{const ps=(arr||[]).filter(p=>+p.level===lv);return ps.length?`<div class="wlv"><div class="wlvh">${lab} ${lv} <span class="dots">${wDots(lv)}</span></div>${ps.map(p=>`<div class="wpow"><div class="inline"><strong>${esc(p.name)}</strong>${p.req?`<span class="chip">Amalgam: ${wLinkName(p.req)}</span>`:""}${p.pre?`<span class="chip">Vyžaduje: ${esc(p.pre)}</span>`:""}</div>${p.desc?`<p>${wLinkify(p.desc,k)}</p>`:""}<div class="wpm small muted">${[p.cost?`Cena: ${esc(p.cost)}`:"",p.pool?`Hod: ${esc(p.pool)}`:"",p.resist?`Proti: ${esc(p.resist)}`:""].filter(Boolean).join(" · ")}</div></div>`).join("")}</div>`:""}).join("");
    const rk=x.ritKind==="Ceremony"?["Ceremonies","Ceremonie"]:x.ritKind==="Formula"?["Formulae","Formule"]:["Rituals","Rituály"];
    return head(x.name,"",srcChip(x.source)+edit)+wPara(x.desc,k)+
    `<div class="wbox">${wRow("Type","Typ",esc(x.type||""))}${wRow("Masquerade threat","Ohrožení Maškarády",esc(x.masq||""))}${wRow("Resonance","Rezonance",esc(x.reson||""))}${wRow("Dice pool","Typický hod",esc(x.dpool||""))}${wRow("Resistance","Hod proti",esc(x.dresist||""))}${wRow("Clans","Klany",clans.map(c=>wl("clans",c.name)).join(", "))}${wRow("Predator Types","Typy predátorů",preds.map(p=>wl("predators",p.name)).join(", "))}</div>`+
    (x.use?`<section class="wsec"><h3>${T("How & when","Kdy a jak se používá")}</h3>${wPara(x.use,k)}</section>`:"")+
    ((x.powers||[]).length?`<section class="wsec"><h3>${T("Powers","Síly")}</h3>${lvls(x.powers,"Level")}</section>`:"")+
    ((x.rituals||[]).length?`<section class="wsec"><h3>${T(rk[0],rk[1])}</h3>${x.ritPool&&x.ritPool!=="—"?`<p class="small muted">Hod: ${esc(x.ritPool)}</p>`:""}${lvls(x.rituals,"Level")}</section>`:"")+
    (x.note?`<p class="small muted">${esc(x.note)}</p>`:"");
  }
  if(cat==="merits"){const x=L.merits.find(m=>m.name===k);
    return head(x.name,x.cz,`<span class="chip">${esc(wKind(x.kind)[0])} · ${esc(wKind(x.kind)[1])}</span>${srcChip(x.source)}${edit}`)+
    `<div class="wbox">${wRow("Dots","Tečky",(x.dots||[]).map(d=>`<span class="dots">${wDots(d)}</span>`).join(" / "))}${wRow("Group","Skupina",esc(x.group||""))}${wRow("Requires","Vyžaduje",x.req?esc(x.req):"")}${wRow("Clan only","Jen pro klan",x.reqClan?x.reqClan.split(/[,/]/).map(wLinkName).join(", "):"")}${wRow("Excludes","Vylučuje",(x.excl||[]).map(n=>wLinkName(n)).join(", "))}</div>`+
    wPara(x.desc,k)+
    (Object.keys(x.lv||{}).length?`<section class="wsec"><h3>${T("Levels","Úrovně")}</h3>${Object.entries(x.lv).map(([lv,t])=>`<div class="wpow"><span class="dots">${wDots(lv)}</span> ${wLinkify(t,k)}</div>`).join("")}</section>`:"");
  }
  if(cat==="predators"){const x=L.predators.find(p=>p.name===k);
    const disc=(x.disc||[]).map(d=>Array.isArray(d)?`${wLinkName(d[0])} <span class="muted small">(${d[1].split("/").map(wLinkName).join(" / ")})</span>`:wLinkName(d)).join(", ");
    const specs=(x.specs||[]).map(([sk,t])=>`${SK[sk]?wl("traits",sk,SK[sk][1]):esc(sk)}: ${esc(t)}`).join(", ");
    const gain=(x.gain||[]).map(sl=>sl.split?`Rozděl ${sl.split} tečky mezi: ${sl.among.map(([n])=>wLinkName(n)).join(", ")}`:sl.map(o=>`${wLinkName(o.n)} <span class="dots">${wDots(o.v)}</span>${o.note?` <span class="muted small">(${esc(o.note)})</span>`:""} <span class="muted small">${esc(wKind(o.k)[1])}</span>`).join(" <em>nebo</em> ")).map(s=>`<li>${s}</li>`).join("");
    return head(x.name,"",srcChip(x.source)+edit)+wPara(x.desc,k)+
    `<div class="wbox">${wRow("Hunting pool","Hod lovu",esc(x.pool||""))}${wRow("Disciplines","Disciplína (1 tečka)",disc)}${wRow("Specialties","Specializace (jedna)",specs)}${wRow("Humanity","Humanita",x.hum?(x.hum>0?"+":"")+x.hum:"")}${wRow("Blood Potency","Síla krve",x.bp?(x.bp>0?"+":"")+x.bp:"")}${wRow("Not for clans","Ne pro klany",(x.noClans||[]).map(wLinkName).join(", "))}</div>`+
    (gain?`<section class="wsec"><h3>${T("Advantages & Flaws","Výhody a slabosti")}</h3><ul class="wul">${gain}</ul></section>`:"");
  }
  if(cat==="traits"){const a=ATTR_LIST.find(x=>x[0]===k),s=SK[k],x=a||s;
    const grp=(a?ATTRS:SKILLS).find(g=>g[2].includes(x));
    return head(x[1],x[2],`<span class="chip">${a?"Attribute · Atribut":"Skill · Dovednost"}</span><span class="chip">${esc(grp[0])} · ${esc(grp[1])}</span>`)+wPara(x[3],k)+
    (s&&s[4]?.length?`<section class="wsec"><h3>${T("Specialty ideas","Nápady na specializace")}</h3><p>${s[4].map(esc).join(" · ")}</p>${FREE_SPEC.includes(k)?`<p class="small muted">U této dovednosti dostaneš první specializaci zdarma.</p>`:""}</section>`:"")+
    `<section class="wsec"><h3>${T("Others in group","Další ve skupině")}</h3><p>${grp[2].filter(y=>y!==x).map(y=>wl("traits",y[0],`${y[1]} (${y[2]})`)).join(", ")}</p></section>`;
  }
  if(cat==="items"){const x=L.items.find(i=>i.name===k);
    return head(x.name,"",(ICAT[x.cat]?`<span class="chip">${esc(ICAT[x.cat])}</span>`:"")+edit)+`<div class="wbox">${wRow("Damage","Poškození",esc(x.dmg||""))}${wRow("Armor","Zbroj",esc(x.armor||""))}</div>`+wPara(x.desc,k);
  }
  if(cat==="terms"){const v=GL[k];return head(k,v[0])+wPara(v[1],k);}
  if(cat==="rules"){const r=WRULES.find(x=>x.k===k);let b="";
    if(k==="xp")b=`<table class="wtab"><thead><tr><th>Co</th><th>Cena</th><th>Příklad</th></tr></thead><tbody>${XP_COSTS.map(([id,lab,f])=>{const m=lab.match(/^(.*?)\s*\((.*)\)$/);return `<tr><td>${esc(m?m[1]:lab)}</td><td>${esc(m?m[2]:"")}</td><td class="mono">${id==="spec"?"3 XP":`na 3 → ${f(3)} XP`}</td></tr>`}).join("")}</tbody></table><p class="small muted">„New level“ = úroveň, na kterou zvyšuješ. Zvýšení z 2 na 3 se počítá z trojky.</p>`;
    if(k==="ages")b=Object.values(AGES).map(a=>`<div class="wcard"><strong>${esc(a.en)}</strong> <span class="muted">· ${esc(a.cz)}</span><p>${esc(a.desc)}</p><div class="small muted">Generace ${esc(a.gen)} · Blood Potency ${a.bp}${a.xp?` · +${a.xp} XP`:""}${a.adv?` · +${a.adv} tečky výhod`:""}${a.flaw?` · +${a.flaw} tečky slabostí`:""}</div></div>`).join("");
    if(k==="skilldist")b=Object.values(SKILL_DIST).map(d=>`<div class="wcard"><strong>${esc(d.en)}</strong> <span class="muted">· ${esc(d.cz)}</span><p>${esc(d.desc)}</p></div>`).join("");
    return head(r.name,r.cz)+b;
  }
  return "";
}

/* ---------- seznam a přehled ---------- */
function wikiHits(q){const n=wNorm(q).trim();if(!n)return null;const out=[];
  WCATS.forEach(([c])=>wikiEntries(c).forEach(e=>{const nm=wNorm(e.name)+" "+wNorm(e.cz);const t=wNorm(e.text);
    const sc=nm.startsWith(n)?3:nm.includes(n)?2:t.includes(n)?1:0;if(sc)out.push({...e,cat:c,sc})}));
  return out.sort((a,b)=>b.sc-a.sc||a.name.localeCompare(b.name,"en")).slice(0,120)}
function wHl(s,q){const t=esc(s||"");const n=wNorm(q).trim();if(!n)return t;const i=wNorm(s).indexOf(n);if(i<0)return t;return esc(s.slice(0,i))+"<mark>"+esc(s.slice(i,i+n.length))+"</mark>"+esc(s.slice(i+n.length))}
function wikiList(){const W=UI.wiki,hits=wikiHits(W.q);
  const item=(e,c)=>`<button class="wli" data-act="wikiGo" data-c="${c}" data-k="${esc(e.k)}" aria-current="${c===W.cat&&e.k===W.k}"><span class="wn">${wHl(e.name,W.q)}${e.cz?` <span class="wcz2">${wHl(e.cz,W.q)}</span>`:""}</span>${e.sub?`<span class="wks">${esc(e.sub)}</span>`:""}</button>`;
  if(hits){if(!hits.length)return `<p class="small muted" style="padding:12px">Nic nenalezeno.</p>`;
    return WCATS.map(([c,en,cz])=>{const xs=hits.filter(h=>h.cat===c);return xs.length?`<div class="wgrp">${esc(cz)} <span class="muted">${xs.length}</span></div>${xs.map(e=>item(e,c)).join("")}`:""}).join("")}
  let last=null;return wSort(wikiEntries(W.cat)).map(e=>{const g=e.grp&&e.grp!==last?`<div class="wgrp">${esc(e.grp)}</div>`:"";last=e.grp;return g+item(e,W.cat)}).join("")||`<p class="small muted" style="padding:12px">Prázdné.</p>`}
function wikiOverview(cat){const es=wSort(wikiEntries(cat)),[k,en,cz]=WCAT[cat];
  const intro={clans:"Upíří rodiny a rodokmeny. Každý klan má tři klanové disciplíny, prokletí (Bane) a nutkání (Compulsion).",disciplines:"Nadpřirozené moci Příbuzných. Každá tečka odemkne jednu sílu dané úrovně.",merits:"Výhody (Merits), slabosti (Flaws) a zázemí (Backgrounds) – co postavu odlišuje a komplikuje.",predators:"Jak se postava živí. Určuje hod lovu a při tvorbě dává disciplínu, specializaci a výhody.",traits:"Atributy jsou vrozené, dovednosti naučené. Hod je skoro vždy Atribut + Dovednost.",items:"Zbraně, zbroje a vybavení z knihovny.",terms:"Slovníček pojmů, které se objevují na listu postavy i u stolu.",rules:"Rychlé tahy pravidel."}[cat];
  let last=null;
  return `<header class="wart-h"><div class="wcat">Wiki</div><h2 class="wt">${esc(en)}</h2><div class="wcz">${esc(cz)}</div></header><p>${esc(intro)}</p><div class="wtiles">${es.map(e=>{const g=e.grp&&e.grp!==last?`<div class="wgrp full">${esc(e.grp)}</div>`:"";last=e.grp;return g+`<button class="wtile" data-act="wikiGo" data-c="${cat}" data-k="${esc(e.k)}"><strong>${esc(e.name)}</strong>${e.cz?`<span class="wcz2">${esc(e.cz)}</span>`:""}${e.sub?`<span class="wks">${esc(e.sub)}</span>`:""}</button>`}).join("")}</div>`}

function vWiki(){const W=UI.wiki;if(!WCAT[W.cat])W.cat="clans";if(W.k&&!wikiFind(W.cat,W.k))W.k=null;
  const n=Object.fromEntries(WCATS.map(([c])=>[c,wikiEntries(c).length]));
  return `<section class="sec wiki-sec"><div class="sec-h"><h2>${T("Wiki","Encyklopedie")}</h2><span class="hint">Čerpá z knihovny aplikace – co upravíš v knihovně, ukáže se tady</span><button class="btn sm ghost" data-act="tab" data-tab="lib" style="margin-left:auto">Upravit knihovnu</button></div>
  <div class="pills wcats">${WCATS.map(([c,en,cz])=>`<button class="pill" data-act="wikiCat" data-c="${c}" aria-pressed="${c===W.cat&&!W.q}">${esc(cz)} <span class="muted small">${n[c]}</span></button>`).join("")}</div>
  <div class="wiki${W.k?" has-sel":""}"><aside class="wside"><input type="search" id="wikiQ" value="${esc(W.q)}" placeholder="Hledat ve wiki… (např. Bane, Dominate, Haven)" aria-label="Hledat ve wiki"><div class="wlist" id="wikiList">${wikiList()}</div></aside>
  <article class="wart" id="wikiArt">${W.k?`<div class="inline wanav">${W.hist.length?`<button class="btn sm ghost" data-act="wikiBack">← Zpět</button>`:""}<button class="btn sm ghost wmob" data-act="wikiClose">☰ Seznam</button></div>${wikiArt(W.cat,W.k)}`:wikiOverview(W.cat)}</article></div></section>`}

Object.assign(A,{
  wikiGo:t=>{const W=UI.wiki;if(W.k)W.hist.push([W.cat,W.k]);if(W.hist.length>50)W.hist.shift();W.cat=t.dataset.c;W.k=t.dataset.k;if(UI.tab!=="wiki"){UI.tab="wiki"}render();const a=document.getElementById("wikiArt");if(a&&window.innerWidth<760){const nv=document.querySelector("nav.tabs");window.scrollTo(0,a.getBoundingClientRect().top+window.scrollY-((nv?nv.offsetHeight:0)+12))}},
  wikiCat:t=>{const W=UI.wiki;W.cat=t.dataset.c;W.k=null;W.q="";W.hist=[];render()},
  wikiBack:()=>{const W=UI.wiki,p=W.hist.pop();if(p){W.cat=p[0];W.k=p[1]}else W.k=null;render()},
  wikiClose:()=>{UI.wiki.k=null;render()},
  wikiEdit:t=>{const c=t.dataset.c;if(LCATS.some(x=>x[0]===c)){UI.libCat=c;UI.libSel=t.dataset.id;UI.libQ=""}A.tab({dataset:{tab:"lib"}})}
});
document.addEventListener("input",e=>{if(e.target.id!=="wikiQ")return;UI.wiki.q=e.target.value;const l=document.getElementById("wikiList");if(l)l.innerHTML=wikiList();
  document.querySelectorAll(".wcats .pill").forEach(p=>p.setAttribute("aria-pressed",String(!UI.wiki.q&&p.dataset.c===UI.wiki.cat)))});
document.addEventListener("keydown",e=>{if(e.target.id==="wikiQ"&&e.key==="Enter"){const b=document.querySelector("#wikiList .wli");if(b)b.click()}});
