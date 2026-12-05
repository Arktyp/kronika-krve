/* ===================== PROMÍTÁNÍ NA TV ===================== */
// Okno index.html?tv=<id kroniky> – přihlas se účtem Vypravěče (nebo hráče kroniky) a dej na celou obrazovku.
const TVMODE=new URLSearchParams(location.search).get("tv");
const TVS={on:false,unsub:null,cur:null,idle:null};
// TV okno se staví hned při načtení (nečeká na postavy) a píše na obrazovku, co se děje
function tvStatus(t,err){const w=document.getElementById("tvWait");if(!w)return;w.textContent=t;w.classList.toggle("err",!!err);w.style.display=t?"":"none"}
function tvMount(){if(document.getElementById("tv"))return;const el=document.createElement("div");el.id="tv";el.className="tv";
  el.innerHTML=`<div class="tvglow"></div><div class="tvstage" id="tvStage"></div>
   <div class="tvui" id="tvUi"><span id="tvTitle">Kronika krve</span><span class="grow"></span><button class="btn sm" data-act="tvFull">⛶ Celá obrazovka</button></div>
   <div class="tvwait" id="tvWait">Načítám…</div>`;
  document.body.appendChild(el);
  const show=()=>{el.classList.remove("idle");clearTimeout(TVS.idle);TVS.idle=setTimeout(()=>el.classList.add("idle"),2500)};
  el.addEventListener("mousemove",show);show()}
if(TVMODE){document.documentElement.classList.add("tvmode");document.title="Kronika krve – TV";tvMount()}
// spouští se hned po přihlášení (z webBoot), používá přímo Firestore
function tvStart(){if(TVS.on)return;const fs=typeof WEB!=="undefined"&&WEB.fs;if(!fs){tvStatus("Firebase není dostupný.",true);return}TVS.on=true;tvMount();if(typeof mapCfgLoad==="function")mapCfgLoad();
  tvStatus("Připojuji se ke kronice…");
  fs.doc("chronicles/"+TVMODE).get().then(d=>{const t=document.getElementById("tvTitle");if(!d.exists){tvStatus("Kronika neexistuje – otevři TV okno znovu z kroniky.",true);return}if(t)t.textContent=d.data().name||"Kronika krve";if(!TVS.cur)tvStatus("Čekám na Vypravěče…")})
    .catch(e=>tvStatus("Ke kronice nemáš přístup ("+(e.code||e.message)+"). Přihlas se účtem Vypravěče.",true));
  try{TVS.unsub=fs.doc(`chronicles/${TVMODE}/tv/now`).onSnapshot(d=>{try{tvShow(d.exists?d.data():null)}catch(e){tvStatus("Chyba zobrazení: "+e.message,true);console.error(e)}},
    e=>tvStatus("Promítání nejde načíst ("+(e.code||e.message)+"). Nahrál jsi nová pravidla Firestore?",true))}
  catch(e){tvStatus("Chyba: "+e.message,true)}}
function tvNpcHtml(o){const f=NPC_F.filter(([k])=>!["name","nick","desc"].includes(k)&&o[k]);
  return `<div class="tvnpc"><div class="tvport">${o.img?imgTag(o.img):NPC_SIL}</div>
   <div class="tvtext"><h1 class="tvname${o.name?"":" unk"}">${esc(o.name||"Neznámý")}</h1>${o.nick?`<div class="tvnick">„${esc(o.nick)}“</div>`:""}
   ${f.length?`<div class="tvfields">${f.map(([k,en,cz])=>`<div><span class="tvl">${esc(cz)}</span><span class="tvv">${esc(o[k])}</span></div>`).join("")}</div>`:""}
   ${o.desc?`<p class="tvdesc">${esc(o.desc)}</p>`:""}</div></div>`}
function tvShow(s){const st=document.getElementById("tvStage");if(!st)return;
  if(s&&s.kind==="map"){if(typeof tvBoardOff==="function")tvBoardOff();tvMap(s);return}if(typeof tvMapOff==="function")tvMapOff();
  if(s&&s.kind==="board"){tvBoard(s);return}if(typeof tvBoardOff==="function")tvBoardOff();
  if(!s||(s.kind!=="npc"&&s.kind!=="handout")){if(TVS.cur){const old=st.firstElementChild;if(old){old.classList.add("tvout");setTimeout(()=>{if(!TVS.cur)st.innerHTML=""},1600)}}TVS.cur=null;tvStatus(TVS.shown?"":"Čekám na Vypravěče…");return}TVS.shown=true;
  tvStatus("");const hd=s.kind==="handout",o=(hd?s.h:s.npc)||{},key=(hd?"h:":"n:")+o.id,same=TVS.cur&&TVS.cur.key===key;TVS.cur={...o,key};
  const box=document.createElement("div");box.className="tvitem "+(same?"tvupd":"tvin");box.innerHTML=hd?`<div class="tvhd">${hdHtml(o)}</div>`:tvNpcHtml(o);
  const old=st.firstElementChild;if(old&&!same){old.classList.add("tvout");setTimeout(()=>old.remove(),1200)}else if(old)old.remove();
  st.appendChild(box);if(hd)requestAnimationFrame(()=>tvFitHd(box))}
// handout na TV: zvětšit tak, aby se celý vešel na obrazovku
function tvFitHd(box){const w=box&&box.querySelector(".tvhd"),h=w&&w.firstElementChild;if(!h)return;h.style.transform="none";
  const W=window.innerWidth*.86,H=window.innerHeight*.88,r=h.getBoundingClientRect();const k=Math.min(W/r.width,H/r.height,2.2);h.style.transform=`scale(${k})`}
window.addEventListener("resize",()=>{const b=document.querySelector("#tvStage .tvitem:last-child");if(b&&b.querySelector(".tvhd"))tvFitHd(b)});
Object.assign(A,{tvFull:()=>{const d=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else d.requestFullscreen&&d.requestFullscreen().catch(()=>{})}});
