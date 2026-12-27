/* ================= Animace hodů kostkou ================= */
/* Kdykoli přibude nový hod (hod z listu, Rouse check, frenzy, Remorse, Mend, přehození za Willpower, hod za NPC),
   ukáže se přes obrazovku: co se hází, kostky se roztočí, dopadnou a pak výsledek. Jen na zařízení, kde se hodilo. */
const DICE={seen:{},npc:null,on:true,fast:false,t:null,auto:null};
(function(){try{const o=JSON.parse(localStorage.getItem(LKEY+"-dice")||"null");if(o){DICE.on=o.on!==false;DICE.fast=!!o.fast}}catch(e){}})();
function diceSave(){try{localStorage.setItem(LKEY+"-dice",JSON.stringify({on:DICE.on,fast:DICE.fast}))}catch(e){}}
const diceReduced=()=>DICE.fast||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function diceRattle(n){if(!HUB.snd)return;const ac=hubAc();if(!ac)return;const t0=ac.currentTime;
  for(let i=0;i<Math.min(14,4+n*2);i++){const t=t0+Math.random()*0.7,len=0.03,b=ac.createBuffer(1,Math.floor(ac.sampleRate*len),ac.sampleRate),d=b.getChannelData(0);
    for(let j=0;j<d.length;j++)d[j]=(Math.random()*2-1)*Math.pow(1-j/d.length,3);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
    s.buffer=b;f.type="bandpass";f.frequency.value=1800+Math.random()*2200;f.Q.value=3;g.gain.value=0.18;s.connect(f);f.connect(g);g.connect(ac.destination);s.start(t)}}
function diceThud(kind){if(!HUB.snd)return;const ac=hubAc();if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();
  o.type=kind==="blood"?"sawtooth":"sine";o.frequency.setValueAtTime(kind==="blood"?110:kind==="good"?520:220,t);o.frequency.exponentialRampToValueAtTime(kind==="blood"?45:kind==="good"?780:110,t+.35);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(kind==="blood"?.25:.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.6);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.65)}

function diceClose(){clearTimeout(DICE.auto);clearInterval(DICE.t);const o=document.getElementById("diceOv");if(o){o.classList.add("out");setTimeout(()=>o.remove(),220)}}
/* r = {label, dice:[{v,h,rr}], diff, kind, text}; who = jméno postavy/NPC */
function diceShow(r,who,onlyRR){if(!DICE.on||!r||!r.dice||!r.dice.length)return;diceClose();
  const old=document.getElementById("diceOv");if(old)old.remove();
  const rouse=r.kind==="rouse",ev=evalRoll(r.dice,r.diff||0),n=r.dice.length,hn=r.dice.filter(d=>d.h).length;
  const pool=rouse?`${n===1?"1 kostka":n+" kostky"} · uspěje na 6+`:`${n} ${plural(n,"kostka","kostky","kostek")}${hn?` · z toho ${hn} ${plural(hn,"hladová","hladové","hladových")}`:""}${r.diff?` · obtížnost ${r.diff}`:""}`;
  const tone=rouse?(Math.max(...r.dice.map(d=>d.v))>=6?"good":"blood"):ev.messy&&ev.win?"blood":(!ev.win&&ev.hOne)?"blood":ev.crit&&ev.win?"crit":ev.win?"good":"bad";
  const big=rouse?(Math.max(...r.dice.map(d=>d.v))>=6?"Bez změny":"Hunger +1"):String(ev.total);
  const sub=rouse?"Rouse check":`${plural(ev.total,"úspěch","úspěchy","úspěchů")}`;
  const verd=rouse?"":ev.v.map(([k,en,cz])=>`<span class="vd ${k}" title="${esc(cz)}">${esc(en)}</span>`).join("");
  const ov=document.createElement("div");ov.id="diceOv";ov.className="diceov";ov.setAttribute("role","dialog");ov.setAttribute("aria-label","Hod kostkou");
  ov.innerHTML=`<div class="dcard"><div class="dwhat">${who?`<div class="dwho">${esc(who)} hází</div>`:`<div class="dwho">Hod</div>`}<h3>${esc(r.label||"Hod")}</h3><div class="dpool">${pool}</div></div>
   <div class="dtray">${r.dice.map((d,i)=>`<span class="die dd${d.h?" hunger":""}" data-i="${i}">${dieFace({v:1+Math.floor(Math.random()*10),h:d.h})}<span class="dnum">?</span></span>`).join("")}</div>
   <div class="dres" aria-live="polite"><div class="dbig">${esc(big)}</div><div class="dsub">${esc(sub)}</div><div class="verdict">${verd}</div>${r.text?`<p class="dtext">${esc(r.text)}</p>`:""}${r.rerolled?`<p class="small muted">Přehozeno za Willpower</p>`:""}</div>
   <div class="dhint small muted">Klepni kamkoli pro zavření</div></div>`;
  document.body.appendChild(ov);ov.addEventListener("click",diceClose);
  const dies=[...ov.querySelectorAll(".dd")],quick=diceReduced();
  const land=(el,i)=>{const d=r.dice[i];el.className=`die dd landed${d.h?" hunger":""}${d.v<6?" fail":""}${d.v===10?" ten":""}${d.h&&d.v===1?" skull":""}${d.rr?" rr":""}`;el.innerHTML=dieFace(d)+`<span class="dnum">${d.v}</span>`;el.title=dieName(d)};
  const finish=()=>{ov.classList.add("done",tone);diceThud(tone==="crit"?"good":tone);DICE.auto=setTimeout(()=>{if(!ov.matches(":hover"))diceClose()},9000)};
  if(quick){dies.forEach(land);finish();return}
  diceRattle(n);const t0=performance.now(),base=650,step=Math.min(110,900/Math.max(1,n));
  const stopAt=dies.map((_,i)=>onlyRR&&!r.dice[i].rr?0:base+i*step);
  dies.forEach((el,i)=>{if(!stopAt[i])land(el,i);else el.classList.add("spin")});
  DICE.t=setInterval(()=>{const t=performance.now()-t0;let all=true;
    dies.forEach((el,i)=>{if(el.classList.contains("landed"))return;if(t>=stopAt[i])land(el,i);else{all=false;const v=1+Math.floor(Math.random()*10);el.querySelector(".face").outerHTML=dieFace({v,h:r.dice[i].h}).match(/<span class="face">.*?<\/span>/)[0];el.querySelector(".dnum").textContent=v}});
    if(all){clearInterval(DICE.t);finish()}},70)}

/* animace jen pro hod, který hráč právě udělal na tomhle zařízení – ne pro hody, které dorazí synchronizací
   po spuštění aplikace, po návratu do neaktivní karty nebo z jiného zařízení */
DICE.act=0;["pointerdown","keydown","change"].forEach(ev=>document.addEventListener(ev,()=>{DICE.act=Date.now()},true));
const diceFresh=()=>!document.hidden&&Date.now()-DICE.act<5000;
/* zachytí nový hod po každém překreslení */
function diceCheck(){if(typeof TVMODE!=="undefined"&&TVMODE)return;
  const c=typeof cur==="function"?cur():null;
  if(c&&Array.isArray(c.rolls)){const key=c.id||S.cur||"_",r=c.rolls[0],sig=r?r.id+(r.rerolled?":rr":""):"";
    if(!(key in DICE.seen))DICE.seen[key]=sig;
    else if(sig&&sig!==DICE.seen[key]){const wasRR=DICE.seen[key]===r.id&&r.rerolled;DICE.seen[key]=sig;if(r.dice&&r.dice.length&&diceFresh())diceShow(r,c.name||"",wasRR)}}
  if(UI.npcRoll&&UI.npcRoll!==DICE.npc){DICE.npc=UI.npcRoll;const nr=UI.npcRoll,n=(CH.npcs||[]).find(x=>x.id===nr.id)||(S.npcs||[]).find(x=>x.id===nr.id);diceShow({label:nr.label,dice:nr.dice,diff:0,kind:"roll"},n?n.name:"NPC")}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{diceCheck()}catch(e){console.error(e)}return r}}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.getElementById("diceOv"))diceClose()});

/* nastavení */
{const _vs=vSet;vSet=function(){let h=_vs();const card=`<div class="card"><div class="card-h"><span class="label">Hody kostkou</span></div>
  <label style="display:flex;gap:10px;cursor:pointer"><input type="checkbox" data-act="diceTog" data-k="on"${DICE.on?" checked":""}><span><b>Animace hodů</b><br><span class="small muted">Při každém hodu se přes obrazovku ukáže, co házíš, kostky se roztočí a pak výsledek.</span></span></label>
  <label style="display:flex;gap:10px;cursor:pointer;margin-top:10px"><input type="checkbox" data-act="diceTog" data-k="fast"${DICE.fast?" checked":""}><span><b>Bez točení</b><br><span class="small muted">Výsledek se ukáže hned, bez animace kostek.</span></span></label>
  <div style="margin-top:10px"><button class="btn sm" data-act="diceTest">Vyzkoušet hod</button></div></div>`;
  const i=h.indexOf('<div class="grid g2" style="gap:12px">');if(i<0)return h+card;const j=i+'<div class="grid g2" style="gap:12px">'.length;return h.slice(0,j)+card+h.slice(j)}}
Object.assign(A,{diceTog:t=>{DICE[t.dataset.k]=!!t.checked;diceSave()},
  diceTest:()=>{const on=DICE.on;DICE.on=true;const n=6,dice=Array.from({length:n},(_,i)=>({v:d10(),h:i>=n-2})).sort((a,b)=>(a.h-b.h)||(b.v-a.v));diceShow({label:"Dexterity + Athletics",dice,diff:3,kind:"roll"},"Zkušební");DICE.on=on}});
