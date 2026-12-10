/* ===================== TIPY NA VÝHODY A SLABOSTI =====================
   Pravidla: z klanu, predátora, dovedností, atributů, disciplín, věku a slov v konceptu/příběhu.
   Každé pravidlo = [název z knihovny, váha, důvod]. Doporučení nic nevybírají samy. */
const TIPS_CLAN={
  "banu haqim":[["Mask",2],["Contacts",2],["Hidden Armory",1.5],["Adversary",1.5,"flaw"],["Suspect",1,"flaw"]],
  "brujah":[["Allies",2],["Contacts",2],["Herd",1],["Enemy",2,"flaw"],["Disliked",1,"flaw"]],
  "gangrel":[["Bloodhound",2],["Haven",1],["Retainers",1,"zvířata"],["No Haven",2,"flaw"],["Disliked",1,"flaw"]],
  "hecata":[["Mawla",2,"rodina"],["Retainers",1.5],["Library",1],["Haunted",2,"flaw"],["Creepy",1.5,"flaw"]],
  "lasombra":[["Influence",2],["Resources",2],["Status",1.5],["Adversary",1.5,"flaw"],["Prestation Debts",1,"flaw"]],
  "malkavian":[["Contacts",1.5],["Mawla",1],["Vessel Recognition",1],["Knowledge Hungry",1.5,"flaw"],["Disliked",1.5,"flaw"]],
  "ministry":[["Herd",2,"kult"],["Retainers",1.5],["Contacts",1.5],["Addiction",1.5,"flaw"],["Suspect",1.5,"flaw"]],
  "nosferatu":[["Contacts",2.5,"informátoři"],["Haven",1.5],["Postern",1.5],["Allies",1],["Stench",1.5,"flaw"],["Creepy",1,"flaw"]],
  "ravnos":[["Mask",2],["Side Hustler",1.5],["Contacts",1.5],["Zeroed",1],["No Haven",2,"flaw"],["Enemy",1,"flaw"]],
  "salubri":[["Warding",1.5],["Mawla",1.5],["Mask",1.5],["Enemy",2,"flaw"],["Shunned",1.5,"flaw"]],
  "toreador":[["Fame",2],["Herd",2],["Beautiful",2],["Resources",1],["Luxury",1],["Prey Exclusion",1.5,"flaw"],["Addiction",1,"flaw"]],
  "tremere":[["Library",2],["Laboratory",2],["Warding",1.5],["Status",1],["Knowledge Hungry",1.5,"flaw"],["Secret Master",1,"flaw"]],
  "tzimisce":[["Domain",2],["Haven",2],["Retainers",1.5],["Cell",1],["Land Locked",2,"flaw"],["Creepy",1,"flaw"]],
  "ventrue":[["Resources",2.5],["Status",2],["Retainers",2],["Influence",1.5],["Domain",1],["Adversary",1.5,"flaw"],["Prestation Debts",1,"flaw"]],
  "caitiff":[["Contacts",1.5],["Allies",1.5],["Mark of Caine",1],["Favored Blood",1],["Shunned",1.5,"flaw"],["Muddled Blood",1,"flaw"]],
  "thin-blood":[["Lifelike",2],["Day Drinker",1.5],["Thin-blood Alchemist",1.5],["Allies",1],["Baby Teeth",1.5,"flaw"],["Mortal Frailty",1,"flaw"]],
  "kiasyd":[["Library",2],["Linguistics",2],["Haven",1],["Living in the Past",1.5,"flaw"],["Archaic",1,"flaw"]],
  "gargoyle":[["Haven",2],["Mawla",1.5],["Retainers",1],["Bondslave",1,"flaw"],["Repulsive",1,"flaw"]],
  "samedi":[["Contacts",1.5],["Haven",1.5],["Laboratory",1],["Stench",2,"flaw"],["Corpse Flesh",1,"flaw"]],
  "cacophony":[["Fame",2],["Herd",1.5],["Influencer",1],["Disliked",1,"flaw"]],
  "baali":[["Herd",2,"kult"],["Mask",1.5],["Retainers",1],["Dark Secret",2,"flaw"]],
  "true brujah":[["Library",2],["Linguistics",1.5],["Custodian of History",1.5],["Archaic",1.5,"flaw"]],
  "ahrimanes":[["Location",1.5],["Allies",1.5],["Land Locked",1.5,"flaw"]],
  "lhiannan":[["Herd",2],["Location",1.5],["Land Locked",2,"flaw"]],
  "blood brothers":[["Allies",2],["Bonds of Fealty",1],["Shunned",1.5,"flaw"]],
  "nagaraja":[["Iron Gullet",2],["Library",1],["Haunted",1.5,"flaw"],["Organovore",1.5,"flaw"]],
  "akunanse":[["Contacts",1.5],["Linguistics",1.5],["Allies",1]]};
const TIPS_PRED={
  "alleycat":[["Allies",1.5,"parta"],["Hidden Armory",1.5],["Check the Trunk",1],["Enemy",1.5,"flaw"]],
  "bagger":[["Contacts",1.5,"nemocnice, márnice"],["Resources",1],["Vessel Recognition",1]],
  "blood leech":[["Cell",1.5],["Retainers",1],["Bloodhound",1.5]],
  "cleaver":[["Mask",2],["Resources",1],["Haven",1],["Shared",1.5,"flaw"]],
  "consensualist":[["Herd",2],["Vessel Recognition",1.5],["Contacts",1]],
  "farmer":[["Retainers",1.5,"zvířata"],["Location",1],["Haven",1]],
  "osiris":[["Influencer",2],["Retainers",1],["Stalkers",1.5,"flaw"]],
  "sandman":[["Postern",1.5],["Mask",1.5],["Security System",1],["Vein Tapper",1.5,"flaw"]],
  "scene queen":[["Influencer",2],["Herd",1.5],["Beautiful",1],["Addiction",1,"flaw"]],
  "siren":[["Herd",2],["Fame",1.5],["Stunning",1],["Stalkers",1.5,"flaw"]],
  "extortionist":[["Hidden Armory",1.5],["Influence",1.5],["Allies",1],["Infamy",1.5,"flaw"]],
  "graverobber":[["Laboratory",1],["Mask",1.5],["Contacts",1,"hřbitovy"],["Stench",1.5,"flaw"]],
  "grim reaper":[["Surgery",2],["Contacts",1.5,"nemocnice"],["Vessel Recognition",1.5]],
  "montero":[["Allies",1.5],["Hidden Armory",1.5],["Check the Trunk",1.5]],
  "pursuer":[["Check the Trunk",1.5],["Mask",1],["Hidden Armory",1],["Obvious Predator",1,"flaw"]],
  "roadside killer":[["Check the Trunk",2],["Mask",1.5],["Zeroed",1],["No Haven",1.5,"flaw"]],
  "trapdoor":[["Security System",2],["Postern",1.5],["Cell",1.5],["Watchmen",1]],
  "tithe collector":[["Retainers",1.5],["Influence",1.5],["Mawla",1],["Prestation Debts",1,"flaw"]],
  "night shift":[["Mask",1.5],["Contacts",1],["Vein Tapper",1.5,"flaw"]],
  "streamer":[["Influencer",2],["Fame",1.5],["Infamy",1.5,"flaw"]],
  "tour guide":[["Linguistics",2],["Old Town Memory",1.5],["Contacts",1]]};
// dovednost ≥3 → [výhody]
const TIPS_SKILL={fin:["Resources","Influence"],str2:["Contacts","Allies"],eti:["Status","Influence"],pol:["Influence","Status"],aca:["Library","Linguistics"],sci:["Laboratory"],
  med:["Surgery","Contacts"],tec:["Security System","Zeroed"],fir:["Hidden Armory","Check the Trunk"],lar:["Postern","Contacts"],sub:["Mask"],lea:["Retainers","Allies"],
  pers:["Allies","Herd"],per:["Fame","Influencer"],ani:["Retainers"],occ:["Library","Warding"],inv:["Contacts"],drv:["Check the Trunk"],inti:["Retainers"],sur:["Bloodhound"],mel:["Hidden Armory"],ste:["Postern"]};
const TIPS_DISC={dominate:[["Retainers","ovládnutí služebníci"]],presence:[["Herd","obdivovatelé"],["Fame"]],animalism:[["Retainers","zvířata"]],
  auspex:[["Vessel Recognition"],["Contacts"]],obfuscate:[["Postern"],["Mask"]],"blood sorcery":[["Library"],["Laboratory"],["Warding"]],oblivion:[["Haunted","stíny kolem tebe"],["Library"]],
  protean:[["Location"]],fortitude:[["Iron Gullet"]],celerity:[["Check the Trunk"]],potence:[["Hidden Armory"]]};
// slova v konceptu a příběhu (bez diakritiky, začátky slov)
const TIPS_WORDS=[
  [["polic","detektiv","vysetrov","strazni","cop"],"policie",[["Contacts",3,"policie"],["Influence",1.5],["Known Blankbody",1.5]]],
  [["lekar","doktor","sestri","zdravot","nemocn","chirurg","zachran","medik"],"zdravotnictví",[["Surgery",3],["Contacts",2,"nemocnice"],["Vessel Recognition",1.5]]],
  [["novinar","reporter","bloger","blogger","youtub","influenc","stream","tiktok","instagram","media"],"média",[["Influencer",3],["Fame",2.5],["Contacts",2,"média"],["Infamy",1.5]]],
  [["bohat","milion","banker","banke","podnikatel","manazer","byznys","business","reditel","investor","makler","korpor","firm"],"peníze a byznys",[["Resources",3],["Influence",2],["Retainers",2],["Luxury",1.5]]],
  [["bezdomov","tulak","chudak","chudob","socka","zebra"],"život na ulici",[["No Haven",3],["Destitute",2.5],["Contacts",2,"ulice"]]],
  [["hudeb","zpevak","zpevac","kapel","rocker","dj","herec","herecka","umel","malir","modelk","tanecn","basnik","spisovat"],"umění a scéna",[["Fame",3],["Herd",2,"fanoušci"],["Beautiful",1.5],["Influencer",1.5]]],
  [["gang","mafi","zlodej","kriminal","dealer","pasak","vrah","najemn","zabij","hitman","paser","pašer","paser","vekslak"],"podsvětí",[["Contacts",3,"podsvětí"],["Hidden Armory",2],["Allies",2,"parta"],["Enemy",2]]],
  [["vojak","vojak","zoldak","veteran","armad","vojensk","vojenk","komand","specialni"],"vojna",[["Hidden Armory",3],["Allies",1.5,"bývalí spolubojovníci"],["Check the Trunk",1.5],["Enemy",1]]],
  [["vedec","vedkyn","chemi","laborat","biolog","vyzkum","fyzik"],"věda",[["Laboratory",3],["Library",2]]],
  [["student","ucitel","profes","historik","archiv","knihov","akademi","knih"],"vzdělání",[["Library",3],["Linguistics",2],["Knowledge Hungry",2]]],
  [["okult","carodej","mystik","kult","knez","farar","cirkev","spirit","medium","tarot","vestkyn","satan","exorc","mag"],"okultismus a víra",[["Library",2,"okultní"],["Warding",2],["Herd",1.5,"kult"],["Folkloric Bane",1.5]]],
  [["hacker","programator","ajtak","technik","pocitac","it "],"technika",[["Security System",2.5],["Zeroed",2.5],["Contacts",1.5,"online"]]],
  [["pravnik","advokat","soudce","politik","urednik","magistrat","radni","starost","poslan","diplomat"],"úřady a politika",[["Influence",3],["Contacts",2,"úřady"],["Resources",1.5],["Status",1]]],
  [["lovec","mysliv","hunter","stopar"],"lov",[["Bloodhound",2.5],["Hidden Armory",2],["Retainers",1,"psi"]]],
  [["ridic","taxik","taxi","kamion","kuryr","rozvoz","uber"],"řízení",[["Check the Trunk",3],["Contacts",1.5]]],
  [["barman","barmank","cisnik","servirk","klub","nocni podnik","vyhazovac"],"noční podniky",[["Contacts",2.5,"noční život"],["Herd",2]]],
  [["cizin","emigr","zahranic","imigr","uprchl","prekladat","tlumoc"],"cizina a jazyky",[["Linguistics",3]]],
  [["narkoman","zavisl","fetak","feťak","alkohol","drog","heroin","pervitin","opilec"],"závislost",[["Addiction",3],["High Functioning Addict",2.5]]],
  [["krasn","svudn","okouzl","sexy","atraktiv","prekrasn"],"vzhled",[["Beautiful",3],["Stunning",1.5]]],
  [["oskliv","znetvor","jizv","popalen","zohyzd"],"vzhled",[["Ugly",2.5],["Remarkable Feature",2]]],
  [["tajem","skryva","zatajil","dvoji zivot"],"tajemství",[["Dark Secret",2.5],["Mask",1.5]]],
  [["dluh","dluzi","laskavost"],"dluhy",[["Prestation Debts",3]]],
  [["paranoi","nedover","opatrn"],"opatrnost",[["Security System",2],["Postern",2]]],
  [["rodin","deti","dcer","syn ","sourozen","manzel","matk","otec","babick"],"rodina",[["Allies",2,"rodina"],["Herd",1.5,"rodina"]]],
  [["pohreb","nekrolog","oficialne mrtv","prohlasen za mrtv"],"smrt",[["Known Corpse",3]]],
  [["slavn","celebrit","hvezd","znama tvar","znamy z"],"sláva",[["Famous Face",2.5],["Fame",2.5],["Stalkers",1.5]]],
  [["stary","starec","stoleti","stoleti","stredovek","staroveky","pamatuje"],"stáří",[["Custodian of History",2],["Living in the Past",2],["Old Town Memory",1.5]]],
  [["zvire","zvirat","pes","psi","kocky","vlk","koni"],"zvířata",[["Retainers",2,"zvířata"]]]];
const TIPS_AGE={childe:[["Mawla",1.5,"sire, který tě ještě vede"],["Known Corpse",1.5],["Known Blankbody",1]],neonate:[["Mawla",1],["Contacts",1]],
  ancilla:[["Status",2],["Domain",1.5],["Linguistics",1],["Living in the Past",1.5],["Adversary",1]]};
const tipNorm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
function advTips(c,ctx,ageKey,rows){const L=S.lib.merits,acc={};
  const add=(name,w,why,note)=>{const m=L.find(x=>lc(x.name)===lc(name));if(!m)return;const a=acc[m.id]||(acc[m.id]={m,s:0,why:[],note:""});a.s+=w;if(why&&!a.why.includes(why))a.why.push(why);if(note&&!a.note)a.note=note};
  const cl=tipNorm(c.clan);for(const k in TIPS_CLAN)if(cl&&cl.includes(k))TIPS_CLAN[k].forEach(([n,w,nt])=>add(n,w,`klan ${c.clan}`,nt&&nt!=="flaw"?nt:""));
  const pr=tipNorm(c.predator);for(const k in TIPS_PRED)if(pr&&pr.includes(k))TIPS_PRED[k].forEach(([n,w,nt])=>add(n,w,`predátor ${c.predator}`,nt&&nt!=="flaw"?nt:""));
  const sk=c.skills||{};for(const k in TIPS_SKILL){const v=+(sk[k]&&sk[k].v)||0;if(v>=3){const nm=(SKILL_LIST.find(x=>x[0]===k)||[])[2]||k;TIPS_SKILL[k].forEach(n=>add(n,v>=4?2.5:1.8,`${nm} ${v}`))}}
  const at=c.attrs||{};if((+at.cha||0)>=4){add("Beautiful",1.5,`Charisma ${at.cha}`);add("Fame",1,`Charisma ${at.cha}`)}
  if((+at.int||0)>=4)add("Library",1.5,`Inteligence ${at.int}`);if((+at.res||0)>=4)add("Tempered Will",1.5,`Odhodlání ${at.res}`);
  if((+at.res||0)+(+at.com||0)<=3)add("Weak-Willed",1.5,"nízká Willpower");if((+at.cha||0)<=1)add("Ugly",1,"Charisma 1");
  const dm=ctx&&ctx.discs||{};for(const k in TIPS_DISC)if((dm[k]||0)>0)TIPS_DISC[k].forEach(([n,nt])=>add(n,1.2,`disciplína ${k.replace(/\b\w/g,x=>x.toUpperCase())}`,nt||""));
  (TIPS_AGE[ageKey]||[]).forEach(([n,w,nt])=>add(n,w,`věk: ${({childe:"childe",neonate:"neonate",ancilla:"ancilla"})[ageKey]}`,nt||""));
  const txt=" "+tipNorm([c.concept,c.ambition,c.desire,c.sire,...Object.values(c.story||{})].join(" ")).replace(/[^a-z0-9 ]/g," ")+" ";
  TIPS_WORDS.forEach(([ws,lbl,list])=>{const hit=ws.find(w=>txt.includes(" "+w));if(hit)list.forEach(([n,w,nt])=>add(n,w,`v popisu: „${lbl}“`,nt||""))});
  const out=Object.values(acc).filter(a=>{if(rows.some(r=>lc(r.name)===lc(a.m.name)))return false;const why=advBlock(a.m,rows,ctx);if(!why)return true;if(/^Vyžaduje/.test(why)&&!/Vyžaduje [A-Z][a-z]+ [2-5]/.test(why)&&!libFind("disciplines",why.replace(/^Vyžaduje /,"").replace(/ \d$/,""))){a.req=why;return true}return false});
  out.sort((a,b)=>b.s-a.s||b.why.length-a.why.length);
  const isF=a=>a.m.kind==="flaw";return {good:out.filter(a=>!isF(a)),bad:out.filter(isF)}}
function tipsHtml(c,ctx,ageKey,rows,scope){const T=advTips(c,ctx,ageKey,rows),all=!!UI.tipsAll;
  const g=T.good.slice(0,all?14:6),b=T.bad.slice(0,all?8:3);if(!g.length&&!b.length)return "";
  const dots=m=>"●".repeat(m.dots[0]);
  const item=a=>`<div class="tip"><div class="tip-h"><b>${esc(a.m.name)}</b> <span class="small muted">${esc(a.m.cz||"")}</span> <span class="mono small">${dots(a.m)}</span>${a.note?` <span class="small muted">· např. ${esc(a.note)}</span>`:""}
    <button class="btn sm" data-act="pickAdv" data-id="${a.m.id}"${scope?` data-scope="${scope}"`:""} style="margin-left:auto">+ Přidat</button></div>
    <div class="tip-why">${a.why.slice(0,3).map(w=>`<span class="chip">${esc(w)}</span>`).join("")}</div><div class="small muted tip-d">${a.req?`<b>${esc(a.req)}</b> – přidej i to. `:""}${esc(a.m.desc||"")}</div></div>`;
  const more=T.good.length>6||T.bad.length>3;
  return `<div class="card tipsbox"><div class="card-h"><span class="wsub">💡 Mohlo by se ti hodit</span>${more?`<button class="btn sm ghost" data-act="tipsAll" style="margin-left:auto">${all?"Méně":"Ukázat víc"}</button>`:""}</div>
   <p class="small muted" style="margin:4px 0 8px">Návrhy podle klanu, predátora, dovedností, disciplín, věku a toho, co jsi napsal do konceptu a příběhu. Jen inspirace – vyber, co sedí k příběhu.</p>
   ${g.length?`<div class="tipgrp"><span class="label">Výhody a zázemí</span>${g.map(item).join("")}</div>`:""}${b.length?`<div class="tipgrp"><span class="label">Slabosti, které k postavě sedí</span>${b.map(item).join("")}</div>`:""}</div>`}
{const _w=vWiz;vWiz=function(){const h=_w.apply(this,arguments);const D=S.draft;if(!D||WSTEPS[D.step]&&WSTEPS[D.step][0]!=="adv")return h;
  let box="";try{const pg=predGains(),rows=[...pg.map(x=>({...x,pred:true})),...D.c.adv];box=tipsHtml(D.c,{clan:D.c.clan,discs:wzDiscMap()},D.wz.age,rows,"d")}catch(e){}
  if(!box)return h;const mark='<div class="card"><div class="card-h"><span class="wsub">Tvoje volba</span>';const i=h.indexOf(mark);return i<0?h:h.slice(0,i)+box+h.slice(i)}}
Object.assign(A,{tipsAll:()=>{UI.tipsAll=!UI.tipsAll;render()}});
