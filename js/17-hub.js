/* ===================== HLAVNÍ MENU, NAVIGACE, NASTAVENÍ (fáze 5) ===================== */
const HUB={last:null,snd:false,motion:true,ac:null};
try{HUB.snd=localStorage.getItem(LKEY+"-snd")==="1";HUB.motion=localStorage.getItem(LKEY+"-motion")!=="0"}catch(e){}
document.documentElement.classList.toggle("nomotion",!HUB.motion);

// ---------- zvuky (syntetizované, bez souborů) ----------
function hubAc(){if(!HUB.ac)try{HUB.ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}return HUB.ac}
function sndHover(){if(!HUB.snd)return;const ac=hubAc();if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();
  o.type="triangle";o.frequency.setValueAtTime(1500,t);o.frequency.exponentialRampToValueAtTime(900,t+.05);f.type="lowpass";f.frequency.value=2400;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.035,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.07);o.connect(f).connect(g).connect(ac.destination);o.start(t);o.stop(t+.08)}
function sndClick(){if(!HUB.snd)return;const ac=hubAc();if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();
  o.type="sine";o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(48,t+.22);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.28);
  o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.3);
  const n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*.08,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
  const g2=ac.createGain();g2.gain.value=.05;n.buffer=b;n.connect(g2).connect(ac.destination);n.start(t)}
document.addEventListener("mouseover",e=>{const t=e.target.closest&&e.target.closest(".tile");if(t&&!t.contains(e.relatedTarget))sndHover()});
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest(".tile,nav.tabs button,.hubback"))sndClick()},true);

// ---------- navigace ----------
// (nahrazuje původní tabsList: Menu | Postavy | [otevřená postava] | Kroniky | Wiki | Moje NPC | Nastavení | Administrace)
function tabsList(){if(PEEK)return [["sheet","List postavy"],["play","Hra"],["log","Deník a XP"]];
  const t=[["home","⌂ Menu"],["chars","Postavy"]];if(S.draft)t.push(["wiz","Průvodce"]);
  if(cur())t.push(["sheet","List postavy"],["play","Hra"],["log","Deník a XP"]);
  if(typeof WEB!=="undefined"&&WEB.on)t.push(["chron","Kroniky"]);if(typeof WEB!=="undefined"&&WEB.on)t.push(["cal","Herní dny"]);
  t.push(["wiki","Wiki"]);if(UI.tab==="lib")t.push(["lib","Knihovna"]);t.push(["npc","Moje NPC"],["set","Nastavení"]);if(ST.owner)t.push(["st","Administrace"]);return t}
{const _r=render;render=function(){_r();hubAfterRender()}}
function hubAfterRender(){const home=UI.tab==="home"&&!PEEK;document.body.classList.toggle("athome",home);
  const v=document.getElementById("view");if(HUB.last!==UI.tab&&v&&HUB.motion){v.classList.remove("vin");void v.offsetWidth;v.classList.add("vin");HUB.vinAt=Date.now();clearTimeout(HUB.vinT);HUB.vinT=setTimeout(()=>v.classList.remove("vin"),520)}else if(v&&v.classList.contains("vin")&&Date.now()-(HUB.vinAt||0)>90){clearTimeout(HUB.vinT);v.classList.remove("vin")}HUB.last=UI.tab;
  if(home)hubLightInit()}
function hubLightInit(){const h=document.querySelector(".hub");if(!h||h.dataset.l)return;h.dataset.l="1";
  h.addEventListener("pointermove",e=>{const r=h.getBoundingClientRect();h.style.setProperty("--mx",((e.clientX-r.left)/r.width*100)+"%");h.style.setProperty("--my",((e.clientY-r.top)/r.height*100)+"%")})}

// ---------- ikony ----------
const HI={
  cont:`<svg viewBox="0 0 48 48"><path d="M16 10v28l22-14z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
  chars:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M24 6c-7 0-12 5-12 13 0 9 6 17 12 17s12-8 12-17C36 11 31 6 24 6z"/><path d="M17 20c2 2 4 2 6 0M25 20c2 2 4 2 6 0"/><path d="M21 29c2 1.5 4 1.5 6 0"/><path d="M10 44c2-6 8-9 14-9s12 3 14 9"/></svg>`,
  chron:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 42V20l6-5 6 5v22M28 42V14l6-6 6 6v28M6 42h36"/><path d="M14 26v5M34 20v5M34 31v5"/><path d="M20 30h8"/></svg>`,
  lib:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M24 12c-5-4-12-4-17-2v28c5-2 12-2 17 2 5-4 12-4 17-2V10c-5-2-12-2-17 2zM24 12v28"/><path d="M12 18h7M12 24h7M29 18h7M29 24h7"/></svg>`,
  npc:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M24 5C14 5 9 14 9 24v16l6-3 4 4 5-4 5 4 4-4 6 3V24C39 14 34 5 24 5z"/><path d="M17 23c2-2 5-2 7 0M24 23c2-2 5-2 7 0"/></svg>`,
  set:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="24" cy="24" r="6"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M37 11l-4 4M15 33l-4 4"/></svg>`,
  cal:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="7" y="10" width="34" height="30" rx="3"/><path d="M7 18h34M16 6v8M32 6v8"/><path d="M15 26h4M22 26h4M29 26h4M15 33h4M22 33h4"/></svg>`,
  music:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 36V10l20-4v26"/><circle cx="13" cy="36" r="5"/><circle cx="33" cy="32" r="5"/><path d="M18 16l20-4"/></svg>`,
  st:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="16" cy="24" r="8"/><path d="M24 24h18M36 24v6M41 24v4"/></svg>`};
function tile(o){return `<button class="tile${o.big?" big":""}${o.cls?" "+o.cls:""}" data-act="${o.act||"tab"}"${o.tab?` data-tab="${o.tab}"`:""}${o.id?` data-id="${esc(o.id)}"`:""}${o.go?` data-go="${o.go}"`:""}>
   <span class="tilelamp" aria-hidden="true"><i></i></span><span class="tileico">${HI[o.ico]||""}</span>
   <span class="tilet">${esc(o.t)}</span><span class="tilesub">${esc(o.sub||"")}</span>${o.stat?`<span class="tilestat">${o.stat}</span>`:""}</button>`}
function vHome(){const chars=S.order.map(i=>S.chars[i]).filter(c=>c&&!c.example),c=cur(),me=typeof chMe==="function"?chMe():null;
  const L=(typeof CH!=="undefined"&&CH.list)||[],mine=L.filter(m=>m.st===me),play=L.filter(m=>m.st!==me&&S.order.some(i=>S.chars[i]?.chron===m.id));
  let lastCh=null;try{lastCh=localStorage.getItem(LKEY+"-lastch")}catch(e){}const lc0=lastCh&&L.find(m=>m.id===lastCh);
  const who=(typeof WEB!=="undefined"&&WEB.user)?(WEB.user.displayName||WEB.user.email||""):"";
  const tiles=[];
  if(c&&!c.example)tiles.push(tile({act:"open",id:c.id,go:"sheet",ico:"cont",t:"Pokračovat",sub:c.name||"Bez jména",stat:esc([c.clan,`XP ${xpAvail(c)}`].filter(Boolean).join(" · ")),big:true,cls:"cont"}));
  if(lc0)tiles.push(tile({act:"hubChron",id:lc0.id,ico:"chron",t:"Kronika",sub:lc0.name,stat:lc0.st===me?"jsi Vypravěč":"hraješ",cls:"cont"}));
  tiles.push(tile({tab:"chars",ico:"chars",t:"Postavy",sub:"Characters",stat:chars.length?`${chars.length} ${plural(chars.length,"postava","postavy","postav")}`:"založ první postavu"}));
  if(typeof WEB!=="undefined"&&WEB.on)tiles.push(tile({tab:"chron",ico:"chron",t:"Kroniky",sub:"Chronicles",stat:mine.length||play.length?[mine.length?`vedeš ${mine.length}`:"",play.length?`hraješ ${play.length}`:""].filter(Boolean).join(" · "):"přihlas se do kroniky"}));
  if(typeof WEB!=="undefined"&&WEB.on)tiles.push(tile({tab:"cal",ico:"cal",t:"Herní dny",sub:"Kdy můžu hrát · kdy se hraje",stat:typeof calNextTxt==="function"?calNextTxt():""}));
  tiles.push(tile({tab:"wiki",ico:"lib",t:"Wiki",sub:"Klany, disciplíny, výhody",stat:`${S.lib.clans.length} klanů · ${S.lib.disciplines.length} disciplín`}));
  tiles.push(tile({tab:"npc",ico:"npc",t:"Moje NPC",sub:"Generátor a poznámky",stat:(S.npcs||[]).length?`${S.npcs.length} NPC`:""}));
  tiles.push(tile({tab:"set",ico:"set",t:"Nastavení",sub:"Vzhled, zvuky, záloha"}));
  if(ST.owner)tiles.push(tile({tab:"st",ico:"st",t:"Administrace",sub:"Uživatelé a kroniky"}));
  return `<div class="hub"><div class="hubfog" aria-hidden="true"></div><div class="hubgrain" aria-hidden="true"></div><div class="hublight" aria-hidden="true"></div>
   <header class="hubhead"><div class="hubtitle">Kronika krve</div><div class="hubsub">Vampire: The Masquerade${who?` · <span>${esc(who)}</span>`:""}</div></header>
   <div class="hubgrid">${tiles.join("")}</div>
   <footer class="hubfoot"><span>${esc(document.getElementById("status")?.innerText||"")}</span><span class="grow"></span>
    ${typeof FX!=="undefined"?`<span class="skinbar"><span class="skinlab">Styl</span>${[["gothic","Gotický spis"],["elysium","Elysium"],["tremere","Tremere"],["hecata","Hecata / Giovanni"],["magic","Magie"],["schrecknet","SchreckNet"],["classic","Klasický"]].map(([k,n])=>`<button class="skinmini sw-${k}${FX.skin===k?" on":""}" data-act="fxSkin" data-k="${k}" title="${n}" aria-label="Styl ${n}"></button>`).join("")}<span class="skinname">${esc(({gothic:"Gotický spis",elysium:"Elysium",tremere:"Tremere",hecata:"Hecata / Giovanni",magic:"Magie",schrecknet:"SchreckNet",classic:"Klasický"})[FX.skin]||"")}</span></span>`:""}
    <button class="btn sm ghost" data-act="hubSnd" title="Zvuky menu">${HUB.snd?"🔊 zvuky zapnuté":"🔈 zvuky vypnuté"}</button>
    ${typeof WEB!=="undefined"&&WEB.user?`<button class="btn sm ghost" data-act="fbLogout">Odhlásit</button>`:""}<span class="hubver">${esc(document.querySelector(".ver")?.textContent||"")}</span></footer></div>`}

// ---------- nastavení ----------
function vSet(){let th="dark";try{th=localStorage.getItem(LKEY+"-theme")||"dark"}catch(e){}
  const opt=[["auto","Podle systému"],["light","Světlý"],["dark","Tma a krev"],["night","Noční Praha"],["parchment","Pergamen"]];
  return `<section class="sec"><div class="sec-h"><h2>Nastavení</h2></div>
   <div class="grid g2" style="gap:12px">
    <div class="card"><div class="card-h"><span class="label">Vzhled</span></div>
     <label class="field"><span class="label">Barevné téma aplikace</span><select id="setTheme">${opt.map(([k,l])=>`<option value="${k}"${k===th?" selected":""}>${l}</option>`).join("")}</select></label>
     <label style="display:flex;gap:10px;margin-top:12px;cursor:pointer"><input type="checkbox" data-act="hubMotion"${HUB.motion?" checked":""}><span><b>Animace</b><br><span class="small muted">Mlha, lampa a přechody mezi sekcemi. Vypni na slabším počítači.</span></span></label>
     <label style="display:flex;gap:10px;margin-top:12px;cursor:pointer"><input type="checkbox" data-act="hubSnd"${HUB.snd?" checked":""}><span><b>Zvuky menu</b><br><span class="small muted">Tiché cvaknutí při najetí a kliknutí na dlaždice.</span></span></label></div>
    <div class="card"><div class="card-h"><span class="label">Účet</span></div>
     ${typeof WEB!=="undefined"&&WEB.user?`<p style="margin:0 0 10px">Přihlášen jako <b>${esc(WEB.user.displayName||WEB.user.email||"")}</b>${WEB.user.email&&WEB.user.displayName?`<br><span class="small muted">${esc(WEB.user.email)}</span>`:""}</p><button class="btn" data-act="fbLogout">Odhlásit</button>`:`<p class="small muted">Nejsi přihlášený – postavy se ukládají jen v tomto prohlížeči.</p>`}
     <p class="small muted" style="margin-top:12px">Verze aplikace: ${esc(document.querySelector(".ver")?.textContent||"")}</p></div></div></section>
   ${vIO()}`}
document.addEventListener("change",e=>{if(e.target.id==="setTheme"){const v=e.target.value;try{localStorage.setItem(LKEY+"-theme",v)}catch(x){}applyTheme(v)}});
Object.assign(A,{
  hubSnd:t=>{HUB.snd=!HUB.snd;try{localStorage.setItem(LKEY+"-snd",HUB.snd?"1":"0")}catch(e){}if(HUB.snd){hubAc()?.resume?.();sndClick()}if(t.tagName!=="INPUT")render()},
  hubMotion:t=>{HUB.motion=!!t.checked;try{localStorage.setItem(LKEY+"-motion",HUB.motion?"1":"0")}catch(e){}document.documentElement.classList.toggle("nomotion",!HUB.motion)},
  hubChron:t=>{UI.tab="chron";chOpen(t.dataset.id)}});
