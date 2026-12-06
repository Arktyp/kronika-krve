/* ===================== KONTROLA POSTAVY (zpětná kompatibilita) ===================== */
// lvl: err = porušené pravidlo, warn = chybí / k doplnění, info = upozornění; fix = automatická oprava
function auditChar(c){const out=[],A0=(lvl,sec,msg,fix)=>out.push({lvl,sec,msg,fix});if(!c)return out;
  // identita
  [["name","jméno"],["concept","koncept"],["clan","klan"],["predator","Predator Type"],["ambition","Ambition"],["desire","Desire"]].forEach(([k,l])=>{if(!String(c[k]||"").trim())A0("warn","Identity",`Chybí ${l}.`)});
  Object.entries(MAXLEN).forEach(([k,m])=>{const n=String(c[k]||"").length;if(n>m)A0("info","Identity",`${MAXLAB[k]} má ${n} znaků (nejvýš ${m}) – v PDF se zmenší, případně zkrátí.`)});
  const cl=c.clan&&libFind("clans",c.clan);if(c.clan&&!cl)A0("info","Identity",`Klan „${c.clan}“ není v knihovně – Bane a klanové disciplíny se nepočítají.`);
  if(c.predator&&!libFind("predators",c.predator))A0("info","Identity",`Predator Type „${c.predator}“ není v knihovně – chybí hod lovu.`);
  if(c.predGrant?.guess)A0("info","Identity",`Výhody z typu predátora (${c.predGrant.pred}) jsou odhadnuté – zkontroluj je v Identity.`,x=>{if(x.predGrant)delete x.predGrant.guess});
  if(cl&&!["core","variant"].includes(c.baneV))A0("info","Identity","Není zvolená varianta Bane.",x=>{x.baneV="core"});
  if(cl&&c.baneV==="variant"&&!cl.vbane)A0("info","Identity","Klan nemá alternativní Bane – použije se základní.",x=>{x.baneV="core"});
  // atributy a dovednosti
  ATTR_LIST.forEach(([k,en])=>{const v=+c.attrs[k]||0;if(v<1)A0("err","Attributes",`${en} má 0 teček – minimum je 1.`,x=>{x.attrs[k]=1});if(v>5)A0("err","Attributes",`${en} má víc než 5 teček.`)});
  SKILL_LIST.forEach(([k,en])=>{const s=c.skills[k]||{};if(+s.v>5)A0("err","Skills",`${en} má víc než 5 teček.`);
    if(String(s.spec||"").trim()&&!(+s.v>0))A0("info","Skills",`${en}: specializace bez tečky v dovednosti (např. z typu predátora) – zvaž tečku.`);
    if(FREE_SPEC.includes(k)&&+s.v>0&&!String(s.spec||"").trim())A0("warn","Skills",`${en} potřebuje aspoň jednu specializaci (Academics, Craft, Performance a Science ji mají povinnou).`)});
  // disciplíny
  const dm=discMapOf(c.disc);
  c.disc.forEach(d=>{const L=d.name&&libFind("disciplines",d.name),nm=d.name||"(bez názvu)",v=+d.v||0;
    if(!d.name)A0("err","Disciplines","Disciplína bez názvu.");else if(!L)A0("info","Disciplines",`${nm} není v knihovně – síly a pooly nejsou známé.`);
    if(L){const kn=(d.known||[]);if(kn.length>v)A0("warn","Disciplines",`${nm} ${v}: má ${kn.length} ${plural(kn.length,"sílu","síly","sil")} – na každou tečku patří jedna.`);
      if(kn.length<v)A0("warn","Disciplines",`${nm} ${v}: vybráno jen ${kn.length} ${plural(kn.length,"síla","síly","sil")} – chybí ${v-kn.length}.`);
      kn.forEach(n=>{const p=L.powers.find(x=>x.name===n);if(!p)A0("info","Disciplines",`${nm}: síla „${n}“ není v knihovně.`);else{if(p.level>v)A0("err","Disciplines",`${nm}: ${n} je level ${p.level}, ale disciplína má jen ${v}.`);if(p.req&&!reqOk(p.req,dm))A0("warn","Disciplines",`${nm}: ${n} je amalgam a vyžaduje ${p.req}.`)}});
      if(L.rituals?.length&&v>0){const rs=d.rituals||[];if(!rs.length)A0("info","Disciplines",`${nm}: ${L.ritKind==="Ceremony"?"zatím žádná ceremonie":L.ritKind==="Formula"?"zatím žádná formule":"zatím žádný ritual"} – při tvorbě je jeden levelu 1 zdarma.`);
        rs.forEach(n=>{const r=L.rituals.find(x=>x.name===n);if(!r)A0("info","Disciplines",`${nm}: „${n}“ není v knihovně.`);else if(r.level>v)A0("err","Disciplines",`${nm}: ${n} je level ${r.level}, disciplína má ${v}.`)})}}});
  // výhody
  const names=c.adv.map(a=>lc(a.name));
  c.adv.forEach((a,i)=>{if(!a.name){A0("warn","Advantages","Merit/Flaw bez názvu.");return}const m=libFind("merits",a.name);
    if(!m){A0("info","Advantages",`${a.name} není v knihovně.`);}
    else{if(a.kind!==m.kind)A0("info","Advantages",`${a.name} je v knihovně jako ${(KINDS[m.kind]||[m.kind])[0]}, na listu jako ${(KINDS[a.kind]||[a.kind||"?"])[0]}.`,x=>{x.adv[i].kind=m.kind});
      if(!m.dots.includes(+a.v||0))A0("warn","Advantages",`${a.name}: ${+a.v||0} ${plural(+a.v||0,"tečka","tečky","teček")} – povoleno ${m.dots.join(", ")}.`);
      (m.excl||[]).forEach(x=>{if(names.includes(lc(x))&&lc(x)!==lc(a.name)&&lc(a.name)<lc(x))A0("err","Advantages",`${a.name} a ${x} se navzájem vylučují.`)})}
    const miss=detMissing(a,a.det);if(miss.length)A0("warn","Advantages",`${a.name}: doplň ${miss.join(", ")}.`)});
  // rozpočet teček při tvorbě (7 Advantages + 2 Flaws, Ancilla +2/+2); nepočítá výhody z typu predátora a tečky koupené za XP
  if(!c.example){const ag=advAge(c),A=AGES[ag]||AGES.neonate,mNeed=7+(A.adv||0),fNeed=2+(A.flaw||0);
   const bought=a=>c.xp.filter(x=>x.key==="adv:"+a.id&&(+x.amt||0)<0).length;
   let m=0,f=0;c.adv.forEach(a=>{if(libFind("merits",a.name)?.tb)return;const v=Math.max(0,(+a.v||0)-(+a.fromPred||0)-bought(a));if(a.kind==="flaw")f+=v;else m+=v});
   const tag=` (${A.en}; bez výhod z typu predátora a nákupů za XP)`;
   advBudget(m,f,mNeed,fNeed).out.forEach(([lv,t])=>A0(lv,"Advantages",t.replace(/\.$/,"")+tag+"."))}
  // stopy
  if(!String(c.convictions||"").trim())A0("warn","Convictions","Chybí Convictions.");if(!String(c.touchstones||"").trim())A0("warn","Convictions","Chybí Touchstones.");
  const t=c.trk;if(t.hum<0||t.hum>10)A0("err","Stavy",`Humanity ${t.hum} je mimo rozsah 0–10.`,x=>{x.trk.hum=Math.max(0,Math.min(10,x.trk.hum))});
  if(t.hunger<0||t.hunger>5)A0("err","Stavy",`Hunger ${t.hunger} je mimo rozsah 0–5.`,x=>{x.trk.hunger=Math.max(0,Math.min(5,x.trk.hunger))});
  if((+t.hp.sup||0)+(+t.hp.agg||0)>hpMax(c))A0("warn","Stavy","Zranění je víc než políček Health.");
  if((+t.wp.sup||0)+(+t.wp.agg||0)>wpMax(c))A0("warn","Stavy","Poškození Willpower je víc než políček.");
  // vybavení
  (c.items||[]).forEach((it,i)=>{if(!it.name)return;const L=libFind("items",it.name);
    if(!it.cat&&L&&(L.cat||L.dmg||L.armor))A0("info","Equipment",`${it.name}: doplnit typ, Damage a Armor z knihovny.`,x=>{const o=x.items[i];o.cat=o.cat||L.cat||"";o.dmg=o.dmg||L.dmg||"";o.armor=o.armor||L.armor||""});
    else{const m=(it.note||"").match(/damage\s*:?\s*([+-]?\d+)/i);if(m&&!it.dmg)A0("info","Equipment",`${it.name}: Damage ${m[1]} je jen v poznámce.`,x=>{const o=x.items[i];o.dmg=(+m[1]>=0?"+":"")+(+m[1]);o.cat=o.cat||"weapon"})}});
  // XP
  if(xpAvail(c)<0)A0("err","XP",`Utraceno o ${-xpAvail(c)} XP víc, než postava získala.`);
  if(!c.xpMode)A0("info","XP","Postava není uzamčená – změny teček nestojí XP.");
  return out}
const AUD_LV={err:["Chyba","need over"],warn:["Doplnit","need"],info:["Info","need ok"]};
const AUD_SEC={Identity:"Identity",Attributes:"Attributes",Skills:"Skills",Disciplines:"Disciplines",Advantages:"Merits",Convictions:"Convictions",Equipment:"Equipment"};
function auditCount(c){const a=auditChar(c);return {err:a.filter(x=>x.lvl==="err").length,warn:a.filter(x=>x.lvl==="warn").length,info:a.filter(x=>x.lvl==="info").length,fix:a.filter(x=>x.fix).length,all:a}}
function auditBox(c){const n=auditCount(c),open=UI.audit===c.id;
  const sum=n.err+n.warn?`${n.err?`<span class="need over">${n.err} ${plural(n.err,"chyba","chyby","chyb")}</span>`:""}${n.warn?`<span class="need">${n.warn} k doplnění</span>`:""}`:`<span class="need ok">vše v pořádku</span>`;
  return `<div class="note audit" style="margin-bottom:16px"><div class="inline"><b>Kontrola postavy</b>${sum}${n.info?`<span class="small muted">${n.info} info</span>`:""}<span style="margin-left:auto" class="inline">${n.fix?`<button class="btn sm" data-act="auditFix">Opravit automaticky (${n.fix})</button>`:""}<button class="btn sm ghost" data-act="auditToggle">${open?"Skrýt":"Zobrazit"}</button></span></div>
  ${open?`<ul class="audl">${n.all.map(x=>`<li><span class="${AUD_LV[x.lvl][1]}">${AUD_LV[x.lvl][0]}</span><span class="small muted">${esc(x.sec)}</span><span class="grow">${esc(x.msg)}</span>${x.fix?'<span class="small muted">opraví se automaticky</span>':""}${AUD_SEC[x.sec]?`<button class="btn sm ghost" data-act="auditGo" data-s="${AUD_SEC[x.sec]}">Přejít</button>`:""}</li>`).join("")||"<li>Nic k řešení.</li>"}</ul>
  ${c.xpMode&&n.all.some(x=>x.lvl!=="info"&&!/doplň/.test(x.msg))?`<p class="small muted" style="margin:6px 0 0">Postava je uzamčená. Prázdné rozpisy Backgrounds doplníš i tak; ostatní opravy udělej přes „Odemknout volné úpravy“ (po dohodě s Vypravěčem).</p>`:""}`:""}</div>`}
function importDone(nc){ensurePredGrant(nc);const n=auditCount(nc);UI.audit=nc.id;UI.tab="sheet";render();window.scrollTo(0,0);
  toast(n.err+n.warn?`Postava naimportována – ${n.err+n.warn} ${plural(n.err+n.warn,"věc","věci","věcí")} ke kontrole`:"Postava naimportována – vše v pořádku")}
function importObj(obj){
  if(!obj||obj.app!=="nocni-archiv"||!obj.data){toast("Tohle není export z Kroniky krve");return}
  if(obj.kind==="character"){if(S.chars[obj.data.id]){UI.pendingImport=obj;render();return}const nc=addChar(obj.data);importDone(nc)}
  else if(obj.kind==="library"){const n=mergeLib(obj.data);toast(`Knihovna: ${n} ${plural(n,"položka","položky","položek")}`)}
  else if(obj.kind==="backup"){(obj.data.chars||[]).forEach(ch=>addChar(ch,false));if(obj.data.lib)mergeLib(obj.data.lib);toast("Záloha obnovena")}
  render();
}

/* ===================== PRŮVODCE ===================== */
const WSTEPS=[["concept","Concept","Koncept"],["clan","Clan","Klan"],["age","Age & Generation","Věk a generace"],["attrs","Attributes","Atributy"],["skills","Skills","Dovednosti"],["pred","Predator Type","Typ predátora"],["disc","Disciplines","Disciplíny"],["adv","Merits & Flaws","Výhody a slabosti"],["motiv","Convictions","Přesvědčení"],["story","Look & History","Vzhled a příběh"],["sum","Summary","Shrnutí"]];
// vzhled a příběh: [klíč, anglicky, česky, nápověda, příklady]
const STORY=[["look","Appearance","Vzhled","Jak působí na první pohled – postava, oblečení, styl.",["Vysoká, hubená, vždy v černém kabátě a s rudou rtěnkou","Zavalitý chlap v montérkách, ruce od oleje","Elegantní stařec v třídílném obleku s holí"]],
 ["marks","Distinguishing Features","Poznávací znamení","Co si lidé zapamatují – jizvy, tetování, šperk, vada.",["Jizva přes levé obočí","Tetování havrana na zápěstí","Prsten s černým kamenem, který nikdy nesundá","Jedno oko světlejší než druhé"]],
 ["manner","Mannerisms & Voice","Chování a hlas","Jak mluví, gesta, zlozvyky, čím prozradí, že není člověk.",["Mluví tiše a nikdy nemrkne","Pořád si pohrává se zapalovačem, i když oheň nesnáší","Oslovuje všechny „zlato“","Když lže, je až příliš konkrétní"]],
 ["mortal","Mortal Life","Smrtelný život","Kým byl/a před smrtí – práce, rodina, sny, co ztratil/a.",["Zdravotní sestra na nočních směnách, rozvedená, dcera v Brně","Student práv, který víc času trávil v klubech než ve škole","Policista ve výslužbě, vdovec"]],
 ["embrace","The Embrace","Přeměna","Jak, kde a proč tě sire přeměnil – a co si z té noci pamatuješ.",["Přeměněn/a jako trest za to, co jsem viděl/a","Sire mě sledoval/a měsíce a pak si mě vybral/a","Umíral/a jsem po nehodě a někdo mi nabídl krev"]],
 ["sireRel","Relationship with Sire","Vztah k sire","Co k němu cítíš, co tě naučil, kde je teď.",["Zmizel hned po přeměně – hledám ho","Pořád mě řídí a já neumím říct ne","Nenávidím ho, ale dlužím mu všechno"]]];
function newDraft(){const c=newChar("");ATTR_LIST.forEach(a=>c.attrs[a[0]]=0);c.generation="13th";return fixDraft({step:0,c,wz:{}})}
function fixDraft(D0){const w=D0.wz=D0.wz||{};const def={age:"neonate",xp:15,dist:"balanced",d2:"",d1:"",predDisc:"",predOther:false,predSpec:null,predSpecText:{},predSkill:"",predSpecFree:"",predPick:{},predSplit:{},known:{},rit:{},convs:[{c:"",t:""}]};
  for(const k in def)if(w[k]===undefined)w[k]=clone(def[k]);if(!D0.c.baneV)D0.c.baneV="core";D0.c.adv=(D0.c.adv||[]).filter(a=>!a.pred);return D0}
const cnt=vals=>vals.reduce((m,v)=>(m[v]=(m[v]||0)+1,m),{});
function needEq(need,counts){const ks=new Set([...Object.keys(need),...Object.keys(counts).filter(k=>+k>0)]);for(const k of ks)if((need[k]||0)!==(counts[k]||0))return false;return true}
function needChips(need,counts){return [...new Set([...Object.keys(need),...Object.keys(counts).filter(k=>+k>0)])].map(Number).sort((a,b)=>b-a).map(l=>{const h=counts[l]||0,n=need[l]||0;return `<span class="need ${h===n?"ok":h>n?"over":""}">${"●".repeat(l)} ${h}/${n}</span>`}).join("")}
const wzAge=()=>AGES[S.draft.wz.age]||AGES.neonate;
const wzPred=()=>libFind("predators",S.draft.c.predator);
function predDiscOpts(pr,clan){return (pr?.disc||[]).map(d=>Array.isArray(d)?{n:d[0],clans:d[1].split("/").map(s=>s.trim())}:{n:d}).filter(o=>!o.clans||o.clans.map(lc).includes(lc(clan)))}
function wzDiscDots(){const w=S.draft.wz,o={};const add=(n,v)=>{if(n)o[n]=Math.min(5,(o[n]||0)+v)};add(w.d2,2);add(w.d1,1);add(w.predDisc,1);return o}
const wzDiscMap=()=>Object.fromEntries(Object.entries(wzDiscDots()).map(([n,v])=>[lc(n),v]));
// zisky z predátora podle voleb hráče
function predGains(){const pr=wzPred(),w=S.draft.wz;if(!pr)return [];const out=[];
  (pr.gain||[]).forEach((sl,i)=>{if(sl.split){const sp=w.predSplit[i]||{};sl.among.forEach(([n,k])=>{const v=+sp[n]||0;if(v>0)out.push({name:n,kind:k,v,note:"",pred:true})});return}
    const idx=sl.length===1?0:(w.predPick[i]??-1);if(idx>=0&&sl[idx])out.push({name:sl[idx].n,kind:sl[idx].k,v:sl[idx].v,note:sl[idx].note||"",pred:true})});
  const merged=[];out.forEach(r=>{const ex=merged.find(x=>lc(x.name)===lc(r.name)&&x.kind===r.kind&&!libFind("merits",r.name)?.multi);if(ex){ex.v+=r.v;if(r.note)ex.note=[ex.note,r.note].filter(Boolean).join(", ")}else merged.push({...r})});return merged}
function wzSpecChoice(){const pr=wzPred(),w=S.draft.wz;if(!pr)return null;
  if(w.predSpec==="other")return w.predSkill&&w.predSpecFree.trim()?[w.predSkill,w.predSpecFree.trim()]:null;
  const i=w.predSpec;if(i==null||!pr.specs[i])return null;const txt=(w.predSpecText[i]??pr.specs[i][1]).trim();return txt?[pr.specs[i][0],txt]:null}
function specState(){const c=S.draft.c;let have=0,need=1;SKILL_LIST.forEach(([k])=>{const s=c.skills[k];if(s.v>0){have+=String(s.spec||"").split(",").filter(x=>x.trim()).length;if(FREE_SPEC.includes(k))need++}});return {have,need}}
function wzRel(a,pg){pg=pg||predGains();const L=libFind("merits",a.name);
  const ext=L&&!L.multi?pg.find(p=>lc(p.name)===lc(a.name)):null;
  const up=!ext?pg.find(p=>(L?.upg||[]).map(lc).includes(lc(p.name))):null;return {ext,up}}
const advCost=(a,pg)=>{const r=wzRel(a,pg);return r.up?Math.max(0,(+a.v||0)-r.up.v):(+a.v||0)};
function advSums(){const c=S.draft.c,ag=wzAge(),pg=predGains();let m=0,f=0;c.adv.forEach(a=>{const L=libFind("merits",a.name);if(L?.tb)return;const v=advCost(a,pg);if(a.kind==="flaw")f+=v;else m+=v});return {m,f,mNeed:7+ag.adv,fNeed:2+ag.flaw}}
// výsledný seznam: vlastní + z predátora (rozšíření se sečtou, vylepšení nahradí)
function wzFinalAdv(){const pg=predGains().map(p=>({...p,predV:p.v})),own=[];
  S.draft.c.adv.forEach(a=>{const {ext,up}=wzRel(a);
    if(ext){const p=pg.find(x=>lc(x.name)===lc(a.name));if(p){p.v+=+a.v||0;p.note=[p.note,a.note].filter(Boolean).join(" · ");return}}
    if(up){const i=pg.findIndex(x=>lc(x.name)===lc(up.name));if(i>=0)pg.splice(i,1)}own.push({...a})});
  return own.concat(pg)}
const isThin=c=>/thin/i.test(c.clan||""), isCaitiff=c=>/caitiff/i.test(c.clan||"");
function wzDiscChoices(){const c=S.draft.c,cl=libFind("clans",c.clan);const cd=clanDiscs(cl);return !cl||isCaitiff(c)||!cd.length?S.lib.disciplines.map(d=>d.name):cd}
function distWarn(need,have,scheme,unassigned){const lv=[...new Set([...Object.keys(need),...Object.keys(have)].map(Number))].filter(l=>l>0).sort((a,b)=>b-a);
  const over=lv.filter(l=>(have[l]||0)>(need[l]||0)),under=lv.filter(l=>(have[l]||0)<(need[l]||0));
  const D=l=>"●".repeat(l),X=n=>n+"×";
  const want=Object.keys(need).map(Number).sort((a,b)=>b-a).map(l=>`${X(need[l])} ${D(l)}`).join(", ");
  if(!over.length&&!(under.length&&!unassigned))return "";
  const lines=over.map(l=>need[l]?`Máš ${X(have[l])} ${D(l)}, ale smíš jen ${X(need[l])}.`:`${D(l)} v tomhle rozložení vůbec není – máš ${X(have[l])}.`);
  if(!over.length)lines.push(...under.map(l=>`Chybí ${X(need[l]-(have[l]||0))} ${D(l)}.`));
  return `<div class="distwarn" role="alert"><b>Špatné rozdělení teček.</b> ${lines.join(" ")}<br>Mělo by být rozděleno ${scheme}: ${want}.</div>`}
function wzWarnModal(k){if(!UI.wzWarn||UI.wzWarn==="finishOk")return "";const fin=UI.wzWarn==="finish",iss=wzIssues().filter(x=>fin||x[0]===k);
  return `<div class="modal-bg" data-act="wzWarnClose"><div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="mwT" data-act="modalNoop">
  <h3 id="mwT">${fin?"Opravdu vytvořit postavu?":"Jsi si jistý, že chceš pokračovat?"}</h3>
  <p>${fin?"Postava neodpovídá pravidlům tvorby:":"V tomhle kroku není všechno rozdělené správně:"}</p><ul>${iss.map(x=>`<li>${esc(x[1])}</li>`).join("")}</ul>
  <p class="small muted">${fin?"Postavu můžeš vytvořit i tak a opravit ji později na listu.":"Můžeš pokračovat a vrátit se k tomu později – chyby uvidíš i ve shrnutí."}</p>
  <div class="inline" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-act="wzWarnClose">Zpět k opravě</button><button class="btn pri" data-act="${fin?"wzFinishForce":"wzNextForce"}">${fin?"Vytvořit i tak":"Pokračovat i tak"}</button></div></div></div>`}
function wzIssues(){const D0=S.draft,c=D0.c,w=D0.wz,out=[],pr=wzPred();
  if(!c.name.trim())out.push(["concept","Postava nemá jméno."]);if(!c.concept.trim())out.push(["concept","Chybí koncept."]);
  if(!c.clan.trim())out.push(["clan","Není vybraný klan."]);
  const ac=cnt(ATTR_LIST.map(([k])=>c.attrs[k]||0));
  if(ac[0])out.push(["attrs",`${ac[0]} ${plural(ac[0],"atribut nemá","atributy nemají","atributů nemá")} žádnou tečku.`]);else if(!needEq(ATTR_NEED,ac))out.push(["attrs","Rozdělení neodpovídá schématu 4 / 3·3·3 / 2·2·2·2 / 1."]);
  const sc=cnt(SKILL_LIST.map(([k])=>c.skills[k].v).filter(v=>v>0));if(!needEq(SKILL_DIST[w.dist].need,sc))out.push(["skills",`Tečky neodpovídají rozložení ${SKILL_DIST[w.dist].en}.`]);
  const sp=specState();if(sp.have!==sp.need)out.push(["skills",`Specialties: máš ${sp.have}, mělo by být ${sp.need}.`]);
  if(!c.predator.trim())out.push(["pred","Není vybraný typ predátora."]);
  if(pr){if(!w.predDisc)out.push(["pred","Vyber disciplínu, kterou ti typ predátora dává."]);if(!wzSpecChoice())out.push(["pred","Vyber specializaci z typu predátora."]);
    (pr.gain||[]).forEach((sl,i)=>{if(sl.split){const sum=Object.values(w.predSplit[i]||{}).reduce((a,b)=>a+(+b||0),0);if(sum!==sl.split)out.push(["pred",`Rozděl ${sl.split} ${plural(sl.split,"tečku","tečky","teček")} mezi ${sl.among.map(x=>x[0]).join(" / ")} (máš ${sum}).`])}else if(sl.length>1&&(w.predPick[i]??-1)<0)out.push(["pred",`Vyber: ${sl.map(o=>o.n).join(" nebo ")}.`])});
    if(pr.noClans?.map(lc).includes(lc(c.clan)))out.push(["pred",`${pr.name} není dostupný pro ${c.clan}.`])}
  if(!isThin(c)){if(!w.d2||!w.d1)out.push(["disc","Vyber dvě disciplíny (●● a ●)."]);else if(w.d2===w.d1)out.push(["disc","Disciplína ●● a ● musí být různá."])}
  const dd=wzDiscDots(),dm=wzDiscMap();for(const n in dd){const L=libFind("disciplines",n);const k=(w.known[n]||[]);if(L&&L.powers.length&&k.length!==dd[n])out.push(["disc",`${n}: vybráno ${k.length} z ${dd[n]} ${plural(dd[n],"síly","sil","sil")}.`]);
    k.forEach(pn=>{const p=L?.powers.find(x=>x.name===pn);if(p&&p.req&&!reqOk(p.req,dm))out.push(["disc",`${pn} je amalgam a vyžaduje ${p.req}.`])})}
  for(const n in dd){const L=libFind("disciplines",n);if(!L?.rituals?.length)continue;const r1=L.rituals.filter(r=>r.level===1&&!ritBlock(r,dd[n],w.known[n]||[]));const sel=L.rituals.find(r=>r.name===w.rit[n]);
    if(sel&&ritBlock(sel,dd[n],w.known[n]||[]))out.push(["disc",`${sel.name}: ${ritBlock(sel,dd[n],w.known[n]||[])}.`]);else if(!sel&&r1.length)out.push(["disc",`${n}: vyber ${isFormula(L)?"formuli":L.ritKind==="Ceremony"?"ceremonii":"ritual"} zdarma.`])}
  const av=advSums();advBudget(av.m,av.f,av.mNeed,av.fNeed).out.filter(x=>x[0]==="warn").forEach(x=>out.push(["adv",x[1]]));
  {const fin=wzFinalAdv(),ks=detKeys(fin);fin.forEach((a,i)=>{const m=detMissing(a,(w.det||{})[ks[i]]);if(m.length)out.push(["adv",`${a.name}: doplň ${m.join(", ")}.`])})}
  const all=wzFinalAdv(),ctx={clan:c.clan,discs:dm};
  all.forEach((a,i)=>{const L=libFind("merits",a.name);if(!L)return;const others=all.filter((_,j)=>j!==i);const why=advBlock({...L,multi:true,upg:[]},others,ctx);if(why&&!/^Už máš/.test(why))out.push(["adv",`${a.name}: ${why}.`]);if(a.v>Math.max(...L.dots))out.push(["adv",`${a.name}: maximum je ${Math.max(...L.dots)} ${plural(Math.max(...L.dots),"tečka","tečky","teček")}.`])});
  if(!w.convs.some(x=>x.c.trim()))out.push(["motiv","Chybí aspoň jedno Conviction."]);if(w.convs.some(x=>x.c.trim()&&!x.t.trim()))out.push(["motiv","Každé Conviction by mělo mít svůj Touchstone."]);
  return out}
const exChips=(path,arr)=>`<div class="exs"><span class="small muted">Příklady:</span>${arr.map(x=>`<button class="ex" data-act="wzFill" data-path="${path}" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div>`;
const wf=(path,en,ph="",cz)=>`<label class="field"><span class="label">${cz?T(en,cz):G(en)}</span><input type="text" data-df="${path}" value="${esc(getPath(S.draft,path))}" placeholder="${esc(ph)}"></label>`;

const WG={
 concept:{h:"Kdo je tvá postava?",p:"Začni jednou větou: kým byla za života a kým je teď. Koncept ti pomůže rozhodnout všechno ostatní. Jméno klidně doplň až na konci.",tips:["Mysli na to, co bude postava v kronice dělat: vyjednávat, pátrat, bojovat nebo intrikovat?","Zeptej se Vypravěče, jakou kroniku chystá. Může mít omezení na klany nebo sekty."]},
 clan:{h:"Vyber klan",p:"Klan je tvá upíří rodina. Dává ti tři klanové disciplíny, prokletí (Bane) a nutkání (Compulsion). U většiny klanů můžeš místo základního prokletí vzít alternativní.",tips:["Sociální hra: Toreador, Ventrue, The Ministry, Ravnos.","Pátrání a tajemství: Nosferatu, Malkavian, Hecata.","Boj a přímá akce: Brujah, Gangrel, Banu Haqim.","Alternativní Bane jsou z Players Guide – domluv se s Vypravěčem, jestli je povoluje."]},
 age:{h:"Jak dlouho jsi mrtvý?",p:"Věk určuje generaci, Blood Potency a kolik startovních XP dostaneš. Většina kronik začíná s Neonate.",tips:["Hodnoty jsou výchozí podle V5. Vypravěč je může změnit, XP i generaci můžeš přepsat.","Sire = upír, který tě přeměnil. Dobrý háček pro příběh."]},
 attrs:{h:"Rozděl atributy",p:"Máš devět atributů. Jeden dej na 4, tři na 3, čtyři na 2 a jeden na 1.",tips:["Najeď na atribut a uvidíš, k čemu slouží.","Stamina + 3 = Health. Composure + Resolve = Willpower.","Rváč: Strength 4 · Stamina, Dexterity, Wits 3 · …","Vyjednavačka: Charisma 4 · Manipulation, Composure, Wits 3 · …"]},
 skills:{h:"Dovednosti a specializace",p:"Vyber, jak široké znalosti postava má, a rozděl tečky. Nakonec přidej specializace – stačí kliknout na návrh.",tips:["Academics, Craft, Performance a Science dostanou zdarma specializaci, pokud v nich máš aspoň 1 tečku.","K tomu jednu volnou specializaci kamkoli.","Specializace z typu predátora se přidá zvlášť v dalším kroku."]},
 pred:{h:"Jak loviš?",p:"Typ predátora popisuje, jak se živíš. Dá ti tečku disciplíny, specializaci, případně změní Humanity a přidá Merits, Backgrounds a Flaws. Vybíráš jen z toho, co typ nabízí.",tips:["Výhody a slabosti z predátora se do dalšího kroku přenesou samy a nepočítají se do limitu.","Některé typy nejsou pro všechny klany (např. Ventrue nemůže být Bagger ani Farmer).","Homebrew typy jsou vlastní tvorba – ověř je s Vypravěčem."]},
 disc:{h:"Disciplíny a síly",p:"Ze svých klanových disciplín si vezmi jednu na 2 tečky a jinou na 1 tečku. Za každou tečku vybereš jednu sílu na stejné nebo nižší úrovni.",tips:["Najeď na sílu a uvidíš, co umí.","Amalgamy vyžadují tečky v jiné disciplíně – bez nich je nelze vybrat.","Síly označené HB jsou homebrew – ověř s Vypravěčem, jestli je povoluje.","Pod každou silou je dice pool, hod proti a cena. Hvězdička * znamená dotvořené údaje.","Tečka z typu predátora se přičte automaticky."]},
 adv:{h:"Výhody a slabosti",p:"",tips:["Backgrounds = svět kolem tebe (Haven, Resources, Contacts). Merits = tvé přednosti. Flaws = komplikace.","Některé věci se vylučují (Haven × No Haven, Beautiful × Ugly). Aplikace je nepustí dohromady.","Pod každou položkou vidíš, co ti dává při zvoleném počtu teček."]},
 motiv:{h:"Co tě drží člověkem",p:"Convictions jsou zásady, které tě drží při Humanity. Ke každé patří Touchstone – živý smrtelník, který ji ztělesňuje. Vezmi 1–3. Ambition je dlouhodobý cíl, Desire to, co chceš teď.",tips:["Když Touchstone zemře nebo se ti odcizí, tvá Humanity trpí.","Touchstone potřebuje jméno a vztah: „Klára, sestra, studuje medicínu v Brně“."]},
 story:{h:"Jak vypadáš a odkud jdeš",p:"Tohle nejsou čísla, ale postava. Popiš vzhled, poznávací znamení a chování, které budeš u stolu hrát, a krátce příběh: kým jsi byl/a za života, jak proběhla přeměna a co tě váže k sire. Nic tu není povinné.",tips:["Stačí pár vět – víc doplníš během hry.","Dobrý detail chování je vidět u stolu: hlas, gesto, zlozvyk.","Smrtelný život je zdroj Touchstones, Backgrounds i háčků pro Vypravěče."]},
 sum:{h:"Zkontroluj postavu",p:"Tady vidíš výsledek. Upozornění tvorbu neblokují – domluva s Vypravěčem a homebrew mají přednost.",tips:["Po vytvoření najdeš postavu na listu, kde můžeš upravit cokoli.","Startovní XP se zapíšou do Deníku a XP. Postava se uzamkne do režimu XP – na listu pak kupuješ tečky a aplikace hlídá, jestli máš dost XP."]}
};
// úvodní okno ke každému kroku průvodce: co se tu děje, co vybíráš a proč
const WINTRO={
 concept:{what:"Dáš postavě jméno a jednou větou řekneš, kdo je – čím byl za života a čím je teď.",pick:["Jméno postavy (a své jméno jako hráče)","Kroniku – v jakém městě a příběhu hraješ","Koncept – jedna věta, třeba „Noční taxikář, který ví příliš mnoho“"],why:"Koncept je kompas. Podle něj se pak rozhoduješ ve všech dalších krocích – co umí, koho zná, jak se krmí."},
 clan:{what:"Vybereš klan – upíří rod, do kterého tě tvůj stvořitel přivedl.",pick:["Klan (Brujah, Toreador, Nosferatu…)","Prokletí (Bane) – základní, nebo alternativní verzi"],why:"Klan určuje tři disciplíny, které se učíš nejsnáz, prokletí, se kterým musíš žít, a nutkání (Compulsion), které tě občas ovládne."},
 age:{what:"Určíš, jak dlouho už jsi upírem a kdo tě přeměnil.",pick:["Věk: Childe, Neonate nebo Ancilla","Generaci a stvořitele (sire)","Startovní XP"],why:"Starší upír má silnější krev (Blood Potency) a víc výhod, ale i víc slabostí a nižší Humanity. Většina kronik začíná s Neonate."},
 attrs:{what:"Rozdělíš tečky do devíti atributů – tělo, společenské vlohy a mysl.",pick:["Jeden atribut na 4","Tři na 3, čtyři na 2 a jeden na 1"],why:"Atributy jsou základ každého hodu kostkami. Z nich se počítá i Health (Stamina + 3) a Willpower (Composure + Resolve)."},
 skills:{what:"Vybereš, co se postava za život naučila, a přidáš specializace.",pick:["Rozložení: Vyvážený, Všeuměl nebo Specialista","Tečky do dovedností","Specializace – zúžení dovednosti, které dá +1 kostku"],why:"Hod je vždy atribut + dovednost. Tady rozhoduješ, v čem bude postava dobrá a kde bude tápat."},
 pred:{what:"Vybereš typ predátora – způsob, jakým každou noc získáváš krev.",pick:["Typ predátora (Alleycat, Siren, Sandman…)","Disciplínu a specializaci, které typ dává","Výhody a slabosti, které z typu plynou"],why:"Lov je jádro hry. Typ predátora určuje, čím hážeš při lovu, a přidá postavě zázemí i potíže, které z toho stylu plynou."},
 disc:{what:"Rozdělíš tečky do disciplín – nadpřirozených schopností své krve – a vybereš síly.",pick:["Dvě tečky do jedné klanové disciplíny a jednu do druhé","Ke každé tečce jednu sílu","Případně jeden ritual nebo ceremonii zdarma"],why:"Disciplíny jsou to, co z tebe dělá upíra. Každá síla má cenu (Rouse check) a některé ohrožují Maškarádu."},
 adv:{what:"Vybereš výhody (Merits a Backgrounds) a slabosti (Flaws) a rozepíšeš je.",pick:["Merits a Backgrounds za přidělené tečky","Flaws za povinné tečky","Kdo jsou tví spojenci, služebníci, kontakty, stádo…"],why:"Backgrounds jsou svět kolem tebe – lidé a zdroje, které ve hře opravdu použiješ. Flaws dávají Vypravěči háčky na příběh."},
 motiv:{what:"Určíš, co postavu drží člověkem a co chce.",pick:["Convictions – zásady, které nepřekročíš","Touchstones – živé lidi, kteří ty zásady ztělesňují","Ambition a Desire – dlouhodobý cíl a touhu na teď"],why:"Když jednáš proti svým zásadám nebo přijdeš o Touchstone, trpí Humanity. Ambition a Desire dávají postavě směr ve hře."},
 story:{what:"Popíšeš, jak postava vypadá a jak se chová, a krátce její příběh.",pick:["Vzhled a poznávací znamení","Chování, hlas a manýry","Smrtelný život, přeměnu a vztah k sire"],why:"Čísla říkají, co postava umí – tohle říká, kdo je. Vypravěč z toho bere háčky na příběh a ostatní hráči si tě zapamatují."},
 sum:{what:"Zkontroluješ celou postavu, než ji vytvoříš.",pick:["Projdi přehled a případná upozornění","Klikni na krok, který chceš opravit"],why:"Po vytvoření se postava uzamkne – další zlepšení už stojí XP. Teď je poslední chvíle měnit věci zdarma."}};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.querySelector(".modal.intro")){A.wzIntroClose()}});
let NOINTRO=false;try{NOINTRO=localStorage.getItem(LKEY+"-nointro")==="1"}catch(e){}
function wzIntroModal(k,n){const w=S.draft.wz;w.seen=w.seen||{};const open=UI.introOpen===k||(!NOINTRO&&!w.seen[k]);if(!open)return "";
  const I=WINTRO[k],[,en,cz]=WSTEPS.find(x=>x[0]===k)||[];if(!I)return "";
  return `<div class="modal-bg" data-act="wzIntroClose"><div class="modal intro" role="dialog" aria-modal="true" aria-labelledby="wiT" data-act="modalNoop">
   <span class="label">Krok ${n} z ${WSTEPS.length}</span><h3 id="wiT">${esc(en)} <span class="small muted" style="font-family:var(--f-body)">· ${esc(cz)}</span></h3>
   <p class="lead">${esc(I.what)}</p>
   <div class="ibox"><b>Co tu vybíráš</b><ul>${I.pick.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
   <div class="ibox why"><b>Proč na tom záleží</b><p>${esc(I.why)}</p></div>
   <p class="small muted">Nápověda zůstává i vlevo vedle kroku. Úvod kdykoli znovu otevřeš tlačítkem „? Úvod kroku“.</p>
   <div class="inline" style="justify-content:space-between;margin-top:12px;flex-wrap:wrap;gap:10px"><label class="small inline"><input type="checkbox" data-act="wzIntroOff" ${NOINTRO?"checked":""} style="accent-color:var(--blood)"> Úvody už neukazovat</label><button class="btn pri" data-act="wzIntroClose">Jdu na to</button></div></div></div>`}
function vWiz(){
  const D0=S.draft,[k,en,cz]=WSTEPS[D0.step],g1=WG[k],iss=wzIssues(),mine=iss.filter(x=>x[0]===k);
  let p=g1.p;if(k==="adv"){const a=advSums();p=`Máš ${a.mNeed} teček na Merits a Backgrounds a musíš si vzít ${a.fNeed} ${plural(a.fNeed,"tečku","tečky","teček")} Flaws. ${TABLE.extraAdv?" Výhod můžeš mít i víc – za každou tečku navíc si ale vezmi jednu tečku Flaws navíc (pravidlo vašeho stolu).":""}`}
  return `<ol class="steps">${WSTEPS.map(([sk,se,sc],i)=>`<li><button data-act="wzGo" data-i="${i}" title="${sc}" aria-current="${i===D0.step}" class="${i<D0.step&&!iss.some(x=>x[0]===sk)?"done":""}"><span class="mono">${i+1}</span>${se}</button></li>`).join("")}</ol>
  <div class="wiz"><aside class="guide"><span class="label">Krok ${D0.step+1} z ${WSTEPS.length}</span><h2>${T(en,cz)}</h2><p><b>${g1.h}</b></p><p>${p}</p><ul>${g1.tips.map(t=>`<li>${t}</li>`).join("")}</ul>
  <div class="inline" style="margin-top:6px">${k!=="sum"?`<button class="btn sm" data-act="wzRandStep" data-k="${k}">Náhodně vyplnit tento krok</button>`:""}${UI.confirm==="rall"?`<span class="confirm">Přepsat celou postavu? <button class="btn sm pri" data-act="wzRandAll">Ano</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn sm ghost" data-act="askRandAll">Náhodná postava (vše)</button>`}</div>
  <p class="small muted">Náhoda dodržuje pravidla V5 – výsledek pak můžeš libovolně upravit.</p><button class="btn sm ghost" data-act="wzIntroOpen" data-k="${k}" style="margin-top:6px">? Úvod kroku</button></aside>
  <div class="work">${WB[k]()}
  ${k!=="sum"?(mine.length?`<div class="issues">${mine.map(x=>`<div>${esc(x[1])}</div>`).join("")}</div>`:`<div class="allok">Tento krok je hotový.</div>`):""}
  <div class="wnav"><button class="btn" data-act="wzPrev" ${D0.step===0?"disabled":""}>← Zpět</button>${k==="sum"?`<button class="btn pri" data-act="wzFinish">Vytvořit postavu</button>`:`<button class="btn pri" data-act="wzNext">Dál: ${WSTEPS[D0.step+1][1]} →</button>`}</div></div></div>${UI.wzWarn?wzWarnModal(k):wzIntroModal(k,D0.step+1)}`;
}
const discCard=(n,pressed,act,extra="",dis="")=>{const L=libFind("disciplines",n);return `<button class="opt" data-act="${act}" data-n="${esc(n)}" ${extra} aria-pressed="${pressed}"${dis?" disabled":""} data-tip="${esc(L?.use||"")}"><span class="inline"><strong>${esc(n)}</strong>${L?srcChip(L.source):""}</span><span>${esc(L?.desc||"Bez popisu – doplň v Knihovně.")}</span>${discInfo(L,true)}${dis?`<span class="why">${esc(dis)}</span>`:""}</button>`};
const WB={
 concept(){return `<div class="grid g2">${wf("c.name","Name","Jak se postava jmenuje?")}${wf("c.player","Player")}${wf("c.chronicle","Chronicle","např. Praha by Night")}</div>${wf("c.concept","Concept","Jedna věta o postavě")}
  ${exChips("c.concept",["Noční taxikář, který ví příliš mnoho","Kurátorka galerie, co sbírá cizí tajemství","Vyhořelý kriminalista","Influencerka, která už nesmí na slunce","Bývalý kněz hledající rozhřešení","Hacker ze Žižkova"])}`},
 clan(){const c=S.draft.c,cl=libFind("clans",c.clan);
  return `<div class="opts">${S.lib.clans.map(x=>`<button class="opt" data-act="wzClan" data-n="${esc(x.name)}" aria-pressed="${c.clan===x.name}"><span class="inline"><strong>${esc(x.name)}</strong>${srcChip(x.source)}</span><span>${esc(x.disciplines)}</span><span class="muted">Bane: ${esc(x.bane?.n||"")}${x.vbane?` · alt. ${esc(x.vbane.n)}`:""}</span></button>`).join("")}</div>
  ${cl?`<div class="card"><div class="wsub">${G("Bane")}</div><p class="small muted" style="margin-bottom:10px">Vyber, které prokletí tvá postava nese.</p><div class="list">
   <label class="radio${c.baneV!=="variant"?" on":""}"><input type="radio" name="bane" data-act="wzBane" data-v="core" ${c.baneV!=="variant"?"checked":""}><span><b>${esc(cl.bane.n)}</b> <span class="muted small">základní</span><br><span class="small">${esc(cl.bane.t)}</span></span></label>
   ${cl.vbane?`<label class="radio${c.baneV==="variant"?" on":""}"><input type="radio" name="bane" data-act="wzBane" data-v="variant" ${c.baneV==="variant"?"checked":""}><span><b>${esc(cl.vbane.n)}</b> <span class="muted small">alternativní · ${Ti("Variant Bane","",GL["Variant Bane"][1])}</span><br><span class="small">${esc(cl.vbane.t)}</span></span></label>`:`<p class="small muted">Tento klan nemá alternativní prokletí.</p>`}</div>
   ${cl.comp?`<p class="small" style="margin-top:12px">${Ti("Compulsion","Nutkání",GL.Compulsion[1])}: <b>${esc(cl.comp.n)}</b> – ${esc(cl.comp.t)}</p>`:""}</div>`:""}
  <div class="grid g2">${wf("c.clan","Clan","napiš vlastní","Jiný klan nebo rodokmen")}</div>`},
 age(){const w=S.draft.wz,ag=wzAge();return `<div class="opts">${Object.entries(AGES).map(([key,a])=>`<button class="opt" data-act="wzAge" data-a="${key}" aria-pressed="${w.age===key}"><strong>${T(a.en,a.cz)}</strong><span>${a.desc}</span><span class="mono small">Start: ${a.xp} XP</span></button>`).join("")}</div>
  <div class="grid g4">${wf("c.generation","Generation")}${wf("c.sire","Sire","kdo tě přeměnil")}${wf("c.embrace","Embraced","např. 2009")}<label class="field"><span class="label">${G("Starting XP")}</span><input type="number" min="0" data-df="wz.xp" value="${esc(w.xp)}"></label></div>
  <p class="small muted">Blood Potency pro ${ag.en}: <b class="mono">${ag.bp}</b></p>`},
 attrs(){const c=S.draft.c,ac=cnt(ATTR_LIST.map(([k])=>c.attrs[k]||0));
  return `<div class="need-row"><span class="small muted">Rozdělení:</span>${needChips(ATTR_NEED,ac)}${ac[0]?`<span class="need">nepřiřazeno ${ac[0]}</span>`:""}</div>
  <div class="grid g3">${ATTRS.map(([g2,gc,a])=>`<div class="trait-col"><span class="label">${T(g2,gc)}</span>${a.map(([k,n,cz,ds])=>`<div class="wtrait">${T(n,cz,ds)}${dots("c.attrs."+k,c.attrs[k],4,"","d")}</div>`).join("")}</div>`).join("")}</div>
  ${distWarn(ATTR_NEED,(({0:_,...r})=>r)(ac),"4 / 3 / 3 / 3 / 2 / 2 / 2 / 2 / 1",ac[0]||0)}
  <p class="small muted">Health ${(c.attrs.sta||0)+3} · Willpower ${(c.attrs.com||0)+(c.attrs.res||0)}</p>`},
 skills(){const c=S.draft.c,w=S.draft.wz,sc=cnt(SKILL_LIST.map(([k])=>c.skills[k].v).filter(v=>v>0)),sp=specState(),withDots=SKILL_LIST.filter(([k])=>c.skills[k].v>0);
  return `<div class="opts">${Object.entries(SKILL_DIST).map(([key,d])=>`<button class="opt" data-act="wzDist" data-d="${key}" aria-pressed="${w.dist===key}"><strong>${T(d.en,d.cz)}</strong><span>${d.desc}</span></button>`).join("")}</div>
  <div class="need-row"><span class="small muted">Rozdělení:</span>${needChips(SKILL_DIST[w.dist].need,sc)}</div>
  <div class="grid g3">${SKILLS.map(([g2,gc,a])=>`<div class="trait-col"><span class="label">${T(g2,gc)}</span>${a.map(([k,n,cz,ds])=>`<div class="wtrait">${T(n,cz,ds+(FREE_SPEC.includes(k)?"\nSpecializace zdarma, pokud máš aspoň 1 tečku.":""))}${dots("c.skills."+k+".v",c.skills[k].v,4,"","d")}</div>`).join("")}</div>`).join("")}</div>
  ${distWarn(SKILL_DIST[w.dist].need,sc,`podle ${SKILL_DIST[w.dist].en} (${SKILL_DIST[w.dist].cz})`,Object.values(SKILL_DIST[w.dist].need).reduce((a,b)=>a+b,0)>Object.values(sc).reduce((a,b)=>a+b,0)?1:0)}
  <div class="card"><div class="card-h"><span class="wsub">${G("Specialties")}</span><span class="need ${sp.have===sp.need?"ok":sp.have>sp.need?"over":""}" id="specNeed">${sp.have}/${sp.need}</span></div>
  ${withDots.length?withDots.map(([k,n,cz,,sug])=>`<div class="specrow"><div class="top"><span style="min-width:130px">${T(n,cz)}${FREE_SPEC.includes(k)?' <span class="req">povinná</span>':""}</span><input type="text" class="grow" data-df="c.skills.${k}.spec" value="${esc(c.skills[k].spec)}" placeholder="vlastní nebo vyber níže"></div><div class="exs">${sug.map(x=>`<button class="ex" data-act="wzSpecSug" data-k="${k}" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div></div>`).join(""):`<p class="small muted">Nejdřív přiděl tečky dovednostem.</p>`}</div>`},
 pred(){const c=S.draft.c,w=S.draft.wz,pr=wzPred();
  let h=`<div class="opts">${S.lib.predators.map(p=>{const no=p.noClans?.map(lc).includes(lc(c.clan))?`Není pro ${c.clan}`:"";return `<button class="opt" data-act="wzPred" data-n="${esc(p.name)}" aria-pressed="${c.predator===p.name}"${no?" disabled":""}><span class="inline"><strong>${esc(p.name)}</strong>${srcChip(p.source)}</span><span>${esc(p.desc)}</span><span class="mono small">${esc(p.pool)}</span>${no?`<span class="why">${no}</span>`:""}</button>`}).join("")}</div>`;
  if(!pr)return h;
  const opts=predDiscOpts(pr,c.clan),dm=wzDiscMap();
  h+=`<div class="card"><div class="wsub">1. ${T("Discipline +1","Disciplína +1 tečka")}</div><p class="small muted" style="margin:4px 0 10px">${esc(pr.name)} ti dá tečku v jedné z těchto disciplín.</p>
   <div class="opts">${opts.map(o=>discCard(o.n,w.predDisc===o.n,"wzPredDisc")).join("")}</div>
   ${w.predOther?`<p class="small muted" style="margin:12px 0 8px">Ostatní disciplíny (domluv se s Vypravěčem):</p>${[["V5","V5"],["Homebrew","Homebrew"],["V20","V20 – bez sil"]].map(([src,lbl])=>{const xs=S.lib.disciplines.filter(d=>!opts.some(o=>o.n===d.name)&&(d.source==="V5"||d.source==="V20"?d.source:"Homebrew")===src);return xs.length?`<p class="small muted" style="margin:8px 0 6px">${lbl}</p><div class="opts">${xs.map(d=>discCard(d.name,w.predDisc===d.name,"wzPredDisc")).join("")}</div>`:""}).join("")}<button class="btn sm ghost" data-act="wzPredOther" style="margin-top:8px">Skrýt ostatní</button>`:`<button class="btn sm ghost" data-act="wzPredOther" style="margin-top:10px">Vybrat jinou disciplínu…</button>`}</div>`;
  h+=`<div class="card"><div class="wsub">2. ${G("Specialty")}</div><div class="list" style="margin-top:10px">${pr.specs.map(([sk,txt],i)=>{const S2=SK[sk];const on=w.predSpec===i;return `<label class="radio${on?" on":""}"><input type="radio" name="pspec" data-act="wzPredSpec" data-i="${i}" ${on?"checked":""}><span style="flex:1;min-width:0"><b>${S2?esc(S2[1]):esc(sk)}</b> <span class="muted small">${S2?esc(S2[2]):""}</span>${on?`<input type="text" data-df="wz.predSpecText.${i}" value="${esc(w.predSpecText[i]??txt)}" style="margin-top:6px">`:` (${esc(txt)})`}</span></label>`}).join("")}
   <label class="radio${w.predSpec==="other"?" on":""}"><input type="radio" name="pspec" data-act="wzPredSpec" data-i="other" ${w.predSpec==="other"?"checked":""}><span style="flex:1;min-width:0"><b>Jiná…</b>${w.predSpec==="other"?`<span class="inline" style="margin-top:6px"><select data-df="wz.predSkill" class="grow"><option value="">— dovednost —</option>${SKILL_LIST.map(([k,n,cz])=>`<option value="${k}"${w.predSkill===k?" selected":""}>${n} · ${cz}</option>`).join("")}</select><input type="text" class="grow" data-df="wz.predSpecFree" value="${esc(w.predSpecFree)}" placeholder="specializace"></span>`:""}</span></label></div></div>`;
  h+=`<div class="card"><div class="wsub">3. ${G("Humanity")} a ${G("Blood Potency")}</div><p style="margin-top:8px">${pr.hum?`Humanity <b class="mono">${pr.hum>0?"+":""}${pr.hum}</b>`:"Humanity beze změny"} · ${pr.bp?`Blood Potency <b class="mono">+${pr.bp}</b>`:"Blood Potency beze změny"}</p><p class="small muted">Dáno typem predátora, započítá se samo.</p></div>`;
  h+=`<div class="card"><div class="wsub">4. ${T("Merits, Backgrounds & Flaws","Výhody, zázemí a slabosti")}</div><p class="small muted" style="margin:4px 0 6px">Přenesou se do kroku Merits & Flaws a nepočítají se do limitu.</p>${(pr.gain||[]).map((sl,i)=>{
    if(sl.split){const sp=w.predSplit[i]||{},sum=Object.values(sp).reduce((a,b)=>a+(+b||0),0);return `<div class="gainrow"><span>Rozděl <b>${sl.split}</b> ${plural(sl.split,"tečku","tečky","teček")} mezi: <span class="need ${sum===sl.split?"ok":sum>sl.split?"over":""}">${sum}/${sl.split}</span></span>${sl.among.map(([n,k])=>{const L=libFind("merits",n),max=L?Math.max(...L.dots):sl.split;return `<div class="inline">${kindChip(k)}<span class="termi" data-tip="${esc(meritTip(L))}" tabindex="0" style="min-width:140px">${esc(n)}</span>${dots(`wz.predSplit.${i}.${n}`,+sp[n]||0,Math.min(max,sl.split),"","d",L&&L.dots.length<max?L.dots:null)}</div>`}).join("")}</div>`}
    if(sl.length===1){const o=sl[0],L=libFind("merits",o.n);return `<div class="gainrow"><div class="inline">${kindChip(o.k)}<span class="termi" data-tip="${esc(meritTip(L))}" tabindex="0">${esc(o.n)}</span><span class="mono">${"●".repeat(o.v)}</span>${o.note?`<span class="muted small">${esc(o.note)}</span>`:""}</div><span class="small muted">${esc(gainText(L,o.v))}</span></div>`}
    return `<div class="gainrow"><span class="small">Vyber jedno:</span>${sl.map((o,j)=>{const L=libFind("merits",o.n),on=w.predPick[i]===j;return `<label class="radio${on?" on":""}"><input type="radio" name="pp${i}" data-act="wzPredPick" data-i="${i}" data-j="${j}" ${on?"checked":""}><span>${kindChip(o.k)} <b>${esc(o.n)}</b> <span class="mono">${"●".repeat(o.v)}</span>${o.note?` <span class="muted small">${esc(o.note)}</span>`:""}<br><span class="small muted">${esc(gainText(L,o.v))}</span></span></label>`}).join("")}</div>`}).join("")||`<p class="small muted">Tento typ nedává žádné výhody ani slabosti.</p>`}</div>`;
  return h},
 disc(){const c=S.draft.c,w=S.draft.wz,ch=wzDiscChoices(),dd=wzDiscDots(),dm=wzDiscMap();
  let h=isThin(c)?`<p class="note">Thin-blood začínají bez klasických disciplín – sílu jim dávají Thin-blood Merits a Thin-Blood Alchemy. Výběr níže je volitelný.</p>`:isCaitiff(c)?`<p class="note">Caitiff si vybírají z libovolných disciplín.</p>`:!libFind("clans",c.clan)?`<p class="note">Klan „${esc(c.clan||"—")}“ není v knihovně, nabízím všechny disciplíny.</p>`:"";
  const more=UI.discMore?S.lib.disciplines.filter(x=>!ch.includes(x.name)):[];
  const grp=(slot)=>[["V5","Mimo klan (V5)"],["Homebrew","Homebrew"],["V20","V20 – bez sil, doplníš sám"]].map(([src,lbl])=>{const xs=more.filter(x=>(x.source==="V5"||x.source==="V20"?x.source:"Homebrew")===src);return xs.length?`<p class="small muted" style="margin:8px 0 6px">${lbl}</p><div class="opts">${xs.map(x=>discCard(x.name,w[slot]===x.name,"wzD",`data-slot="${slot}"`,slot==="d1"&&x.name===w.d2?"Už máš na ●●":"")).join("")}</div>`:""}).join("");
  const moreBtn=`<button class="btn sm ghost" data-act="discMore">${UI.discMore?"Skrýt ostatní disciplíny":"Ukázat i ostatní disciplíny (mimo klan a homebrew)…"}</button>`;
  h+=`<div class="wsub">Disciplína na ●●</div><div class="opts">${ch.map(n=>discCard(n,w.d2===n,"wzD","data-slot=\"d2\"")).join("")}</div>${grp("d2")}${moreBtn}`;
  h+=`<div class="wsub">Disciplína na ●</div><div class="opts">${ch.map(n=>discCard(n,w.d1===n,"wzD","data-slot=\"d1\"",n===w.d2?"Už máš na ●●":"")).join("")}</div>${grp("d1")}`;
  if((w.d2&&!ch.includes(w.d2))||(w.d1&&!ch.includes(w.d1)))h+=`<p class="note">Máš vybranou disciplínu mimo svůj klan. Pravidla V5 to při tvorbě nepovolují – domluv se s Vypravěčem.</p>`;
  if(w.predDisc)h+=`<p class="small muted">+1 tečka z typu predátora: <b>${esc(w.predDisc)}</b></p>`;
  h+=`<div class="wsub">${G("Powers")}</div><div class="list">${Object.entries(dd).map(([n,v])=>{const L=libFind("disciplines",n),k=w.known[n]||[];
   return `<div class="card"><div class="card-h"><strong style="font-family:var(--f-display);font-size:1.3rem">${esc(n)}</strong><span class="mono">${"●".repeat(v)}</span><span class="need ${L&&L.powers.length?(k.length===v?"ok":k.length>v?"over":""):""}" style="margin-left:auto">vybráno ${k.length}/${v}</span></div>${discInfo(L,false)}
   ${L&&L.powers.length?`<div class="powers">${L.powers.slice().sort((a,b)=>a.level-b.level).map(p=>{const amOk=!p.req||reqOk(p.req,dm),dis=p.level>v||(!amOk&&!k.includes(p.name));return `<label class="pw${dis?" locked":""}" data-tip="${esc(powerTip(p))}"><input type="checkbox" data-act="wzPower" data-d="${esc(n)}" data-p="${esc(p.name)}" ${k.includes(p.name)?"checked":""} ${dis?"disabled":""}><span class="lvl">${p.level}</span><span>${esc(p.name)}${p.src==="Homebrew"?' <span class="chip hb">HB</span>':""}${p.req?`<span class="req">amalgam · ${esc(p.req)}</span>`:""}<span class="pline">${esc(pLine(p))}</span></span></label>`}).join("")}</div>`:`<p class="small muted">Knihovna nemá síly této disciplíny – doplníš je na listu jako vlastní.</p>`}
   ${L&&L.rituals?.length?`<div style="margin-top:12px"><span class="label">${isFormula(L)?"Formule zdarma":L.ritKind==="Ceremony"?"Ceremonie zdarma":"Ritual zdarma"}</span><p class="small muted">Při tvorbě dostaneš ${isFormula(L)?"jednu formuli levelu 1 (další dostaneš za každou další tečku – doplníš na listu)":L.ritKind==="Ceremony"?"jednu ceremonii levelu 1 – musíš znát sílu, kterou vyžaduje":"jeden ritual levelu 1"}.</p><div class="list" style="gap:6px">${L.rituals.filter(r=>r.level===1).map(r=>{const why=ritBlock(r,v,k),on=w.rit[n]===r.name;return `<label class="radio${on?" on":""}" data-tip="${esc(ritTip(L,r))}"><input type="radio" name="rit-${esc(n)}" data-act="wzRit" data-d="${esc(n)}" data-n="${esc(r.name)}" ${on?"checked":""} ${why?"disabled":""}><span><b>${esc(r.name)}</b> <span class="small muted">${esc(r.src)}</span><br><span class="small">${esc(r.desc)}</span>${why?`<br><span class="small" style="color:var(--blood)">${esc(why)}</span>`:""}</span></label>`}).join("")}</div></div>`:""}</div>`}).join("")||`<p class="small muted">Nejdřív vyber disciplíny výše.</p>`}</div>`;
  return h},
 adv(){const c=S.draft.c,a=advSums(),pg=predGains(),ctx={clan:c.clan,discs:wzDiscMap()},rows=c.adv.concat(pg);
  const predHtml=pg.map((x,i)=>{const L=libFind("merits",x.name);
    const upBy=c.adv.find(o=>wzRel(o,pg).up&&lc(wzRel(o,pg).up.name)===lc(x.name));
    const extBy=c.adv.find(o=>wzRel(o,pg).ext&&lc(o.name)===lc(x.name));
    let ex="";
    if(!upBy&&L){if(!L.multi&&!extBy&&x.v<Math.max(...L.dots))ex+=`<button class="btn sm" data-act="wzExt" data-n="${esc(x.name)}">+ Přidat tečky do ${esc(x.name)}</button>`;
      S.lib.merits.filter(u=>(u.upg||[]).map(lc).includes(lc(x.name))&&!c.adv.some(o=>lc(o.name)===lc(u.name))).forEach(u=>{const why=advBlock(u,rows,ctx);if(!why)ex+=`<button class="btn sm" data-act="wzUpg" data-n="${esc(u.name)}">Vylepšit na ${esc(u.name)} (${"●".repeat(u.dots[0])})</button>`})}
    return advRow(x,i,"_pred","d",true,{},ex,upBy?upBy.name:"")}).join("");
  const bg=advBudget(a.m,a.f,a.mNeed,a.fNeed);
  return `<div class="need-row"><span class="need ${bg.mCls}">Merits + Backgrounds ${a.m}/${a.mNeed}${bg.ef?` <small>(+${bg.ef} za Flaws navíc)</small>`:""}</span><span class="need ${bg.fCls}">Flaws ${a.f}/${a.fNeed}${bg.em?` <small>(+${bg.em} za výhody navíc)</small>`:""}</span></div>${bg.out.filter(x=>x[0]==="info"||x[1].includes("navíc")).map(x=>`<p class="small${x[0]==="warn"?"":" muted"}" style="margin:4px 0 0${x[0]==="warn"?";color:var(--blood)":""}">${esc(x[1])}</p>`).join("")}
  ${pg.length?`<div class="card"><div class="wsub">Z typu predátora (${esc(c.predator)})</div><p class="small muted" style="margin:4px 0 6px">Zdarma. Můžeš je rozšířit o další tečky nebo vylepšit – zaplatíš jen rozdíl.</p>${predHtml}</div>`:""}
  <div class="card"><div class="card-h"><span class="wsub">Tvoje volba</span>${UI.pick.open&&UI.pick.ctx==="wiz"?"":`<button class="btn" data-act="pickOpen" data-ctx="wiz" style="margin-left:auto">+ Přidat z knihovny</button>`}</div>
  ${UI.pick.open&&UI.pick.ctx==="wiz"?advPicker(rows,ctx,"d"):""}
  <div>${c.adv.length?c.adv.map((x,i)=>advRow(x,i,"c.adv","d",false,wzRel(x,pg))).join(""):`<p class="small muted">Zatím nic. Otevři nabídku a vyber.</p>`}</div>${wzDetSection()}</div>`},
 story(){const st=S.draft.c.story||{};return `<p class="small muted" style="margin:0 0 12px">Nepovinné – ale čím víc tu napíšeš, tím snáz se postava hraje. Klikni na příklad, nebo napiš vlastní.</p>${STORY.map(([k,en,cz,hint,ex])=>`<div class="card" style="margin-bottom:10px"><label class="field"><span class="label">${T(en,cz,hint)}</span><textarea data-df="c.story.${k}" rows="3" placeholder="${esc(hint)}">${esc(st[k]||"")}</textarea></label>${exChips("c.story."+k,ex)}</div>`).join("")}`},
 motiv(){const w=S.draft.wz;
  return `<div class="list">${w.convs.map((x,i)=>`<div class="card"><div class="grid g2"><label class="field"><span class="label">${G("Conviction")} ${i+1}</span><input type="text" data-df="wz.convs.${i}.c" value="${esc(x.c)}" placeholder="Zásada, kterou neporušíš"></label><label class="field"><span class="label">${G("Touchstone")}</span><input type="text" data-df="wz.convs.${i}.t" value="${esc(x.t)}" placeholder="Jméno, vztah, kde žije"></label></div>${w.convs.length>1?`<button class="btn sm ghost" data-act="rm" data-scope="d" data-path="wz.convs" data-i="${i}" style="margin-top:6px">Odebrat</button>`:""}</div>`).join("")}</div>
  ${w.convs.length<3?`<button class="btn" data-act="wzAddConv">+ Další Conviction</button>`:""}
  <div class="exs"><span class="small muted">Příklady:</span>${["Nikdy neublížím dítěti.","Dané slovo neporuším.","Nikoho nenechám zemřít, když ho můžu zachránit.","Rodinu chráním za každou cenu.","Nebudu nikomu otrokem."].map(x=>`<button class="ex" data-act="wzConvEx" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div>
  <div class="grid g2">${wf("c.ambition","Ambition","dlouhodobý cíl")}${wf("c.desire","Desire","co chceš teď")}</div>
  ${exChips("c.ambition",["Stát se Harpií Prahy","Zjistit, kdo mě přeměnil a proč","Vybudovat vlastní doménu na Smíchově"])}
  ${exChips("c.desire",["Dostat se dnes na Elysium","Najít ztracený deník","Zastrašit nového souseda z Camarilly"])}`},
 sum(){const D0=S.draft,c=D0.c,w=D0.wz,ag=wzAge(),pr=wzPred(),iss=wzIssues(),dd=wzDiscDots(),cl=libFind("clans",c.clan);
  const hum=Math.max(0,Math.min(10,7+ag.hum+(+pr?.hum||0))),bp=Math.min(10,ag.bp+(+pr?.bp||0));
  const st=(en,v)=>`<div class="stat"><span class="label">${G(en)}</span><span class="v mono">${v}</span></div>`;
  const bane=cl?(c.baneV==="variant"&&cl.vbane?cl.vbane:cl.bane):null;
  return `<div class="card"><h3 style="font-size:1.8rem">${esc(c.name||"Bez jména")}</h3><p class="muted">${esc(c.concept||"bez konceptu")} · ${esc(c.clan||"bez klanu")} · ${esc(c.predator||"bez typu predátora")} · ${esc(ag.en)}, ${esc(c.generation)}</p>
  <div class="xpsum" style="margin-top:14px">${st("Health",(c.attrs.sta||0)+3)}${st("Willpower",(c.attrs.com||0)+(c.attrs.res||0))}${st("Humanity",hum)}${st("Blood Potency",bp)}${st("Hunger",1)}<div class="stat"><span class="label">XP</span><span class="v mono">${+w.xp||0}</span></div></div>
  <p class="small" style="margin-top:14px">Disciplines: ${Object.entries(dd).map(([n,v])=>`${esc(n)} ${"●".repeat(v)}`).join(" · ")||"žádné"}</p>${bane?`<p class="small">Bane: <b>${esc(bane.n)}</b> – ${esc(bane.t)}</p>`:""}</div>
  ${iss.length?`<div class="card"><span class="label">Ještě zkontroluj</span><div class="issues" style="margin-top:8px">${iss.map(x=>`<div><button class="btn sm ghost" data-act="wzGo" data-i="${WSTEPS.findIndex(s=>s[0]===x[0])}">${WSTEPS.find(s=>s[0]===x[0])[1]}</button> ${esc(x[1])}</div>`).join("")}</div></div>`:`<div class="allok">Všechno sedí podle pravidel V5.</div>`}`}
};
function wzFinish(){
  const Dr=S.draft,w=Dr.wz,ag=wzAge(),pr=wzPred(),c=fixChar(clone(Dr.c));c.id=uid();
  ATTR_LIST.forEach(([k])=>{if(!c.attrs[k])c.attrs[k]=1});
  const sc=wzSpecChoice();if(sc&&c.skills[sc[0]]){const s=c.skills[sc[0]];s.spec=s.spec?s.spec+", "+sc[1]:sc[1]}
  c.disc=Object.entries(wzDiscDots()).map(([name,v])=>({id:uid(),name,v,known:(w.known[name]||[]).slice(),custom:[],rituals:w.rit&&w.rit[name]?[w.rit[name]]:[]}));
  const finA=wzFinalAdv(),finK=detKeys(finA);
  c.adv=finA.map((a,ix)=>({id:uid(),kind:a.kind,name:a.name,v:a.v,note:a.pred?["z predátora",a.note].filter(Boolean).join(" · "):(a.note||""),det:clone((w.det||{})[finK[ix]]||{}),...(a.pred?{fromPred:a.predV??a.v}:{})}));
  c.predGrant=pr?{pred:pr.name,disc:w.predDisc||"",spec:sc||null,hum:+pr.hum||0,bp:+pr.bp||0,adv:finA.filter(a=>a.pred).map(a=>({name:a.name,kind:a.kind,v:a.predV??a.v}))}:null;
  c.bp=Math.min(10,ag.bp+(+pr?.bp||0));c.trk.hum=Math.max(0,Math.min(10,7+ag.hum+(+pr?.hum||0)));c.trk.hunger=1;
  const cv=w.convs.filter(x=>x.c.trim()||x.t.trim());
  c.convictions=cv.filter(x=>x.c.trim()).map(x=>x.c.trim()).join("\n");
  c.touchstones=cv.filter(x=>x.t.trim()).map(x=>x.t.trim()+(x.c.trim()?` – ${x.c.trim()}`:"")).join("\n");
  c.xp=+w.xp>0?[{id:uid(),date:today(),amt:+w.xp,note:`Startovní XP (${ag.en})`}]:[];
  c.example=false;c.xpMode=true;if(!c.name.trim())c.name="Nová postava";
  S.chars[c.id]=c;S.order.push(c.id);S.cur=c.id;S.draft=null;UI.pick.open=false;touch("c_"+c.id);touch("draft");UI.tab="sheet";render();window.scrollTo(0,0);toast("Postava vytvořena");
}

/* ===================== NÁHODNÉ GENEROVÁNÍ ===================== */
const pick=a=>a[Math.floor(Math.random()*a.length)],rint=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const FIRST_M=["Adam","Jakub","Tomáš","Vojtěch","Matěj","Lukáš","Ondřej","Viktor","Karel","Radek","Bohumil","Dominik","Erik","Felix","Hugo","Ivan","Julius","Leopold","Marek","Oskar","Rudolf","Sebastian","Václav","Zdeněk","Anton","Mikhail","Luca","Henri","Elias","Jan"];
const FIRST_F=["Adéla","Barbora","Klára","Tereza","Eliška","Veronika","Markéta","Zuzana","Ludmila","Ivana","Helena","Magdalena","Simona","Natálie","Olga","Petra","Romana","Sofie","Vanda","Žofie","Irina","Chiara","Amélie","Leonie","Nadia","Ester","Johana","Kristýna","Lenka","Marie"];
const SURN=[["Novák","Nováková"],["Svoboda","Svobodová"],["Dvořák","Dvořáková"],["Černý","Černá"],["Procházka","Procházková"],["Kučera","Kučerová"],["Veselý","Veselá"],["Horák","Horáková"],["Pokorný","Pokorná"],["Hájek","Hájková"],["Král","Králová"],["Jelínek","Jelínková"],["Růžička","Růžičková"],["Beneš","Benešová"],["Fiala","Fialová"],["Sedláček","Sedláčková"],["Doležal","Doležalová"],["Zeman","Zemanová"],["Kolář","Kolářová"],["Navrátil","Navrátilová"],["Čermák","Čermáková"],["Vaněk","Vaňková"],["Urban","Urbanová"],["Blažek","Blažková"],["Kříž","Křížová"],["Kovář","Kovářová"],["von Lichtenstein","von Lichtenstein"],["Morgenstern","Morgensternová"],["Grimaldi","Grimaldiová"],["Lobkowicz","Lobkowiczová"]];
const rndName=(sex)=>{sex=sex==="m"||sex==="f"?sex:pick(["m","f"]);const su=pick(SURN);return (sex==="m"?pick(FIRST_M):pick(FIRST_F))+" "+(sex==="m"?su[0]:su[1])};
const CONCEPTS=["Noční taxikář, který ví příliš mnoho","Kurátorka galerie, co sbírá cizí tajemství","Vyhořelý kriminalista","Influencerka, která už nesmí na slunce","Bývalý kněz hledající rozhřešení","Hacker ze Žižkova","Barmanka z podniku u řeky","Zkrachovalý makléř","Pouliční muzikant z Karlova mostu","Pohřebák, který se nebojí mrtvých","Sestřička z noční směny","Bývalý boxer, dnes vyhazovač","Antikvář s knihami, které by neměly existovat","Aktivistka, co bojuje s developery","Restaurátor gotických kostelů"];
const CONVICTIONS=["Nikdy neublížím dítěti.","Dané slovo neporuším.","Nikoho nenechám zemřít, když ho můžu zachránit.","Rodinu chráním za každou cenu.","Nebudu nikomu otrokem.","Nezabíjím bezbranné.","Pravda je víc než pohodlí.","Nikdy nezradím přítele.","Krmím se jen na těch, kdo si to zaslouží.","Umění musí přežít mě i ostatní."];
const REL=["sestra","bratr","matka","otec","dcera","syn","bývalá láska","nejlepší kamarád","farář z kostela u nádraží","sousedka z patra","starý učitel","kolega z bývalé práce","partner","teta"];
const OCC=["pracuje jako zdravotní sestra","řídí tramvaj","vede kavárnu na Žižkově","je policistka","maluje obrazy","studuje medicínu","dělá nočního hlídače","prodává květiny","hraje v kapele","učí dějepis"];
const rndTouch=()=>`${pick(FIRST_M.concat(FIRST_F))}, ${pick(REL)}, ${pick(OCC)}`;
const AMBITIONS=["Stát se Harpií Prahy","Zjistit, kdo mě přeměnil a proč","Vybudovat vlastní doménu na Smíchově","Svrhnout prince","Najít lék na upírství","Ochránit svou smrtelnou rodinu před Maškarádou","Získat místo v primogenu","Utéct z města navždy"];
const DESIRES=["Dostat se dnes na Elysium","Najít ztracený deník","Zastrašit nového souseda z Camarilly","Získat laskavost od Harpie","Nakrmit se na někom, kdo si to zaslouží","Zjistit, kdo mě sleduje","Splatit dluh dřív, než si ho vyberou"];
const MAIN_CLANS=["Banu Haqim","Brujah","Gangrel","Hecata","Lasombra","Malkavian","The Ministry","Nosferatu","Ravnos","Salubri","Toreador","Tremere","Tzimisce","Ventrue"];
// vybere platné síly (úroveň, amalgamy), přednostně oficiální
function rndPowers(discName,dots,dm,known=[]){const L=libFind("disciplines",discName);if(!L||!L.powers.length)return [];const out=known.slice();let guard=60;
  while(out.length<dots&&guard--){const ok=L.powers.filter(p=>p.level<=dots&&!out.includes(p.name)&&(!p.req||reqOk(p.req,dm)));if(!ok.length)break;const off=ok.filter(p=>!p.src),pool=off.length?off:ok;const lv=pool.filter(p=>p.level<=out.length+1);out.push(pick(lv.length?lv:pool).name)}return out}
function wzRand(k){const D0=S.draft,c=D0.c,w=D0.wz;
  if(k==="concept"){c.name=rndName();c.concept=pick(CONCEPTS)}
  if(k==="clan"){c.clan=pick(MAIN_CLANS);c.baneV=libFind("clans",c.clan)?.vbane&&Math.random()<.25?"variant":"core";w.d2="";w.d1="";w.known={};const pr=wzPred();if(pr?.noClans?.map(lc).includes(lc(c.clan))){c.predator="";resetPred(w)}}
  if(k==="age"){w.age="neonate";w.xp=AGES.neonate.xp;c.generation=pick(["12th","13th"]);c.sire=rndName();c.embrace=String(rint(1960,2022))}
  if(k==="attrs"){const vals=shuf([4,3,3,3,2,2,2,2,1]);ATTR_LIST.forEach(([key],i)=>c.attrs[key]=vals[i])}
  if(k==="skills"){if(!w.distSet||!SKILL_DIST[w.dist])w.dist=pick(["balanced","balanced","jack","specialist"]);const need=SKILL_DIST[w.dist].need,order=shuf(SKILL_LIST.map(x=>x[0]));SKILL_LIST.forEach(([key])=>c.skills[key]={v:0,spec:""});let i=0;
    Object.keys(need).map(Number).sort((a,b)=>b-a).forEach(l=>{for(let n=0;n<need[l];n++)c.skills[order[i++]].v=l});
    SKILL_LIST.forEach(([key,,,,sg])=>{if(FREE_SPEC.includes(key)&&c.skills[key].v>0)c.skills[key].spec=pick(sg)});
    const wd=SKILL_LIST.filter(([key])=>c.skills[key].v>0&&!c.skills[key].spec),f=pick(wd.length?wd:SKILL_LIST.filter(([key])=>c.skills[key].v>0));
    if(f){const sk=c.skills[f[0]],opts=f[4].filter(x=>!String(sk.spec).split(", ").includes(x));sk.spec=sk.spec?sk.spec+", "+pick(opts):pick(opts)}}
  if(k==="pred"){if(!c.clan)wzRand("clan");const ok=S.lib.predators.filter(p=>p.source!=="Homebrew"&&!(p.noClans||[]).map(lc).includes(lc(c.clan)));const pr=pick(ok);c.predator=pr.name;resetPred(w);
    const opts=predDiscOpts(pr,c.clan);if(opts.length)w.predDisc=pick(opts).n;
    if(pr.specs.length)w.predSpec=rint(0,pr.specs.length-1);else{w.predSpec="other";w.predSkill=pick(SKILL_LIST)[0];w.predSpecFree="lov"}
    (pr.gain||[]).forEach((sl,i)=>{if(sl.split){const o={};for(let n=0;n<sl.split;n++){const free=sl.among.filter(([nm])=>{const L=libFind("merits",nm);return (o[nm]||0)<(L?Math.max(...L.dots):sl.split)});if(!free.length)break;const nm=pick(free)[0];o[nm]=(o[nm]||0)+1}w.predSplit[i]=o}else if(sl.length>1)w.predPick[i]=rint(0,sl.length-1)})}
  if(k==="disc"){if(!c.clan)wzRand("clan");if(!c.predator)wzRand("pred");const ch=shuf(wzDiscChoices());if(!isThin(c)){w.d2=ch[0]||"";w.d1=ch[1]||""}w.known={};
    const dd=wzDiscDots(),dm=wzDiscMap();Object.entries(dd).forEach(([n,v])=>{w.known[n]=rndPowers(n,v,dm)});w.rit={};Object.entries(dd).forEach(([n,v])=>{const L=libFind("disciplines",n);const ok=(L?.rituals||[]).filter(r=>r.level===1&&!ritBlock(r,v,w.known[n]));if(ok.length)w.rit[n]=pick(ok).name})}
  if(k==="adv"){c.adv=[];const ag=wzAge(),pg=predGains(),ctx={clan:c.clan,discs:wzDiscMap()};
    const fill=(kinds,need)=>{let left=need,guard=300;while(left>0&&guard--){const m=pick(S.lib.merits.filter(x=>kinds.includes(x.kind)&&!x.tb&&x.source!=="Homebrew"&&x.group!=="Archaic"));const rows=c.adv.concat(pg);
      if(pg.some(x=>lc(x.name)===lc(m.name))||advBlock(m,rows,ctx)||advHint(m,rows))continue;const opts=m.dots.filter(d=>d<=left);if(!opts.length)continue;const v=pick(opts);c.adv.push({id:uid(),kind:m.kind,name:m.name,v,note:""});left-=v}};
    fill(["background","merit"],7+ag.adv);fill(["flaw"],2+ag.flaw);
    w.det={};{const fin=wzFinalAdv(),ks=detKeys(fin),dc={disc:Object.keys(wzDiscDots()).map(n=>({name:n}))};fin.forEach((a,i)=>{const d=rndDet(a,dc);if(d)w.det[ks[i]]=d})}}
  if(k==="story"){c.story={};STORY.forEach(([sk,,,,ex])=>c.story[sk]=pick(ex))}
  if(k==="motiv"){const cs=shuf(CONVICTIONS);w.convs=Array.from({length:rint(1,2)},(_,i)=>({c:cs[i],t:rndTouch()}));c.ambition=pick(AMBITIONS);c.desire=pick(DESIRES)}
}
const WZ_ORDER=["concept","clan","age","attrs","skills","pred","disc","adv","motiv","story"];

/* ===================== NPC GENERÁTOR ===================== */
const NPC_TYPES={mortal:{en:"Mortal",cz:"Smrtelník",base:[2,3],exc:[1,2],hp:[4,6],wp:[3,5],hum:[6,8],bp:[0,0],disc:[],gen:null},
 ghoul:{en:"Ghoul",cz:"Ghúl",base:[2,4],exc:[2,2,2],hp:[5,7],wp:[4,6],hum:[5,7],bp:[0,0],disc:[1,1],gen:null},
 neonate:{en:"Neonate",cz:"Novorozenec",base:[3,4],exc:[2,2,1],hp:[6,7],wp:[4,6],hum:[5,7],bp:[1,1],disc:[2,1,1],gen:["12th","13th"]},
 ancilla:{en:"Ancilla",cz:"Ancilla",base:[4,5],exc:[2,2,2,1],hp:[7,8],wp:[6,7],hum:[4,7],bp:[2,3],disc:[3,3,2,1],gen:["10th","11th"]},
 elder:{en:"Elder",cz:"Starší",base:[5,6],exc:[3,3,2,2],hp:[9,10],wp:[8,9],hum:[2,6],bp:[4,6],disc:[5,4,3,2,1],gen:["8th","9th"]}};
const NPC_ROLES={kindred:["Prince","Seneschal","Šerif","Hound (biřic)","Harpie","Keeper of Elysium","Primogen","Scourge","Whip","Baron Anarchů","Anarchistický buřič","Autarkis","Sabbatový infiltrátor","Obchodník s tajemstvími","Starý samotář z kanálů","Mladý rebel","Zprostředkovatel laskavostí (boons)","Majitel nočního klubu"],
 ghoul:["Osobní řidič","Bodyguard","Hospodyně","Sekretářka","Noční vrátný","Zahradník","Rodinný advokát","Kurýr","Hlídač úkrytu"],
 mortal:["Policista","Novinář","Barman","Lékařka z noční směny","Lovec z Druhé inkvizice","Kněz","Gangster","Taxikář","Hacker","Advokát","Bezdomovec","Studentka VŠ","Majitel zastavárny"]};
const NPC_LOOKS=["vysoký a vychrtlý, vždy v obleku","drobná, s jizvou přes obočí","nosí sluneční brýle i v noci","voní drahým parfémem a tabákem","oblečený jako z roku 1920","potetované ruce až po prsty","neustále se usmívá","nápadně krásný, až nepřirozeně","nenápadný, okamžitě se zapomene","kulhá na levou nohu","šedivé vlasy navzdory mladé tváři","nosí starý prsten s rodovým erbem","rudá rtěnka, černé nehty","sportovní bunda a kšiltovka","neuvěřitelně bledý"];
const NPC_PERS=["mluví tiše a nikdy nezvýší hlas","sarkastický, ale loajální","paranoidní – všude vidí spiknutí","okouzlující a prolhaný","přímý až brutální","melancholický básník","chladně profesionální","nervózní, pořád si něco okusuje","laskavý stařík s temnou minulostí","arogantní snob","zvědavý jako dítě","fanaticky věřící","unavený životem i smrtí","manipulátor, co se dělá hloupým"];
const NPC_MOTIV=["chce se pomstít svému stvořiteli","touží po křesle v primogenu","chrání svou smrtelnou rodinu","shromažďuje dluhy (boons)","hledá ztracený artefakt","chce utéct z města","snaží se uchovat zbytek lidskosti","slouží tajnému pánovi","chce svrhnout prince","hledá lék na upírství"];
const NPC_SECRET=["je tajně diablerista","donáší šerifovi","má smrtelné dítě","je krvavě spoutaný s nepřítelem","patří k Sabbatu","zabil svého stvořitele","je ve skutečnosti o generaci starší","ukrývá řídkokrevné","je zamilovaný do smrtelníka","dluží laskavost samotnému princi"];
const NPC_SECRET_M=["ví o upírech víc, než přiznává","pracuje pro Druhou inkvizici","je závislý na upíří krvi","má dluhy u nebezpečných lidí","vede dvojí život","viděl něco, co neměl","je informátor policie","tajně píše knihu o nočních tvorech"];
function genNpc(type,clan,sex){if(!NPC_TYPES[type])type=pick(["mortal","ghoul","neonate","neonate","ancilla","ancilla","elder"]);const T0=NPC_TYPES[type];sex=sex==="m"||sex==="f"?sex:pick(["m","f"]);
  if(type==="mortal")clan="";else if(!clan||clan==="random")clan=pick(MAIN_CLANS);
  const base=[rint(...T0.base),rint(...T0.base),rint(...T0.base)];base[rint(0,2)]++;const [phys,soc,ment]=base,cats={Physical:phys,Social:soc,Mental:ment};
  const sk=shuf(SKILLS.flatMap(([gEn,,arr])=>arr.map(x=>[x[1],gEn])));const exc=T0.exc.map((b,i)=>({n:sk[i][0],v:cats[sk[i][1]]+b}));
  const disc=[];if(T0.disc.length){const cl=libFind("clans",clan);let pool=clanDiscs(cl).filter(n=>libFind("disciplines",n)?.powers.length);
    const v5=S.lib.disciplines.filter(d=>d.source==="V5"&&d.name!=="Thin-Blood Alchemy").map(d=>d.name);if(!pool.length)pool=shuf(v5).slice(0,3);
    const order=shuf(pool).concat(shuf(v5.filter(n=>!pool.includes(n))));const dots=type==="ghoul"?T0.disc.slice(0,rint(1,2)):T0.disc;
    dots.forEach((v,i)=>{if(order[i])disc.push({name:order[i],v,powers:[]})});const dm=Object.fromEntries(disc.map(d=>[lc(d.name),d.v]));disc.forEach(d=>d.powers=rndPowers(d.name,d.v,dm))}
  const roles=NPC_ROLES[type==="mortal"?"mortal":type==="ghoul"?"ghoul":"kindred"];
  return {id:uid(),type,name:rndName(sex),sex,role:pick(roles),clan,gen:T0.gen?pick(T0.gen):"",bp:rint(...T0.bp),hum:rint(...T0.hum),health:rint(...T0.hp),wp:rint(...T0.wp),hunger:["mortal","ghoul"].includes(type)?0:rint(1,3),
    phys,soc,ment,exc,disc,looks:pick(NPC_LOOKS),pers:pick(NPC_PERS),motiv:pick(NPC_MOTIV),secret:pick(type==="mortal"||type==="ghoul"?NPC_SECRET_M:NPC_SECRET),notes:"",edit:false}}
function blankNpc(){return {id:uid(),type:"neonate",name:"Nové NPC",sex:"",role:"",clan:"",gen:"",bp:1,hum:7,health:6,wp:5,hunger:1,phys:3,soc:3,ment:3,exc:[],disc:[],looks:"",pers:"",motiv:"",secret:"",notes:"",edit:true}}
function vNpc(){const G0=UI.npcGen,q=lc(UI.npcQ||""),list=S.npcs.filter(n=>!q||lc(`${n.name} ${n.clan} ${n.role}`).includes(q));
  return `<section class="sec"><div class="sec-h"><h2>Generátor NPC</h2><span class="hint">Pro Vypravěče – náhodně, podle klanu, nebo ručně</span></div>
  <div class="card"><div class="grid g4">
   <label class="field"><span class="label">Typ</span><select data-ng="type"><option value="random"${G0.type==="random"?" selected":""}>Náhodně</option>${Object.entries(NPC_TYPES).map(([k,t])=>`<option value="${k}"${G0.type===k?" selected":""}>${t.en} · ${t.cz}</option>`).join("")}</select></label>
   <label class="field"><span class="label">Klan</span><select data-ng="clan"><option value="random">Náhodně</option>${S.lib.clans.map(cl=>`<option${G0.clan===cl.name?" selected":""}>${esc(cl.name)}</option>`).join("")}</select></label>
   <label class="field"><span class="label">Pohlaví</span><select data-ng="sex"><option value="random">Náhodně</option><option value="m"${G0.sex==="m"?" selected":""}>Muž</option><option value="f"${G0.sex==="f"?" selected":""}>Žena</option></select></label>
   <label class="field"><span class="label">Počet</span><input type="number" min="1" max="10" data-ng="count" value="${esc(G0.count)}"></label></div>
   <div class="inline" style="margin-top:12px"><button class="btn pri" data-act="npcGen">Generovat</button><button class="btn" data-act="npcBlank">Prázdné NPC (vyplním sám)</button></div>
   <p class="small muted" style="margin-top:8px">U ghúla je klan klanem jeho pána. Statistiky jsou zjednodušené pooly ve stylu V5 (Physical / Social / Mental + výjimečné pooly) – dotvořeno pro Kronika krve. Na pool klikni a hodíš.</p></div></section>
  <section class="sec"><div class="sec-h"><h2>Tvoje NPC <span class="muted small mono">${S.npcs.length}</span></h2><input type="text" id="npcQ" placeholder="Hledat jméno, klan, roli…" value="${esc(UI.npcQ||"")}" style="max-width:260px" aria-label="Hledat NPC"></div>
  ${list.length?`<div class="list">${list.map(vNpcCard).join("")}</div>`:`<div class="empty">${S.npcs.length?"Nic nenalezeno.":"Zatím žádné NPC. Vygeneruj první nahoře – třeba náhodného Ancillu klanu Ventrue."}</div>`}</section>`}
function vNpcCard(n){const i=S.npcs.indexOf(n),T0=NPC_TYPES[n.type],P=`${i}`;
  if(n.edit){const f=(k,l,type="text")=>`<label class="field"><span class="label">${l}</span><input type="${type}" data-nf="${P}.${k}" value="${esc(n[k])}"${k==="clan"?' list="dl-clans"':""}></label>`;
    return `<article class="card"><div class="card-h"><h3 style="font-size:1.4rem">Úprava NPC</h3><button class="btn sm pri" data-act="npcEdit" data-id="${n.id}" style="margin-left:auto">Hotovo</button></div>
    <div class="grid g4">${f("name","Jméno")}${f("role","Role")}<label class="field"><span class="label">Typ</span><select data-nf="${P}.type">${Object.entries(NPC_TYPES).map(([k,t])=>`<option value="${k}"${n.type===k?" selected":""}>${t.en} · ${t.cz}</option>`).join("")}</select></label>${f("clan","Klan")}${f("gen","Generation")}${f("bp","Blood Potency","number")}${f("hum","Humanity","number")}${f("health","Health","number")}${f("wp","Willpower","number")}${f("hunger","Hunger","number")}${f("phys","Physical pool","number")}${f("soc","Social pool","number")}${f("ment","Mental pool","number")}</div>
    <div class="grid g2" style="margin-top:12px">${f("looks","Vzhled")}${f("pers","Povaha")}${f("motiv","Motivace")}${f("secret","Tajemství")}</div>
    <div style="margin-top:12px"><span class="label">Výjimečné pooly</span>${n.exc.map((e,j)=>`<div class="inline" style="margin-top:6px"><input type="text" data-nf="${P}.exc.${j}.n" value="${esc(e.n)}" class="grow" placeholder="např. Firearms"><input type="number" data-nf="${P}.exc.${j}.v" value="${esc(e.v)}" style="width:72px"><button class="btn sm ghost" data-act="npcRmRow" data-id="${n.id}" data-k="exc" data-j="${j}">×</button></div>`).join("")}<button class="btn sm" data-act="npcAddRow" data-id="${n.id}" data-k="exc" style="margin-top:6px">+ Pool</button></div>
    <div style="margin-top:12px"><span class="label">Disciplíny</span>${n.disc.map((d,j)=>`<div class="inline" style="margin-top:6px"><input type="text" data-nf="${P}.disc.${j}.name" value="${esc(d.name)}" list="dl-disc" style="max-width:180px"><input type="number" min="0" max="5" data-nf="${P}.disc.${j}.v" value="${esc(d.v)}" style="width:64px"><input type="text" class="grow" data-nfp="${P}.disc.${j}.powers" value="${esc(d.powers.join(", "))}" placeholder="síly oddělené čárkou"><button class="btn sm ghost" data-act="npcRmRow" data-id="${n.id}" data-k="disc" data-j="${j}">×</button></div>`).join("")}<button class="btn sm" data-act="npcAddRow" data-id="${n.id}" data-k="disc" style="margin-top:6px">+ Disciplína</button></div>
    <label class="field" style="margin-top:12px"><span class="label">Poznámky</span><textarea data-nf="${P}.notes">${esc(n.notes)}</textarea></label></article>`}
  const poolBtn=(l,v)=>`<button class="btn sm" data-act="npcRoll" data-id="${n.id}" data-v="${v}" data-l="${esc(l)}">${esc(l)} <b class="mono">${v}</b></button>`;
  const rr=UI.npcRoll&&UI.npcRoll.id===n.id?UI.npcRoll:null;
  return `<article class="card"><div class="card-h"><h3 style="font-size:1.5rem">${esc(n.name)}</h3><span class="chip">${T0?T0.en:esc(n.type)}</span>${n.clan?`<span class="chip clan">${esc(n.clan)}</span>`:""}<span class="small muted">${esc(n.role)}</span>
   <span class="inline" style="margin-left:auto">${UI.confirm==="npc:"+n.id?`<span class="confirm">Smazat? <button class="btn sm pri" data-act="npcDel" data-id="${n.id}">Smazat</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn sm" data-act="npcEdit" data-id="${n.id}">Upravit</button><button class="btn sm ghost" data-act="npcRegen" data-id="${n.id}">Přegenerovat</button><button class="btn sm ghost" data-act="npcDup" data-id="${n.id}">Duplikovat</button><button class="btn sm" data-act="npcToCh" data-id="${n.id}" title="Přesunout NPC do některé z tvých kronik">→ Do kroniky</button><button class="btn sm ghost" data-act="npcAskDel" data-id="${n.id}">Smazat</button>`}</span></div>
   ${typeof npcToChPanel==="function"?npcToChPanel(n):""}
   <div class="grid g2"><div class="small" style="display:flex;flex-direction:column;gap:4px">${n.looks?`<span><b>Vzhled:</b> ${esc(n.looks)}</span>`:""}${n.pers?`<span><b>Povaha:</b> ${esc(n.pers)}</span>`:""}${n.motiv?`<span><b>Motivace:</b> ${esc(n.motiv)}</span>`:""}${n.secret?`<span><b>Tajemství:</b> ${esc(n.secret)}</span>`:""}${n.notes?`<span><b>Poznámky:</b> ${esc(n.notes)}</span>`:""}</div>
   <div style="display:flex;flex-direction:column;gap:8px"><div class="small mono">${n.gen?`Gen ${esc(n.gen)} · `:""}${n.type!=="mortal"&&n.type!=="ghoul"?`BP ${n.bp} · `:""}Health ${n.health} · WP ${n.wp} · Humanity ${n.hum}${n.hunger?` · Hunger ${n.hunger}`:""}</div>
    <div class="inline">${poolBtn("Physical",n.phys)}${poolBtn("Social",n.soc)}${poolBtn("Mental",n.ment)}</div>
    ${n.exc.length?`<div class="inline">${n.exc.map(e=>poolBtn(e.n,e.v)).join("")}</div>`:""}
    ${n.disc.length?`<div class="small" style="display:flex;flex-direction:column;gap:3px">${n.disc.map(d=>{const L=libFind("disciplines",d.name);return `<span><b>${esc(d.name)}</b> ${"●".repeat(+d.v||0)}${d.powers.length?": "+d.powers.map(pn=>{const pw=L?.powers.find(x=>x.name===pn);return pw?`<span class="termi" data-tip="${esc(powerTip(pw))}" tabindex="0">${esc(pn)}</span>`:esc(pn)}).join(", "):""}</span>`}).join("")}</div>`:""}</div></div>
   ${rr?`<div style="margin-top:10px"><div class="dice">${rr.dice.map(d=>`<span class="die${d.h?" hunger":""}${d.v<6?" fail":""}" title="${dieName(d)}">${dieFace(d)}</span>`).join("")}</div><div class="inline" style="margin-top:6px"><b>${esc(rr.label)}:</b> <span class="mono">${rr.ev.total} ${plural(rr.ev.total,"úspěch","úspěchy","úspěchů")}</span>${rr.ev.v.map(([k,en,cz])=>`<span class="vd ${k}" data-tip="${esc(cz)}" tabindex="0">${esc(en)}</span>`).join("")}</div></div>`:""}</article>`}

