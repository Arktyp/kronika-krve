/* ===================== ACTIONS ===================== */
const wzSave=()=>touch("draft");
const resetPred=w=>{w.predDisc="";w.predOther=false;w.predSpec=null;w.predSpecText={};w.predSkill="";w.predSpecFree="";w.predPick={};w.predSplit={}};
const A={
  tab:t=>{UI.tab=t.dataset.tab;UI.confirm=null;UI.pick.open=false;try{localStorage.setItem(LKEY+"-ui",JSON.stringify({tab:UI.tab}))}catch(e){}render();window.scrollTo(0,0)},
  newChar:()=>{const c=newChar("Nová postava");S.chars[c.id]=c;S.order.push(c.id);S.cur=c.id;touch("c_"+c.id);UI.tab="sheet";render();window.scrollTo(0,0)},
  open:t=>{S.cur=t.dataset.id;UI.rrSel=[];UI.tab=t.dataset.go||"sheet";scheduleSave();render();window.scrollTo(0,0)},
  dupChar:t=>{const c=clone(S.chars[t.dataset.id]);c.id=uid();c.name=(c.name||"")+" (kopie)";c.example=false;S.chars[c.id]=c;S.order.push(c.id);touch("c_"+c.id);render()},
  askDel:t=>{UI.confirm=t.dataset.id;render()},cancel:()=>{UI.confirm=null;render()},
  delChar:t=>{const id=t.dataset.id;delete S.chars[id];S.order=S.order.filter(x=>x!==id);if(S.cur===id)S.cur=S.order[0]||null;UI.confirm=null;touch("c_"+id);render();toast("Postava smazána")},
  dot:t=>{const d=t.dataset.scope==="d",o=d?S.draft:cur(),p=t.dataset.path,v=+t.dataset.v,old=+getPath(o,p)||0;let nv=old===v?v-1:v;
    if(t.dataset.al){const al=t.dataset.al.split(",").map(Number);if(old===v){const lower=al.filter(x=>x<v);nv=lower.length?lower[lower.length-1]:(p.startsWith("wz.predSplit")?0:v)}}
    if(!d&&cur().xpMode&&xpGuard(p,old,nv))return;
    if(!d&&cur().xpMode&&UI.tab==="sheet"&&!traitInfo(cur(),p)&&lockedF(cur(),p)){toast("Postava je uzamčená – tohle se za XP nekupuje. Změnu udělej přes Odemknout volné úpravy.");return}
    setPath(o,p,nv);d?wzSave():touchChar();render()},
  rm:t=>{const d=t.dataset.scope==="d";
    if(!d&&cur().xpMode&&["adv","disc"].includes(t.dataset.path)){const c=cur(),i=+t.dataset.i,it=c[t.dataset.path][i],key=(t.dataset.path==="adv"?"adv:":"disc:")+it.id,back=-c.xp.filter(x=>x.key===key).reduce((a,x)=>a+(+x.amt||0),0);
      const msg=t.dataset.path==="adv"&&it.kind==="flaw"?`Odebrat Flaw <b>${esc(it.name)}</b>? Ve hře jen se souhlasem Vypravěče.`:back?`Odebrat <b>${esc(it.name||"položku")}</b> a vrátit <b>${back} XP</b>?`:`Odebrat <b>${esc(it.name||"položku")}</b>? Nejsou za ni zapsané XP, nic se nevrátí.`;
      UI.buy={kind:"rm",arr:t.dataset.path,i,key,msg};render();return}
    const arr=getPath(d?S.draft:cur(),t.dataset.path);arr.splice(+t.dataset.i,1);d?wzSave():touchChar();render()},
  buyOk:()=>{const b=UI.buy,c=cur();if(!b||!c)return;
    if(b.kind==="up"){if(b.cost>xpAvail(c)){toast("Nedostatek XP");UI.buy=null;render();return}setPath(c,b.path,b.to);b.steps.forEach(x=>c.xp.push({id:uid(),date:today(),amt:-x.c,note:`${b.label} → ${x.l}`,key:b.key,lvl:x.l}));toast(`Koupeno za ${b.cost} XP`)}
    else if(b.kind==="down"){setPath(c,b.path,b.to);c.xp=c.xp.filter(x=>!(x.key===b.key&&x.lvl>b.to));if(b.cost)toast(`Vráceno ${b.cost} XP`)}
    else if(b.kind==="spec"){const v=(document.getElementById("buySpec")?.value||"").trim();if(!v){toast("Napiš název specializace");return}if(xpAvail(c)<3){toast("Nedostatek XP");return}const sk=c.skills[b.sk];sk.spec=sk.spec?sk.spec+", "+v:v;c.xp.push({id:uid(),date:today(),amt:-3,note:`Specialty: ${SK[b.sk][1]} (${v})`,key:"spec:"+b.sk,lvl:0})}
    else if(b.kind==="ritual"){const dd=c.disc[b.i],n=(document.getElementById("buyRitN")?.value||"").trim(),l=Math.max(1,+(document.getElementById("buyRitL")?.value)||1),cost=l*3;
      if(!n){toast("Napiš název");return}if(l>(dd.v||0)){toast(`Level ${l} je vyšší než ${dd.name} ${dd.v}.`);return}if(cost>xpAvail(c)){toast(`Stojí ${cost} XP, máš ${xpAvail(c)} XP.`);return}
      const id=uid();dd.custom.push({id,level:l,name:n,note:"Ritual / Ceremony / Formula"});c.xp.push({id:uid(),date:today(),amt:-cost,note:`${n} (level ${l}) – ${dd.name}`,key:"rit:"+id,lvl:l})}
    else if(b.kind==="adv"){if(b.cost>xpAvail(c)){toast("Nedostatek XP");return}b.apply()}
    else if(b.kind==="rm"){c.xp=c.xp.filter(x=>x.key!==b.key);c[b.arr].splice(b.i,1)}
    else if(b.kind==="rm2"){b.apply()}
    else if(b.kind==="unlock"){c.xpMode=false}
    else if(b.kind==="hum"){A.humGift();return}
    UI.buy=null;touchChar();render()},
  buyCancel:()=>{UI.buy=null;render()},
  xpLock:()=>{cur().xpMode=true;touchChar();render();toast("Postava uzamčena – nákupy se hlídají")},
  askUnlock:()=>{UI.buy={kind:"unlock"};render()},
  specBuy:t=>{const c=cur();if(xpAvail(c)<3){toast(`Specializace stojí 3 XP, máš ${xpAvail(c)} XP.`);return}UI.buy={kind:"spec",sk:t.dataset.k};render();setTimeout(()=>document.getElementById("buySpec")?.focus(),0)},
  huntPrep:t=>{UI.roller.a=t.dataset.a;UI.roller.b=t.dataset.b;UI.roller.diff=UI.roller.diff||3;render();toast("Hod lovu připraven – klikni Hodit")},
  feed:()=>{const c=cur(),F=UI.feed,from=c.trk.hunger;
    const B=bpRow(c),floor=F.kill?0:B[6],noDrop=from<=floor;
    const want=Math.min(F.n,5),eff=Math.max(0,want-B[5]),to=noDrop?from:Math.max(floor,from-eff),got=from-to;
    c.trk.hunger=to;c.res=rollRes();c.res.note=pick(RES_VICTIM[c.res.type]||RES_VICTIM[""]);
    if(F.kill){c.trk.stains=Math.min(10,c.trk.stains+(+F.ks||1))}
    const R1=RES[c.res.type];
    c.lastFeed={from,to,killed:F.kill,state:victimState(want,F.cond,F.kill),frenzy:from>=4,res:R1?`${c.res.type} (${c.res.temp})${c.res.temp==="Acute"&&F.kill?" – oběť zemřela, Dyscrasia je tvoje":""}`:"žádná výrazná"};
    UI.roller.hunger=null;F.kill=false;touchChar();render();
    toast(noDrop?`Nakrmeno, ale Hunger zůstává ${from} – bez zabití neklesne pod ${floor} (Blood Potency ${c.bp}).${c.lastFeed.killed?` · +${F.ks} Stain`:""}`:`Hunger ${from} → ${to}${c.lastFeed.killed?` · +${F.ks} Stain`:""}${from>=4?" · hoď na Frenzy":""}`)},
  frzHunger:()=>{const hu=cur().trk.hunger;UI.frz={t:"hunger",k:hu>=5?2:0,d:null};render();document.getElementById("frzBox")?.scrollIntoView({block:"center"})},
  frzRoll:()=>{const c=cur(),s=frzState(c),dice=Array.from({length:s.pool},()=>({v:d10(),h:false})).sort((a,b)=>b.v-a.v),ev=evalRoll(dice,s.diff);
    const fail={fury:"Frenzy! Hněv: útočíš na zdroj vzteku. Až ho zničíš, test Willpower (obt. 3, nebo 5, když jsou kolem další nepřátelé) – jinak útočíš dál.",terror:"Rötschreck! Prcháš před nebezpečím bez ohledu na cokoli, dokud nepomine nebo neskončí scéna.",hunger:"Frenzy! Hlad: vrháš se na nejbližší lidskou krev, dokud Hunger neklesne na 1."}[s.F.t];
    const text=ev.win?(ev.crit?"Odoláno bez ztráty tahu (kritický úspěch).":"Odoláno – Šelmu jsi zkrotil, ale ztrácíš tah."):fail+" Za 1 Willpower můžeš na jeden tah převzít kontrolu."+(lc(c.clan||"")==="gangrel"?" Gangrel: Bestial Features – po Frenzy získáš zvířecí rys.":"");
    const r={id:uid(),kind:"frenzy",label:`Frenzy – ${s.T[0]}: ${s.tr[0]} · Willpower ${s.wp} + Humanity/3 ${s.h3}${s.br?` − ${s.br} Brujah`:""}`,time:stamp(),dice,diff:s.diff,text};
    r.summary=text;c.rolls.unshift(r);c.rolls=c.rolls.slice(0,15);UI.fresh=true;touchChar();render();if(!ev.win)toast(s.F.t==="terror"?"Rötschreck!":"Frenzy!")},
  frenzyRoll:()=>{const c=cur(),diff=Math.max(1,+(document.getElementById("frDiff")?.value)||3),wp=Math.max(0,wpMax(c)-c.trk.wp.sup-c.trk.wp.agg),pool=Math.max(1,wp+Math.floor(c.trk.hum/3));
    const dice=Array.from({length:pool},()=>({v:d10(),h:false})).sort((a,b)=>b.v-a.v),ev=evalRoll(dice,diff);
    const r={id:uid(),kind:"frenzy",label:`Frenzy test: Willpower ${wp} + Humanity/3 ${Math.floor(c.trk.hum/3)}`,time:stamp(),dice,diff,text:ev.win?"Odoláno – ovládneš se a přestaneš pít.":"Frenzy! Šelma přebírá kontrolu – Vypravěč popíše, co se stane."};
    r.summary=r.text;c.rolls.unshift(r);c.rolls=c.rolls.slice(0,15);if(c.lastFeed)c.lastFeed.frenzy=false;UI.fresh=true;touchChar();render();window.scrollTo({top:0})},
  remorse:()=>{const c=cur();if(!c.trk.stains){toast("Nemáš žádné Stains.");return}const pool=Math.max(1,10-c.trk.hum-c.trk.stains);
    const dice=Array.from({length:pool},()=>({v:d10(),h:false})).sort((a,b)=>b.v-a.v),ok=dice.some(d=>d.v>=6),from=c.trk.hum;
    if(!ok)c.trk.hum=Math.max(0,c.trk.hum-1);c.trk.stains=0;
    const r={id:uid(),kind:"remorse",label:`Remorse: ${pool} ${plural(pool,"kostka","kostky","kostek")} (prázdná políčka Humanity)`,time:stamp(),dice,diff:1,text:ok?"Výčitky tě udržely – Humanity zůstává, Stains se smažou.":`Humanity ${from} → ${c.trk.hum}. Stains se smažou.`};
    r.summary=r.text;c.rolls.unshift(r);c.rolls=c.rolls.slice(0,15);UI.fresh=true;touchChar();render();toast(r.text)},
  mend:()=>{const c=cur(),v=d10(),ok=v>=6;if(!ok){if(c.trk.hunger<5)c.trk.hunger++;else frzAt5()}const h=Math.min(c.trk.hp.sup,bpRow(c)[1]);c.trk.hp.sup-=h;
    const r={id:uid(),kind:"rouse",label:`Mend: vyléčeno ${h} Superficial`,time:stamp(),dice:[{v,h:false}],diff:0};r.summary=summ(r);c.rolls.unshift(r);c.rolls=c.rolls.slice(0,15);UI.fresh=true;touchChar();render();toast(`Vyléčeno ${h} Superficial${ok?"":" · Hunger +1"}`)},
  resRoll:()=>{const c=cur();c.res=rollRes();touchChar();render()},
  resClear:()=>{cur().res={type:"",temp:"",note:""};touchChar();render()},
  rmId:t=>{const c=cur();c[t.dataset.path]=c[t.dataset.path].filter(x=>x.id!==t.dataset.id);touchChar();render()},
  addDisc:()=>{const c=cur(),n=document.getElementById("addDisc").value;if(c.disc.some(d=>lc(d.name)===lc(n)&&n)){toast(`${n} už máš`);return}c.disc.push({id:uid(),name:n,v:c.xpMode?0:(n?1:0),known:[],custom:[]});touchChar();render();if(c.xpMode)toast("Disciplína přidána s 0 tečkami – klikni na tečku a kup ji")},
  power:t=>{const c=cur(),d=c.disc[+t.dataset.i],n=t.dataset.name;
    if(d.known.includes(n)&&c.xpMode){t.checked=true;toast("Postava je uzamčená – naučenou sílu nejde odebrat ani vyměnit.");return}
    if(!d.known.includes(n)&&c.xpMode){const L=libFind("disciplines",d.name),p=L?.powers.find(x=>x.name===n);
      if(d.known.length>=d.v){t.checked=false;toast(`${d.name} ${d.v}: už máš ${d.known.length} ${plural(d.known.length,"sílu","síly","sil")}. Na novou sílu kup další tečku.`);return}
      if(p&&p.level>d.v){t.checked=false;toast(`${n} je level ${p.level}, máš ${d.name} ${d.v}.`);return}
      if(p&&p.req&&!reqOk(p.req,discMapOf(c.disc))){t.checked=false;toast(`${n} je amalgam a vyžaduje ${p.req}.`);return}}
    d.known=d.known.includes(n)?d.known.filter(x=>x!==n):[...d.known,n];touchChar()},
  addPower:t=>{const c=cur();if(c.xpMode){UI.buy={kind:"ritual",i:+t.dataset.i};render();return}c.disc[+t.dataset.i].custom.push({level:1,name:"",note:""});touchChar();render()},
  addItem:()=>{cur().items.push({id:uid(),name:"",note:""});touchChar();render()},
  addSection:()=>{cur().sections.push({id:uid(),title:"Nová sekce",fields:[]});touchChar();render()},
  addField:t=>{const i=+t.dataset.i,type=document.getElementById("ft-"+i).value;cur().sections[i].fields.push({id:uid(),type,label:FTYPES[type],value:type==="check"?false:["number","dots","track"].includes(type)?0:"",max:type==="track"?10:5});touchChar();render()},
  // výběr výhod
  pickOpen:t=>{UI.pick.open=true;UI.pick.ctx=t.dataset.ctx;render()},pickClose:()=>{UI.pick.open=false;render()},
  pickKind:t=>{UI.pick.kind=t.dataset.k;render()},
  pickAdv:t=>{const m=S.lib.merits.find(x=>x.id===t.dataset.id);if(!m)return;const d=t.dataset.scope==="d",list=d?S.draft.c.adv:cur().adv,upg=(m.upg||[]).map(lc);
    let v=m.dots[0];if(d){const p=predGains().find(x=>lc(x.name)===lc(m.name)&&!m.multi);if(p){const al=m.dots.filter(x=>x>p.v).map(x=>x-p.v);v=al[0]||1}}
    const gone=list.filter(r=>upg.includes(lc(r.name)));
    const doIt=()=>{for(let i=list.length-1;i>=0;i--)if(upg.includes(lc(list[i].name)))list.splice(i,1);const row={id:uid(),kind:m.kind,name:m.name,v,note:gone.map(r=>r.note).filter(Boolean).join(" · ")};list.push(row);return row};
    if(!d&&cur().xpMode){const c=cur(),goneV=gone.reduce((a,r)=>a+(+r.v||0),0),cost=m.kind==="flaw"?0:3*Math.max(0,v-goneV),av=xpAvail(c);
      if(cost>av){toast(`${m.name} stojí ${cost} XP, máš ${av} XP.`);return}
      UI.buy={kind:"adv",label:m.name+(gone.length?` (místo ${gone.map(r=>r.name).join(", ")})`:"")+" "+"●".repeat(v),cost,free:m.kind==="flaw"?"Flaw ve hře přidávej jen se souhlasem Vypravěče – XP za něj nezískáš.":"",
        apply:()=>{const keys=gone.map(r=>"adv:"+r.id);const row=doIt();c.xp=c.xp.map(x=>keys.includes(x.key)?{...x,key:"adv:"+row.id}:x);if(m.kind!=="flaw")for(let l=goneV+1;l<=v;l++)c.xp.push({id:uid(),date:today(),amt:-3,note:`${m.name} → ${l}`,key:"adv:"+row.id,lvl:l})}};
      UI.pick.open=false;render();return}
    doIt();d?wzSave():touchChar();toast(gone.length?`${gone.map(r=>r.name).join(", ")} nahrazeno: ${m.name}`:`Přidáno: ${m.name}`);render()},
  wzExt:t=>{const m=libFind("merits",t.dataset.n),p=predGains().find(x=>lc(x.name)===lc(t.dataset.n));if(!m||!p)return;const al=m.dots.filter(x=>x>p.v).map(x=>x-p.v);
    S.draft.c.adv.push({id:uid(),kind:m.kind,name:m.name,v:al[0]||1,note:""});wzSave();render()},
  wzUpg:t=>{const m=libFind("merits",t.dataset.n);if(!m)return;S.draft.c.adv.push({id:uid(),kind:m.kind,name:m.name,v:m.dots[0],note:""});wzSave();toast(`Vylepšeno na ${m.name}`);render()},
  addAdvCustom:t=>{const k=document.getElementById("custKind").value;UI.custKind=k;const row={id:uid(),kind:k,name:"",v:(t.dataset.scope!=="d"&&cur()?.xpMode&&k!=="flaw")?0:1,note:""};if(t.dataset.scope==="d"){S.draft.c.adv.push(row);wzSave()}else{cur().adv.push(row);touchChar()}render()},
  hunger:t=>{const c=cur(),v=+t.dataset.v;c.trk.hunger=c.trk.hunger===v?v-1:v;UI.roller.hunger=null;touchChar();render()},
  hum:t=>{const c=cur(),v=+t.dataset.v,from=+c.trk.hum||0;let to=from===v?v-1:v;if(to===from)return;
    if(to<from){c.trk.hum=to;c.xp.push({id:uid(),date:today(),amt:0,note:`Humanity ${from} → ${to} (ztráta)`,key:"hum",lvl:to});touchChar();render();toast(`Humanity ${from} → ${to} – zapsáno do deníku XP`);return}
    if(to>from+1){to=from+1;toast("Humanity se zvyšuje vždy jen o jednu tečku.")}
    UI.buy={kind:"hum",from,to};render()},
  humGift:()=>{const b=UI.buy,c=cur();if(!b||b.kind!=="hum")return;c.trk.hum=b.to;c.xp.push({id:uid(),date:today(),amt:0,note:`Humanity ${b.from} → ${b.to} (po dohodě s Vypravěčem)`,key:"hum",lvl:b.to});UI.buy=null;touchChar();render();toast("Zapsáno do deníku XP")},
  stain:t=>{const c=cur();c.trk.stains=Math.max(0,Math.min(10,c.trk.stains+ +t.dataset.d));touchChar();render()},
  dmg:t=>{const c=cur(),o=c.trk[t.dataset.k],max=t.dataset.k==="hp"?hpMax(c):wpMax(c);if(o.sup+o.agg<max)o[t.dataset.t]++;else if(o.sup>0){o.sup--;o.agg++}touchChar();render()},
  heal:t=>{const o=cur().trk[t.dataset.k];o[t.dataset.t]=Math.max(0,o[t.dataset.t]-1);touchChar();render()},
  rouse:()=>{const c=cur(),lvl=+(document.getElementById("rouseLvl")?.value||0);UI.rouseLvl=lvl;let v=d10();const dice=[{v,h:false}];let lab="Rouse check";
    if(v<6&&lvl&&lvl<=bpRow(c)[3]){const v2=d10();dice.push({v:v2,h:false,rr:true});v=Math.max(v,v2);lab+=` (re-roll díky Blood Potency, level ${lvl})`}
    const r={id:uid(),kind:"rouse",label:lab,time:stamp(),dice,diff:0};
    if(v<6){if(c.trk.hunger<5)c.trk.hunger++;else frzAt5()}
    r.summary=summ(r);c.rolls.unshift(r);c.rolls=c.rolls.slice(0,15);UI.roller.hunger=null;UI.rrSel=[];UI.fresh=true;touchChar();render()},
  roll:()=>{const c=cur(),R0=UI.roller,rb=resBonus(c,R0),pb=bpBonus(c,R0),sb=R0.surge?bpRow(c)[0]:0,ab=actBonus(c,R0),av=ab.reduce((s,x)=>s+x.v,0);const pool=Math.max(1,poolVal(c,R0.a)+poolVal(c,R0.b)+(+R0.mod||0)+(R0.spec?1:0)+rb+pb+sb+av);
    if(sb){const rv=d10();if(rv<6){if(c.trk.hunger<5)c.trk.hunger++;toast(`Blood Surge: Rouse ${rv} – Hunger +1`)}else toast(`Blood Surge: Rouse ${rv} – bez změny`);R0.surge=false}
    const hung=Math.min(pool,Math.max(0,R0.hunger==null?c.trk.hunger:+R0.hunger));const dice=[];for(let i=0;i<pool;i++)dice.push({v:d10(),h:i>=pool-hung});
    dice.sort((a,b)=>(a.h-b.h)||(b.v-a.v));const parts=[poolName(c,R0.a),poolName(c,R0.b)].filter(Boolean);
    const label=(parts.join(" + ")||"Volný hod")+(R0.mod?` ${R0.mod>0?"+":""}${R0.mod}`:"")+(R0.spec?" +specialty":"")+(rb?" +resonance":"")+(pb?` +${pb} BP`:"")+(sb?` +${sb} surge`:"")+ab.map(x=>` +${x.v} ${x.n}`).join("");
    const r={id:uid(),kind:"roll",label,time:stamp(),dice,diff:+R0.diff||0};r.summary=summ(r);c.rolls.unshift(r);c.rolls=c.rolls.slice(0,15);UI.rrSel=[];UI.fresh=true;touchChar();render()},
  selDie:t=>{const i=+t.dataset.i;UI.rrSel=UI.rrSel.includes(i)?UI.rrSel.filter(x=>x!==i):UI.rrSel.length<3?[...UI.rrSel,i]:UI.rrSel;render()},
  reroll:()=>{const c=cur(),r=c.rolls[0];UI.rrSel.forEach(i=>{r.dice[i]={v:d10(),h:false,rr:true}});r.rerolled=true;r.summary=summ(r);
    const o=c.trk.wp,max=wpMax(c);if(o.sup+o.agg<max)o.sup++;else if(o.sup>0){o.sup--;o.agg++}UI.rrSel=[];UI.fresh=true;touchChar();render();toast("Přehozeno, Willpower −1")},
  clearRolls:()=>{const c=cur();c.rolls=c.rolls.slice(0,1);touchChar();render()},
  xpAdd:t=>{const a=Math.abs(+document.getElementById("xpAmt").value||0);if(!a)return;const note=document.getElementById("xpNote").value.trim();cur().xp.push({id:uid(),date:today(),amt:a*+t.dataset.s,note:note||(t.dataset.s>0?"Zisk":"Útrata")});touchChar();render()},
  xpBuy:()=>{const X=UI.xpCalc,ct=XP_COSTS.find(x=>x[0]===X.t);cur().xp.push({id:uid(),date:today(),amt:-ct[2](+X.l||1),note:ct[1].split(" (")[0]+` → ${X.l}`});touchChar();render()},
  addJournal:()=>{cur().journal.unshift({id:uid(),date:today(),title:"",text:""});touchChar();render()},
  libCat:t=>{UI.libCat=t.dataset.c;UI.libSel=null;UI.confirm=null;render()},
  libSel:t=>{UI.libSel=t.dataset.id;UI.confirm=null;render()},
  libNew:()=>{const cat=UI.libCat,base={id:uid(),name:"Nová položka",source:"Homebrew",desc:""};
    const x=cat==="disciplines"?{...base,powers:[]}:cat==="clans"?{...base,disciplines:"",bane:{n:"",t:""},vbane:{n:"",t:""},comp:{n:"",t:""}}:cat==="merits"?{...base,cz:"",kind:"merit",group:"Homebrew",dots:[1],lv:{},excl:[],req:"",reqClan:"",multi:false,tb:false}:cat==="predators"?{...base,pool:"",disc:[],specs:[],hum:0,bp:0,gain:[],noClans:[]}:{id:base.id,name:"Nový předmět",desc:""};
    S.lib[cat].push(x);UI.libSel=x.id;UI.libQ="";touch("lib");render()},
  libDup:()=>{const arr=S.lib[UI.libCat],x=arr.find(y=>y.id===UI.libSel);const c=clone(x);c.id=uid();c.name+=" (kopie)";if(c.source)c.source="Homebrew";arr.push(c);UI.libSel=c.id;touch("lib");render()},
  askLibDel:()=>{UI.confirm="lib:"+UI.libSel;render()},
  libDel:()=>{S.lib[UI.libCat]=S.lib[UI.libCat].filter(x=>x.id!==UI.libSel);UI.libSel=null;UI.confirm=null;touch("lib");render()},
  libAddPower:()=>{const x=S.lib.disciplines.find(y=>y.id===UI.libSel);x.powers.push({level:1,name:"",pool:"",req:"",desc:"",src:"Homebrew",cost:"",resist:"",dur:""});touch("lib");render()},
  libAddRit:()=>{const x=S.lib.disciplines.find(y=>y.id===UI.libSel);(x.rituals=x.rituals||[]).push({level:1,name:"",desc:"",src:"Homebrew",pre:"",pool:"",cost:"1 Rouse",resist:""});if(!x.ritKind)x.ritKind="Ritual";touch("lib");render()},
  libRmRit:t=>{const x=S.lib.disciplines.find(y=>y.id===UI.libSel);x.rituals.splice(+t.dataset.j,1);touch("lib");render()},
  libRmPower:t=>{const x=S.lib.disciplines.find(y=>y.id===UI.libSel);x.powers.splice(+t.dataset.j,1);touch("lib");render()},
  exp:t=>doExport(t.dataset.k),closeIo:()=>{UI.io=null;render()},
  copyJson:()=>{const txt=UI.io?.text||"";const fb=()=>{selectJson();toast("Text je označený – zkopíruj ho")};try{navigator.clipboard.writeText(txt).then(()=>toast("Zkopírováno"),fb)}catch(e){fb()}},
  impText:()=>{try{importObj(JSON.parse(document.getElementById("impText").value))}catch(e){toast("Text není platný JSON")}},
  impResolve:t=>{const pi=UI.pendingImport;UI.pendingImport=null;if(t.dataset.m!=="cancel"){importDone(addChar(pi.data,t.dataset.m==="copy"));return}render()},
  // průvodce
  wzStart:()=>{if(!S.draft)S.draft=newDraft();UI.tab="wiz";UI.pick.open=false;wzSave();render();window.scrollTo(0,0)},
  askDraft:()=>{UI.confirm="draft";render()},wzDiscard:()=>{S.draft=null;UI.confirm=null;wzSave();render()},
  wzGo:t=>{S.draft.step=+t.dataset.i;UI.pick.open=false;wzSave();render();window.scrollTo(0,0)},
  wzNext:()=>{const k=WSTEPS[S.draft.step][0];if(wzIssues().some(x=>x[0]===k)){UI.wzWarn="next";render();return}A.wzNextForce()},
  wzWarnClose:()=>{UI.wzWarn=null;render()},
  wzNextForce:()=>{UI.wzWarn=null;S.draft.step=Math.min(WSTEPS.length-1,S.draft.step+1);UI.pick.open=false;wzSave();render();window.scrollTo(0,0)},
  wzPrev:()=>{S.draft.step=Math.max(0,S.draft.step-1);UI.pick.open=false;wzSave();render();window.scrollTo(0,0)},
  wzFill:t=>{setPath(S.draft,t.dataset.path,t.dataset.v);wzSave();render()},
  wzClan:t=>{const w=S.draft.wz;if(S.draft.c.clan!==t.dataset.n){w.d2="";w.d1="";w.known={};S.draft.c.baneV="core";const pr=wzPred();if(pr?.noClans?.map(lc).includes(lc(t.dataset.n))){S.draft.c.predator="";resetPred(w)}}S.draft.c.clan=t.dataset.n;wzSave();render()},
  wzBane:t=>{S.draft.c.baneV=t.dataset.v;wzSave();render()},
  wzAge:t=>{const a=AGES[t.dataset.a],w=S.draft.wz;w.age=t.dataset.a;w.xp=a.xp;S.draft.c.generation=a.gen;wzSave();render()},
  wzDist:t=>{S.draft.wz.dist=t.dataset.d;S.draft.wz.distSet=true;wzSave();render()},
  wzSpecSug:t=>{const s=S.draft.c.skills[t.dataset.k],cur0=String(s.spec||"").split(",").map(x=>x.trim()).filter(Boolean);if(!cur0.includes(t.dataset.v))cur0.push(t.dataset.v);s.spec=cur0.join(", ");wzSave();render()},
  wzPred:t=>{const w=S.draft.wz;if(S.draft.c.predator!==t.dataset.n){const old=w.predDisc;if(old&&w.known[old])w.known[old]=w.known[old].slice(0,(wzDiscDots()[old]||1)-1);resetPred(w)}S.draft.c.predator=t.dataset.n;wzSave();render()},
  wzPredDisc:t=>{const w=S.draft.wz,old=w.predDisc;w.predDisc=t.dataset.n;if(old&&old!==w.predDisc&&w.known[old]){const max=wzDiscDots()[old]||0;w.known[old]=w.known[old].slice(0,max)}wzSave();render()},
  wzPredOther:()=>{S.draft.wz.predOther=!S.draft.wz.predOther;render()},
  discMore:()=>{UI.discMore=!UI.discMore;render()},
  wzPredSpec:t=>{S.draft.wz.predSpec=t.dataset.i==="other"?"other":+t.dataset.i;wzSave();render()},
  wzPredPick:t=>{S.draft.wz.predPick[+t.dataset.i]=+t.dataset.j;wzSave();render()},
  wzD:t=>{const w=S.draft.wz,slot=t.dataset.slot,n=t.dataset.n;const other=slot==="d2"?"d1":"d2";if(w[other]===n)w[other]="";const old=w[slot];w[slot]=w[slot]===n?"":n;
    const dd=wzDiscDots();for(const k in w.known){if(!dd[k])delete w.known[k];else w.known[k]=w.known[k].slice(0,dd[k])}if(old&&!dd[old])delete w.known[old];wzSave();render()},
  wzPower:t=>{const w=S.draft.wz,n=t.dataset.d,p=t.dataset.p,k=w.known[n]||[],max=wzDiscDots()[n]||0;
    if(k.includes(p))w.known[n]=k.filter(x=>x!==p);else if(k.length>=max)toast(`${n}: už máš ${max} ${plural(max,"sílu","síly","sil")}`);else w.known[n]=[...k,p];wzSave();render()},
  wzAddConv:()=>{S.draft.wz.convs.push({c:"",t:""});wzSave();render()},
  wzConvEx:t=>{const cv=S.draft.wz.convs;const e=cv.find(x=>!x.c.trim());if(e)e.c=t.dataset.v;else if(cv.length<3)cv.push({c:t.dataset.v,t:""});else{toast("Máš už 3 Convictions");return}wzSave();render()},
  wzFinish:()=>{if(wzIssues().length&&UI.wzWarn!=="finishOk"){UI.wzWarn="finish";render();return}UI.wzWarn=null;wzFinish()},
  wzFinishForce:()=>{UI.wzWarn="finishOk";A.wzFinish()},
  wzRit:t=>{S.draft.wz.rit=S.draft.wz.rit||{};S.draft.wz.rit[t.dataset.d]=t.dataset.n;wzSave();render()},
  ritOpen:t=>{UI.ritOpen=UI.ritOpen===t.dataset.id?null:t.dataset.id;render()},
  ritLearn:t=>{const c=cur(),d=c.disc[+t.dataset.i],L=libFind("disciplines",d.name),r=L?.rituals?.find(x=>x.name===t.dataset.n);if(!r)return;const add=()=>{d.rituals=d.rituals||[];if(!d.rituals.includes(r.name))d.rituals.push(r.name)};
    if(c.xpMode){const cost=r.level*3,av=xpAvail(c);if(cost>av){toast(`${r.name} stojí ${cost} XP, máš ${av} XP.`);return}
      UI.buy={kind:"adv",label:`${r.name} (${L.ritKind||"Ritual"} level ${r.level}) – učení trvá aspoň ${r.level*r.level} ${plural(r.level*r.level,"týden","týdny","týdnů")}`,cost,apply:()=>{add();c.xp.push({id:uid(),date:today(),amt:-cost,note:`${r.name} (level ${r.level}) – ${d.name}`,key:"rit:"+d.id+":"+r.name,lvl:r.level})}};UI.ritOpen=null;render();return}
    add();touchChar();render()},
  ritForget:t=>{const c=cur(),d=c.disc[+t.dataset.i],n=t.dataset.n,key="rit:"+d.id+":"+n,back=-c.xp.filter(x=>x.key===key).reduce((a,x)=>a+(+x.amt||0),0);
    if(c.xpMode){UI.buy={kind:"rm2",msg:back?`Zapomenout <b>${esc(n)}</b> a vrátit <b>${back} XP</b>?`:`Zapomenout <b>${esc(n)}</b>? Nejsou za něj zapsané XP, nic se nevrátí.`,apply:()=>{d.rituals=(d.rituals||[]).filter(x=>x!==n);c.xp=c.xp.filter(x=>x.key!==key)}};render();return}
    d.rituals=(d.rituals||[]).filter(x=>x!==n);touchChar();render()},
  usePower:t=>{const c=cur(),d=c.disc.find(x=>x.id===t.dataset.d);if(!d)return;const L=libFind("disciplines",d.name),k=t.dataset.k,n=t.dataset.n;
    let it=null;if(k==="p"){const p=L?.powers.find(x=>x.name===n);if(p)it={level:p.level,pool:p.pool,cost:p.cost}}else if(k==="r"){const r=L?.rituals?.find(x=>x.name===n);if(r)it={level:r.level,pool:ritPoolOf(L,r),cost:r.cost||"1 Rouse",diff:isFormula(L)?0:r.level+1}}else it={level:0,pool:"",cost:""};
    if(!it)return;const msgs=[];
    payCost(c,d,it.level,it.cost,n,msgs);
    const pk=poolKeys(c,it.pool);
    if(pk){UI.roller.a=pk[0];UI.roller.b=pk[1];if(k==="r")UI.roller.diff=it.diff||0;A.roll();const top=c.rolls[0];top.label=`${n}: ${top.label}`;top.summary=summ(top)}
    else{const r={id:uid(),kind:"use",label:`${n} použito`,time:stamp(),dice:[],diff:0,text:`${n} – bez hodu${it.cost?` · ${it.cost}`:""}.`};r.summary=r.text;c.rolls.unshift(r)}
    c.rolls=c.rolls.slice(0,15);touchChar();render();if(msgs.length)toast(msgs.join(" · "))},
  actToggle:t=>{const c=cur(),d=c.disc.find(x=>x.id===t.dataset.d),n=t.dataset.n;if(!d)return;c.active=c.active||[];
    if(c.active.some(a=>a.d===d.id&&a.n===n)){c.active=c.active.filter(a=>!(a.d===d.id&&a.n===n));touchChar();render();return}
    const L=libFind("disciplines",d.name),p=L?.powers.find(x=>x.name===n)||L?.rituals?.find(x=>x.name===n),b=PBON[n],msgs=[];
    if(b?.excl){const off=c.active.filter(a=>b.excl.includes(a.n));if(off.length){c.active=c.active.filter(a=>!b.excl.includes(a.n));msgs.push("vypnuto: "+off.map(a=>a.n).join(", "))}}
    if(t.dataset.k==="p")payCost(c,d,p?.level,p?.cost,n,msgs);
    c.active.push({d:d.id,n});c.rolls=c.rolls.slice(0,15);touchChar();render();toast([`${n} zapnuto`+(b&&b.v?` (+${b.v==="disc"?d.v:b.v})`:""),...msgs].join(" · "))},
  actOff:t=>{const c=cur();c.active=(c.active||[]).filter(a=>!(a.d===t.dataset.d&&a.n===t.dataset.n));touchChar();render()},
  actClear:()=>{const c=cur();c.active=[];UI.roller.skipAct=[];touchChar();render();toast("Všechny síly vypnuty")},
  skipAct:t=>{const R0=UI.roller,n=t.dataset.n;R0.skipAct=R0.skipAct||[];R0.skipAct=R0.skipAct.includes(n)?R0.skipAct.filter(x=>x!==n):[...R0.skipAct,n];render()},
  sheetPdf:()=>{if(!UI.busy)exportSheet("pdf")},sheetHtml:()=>exportSheet("html"),sheetPrev:()=>{UI.sheetPrev=!UI.sheetPrev;render()},
  wtAgain:()=>{if(!UI.busy)wtExport(null)},
  detRand:t=>{const sc=t.dataset.s,base=sc==="d"?S.draft:cur();if(!base)return;if(sc!=="d"&&cur().xpMode&&t.dataset.all){toast("Postava je uzamčená – doplnit jde jen prázdná pole.");return}const p=t.dataset.p,old=t.dataset.all?{}:(getPath(base,p)||{});
    const ctxC=sc==="d"?{disc:Object.keys(wzDiscDots()).map(n=>({name:n}))}:cur();const d=rndDet({name:t.dataset.n,v:+t.dataset.v||1},ctxC,old);
    if(t.dataset.all&&getPath(base,p)?.note)d.note=getPath(base,p).note;setPath(base,p,d);if(sc==="d")wzSave();else touchChar();render()},
  detSkill:t=>{const base=t.dataset.s==="d"?S.draft:cur();if(!base)return;if(t.dataset.s!=="d"&&cur().xpMode){const dd=getPath(cur(),t.dataset.p)||{};if((dd.skills||[]).includes(t.dataset.k)||(dd.skills||[]).length>=(+t.dataset.max||1)){toast("Postava je uzamčená – dovednosti jde jen doplnit.");return}}const p=t.dataset.p,d=getPath(base,p)||{};const k=t.dataset.k,max=+t.dataset.max||1;
    let sk=(d.skills||[]).slice();if(sk.includes(k))sk=sk.filter(x=>x!==k);else{if(sk.length>=max)sk.shift();sk.push(k)}setPath(base,p+".skills",sk);if(t.dataset.s==="d")wzSave();else touchChar();render()},
  helperRoll:t=>{const c=cur(),n=Math.max(1,+t.dataset.n||1),diff=+UI.roller.diff||0;const dice=Array.from({length:n},()=>({v:d10(),h:false})).sort((a,b)=>b.v-a.v);
    const r={id:uid(),kind:"roll",label:t.dataset.l+` (${n})`,time:stamp(),dice,diff};r.summary=summ(r);c.rolls.unshift(r);c.rolls=c.rolls.slice(0,15);UI.fresh=true;touchChar();render()},
  herdFeed:t=>{const c=cur(),a=c.adv[+t.dataset.i];if(!a)return;const d=a.det=a.det||{};
    if(d.used){const days=(Date.now()-new Date(d.used).getTime())/864e5;if(days<7)toast(`Ze stáda ses krmil před ${Math.floor(days)} dny – pravidlo je jednou týdně.`)}
    const before=c.trk.hunger;UI.feed.n=Math.max(1,+a.v||1);UI.feed.cond="healthy";UI.feed.kill=false;A.feed();
    if(c.trk.hunger!==before){d.used=today();if(d.res&&RES[d.res]){c.res={type:d.res,temp:["Intense","Acute"].includes(c.res?.temp)?c.res.temp:"Fleeting",note:"ze stáda"};if(c.lastFeed)c.lastFeed.res=`${d.res} (${c.res.temp}) – ze stáda`}touchChar();render()}},
  contactUse:t=>{const c=cur(),a=c.adv[+t.dataset.i];if(!a)return;a.det=a.det||{};a.det.usedStory=!a.det.usedStory;touchChar();render()},
  coll:t=>{const k=t.dataset.k;COLL.has(k)?COLL.delete(k):COLL.add(k);try{localStorage.setItem(LKEY+"-coll",JSON.stringify([...COLL]))}catch(e){}hideTip();applyCollapse()},
  rmPortrait:()=>{const c=cur();if(!c)return;delete c.portrait;touchChar();render()},
  resRand:()=>{const c=cur(),r=rollRes();r.note=pick(RES_VICTIM[r.type]||RES_VICTIM[""]);c.res=r;touchChar();render();toast(r.type?`${r.type} · ${r.temp}`:"Bez výrazné rezonance")},
  auditToggle:()=>{const c=cur();UI.audit=UI.audit===c.id?null:c.id;render()},
  auditFix:()=>{const c=cur(),a=auditChar(c).filter(x=>x.fix);a.forEach(x=>{try{x.fix(c)}catch(e){}});touchChar();render();toast(`Opraveno: ${a.length}`)},
  auditGo:t=>{const want=lc(t.dataset.s);const sec=[...document.querySelectorAll("#view section.sec")].find(el=>lc(el.querySelector("h2")?.textContent||"").startsWith(want));if(!sec)return;
    const b=sec.querySelector(".coll");if(b&&COLL.has(b.dataset.k)){COLL.delete(b.dataset.k);try{localStorage.setItem(LKEY+"-coll",JSON.stringify([...COLL]))}catch(e){}applyCollapse()}sec.scrollIntoView({behavior:"smooth",block:"start"})},
  predChangeOpen:()=>{const c=cur();ensurePredGrant(c);predModalInit(c,c.predator);render()},
  predChangeClose:()=>{UI.predChange=null;render()},
  predChangeApply:()=>{const c=cur(),M=UI.predChange,pr=libFind("predators",M.to);if(!pr)return;
    for(const [i,sl] of (pr.gain||[]).entries()){if(sl.split){const sum=Object.values(M.split[i]||{}).reduce((a,b)=>a+(+b||0),0);if(sum!==sl.split){toast(`Rozděl přesně ${sl.split} ${plural(sl.split,"tečku","tečky","teček")} (máš ${sum}).`);return}}}
    applyPredChange(c,M);UI.predChange=null;UI.audit=c.id;touchChar();render();toast(`Typ predátora: ${pr.name}`)},
  wzIntroClose:()=>{const w=S.draft?.wz;if(w){w.seen=w.seen||{};w.seen[WSTEPS[S.draft.step][0]]=true;wzSave()}UI.introOpen=null;render()},
  wzIntroOpen:t=>{UI.introOpen=t.dataset.k;render()},
  wzIntroOff:t=>{NOINTRO=!!t.checked;try{localStorage.setItem(LKEY+"-nointro",NOINTRO?"1":"0")}catch(e){}},
  stRefresh:()=>stLoad(),
  stJson:()=>{const c=ST.view?.c;if(c)saveFile(`vtm-${slug(c.name)}.json`,jsonOf(c),"application/json")},
  stFull:()=>{const V=ST.view;if(!V?.c)return;if(V.draft){PEEK={uid:V.uid,c:fixChar(clone(V.c)),loaded:Infinity,dirty:false,ro:true};UI.tab="sheet";render();return}peekOpen(V.uid,V.cid,V.c,V.updated)},
  peekSave:t=>peekSave(!!t.dataset.force),peekReload:()=>peekReload(),peekJson:()=>{if(PEEK)saveFile(`vtm-${slug(PEEK.c.name)}.json`,jsonOf(PEEK.c),"application/json")},
  peekClose:t=>{if(PEEK?.dirty&&!t.dataset.force&&!PEEK.ro){PEEK.askClose=true;render();return}closePeek()},cancelPeekClose:()=>{if(PEEK){PEEK.askClose=false;render()}},askGive:()=>{UI.confirm="give";render()},stGive:()=>stGive(),stOpen:t=>stOpen(t.dataset.u,t.dataset.c),stBack:()=>{ST.view=null;render()},stReload:()=>stOpen(ST.view.uid,ST.view.cid),
  stPdf:()=>{if(ST.view?.c&&!UI.busy)exportSheet("pdf",ST.view.c)},
  stCopy:()=>{const c=ST.view?.c;if(!c)return;const n=addChar(clone(c),true);n.name=(c.name||"")+" (kopie od hráče)";touch("c_"+n.id);render();toast("Kopie uložena mezi tvé postavy")},
  ritPrep:t=>{const c=cur(),d=c.disc.find(x=>x.id===t.dataset.d),L=libFind("disciplines",d?.name),r=L?.rituals?.find(x=>x.name===t.dataset.n);if(!r)return;
    const attr=(r.pool||L.ritPool||"").split("+")[0].trim(),a=ATTR_LIST.find(x=>lc(x[1])===lc(attr));UI.roller.a=a?"attr:"+a[0]:"";UI.roller.b="disc:"+d.id;UI.roller.diff=r.level+1;UI.roller.mod=0;render();toast(`${r.name}: hod připraven (obtížnost ${r.level+1}). Nezapomeň na ${r.cost||"1 Rouse"}.`)},
  diceNums:()=>{UI.diceNums=!UI.diceNums;try{localStorage.setItem(LKEY+"-dn",UI.diceNums?"1":"")}catch(e){}render()},
  wzRandStep:t=>{if(t.dataset.k==="skills")S.draft.wz.distSet=true;wzRand(t.dataset.k);wzSave();render();toast("Vyplněno náhodně – uprav, co se ti nelíbí")},
  askRandAll:()=>{UI.confirm="rall";render()},
  wzRandAll:()=>{UI.confirm=null;S.draft.wz.seen=Object.fromEntries(WSTEPS.filter(x=>x[0]!=="sum").map(x=>[x[0],true]));WZ_ORDER.forEach(wzRand);S.draft.step=WSTEPS.length-1;wzSave();render();window.scrollTo(0,0);toast("Náhodná postava je připravená – zkontroluj shrnutí")},
  npcGen:()=>{const G0=UI.npcGen,n=Math.max(1,Math.min(10,+G0.count||1));for(let i=0;i<n;i++)S.npcs.unshift(genNpc(G0.type,G0.clan,G0.sex));touch("npcs");render();toast(`Vygenerováno: ${n} NPC`)},
  npcBlank:()=>{S.npcs.unshift(blankNpc());touch("npcs");render()},
  npcEdit:t=>{const n=S.npcs.find(x=>x.id===t.dataset.id);n.edit=!n.edit;touch("npcs");render()},
  npcRegen:t=>{const i=S.npcs.findIndex(x=>x.id===t.dataset.id),o=S.npcs[i],nn=genNpc(o.type,o.clan||"random",o.sex);nn.notes=o.notes;S.npcs[i]=nn;touch("npcs");render()},
  npcDup:t=>{const i=S.npcs.findIndex(x=>x.id===t.dataset.id),c=clone(S.npcs[i]);c.id=uid();c.name+=" (kopie)";S.npcs.splice(i+1,0,c);touch("npcs");render()},
  npcAskDel:t=>{UI.confirm="npc:"+t.dataset.id;render()},
  npcDel:t=>{S.npcs=S.npcs.filter(x=>x.id!==t.dataset.id);UI.confirm=null;touch("npcs");render()},
  npcAddRow:t=>{const n=S.npcs.find(x=>x.id===t.dataset.id);n[t.dataset.k].push(t.dataset.k==="exc"?{n:"",v:4}:{name:"",v:1,powers:[]});touch("npcs");render()},
  npcRmRow:t=>{const n=S.npcs.find(x=>x.id===t.dataset.id);n[t.dataset.k].splice(+t.dataset.j,1);touch("npcs");render()},
  npcRoll:t=>{const n=S.npcs.find(x=>x.id===t.dataset.id),pool=Math.max(1,+t.dataset.v||1),hd=Math.min(pool,+n.hunger||0);
    const dice=Array.from({length:pool},(_,i)=>({v:d10(),h:i>=pool-hd})).sort((a,b)=>(a.h-b.h)||(b.v-a.v));UI.npcRoll={id:n.id,label:t.dataset.l,dice,ev:evalRoll(dice,0)};render()}
};
function selectJson(){const el=document.getElementById("jsonOut");if(!el)return;const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r)}

/* ===================== TOOLTIP ===================== */
const tip=document.getElementById("tip");let tipEl=null;
function showTip(el){const t=el.getAttribute("data-tip");if(!t){hideTip();return}tip.textContent=t;tip.hidden=false;tipEl=el;
  const r=el.getBoundingClientRect(),tw=tip.offsetWidth,th=tip.offsetHeight;let x=Math.min(Math.max(8,r.left),window.innerWidth-tw-8),y=r.bottom+6;if(y+th>window.innerHeight-8)y=r.top-th-6;tip.style.left=x+"px";tip.style.top=Math.max(8,y)+"px"}
function hideTip(){if(tip){tip.hidden=true;tipEl=null}}
document.addEventListener("mouseover",e=>{const el=e.target.closest&&e.target.closest("[data-tip]");if(el){if(el!==tipEl)showTip(el)}else if(tipEl&&document.activeElement!==tipEl)hideTip()});
document.addEventListener("focusin",e=>{const el=e.target.closest&&e.target.closest("[data-tip]");if(el)showTip(el);else hideTip()});
document.addEventListener("focusout",()=>setTimeout(()=>{if(!document.activeElement?.closest?.("[data-tip]"))hideTip()},0));
window.addEventListener("scroll",hideTip,{passive:true});

/* ===================== EVENTS ===================== */
document.addEventListener("click",e=>{const t=e.target.closest("[data-act]");if(!t)return;const fn=A[t.dataset.act];if(fn){if(t.tagName!=="INPUT")e.preventDefault();fn(t,e)}});
function readVal(t){return t.type==="checkbox"?t.checked:t.type==="number"?(t.value===""?"":+t.value):t.value}
document.addEventListener("input",e=>{const t=e.target;
  if(t.dataset.f&&cur()&&lockedF(cur(),t.dataset.f)&&UI.tab==="sheet"){render();toast("Postava je uzamčená – změnu udělej přes Odemknout volné úpravy.");return}
  if(t.dataset.f&&cur()){setPath(cur(),t.dataset.f,readVal(t));touchChar();const c=cur();document.getElementById("who").textContent=`${c.name||"Bez jména"}${c.clan?" · "+c.clan:""}`;
    if(t.dataset.f==="clan"||t.dataset.f==="predator"){const ci=document.getElementById("clanInfo");if(ci)ci.innerHTML=clanInfoHtml(c)}}
  else if(t.dataset.df&&S.draft){setPath(S.draft,t.dataset.df,readVal(t));wzSave();
    if(/^c\.skills\.\w+\.spec$/.test(t.dataset.df)){const el=document.getElementById("specNeed"),sp=specState();if(el){el.textContent=`${sp.have}/${sp.need}`;el.className="need "+(sp.have===sp.need?"ok":sp.have>sp.need?"over":"")}}
    if(t.dataset.df==="c.name")document.getElementById("who").textContent=`Tvorba postavy: ${S.draft.c.name||"bez jména"}`}
  else if(t.dataset.lf){setPath(S.lib,t.dataset.lf,readVal(t));touch("lib")}
  else if(t.dataset.nf){setPath(S.npcs,t.dataset.nf,readVal(t));touch("npcs")}
  else if(t.dataset.nfp){setPath(S.npcs,t.dataset.nfp,t.value.split(",").map(x=>x.trim()).filter(Boolean));touch("npcs")}
  else if(t.dataset.ng){UI.npcGen[t.dataset.ng]=t.value}
  else if(t.dataset.lt){setPath(S.lib,t.dataset.lt,convLib(t.dataset.conv,t.value));touch("lib")}
  else if(t.dataset.r){const R0=UI.roller,k=t.dataset.r;R0[k]=readVal(t);if(k==="hunger")R0.hunger=t.value===""?null:+t.value;rerenderSoft()}
  else if(t.dataset.x){UI.xpCalc[t.dataset.x]=t.value;rerenderSoft()}
  else if(t.id==="libQ"||t.id==="pickQ"||t.id==="npcQ"){if(t.id==="libQ")UI.libQ=t.value;else if(t.id==="npcQ")UI.npcQ=t.value;else UI.pick.q=t.value;const id=t.id,pos=t.selectionStart;render();const n=document.getElementById(id);if(n){n.focus();n.setSelectionRange(pos,pos)}}
  else if(t.id==="custKind")UI.custKind=t.value;
});
document.addEventListener("change",e=>{const t=e.target;
  if(t.dataset.pm&&UI.predChange){const M=UI.predChange;if(t.dataset.pm==="to"){predModalInit(cur(),t.value)}else setPath(M,t.dataset.pm,t.value);render();return}
  if(t.dataset.f==="predator"&&cur()&&UI.tab==="sheet"&&!cur().xpMode){const c=cur();ensurePredGrant(c);const g=c.predGrant,nv=t.value;
    if(libFind("predators",nv)&&(!g||lc(nv)!==lc(g.pred))){c.predator=g?g.pred:"";predModalInit(c,nv);render();return}}
  if(t.dataset.item&&t.dataset.f&&cur()){const it=getPath(cur(),t.dataset.f.replace(/\.name$/,"")),L=libFind("items",t.value);if(it&&L){if(!it.cat)it.cat=L.cat||"";if(!it.dmg)it.dmg=L.dmg||"";if(!it.armor)it.armor=L.armor||"";if(!it.note)it.note=L.desc||"";touchChar();render()}return}
  if(t.dataset.actChange==="frzT"){UI.frz={t:t.value,k:0,d:null};render();return}
  if(t.dataset.actChange==="frzK"){UI.frz=UI.frz||{t:"fury"};UI.frz.k=+t.value;UI.frz.d=null;render();return}
  if(t.dataset.actChange==="frzD"){UI.frz=UI.frz||{t:"fury",k:0};UI.frz.d=Math.max(1,Math.min(9,+t.value||1));render();return}
  if(t.dataset.actChange==="tableExtra"){setTable("extraAdv",!!t.checked);return}
  if(t.dataset.actChange==="assignP"&&cur()){const c=cur(),v=t.value;UI.assignName=v==="__name"?c.id:null;if(v==="__name"){c.playerUid="";if(c.player&&(ST.players||[]).some(p=>lc(stPName(p.uid))===lc(c.player)))c.player=""}else if(v){c.playerUid=v;c.player=stPName(v)}else{c.playerUid="";c.player=""}UI.confirm=null;touchChar();render();return}
  if(t.dataset.actChange==="portrait"){const f=t.files&&t.files[0],id=t.dataset.id;t.value="";if(f)setPortrait(id,f);return}
  if(t.dataset.actChange==="wtFile"){const f=t.files&&t.files[0];t.value="";if(f)wtExport(f);return}
  if(t.dataset.rr||(t.dataset.f&&t.tagName==="SELECT"))render();
  else if(t.dataset.df&&(t.tagName==="SELECT"||t.type==="checkbox"))render();
  else if(t.dataset.r&&t.tagName==="SELECT")render();
  else if(t.dataset.uv){UI[t.dataset.uv]=t.type==="checkbox"?t.checked:t.value;render()}
  else if(t.dataset.fd){UI.feed[t.dataset.fd]=t.type==="checkbox"?t.checked:+t.value||t.value;if(t.dataset.fd==="kill"&&!t.checked)UI.feed.n=Math.min(UI.feed.n,Math.max(1,(cur()?.trk.hunger||1)-1));render()}
  else if(t.dataset.f&&t.type==="checkbox")render();
  else if(t.dataset.nf&&t.tagName==="SELECT")render();
  if(t.id==="impFile"&&t.files[0]){const fr=new FileReader();fr.onload=()=>{try{importObj(JSON.parse(fr.result))}catch(err){toast("Soubor není platný export")}};fr.readAsText(t.files[0])}
});
function rerenderSoft(){const a=document.activeElement,key=a&&(a.dataset.r||a.dataset.x),typ=a&&a.dataset.r?"r":"x";render();if(key){const n=document.querySelector(`[data-${typ}="${key}"]`);if(n)n.focus()}}

try{UI.diceNums=!!localStorage.getItem(LKEY+"-dn")}catch(e){}
