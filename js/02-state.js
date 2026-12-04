/* ===================== STATE ===================== */
const LKEY="nocni-archiv-v1", LIBV=14;
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const today=()=>new Date().toISOString().slice(0,10);
// pojem: anglicky, pod tím česky, popis v bublině
const T=(en,cz,tip="",cls="")=>`<span class="term ${cls}"${tip?` data-tip="${esc(tip)}" tabindex="0"`:""}><span class="en">${esc(en)}</span>${cz?`<span class="cz">${esc(cz)}</span>`:""}</span>`;
const G=(en,cls="")=>{const x=GL[en]||["",""];return T(en,x[0],x[1],cls)};
const Ti=(en,cz,tip="")=>`<span class="termi"${tip?` data-tip="${esc(tip)}" tabindex="0"`:""}>${esc(en)}${cz?` <span class="cz">(${esc(cz)})</span>`:""}</span>`;

function seedLib(){const w=a=>a.map(x=>({id:uid(),...clone(x)}));return {v:LIBV,disciplines:w(SEED_DISC),clans:w(SEED_CLANS),merits:w(SEED_MERITS),predators:w(SEED_PRED),items:w(SEED_ITEMS)}}
// aktualizace starší knihovny: výchozí položky nahradí nové, vlastní (homebrew a nové názvy) zůstanou
function upgradeLib(lib){
  if(lib&&lib.v>=LIBV)return false;
  const oldD=Object.fromEntries((lib.disciplines||[]).map(d=>[lc(d.name),d]));
  const fresh=seedLib(),seeds={disciplines:SEED_DISC,clans:SEED_CLANS,merits:SEED_MERITS,predators:SEED_PRED,items:SEED_ITEMS};
  for(const cat in seeds){const names=new Set(seeds[cat].map(x=>x.name.toLowerCase()));
    const keep=(lib[cat]||[]).filter(x=>x&&x.name&&!names.has(x.name.toLowerCase())&&(cat==="items"||x.source==="Homebrew"||!["V5","V20"].includes(x.source)));
    keep.forEach(x=>{if(cat==="merits"){x.dots=x.dots&&Array.isArray(x.dots)?x.dots:R(1,5);x.excl=x.excl||[];x.lv=x.lv||{};x.group=x.group||"Vlastní"}if(cat==="clans"&&!x.bane?.n)x.bane={n:typeof x.bane==="string"?x.bane:"",t:""};if(cat==="predators"){x.disc=x.disc||[];x.specs=x.specs||[];x.gain=x.gain||[];x.hum=x.hum||0;x.bp=x.bp||0}});
    fresh[cat]=fresh[cat].concat(keep);}
  fresh.disciplines.forEach(d=>{const o=oldD[lc(d.name)];if(o&&Array.isArray(o.rituals))o.rituals.filter(r=>r&&r.name&&!(d.rituals||[]).some(x=>lc(x.name)===lc(r.name))).forEach(r=>(d.rituals=d.rituals||[]).push(r));if(o&&Array.isArray(o.powers))o.powers.filter(p=>p&&p.name&&!p.seed&&!(p.src==="Homebrew"&&OLD_HB.includes(p.name))&&!d.powers.some(x=>lc(x.name)===lc(p.name))).forEach(p=>d.powers.push(p))});
  Object.keys(lib).forEach(k=>delete lib[k]);Object.assign(lib,fresh);return true;
}
function newChar(name=""){
  const attrs={},skills={};ATTR_LIST.forEach(a=>attrs[a[0]]=1);SKILL_LIST.forEach(s=>skills[s[0]]={v:0,spec:""});
  return {id:uid(),name,player:"",chronicle:"",concept:"",clan:"",baneV:"core",predator:"",generation:"",sire:"",ambition:"",desire:"",embrace:"",bp:1,
    attrs,skills,disc:[],adv:[],items:[],sections:[],convictions:"",touchstones:"",notes:"",
    trk:{hunger:1,hum:7,stains:0,hp:{sup:0,agg:0,bonus:0},wp:{sup:0,agg:0,bonus:0}},xp:[],journal:[],rolls:[],res:{type:"",temp:"",note:""},xpMode:false,example:false};
}
function sampleChar(){
  const c=newChar("Viktor Hrabal");
  Object.assign(c,{example:true,player:"ukázka",chronicle:"Praha by Night",concept:"Bývalý odborář, který nesnáší Elysium",clan:"Brujah",predator:"Alleycat",generation:"12th",sire:"Marta Kolářová",ambition:"Vyhnat Ventrue z Libně",desire:"Najít, kdo udal jeho sestru",embrace:"1989",bp:1});
  Object.assign(c.attrs,{str:3,dex:2,sta:3,cha:3,man:2,com:2,int:2,wit:2,res:3});
  const sk={bra:[3,"Grappling"],ath:[2,""],drv:[1,""],mel:[1,""],inti:[2,"Stickups"],lea:[2,"Dav"],str2:[3,""],pers:[1,""],pol:[2,"Odbory"],inv:[1,""],awa:[1,""]};
  for(const k in sk)c.skills[k]={v:sk[k][0],spec:sk[k][1]};
  c.disc=[{id:uid(),name:"Potence",v:2,known:["Lethal Body","Prowess"],custom:[]},{id:uid(),name:"Presence",v:1,known:["Daunt"],custom:[]}];
  c.adv=[{id:uid(),kind:"background",name:"Contacts",v:3,note:"zločinci, z predátora"},{id:uid(),kind:"background",name:"Haven",v:1,note:"Byt nad zastavárnou v Libni"},{id:uid(),kind:"flaw",name:"Prey Exclusion",v:1,note:"Nekrmí se na dělnících"}];
  c.items=[{id:uid(),name:"Montérková bunda",note:""},{id:uid(),name:"Nůž",note:"Damage +2"}];
  c.sections=[{id:uid(),title:"Blood Pool (V20 styl)",fields:[{id:uid(),type:"track",label:"Krev",value:6,max:11},{id:uid(),type:"number",label:"Max za tah",value:1,max:0}]}];
  c.convictions="Nikdy nezradím vlastní lidi.";c.touchstones="Sestra Jana (živá, 61 let).";
  c.trk={hunger:2,hum:6,stains:1,hp:{sup:1,agg:0,bonus:0},wp:{sup:1,agg:0,bonus:0}};
  c.xp=[{id:uid(),date:today(),amt:10,note:"Úvodní sezení"},{id:uid(),date:today(),amt:-6,note:"Presence → 1 (in-clan)"}];
  c.xpMode=true;c.res={type:"Choleric",temp:"Intense",note:"Opilý fotbalový fanoušek po prohraném zápase"};
  c.journal=[{id:uid(),date:today(),title:"Noc v Libni",text:"Ukázkový zápis. Tuhle postavu klidně smaž v záložce Postavy."}];
  return c;
}

let S=null;
const UI={tab:"chars",libCat:"disciplines",libSel:null,libQ:"",confirm:null,roller:{a:"attr:str",b:"skill:bra",mod:0,spec:false,diff:0,hunger:null},rrSel:[],fresh:false,io:null,xpCalc:{t:"attr",l:1},pendingImport:null,npcGen:{type:"random",clan:"random",sex:"random",count:1},npcQ:"",npcRoll:null,pick:{open:false,kind:"background",q:""},custKind:"merit",discMore:false,autoRouse:true,feed:{n:1,cond:"healthy",kill:false,ks:1}};
function loadLocal(){try{const r=localStorage.getItem(LKEY);if(r)return JSON.parse(r)}catch(e){}return null}
function initState(){
  S=loadLocal();
  if(!S||!S.lib){const c=sampleChar();S={chars:{[c.id]:c},order:[c.id],cur:c.id,lib:seedLib(),stamps:{},synced:{},draft:null};S.stamps["c_"+c.id]=1;S.stamps.lib=1}
  S.stamps=S.stamps||{};S.synced=S.synced||{};if(S.draft===undefined)S.draft=null;if(!Array.isArray(S.npcs))S.npcs=[];
  if(upgradeLib(S.lib)){S.stamps.lib=Date.now();dirty.add("lib")}
  if(S.draft)fixDraft(S.draft);
  try{const u=JSON.parse(localStorage.getItem(LKEY+"-ui")||"{}");if(u.tab)UI.tab=u.tab}catch(e){}
  if(UI.tab==="wiz"&&!S.draft)UI.tab="chars";
}
// PEEK = Vypravěč má otevřenou postavu hráče v plné aplikaci (změny se ukládají jen tlačítkem do účtu hráče)
let PEEK=null;
const cur=()=>PEEK?PEEK.c:(S.chars[S.cur]||null);

