/* ===================== PROMÍTÁNÍ NA TV ===================== */
// Okno index.html?tv=<id kroniky> – přihlas se účtem Vypravěče (nebo hráče kroniky) a dej na celou obrazovku.
const TVMODE=new URLSearchParams(location.search).get("tv");
const TVS={on:false,unsub:null,cur:null,idle:null};
if(TVMODE){document.documentElement.classList.add("tvmode");document.title="Kronika krve – TV"}
function tvStart(){if(TVS.on||!cloud?.db)return;TVS.on=true;
  const el=document.createElement("div");el.id="tv";el.className="tv";
  el.innerHTML=`<div class="tvglow"></div><div class="tvstage" id="tvStage"></div>
   <div class="tvui" id="tvUi"><span id="tvTitle">Kronika krve</span><span class="grow"></span><button class="btn sm" data-act="tvFull">⛶ Celá obrazovka</button></div>
   <div class="tvwait" id="tvWait">Čekám na Vypravěče…</div>`;
  document.body.appendChild(el);
  const show=()=>{el.classList.remove("idle");clearTimeout(TVS.idle);TVS.idle=setTimeout(()=>el.classList.add("idle"),2500)};
  el.addEventListener("mousemove",show);show();
  cloud.db.doc("chronicles/"+TVMODE).get().then(d=>{const t=document.getElementById("tvTitle");if(t&&d.exists)t.textContent=d.data().name||"Kronika krve"}).catch(()=>{
    document.getElementById("tvWait").textContent="K této kronice nemáš přístup. Přihlas se účtem Vypravěče."});
  TVS.unsub=cloud.db.doc(`chronicles/${TVMODE}/tv/now`).onSnapshot(d=>tvShow(d.exists?d.data():null),()=>{document.getElementById("tvWait").textContent="K této kronice nemáš přístup. Přihlas se účtem Vypravěče."})}
function tvNpcHtml(o){const f=NPC_F.filter(([k])=>!["name","nick","desc"].includes(k)&&o[k]);
  return `<div class="tvnpc"><div class="tvport">${o.img?imgTag(o.img):NPC_SIL}</div>
   <div class="tvtext"><h1 class="tvname${o.name?"":" unk"}">${esc(o.name||"Neznámý")}</h1>${o.nick?`<div class="tvnick">„${esc(o.nick)}“</div>`:""}
   ${f.length?`<div class="tvfields">${f.map(([k,en,cz])=>`<div><span class="tvl">${esc(cz)}</span><span class="tvv">${esc(o[k])}</span></div>`).join("")}</div>`:""}
   ${o.desc?`<p class="tvdesc">${esc(o.desc)}</p>`:""}</div></div>`}
function tvShow(s){const st=document.getElementById("tvStage"),w=document.getElementById("tvWait");if(!st)return;
  if(!s||s.kind!=="npc"){if(TVS.cur){const old=st.firstElementChild;if(old){old.classList.add("tvout");setTimeout(()=>{if(!TVS.cur)st.innerHTML=""},1600)}}TVS.cur=null;if(w)w.style.display=s?"none":"";return}
  if(w)w.style.display="none";const o=s.npc||{},same=TVS.cur&&TVS.cur.id===o.id;TVS.cur=o;
  const box=document.createElement("div");box.className="tvitem "+(same?"tvupd":"tvin");box.innerHTML=tvNpcHtml(o);
  const old=st.firstElementChild;if(old&&!same){old.classList.add("tvout");setTimeout(()=>old.remove(),1200)}else if(old)old.remove();
  st.appendChild(box)}
Object.assign(A,{tvFull:()=>{const d=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else d.requestFullscreen&&d.requestFullscreen().catch(()=>{})}});
