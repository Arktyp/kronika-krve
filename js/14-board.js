/* ===================== BOARD POSTAV (jako Miro) ===================== */
// Plocha s kartami NPC. Pozice karty = bx/by v NPC (u odhalených i ve veřejné verzi). Hráči vidí jen odhalené karty.
// ST může karty přetahovat a pohled posílat na TV (tv/now kind "board": střed + šířka pohledu + otevřená karta).
const BCW=150,BCH=230; // velikost karty na ploše
const BOARD={x:40,y:40,z:.8,init:null,ptr:null,tv:false,open:null,tvT:null,pending:false};
function boardItems(manage){return manage?CH.npcs.map(n=>({id:n.id,bx:n.bx,by:n.by,img:n.img||"",name:n.name,hidden:!npcPubOf(n,CH.d?.meta)})):CH.pub.map(o=>({...o}))}
// karty bez pozice: dočasně za ostatní (ST je pak rozmístí a uloží)
function boardFill(items){let maxY=0;items.forEach(i=>{if(i.bx!=null)maxY=Math.max(maxY,i.by+BCH)});let k=0;items.forEach(i=>{if(i.bx==null){i.bx=(k%6)*(BCW+30);i.by=maxY+60+Math.floor(k/6)*(BCH+40);i.tmp=true;k++}});return items}
// režim „řádky“ (výchozí): odhalené karty se skládají vedle sebe po řádcích podle známé frakce – skrytá NPC nenechávají díry.
// Pozice se počítají jen z veřejných údajů, takže hráč, TV i Vypravěč vidí odhalené karty na stejném místě.
const BCOLS=8;
const boardRows=()=>((CH.d&&CH.d.meta&&CH.d.meta.boardMode)||"rows")==="rows";
function boardPack(keys,y0,head){const out={pos:{},labels:[],h:y0};const gs={};keys.forEach(k=>{const g=(k.faction||"").trim();(gs[g]=gs[g]||[]).push(k)});
  const names=Object.keys(gs).sort((a,b)=>(!a)-(!b)||a.localeCompare(b,"cs"));const heads=names.length>1||(names[0]||"")!=="";let y=y0;
  if(head){out.labels.push({y,t:head});y+=46}
  names.forEach(g=>{const arr=gs[g].sort((a,b)=>npcSort(a,b)||String(a.id).localeCompare(String(b.id)));
    if(heads){out.labels.push({y,t:g||"Neznámá frakce",sub:1});y+=40}
    arr.forEach((k,i)=>{out.pos[k.id]={bx:(i%BCOLS)*(BCW+24),by:y+Math.floor(i/BCOLS)*(BCH+36)}});y+=Math.ceil(arr.length/BCOLS)*(BCH+36)+34});
  out.h=y;return out}
function boardRowsItems(items,manage){const m=CH.d?.meta;let labels=[];
  if(manage){const rev=[],hid=[];CH.npcs.forEach(n=>{const p=npcPubOf(n,m);if(p)rev.push({id:n.id,name:p.name||"",faction:p.faction||""});else hid.push({id:n.id,name:n.name||"",faction:""})});
    const a=boardPack(rev,0);labels=a.labels;const b=hid.length?boardPack(hid,a.h+40,"Skryté – hráči je nevidí"):{pos:{},labels:[]};labels=labels.concat(b.labels);
    items.forEach(i=>{const q=a.pos[i.id]||b.pos[i.id];if(q){i.bx=q.bx;i.by=q.by}})}
  else{const a=boardPack(items.map(i=>({id:i.id,name:i.name||"",faction:i.faction||""})),0);labels=a.labels;items.forEach(i=>{const q=a.pos[i.id];if(q){i.bx=q.bx;i.by=q.by}})}
  return {items,labels}}
const boardLabelsHtml=ls=>ls.map(l=>`<div class="bglab${l.sub?" sub":""}" style="top:${l.y}px">${esc(l.t)}</div>`).join("");
async function boardSetMode(mode){const chid=CH.open;if(!chid)return;if(CH.d&&CH.d.meta)CH.d.meta.boardMode=mode;render();setTimeout(boardFit,40);
  try{await cloud.db.doc("chronicles/"+chid).set({boardMode:mode},{merge:true});boardTv(true)}catch(e){toast("Režim se nepodařilo uložit.")}}
// automatické rozmístění (ST): skupiny podle frakce, kterou hráči už znají – skrytá frakce se pozicí neprozradí
async function boardAutoPlace(all){const m=CH.d?.meta,todo=CH.npcs.filter(n=>all||n.bx==null);if(!todo.length)return;
  const placed=all?[]:CH.npcs.filter(n=>n.bx!=null);const groups={};todo.forEach(n=>{const p=npcPubOf(n,m);const g=(p&&p.faction)||"￿";(groups[g]=groups[g]||[]).push(n)});
  let gx=0;if(placed.length)gx=Math.max(...placed.map(n=>n.bx))+BCW+120;
  for(const g of Object.keys(groups).sort((a,b)=>a.localeCompare(b,"cs"))){const arr=groups[g].sort(npcSort);
    arr.forEach((n,i)=>{n.bx=gx+(i%3)*(BCW+24);n.by=Math.floor(i/3)*(BCH+36)});gx+=3*(BCW+24)+110}
  for(const n of todo)await boardSavePos(n.id,n.bx,n.by,true);if(all)toast("Karty rozmístěny podle frakcí")}
async function boardSavePos(id,bx,by,quiet){const chid=CH.open,n=CH.npcs.find(x=>x.id===id);if(n){n.bx=bx;n.by=by}if(NPCED.data&&NPCED.id===id){NPCED.data.bx=bx;NPCED.data.by=by}
  try{await cloud.db.doc(`chronicles/${chid}/npcs/${id}`).set({bx,by},{merge:true});if(n&&npcPubOf(n,CH.d?.meta))await cloud.db.doc(`chronicles/${chid}/npcPub/${id}`).set({bx,by},{merge:true})}
  catch(e){if(!quiet)toast("Pozici se nepodařilo uložit.")}}
function boardCard(i,manage){return `<div class="bcard${i.hidden?" hid":""}${manage?" st":""}" data-bid="${esc(i.id)}" style="left:${i.bx}px;top:${i.by}px"><div class="bimg">${i.img&&(manage||i.img)?imgTag(i.img):NPC_SIL}</div><div class="bname${i.name?"":" unk"}">${esc(i.name||"Neznámý")}</div>${manage&&i.hidden?'<span class="bhid">skryto</span>':""}</div>`}
function vBoard(m){const manage=chCanManage(m),rows=boardRows();let items,labels=[];if(rows){const r=boardRowsItems(boardItems(manage),manage);items=r.items;labels=r.labels}else items=boardFill(boardItems(manage));
  if(!rows&&manage&&CH.npcs.some(n=>n.bx==null)&&!BOARD.placing){BOARD.placing=true;setTimeout(()=>boardAutoPlace(false).finally(()=>{BOARD.placing=false;render();setTimeout(boardFit,30)}),0)}
  if(BOARD.init!==CH.open){BOARD.init=CH.open;setTimeout(boardFit,0)}
  queueMicrotask(boardApply);
  const det=BOARD.open&&(manage?CH.npcs.find(n=>n.id===BOARD.open):CH.pub.find(o=>o.id===BOARD.open));
  const detPub=det?(manage?npcPubOf(det,m):det):null;
  return `<div class="inline btool" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"><button class="btn sm" data-act="bZoom" data-d="1.25" aria-label="Přiblížit">＋</button><button class="btn sm" data-act="bZoom" data-d="0.8" aria-label="Oddálit">－</button><button class="btn sm" data-act="bFit">Zobrazit vše</button>
    ${manage?`<span class="inline bmode" role="group" aria-label="Řazení karet"><button class="btn sm${rows?" pri":""}" data-act="bMode" data-v="rows" title="Odhalené karty vedle sebe po řádcích, bez mezer">▦ Řádky</button><button class="btn sm${rows?"":" pri"}" data-act="bMode" data-v="free" title="Karty rozmísťuješ ručně přetažením">✥ Volně</button></span>${rows?"":`<button class="btn sm" data-act="bAuto">Rozmístit podle frakcí</button>`}<span style="margin-left:auto" class="inline"><label class="revt${BOARD.tv?" on":""}" style="min-width:0"><input type="checkbox" data-act="bTv"${BOARD.tv?" checked":""}><span>📺 TV sleduje můj pohled</span></label></span>`:""}</div>
   <div class="board" id="board"><div class="bplane" id="bplane">${boardLabelsHtml(labels)}${items.map(i=>boardCard(i,manage&&!rows)).join("")}</div>${items.length?"":`<div class="bempty">${manage?"Zatím žádná NPC – založ je v záložce NPC.":"Zatím jste nepotkali žádnou důležitou postavu."}</div>`}</div>
   <p class="small muted" style="margin-top:6px">Táhni plochu myší, kolečkem přibližuj, klikni na kartu pro detail.${manage?(rows?" Odhalené karty se samy řadí do řádků podle frakce, kterou hráči znají. Skryté karty jsou dole a vidíš je jen ty. Pro ruční rozmístění přepni na „Volně“.":" Kartu přesuneš přetažením – pozici uvidí i hráči. Skryté karty vidíš jen ty."):""}</p>
   ${det?`<div class="modal-bg" data-act="bClose"><div class="modal npcmodal" data-stop="1">${detPub?npcCardPub(detPub,true):`<p class="note">Toto NPC je pro hráče skryté.</p>`}<div class="inline" style="margin-top:12px;gap:8px">${manage?`<button class="btn" data-act="bEdit" data-id="${esc(det.id)}">Upravit v záložce NPC</button>`:""}<button class="btn" data-act="bClose">Zavřít</button></div></div></div>`:""}`}
function boardApply(){const p=document.getElementById("bplane");if(p)p.style.transform=`translate(${BOARD.x}px,${BOARD.y}px) scale(${BOARD.z})`}
function boardFit(){const b=document.getElementById("board"),cards=[...document.querySelectorAll("#bplane .bcard")];if(!b||!cards.length)return;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;cards.forEach(c=>{const x=parseFloat(c.style.left),y=parseFloat(c.style.top);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+BCW);y1=Math.max(y1,y+BCH)});
  const W=b.clientWidth,H=b.clientHeight,pad=40;BOARD.z=Math.max(.15,Math.min(1.6,Math.min((W-2*pad)/(x1-x0),(H-2*pad)/(y1-y0))));
  BOARD.x=(W-(x1-x0)*BOARD.z)/2-x0*BOARD.z;BOARD.y=(H-(y1-y0)*BOARD.z)/2-y0*BOARD.z;boardApply();boardTv()}
function boardZoom(f,cx,cy){const b=document.getElementById("board");if(!b)return;const r=b.getBoundingClientRect();if(cx==null){cx=r.width/2;cy=r.height/2}
  const nz=Math.max(.15,Math.min(2.5,BOARD.z*f));BOARD.x=cx-(cx-BOARD.x)*(nz/BOARD.z);BOARD.y=cy-(cy-BOARD.y)*(nz/BOARD.z);BOARD.z=nz;boardApply();boardTv()}
// pohled pro TV: střed a šířka viditelné části v souřadnicích plochy
function boardTv(now){if(!BOARD.tv||!CH.open)return;if(Date.now()-(BOARD.syncT||0)<1500)return;clearTimeout(BOARD.tvT);const send=()=>{const b=document.getElementById("board");if(!b)return;const W=b.clientWidth,H=b.clientHeight;
    const op=BOARD.open&&CH.npcs.find(n=>n.id===BOARD.open),pub=op?npcPubOf(op,CH.d?.meta):null;
    tvSet({kind:"board",mode:boardRows()?"rows":"free",view:{cx:(W/2-BOARD.x)/BOARD.z,cy:(H/2-BOARD.y)/BOARD.z,vw:W/BOARD.z,vh:H/BOARD.z},open:pub?{...pub}:null}).catch(()=>{})};
  if(now)send();else BOARD.tvT=setTimeout(send,350)}
function boardOpen(id){const manage=chCanManage(CH.d?.meta);BOARD.open=id;
  if(manage&&BOARD.tv){const n=CH.npcs.find(x=>x.id===id);if(n&&!npcPubOf(n,CH.d?.meta))toast("NPC je skryté – na TV se neotevře.");boardTv(true)}
  render()}
// myš / dotyk: posun plochy, přetažení karty (ST), klik = detail
document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("#board");if(!b||e.button>0)return;const card=e.target.closest(".bcard");
  BOARD.ptr={sx:e.clientX,sy:e.clientY,x:BOARD.x,y:BOARD.y,card:card?card.dataset.bid:null,el:card,moved:false,cx:card?parseFloat(card.style.left):0,cy:card?parseFloat(card.style.top):0,st:chCanManage(CH.d?.meta)&&!boardRows()};
  b.setPointerCapture&&b.setPointerCapture(e.pointerId);e.preventDefault()});
document.addEventListener("pointermove",e=>{const P=BOARD.ptr;if(!P)return;const dx=e.clientX-P.sx,dy=e.clientY-P.sy;if(!P.moved&&Math.hypot(dx,dy)<5)return;P.moved=true;
  if(P.card&&P.st){P.el.style.left=(P.cx+dx/BOARD.z)+"px";P.el.style.top=(P.cy+dy/BOARD.z)+"px";P.el.classList.add("drag")}
  else{BOARD.x=P.x+dx;BOARD.y=P.y+dy;boardApply();boardTv()}});
document.addEventListener("pointerup",e=>{const P=BOARD.ptr;if(!P)return;BOARD.ptr=null;
  if(P.card&&!P.moved)boardOpen(P.card);
  else if(P.card&&P.st&&P.moved){P.el.classList.remove("drag");boardSavePos(P.card,Math.round(parseFloat(P.el.style.left)),Math.round(parseFloat(P.el.style.top)))}
  if(BOARD.pending){BOARD.pending=false;liveRender()}});
document.addEventListener("wheel",e=>{const b=e.target.closest&&e.target.closest("#board");if(!b)return;e.preventDefault();const r=b.getBoundingClientRect();boardZoom(e.deltaY<0?1.12:1/1.12,e.clientX-r.left,e.clientY-r.top)},{passive:false});
window.addEventListener("resize",()=>{if(document.getElementById("board"))boardTv()});
Object.assign(A,{
  bMode:t=>boardSetMode(t.dataset.v),bZoom:t=>boardZoom(+t.dataset.d),bFit:()=>boardFit(),bAuto:()=>boardAutoPlace(true).then(()=>{render();setTimeout(boardFit,50)}),
  bTv:t=>{BOARD.tv=!!t.checked;if(BOARD.tv&&typeof MAPS!=="undefined")MAPS.tv=false;render();if(BOARD.tv){boardTv(true);toast("TV teď sleduje tvůj pohled na board")}else tvClear()},
  bClose:(t,e)=>{if(e&&e.target.closest("[data-stop]")&&!t.matches("button"))return;BOARD.open=null;if(BOARD.tv)boardTv(true);render()},
  bEdit:t=>{BOARD.open=null;UI.chTab="npc";npcSelect(t.dataset.id)}});

/* ---------- board na TV ---------- */
const TVB={unsub:null,pub:[],s:null};
function tvBoard(s){TVS.shown=true;TVB.s=s;const st=document.getElementById("tvStage");if(!st)return;tvStatus("");if(typeof tvMapOff==="function")tvMapOff();
  if(TVS.cur){const old=st.querySelector(".tvitem");if(old){old.classList.add("tvout");setTimeout(()=>old.remove(),1200)}TVS.cur=null}
  if(!TVB.unsub)TVB.unsub=WEB.fs.collection(`chronicles/${TVMODE}/npcPub`).onSnapshot(q=>{TVB.pub=q.docs.map(d=>({id:d.id,...d.data()}));tvBoardDraw()},e=>tvStatus("Board nejde načíst ("+(e.code||e.message)+")",true));
  let w=document.getElementById("tvBoardWrap");if(!w){w=document.createElement("div");w.id="tvBoardWrap";w.className="tvboard tvin";w.innerHTML=`<div class="bplane tvplane" id="tvPlane"></div>`;st.appendChild(w);tvBoardCtl(w)}
  tvBoardDraw();
  // detail otevřené karty
  const cur=document.getElementById("tvDet"),o=s.open;
  if(o&&(!cur||cur.dataset.id!==o.id||cur.dataset.h!==JSON.stringify(o))){cur&&cur.remove();const d=document.createElement("div");d.id="tvDet";d.className="tvitem tvdet "+(cur&&cur.dataset.id===o.id?"tvupd":"tvin");d.dataset.id=o.id;d.dataset.h=JSON.stringify(o);d.innerHTML=tvNpcHtml(o);st.appendChild(d)}
  else if(!o&&cur){cur.classList.add("tvout");cur.id="";setTimeout(()=>cur.remove(),1200)}}
function tvBoardDraw(){const p=document.getElementById("tvPlane"),w=document.getElementById("tvBoardWrap");if(!p||!w||!TVB.s)return;
  let items=TVB.pub.map(o=>({...o})),lab="";if(TVB.s.mode==="rows"){const a=boardPack(items.map(i=>({id:i.id,name:i.name||"",faction:i.faction||""})),0);items.forEach(i=>{const q=a.pos[i.id];if(q){i.bx=q.bx;i.by=q.by}});lab=boardLabelsHtml(a.labels)}else items=boardFill(items);p.innerHTML=lab+items.map(i=>boardCard(i,false)).join("");
  const v=TVB.s.view||{cx:0,cy:0,vw:1200,vh:700},W=w.clientWidth,H=w.clientHeight,z=Math.min(W/v.vw,H/v.vh);
  p.style.transform=`translate(${W/2-v.cx*z}px,${H/2-v.cy*z}px) scale(${z})`}
function tvBoardOff(){const w=document.getElementById("tvBoardWrap");if(w){w.classList.add("tvout");w.id="";setTimeout(()=>w.remove(),1200)}const d=document.getElementById("tvDet");if(d){d.classList.add("tvout");d.id="";setTimeout(()=>d.remove(),1200)}
  if(TVB.unsub){try{TVB.unsub()}catch(e){}TVB.unsub=null}TVB.s=null}
window.addEventListener("resize",()=>{if(TVB.s)tvBoardDraw()});

/* ---------- ovládání Boardu přímo na TV ----------
   Tažení posouvá, kolečko přibližuje, klik na kartu ji otevře (znovu = zavře), klik do prázdna zavře.
   Stav se zapíše do tv/now (src:"tv") a hlavní okno Vypravěče se srovná, když má zapnuté „TV sleduje můj pohled“. */
function tvBoardWrite(patch){if(typeof TVMODE==="undefined"||!TVMODE||!TVB.s)return;const s={...TVB.s,...patch,src:"tv",at:Date.now()};TVB.s=s;
  WEB.fs.doc(`chronicles/${TVMODE}/tv/now`).set(s).catch(e=>tvStatus("TV nemůže ovládat board ("+(e.code||e.message)+")",true))}
function tvBoardZ(w){const v=TVB.s.view||{vw:1200,vh:700};return Math.min(w.clientWidth/v.vw,w.clientHeight/v.vh)}
function tvBoardCtl(w){let D=null;const later=()=>{clearTimeout(TVB.wT);TVB.wT=setTimeout(()=>tvBoardWrite({view:TVB.s.view}),400)};
  w.addEventListener("pointerdown",e=>{if(e.button>0||!TVB.s)return;D={sx:e.clientX,sy:e.clientY,v:{...(TVB.s.view||{cx:0,cy:0,vw:1200,vh:700})},moved:false,card:e.target.closest&&e.target.closest("[data-bid]")};w.setPointerCapture&&w.setPointerCapture(e.pointerId)});
  w.addEventListener("pointermove",e=>{if(!D)return;const dx=e.clientX-D.sx,dy=e.clientY-D.sy;if(!D.moved&&Math.hypot(dx,dy)<5)return;D.moved=true;const z=tvBoardZ(w);w.classList.add("dragging");
    TVB.s={...TVB.s,view:{...D.v,cx:D.v.cx-dx/z,cy:D.v.cy-dy/z}};tvBoardDraw()});
  w.addEventListener("pointerup",()=>{if(!D)return;const d=D;D=null;w.classList.remove("dragging");if(d.moved){later();return}
    const id=d.card&&d.card.dataset.bid,cur=TVB.s.open&&TVB.s.open.id;let open=null;if(id&&id!==cur){const o=TVB.pub.find(x=>x.id===id);open=o?{...o}:null}
    if(!id&&!cur)return;const s={...TVB.s,open,src:"tv"};tvBoard(s);tvBoardWrite({open})});
  w.addEventListener("wheel",e=>{if(!TVB.s)return;e.preventDefault();const v=TVB.s.view||{cx:0,cy:0,vw:1200,vh:700},f=e.deltaY<0?1/1.15:1.15,r=w.getBoundingClientRect(),z=tvBoardZ(w);
    const px=v.cx+(e.clientX-r.left-w.clientWidth/2)/z,py=v.cy+(e.clientY-r.top-w.clientHeight/2)/z,vw=Math.max(200,Math.min(20000,v.vw*f)),k=vw/v.vw;
    TVB.s={...TVB.s,view:{cx:px-(px-v.cx)*k,cy:py-(py-v.cy)*k,vw,vh:v.vh*k}};tvBoardDraw();later()},{passive:false})}
function boardTvSync(){const t=CH.tv;if(!BOARD.tv||!t||t.kind!=="board"||t.src!=="tv")return;const b=document.getElementById("board");
  if(b&&t.view){const W=b.clientWidth,H=b.clientHeight,v=t.view,z=Math.min(W/v.vw,H/v.vh);BOARD.syncT=Date.now();BOARD.z=z;BOARD.x=W/2-v.cx*z;BOARD.y=H/2-v.cy*z;boardApply()}
  const oid=(t.open&&t.open.id)||null;if(oid!==BOARD.open){BOARD.syncT=Date.now();BOARD.open=oid;if(liveTab("chron")&&UI.chTab==="board")render()}}
document.addEventListener("click",e=>{if(typeof TVMODE==="undefined"||!TVMODE||!TVB.s||TVB.s.kind!=="board")return;if(e.target.closest&&e.target.closest("#tvDet")&&TVB.s.open){const s={...TVB.s,open:null,src:"tv"};tvBoard(s);tvBoardWrite({open:null})}});
