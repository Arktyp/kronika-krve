/* ===================== MAPY KRONIKY ===================== */
// chronicles/<id>/maps/<mid>     = mapa (jen ST): název, typ geo|image, výřez, obrázek, vrstvy [{id,name,color,rev}], rev
// chronicles/<id>/mapItems/<iid> = prvek (jen ST): map, layer, type pin|area|line|label, pts, name, desc, color, img, npc, link{npc,field}, rev, notes
// chronicles/<id>/mapPub/<mid>   = odhalená mapa pro hráče: jen odhalené vrstvy a prvky (bez poznámek ST)
const MAP_COLORS=["#d72638","#e0a43a","#5aa9e6","#7bc47f","#b38bdb","#e7e1d9","#ff7b54","#6b6b6b"];
const MAP_TYPES={pin:"📍 Špendlík",area:"⬠ Území",line:"〰 Čára",label:"T Popisek"};
const MAPS={sel:null,item:null,mode:"select",draft:[],hideLayers:{},el:null,map:null,mapId:null,base:null,group:null,tmp:null,edit:false,t:null,dirty:false,tv:false,tvT:null,open:null,search:""};
CH.maps=[];CH.mapItems=[];CH.mapPub=[];
// nově založené mapy/prvky, které ještě nedorazily ze snapshotu – nesmí zmizet z obrazovky
const MAPPEND=new Set();
function keepPending(fresh,old){const ids=new Set(fresh.map(x=>x.id));old.forEach(x=>{if(MAPPEND.has(x.id)){if(ids.has(x.id))MAPPEND.delete(x.id);else fresh.push(x)}});return fresh}
const hasL=()=>typeof L!=="undefined";
// Firestore neumí pole v poli → body ukládáme jako {lat,lng}, v aplikaci pracujeme s [lat,lng]
const ptsToDb=pts=>(pts||[]).map(p=>Array.isArray(p)?{lat:+p[0],lng:+p[1]}:{lat:+p.lat,lng:+p.lng});
const ptsFromDb=pts=>(pts||[]).map(p=>Array.isArray(p)?p:[+p.lat,+p.lng]);
// mapový podklad: s klíčem CARTO (Administrace → Nastavení) tmavý Dark Matter, bez klíče OpenStreetMap ztmavený filtrem
const MAPCFG={cartoKey:"",loaded:false};
async function mapCfgLoad(){const fs=typeof WEB!=="undefined"&&WEB.fs;if(!fs)return;try{const d=await fs.doc("config/maps").get();MAPCFG.cartoKey=d.exists?String(d.data().cartoKey||"").trim():""}catch(e){}MAPCFG.loaded=true}
function mapTiles(map,el){const k=MAPCFG.cartoKey;el.classList.toggle("mapdark",!k);
  if(k)return L.tileLayer("https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png?key="+encodeURIComponent(k),{maxZoom:20,attribution:"&copy; OpenStreetMap &copy; CARTO"}).addTo(map);
  return L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"&copy; OpenStreetMap"}).addTo(map)}
const mapImgUrl=u=>driveImg(u).replace(/sz=w\d+/,"sz=w3000");

// ---------- viditelnost ----------
function mapItemVisible(it,mp,m){const lay=(mp.layers||[]).find(l=>l.id===it.layer);if(!lay||!lay.rev)return false;
  if(it.link&&it.link.npc&&it.link.field){const n=CH.npcs.find(x=>x.id===it.link.npc);if(!n)return false;const cfg=npcCfg(m);return !!(n.rev||{})[it.link.field]&&cfg[it.link.field]==="on"}
  return !!it.rev}
function mapPubOf(mp,m){if(!mp.rev)return null;const lays=(mp.layers||[]).filter(l=>l.rev).map(l=>({id:l.id,name:l.name,color:l.color}));
  const items=CH.mapItems.filter(it=>it.map===mp.id&&mapItemVisible(it,mp,m)).map(it=>{const o={id:it.id,type:it.type,pts:ptsToDb(it.pts),layer:it.layer,color:it.color||"#d72638"};
    ["name","desc","img"].forEach(k=>{if(String(it[k]||"").trim())o[k]=it[k]});if(it.npc){const n=CH.npcs.find(x=>x.id===it.npc);if(n&&npcPubOf(n,m))o.npc=it.npc}return o});
  const o={id:mp.id,name:mp.name||"Mapa",kind:mp.kind,layers:lays,items,updated:Date.now()};
  if(mp.kind==="image"){o.img=mp.img||"";o.w=mp.w||1000;o.h=mp.h||1000}else{o.center=mp.center||[50.3568,13.7967];o.zoom=mp.zoom||14}return o}
async function mapRepublish(mid){const chid=CH.open,mp=CH.maps.find(x=>x.id===mid);if(!mp)return;const pub=mapPubOf(mp,CH.d?.meta),ref=cloud.db.doc(`chronicles/${chid}/mapPub/${mid}`);
  try{if(pub)await ref.set(pub);else await ref.delete()}catch(e){}
  if((CH.tv&&CH.tv.kind==="map"&&CH.tv.mid===mid)||(MAPS.tv&&MAPS.sel===mid))mapTv(true)}
// po změně odhalení u NPC: znovu vydej mapy, kde je NPC navázané
async function mapRepublishForNpc(nid){const ids=new Set(CH.mapItems.filter(it=>it.npc===nid||(it.link&&it.link.npc===nid)).map(it=>it.map));for(const id of ids)await mapRepublish(id)}
async function mapRepublishAll(){for(const mp of CH.maps)await mapRepublish(mp.id)}

// ---------- živá data ----------
function mapLive(chid,manage){const col=x=>cloud.db.collection(`chronicles/${chid}/${x}`);if(!col("mapPub").onSnapshot)return;
  const rr=()=>{if(liveTab("chron")&&UI.chTab==="maps")liveRender();else mapDraw()};
  if(manage){LIVE.ch.push(col("maps").onSnapshot(q=>{if(CH.open!==chid)return;CH.maps=keepPending(q.docs.map(d=>({id:d.id,...d.data()})),CH.maps).sort((a,b)=>(a.order||0)-(b.order||0)||String(a.name).localeCompare(String(b.name),"cs"));rr()},()=>{}));
    LIVE.ch.push(col("mapItems").onSnapshot(q=>{if(CH.open!==chid)return;const fresh=keepPending(q.docs.map(d=>{const x={id:d.id,...d.data()};x.pts=ptsFromDb(x.pts);return x}),CH.mapItems);
      if(MAPS.dirty&&MAPS.item){const mine=CH.mapItems.find(x=>x.id===MAPS.item);CH.mapItems=fresh.map(x=>x.id===MAPS.item&&mine?mine:x)}else CH.mapItems=fresh;rr()},()=>{}))}
  else LIVE.ch.push(col("mapPub").onSnapshot(q=>{if(CH.open!==chid)return;CH.mapPub=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>String(a.name).localeCompare(String(b.name),"cs"));rr()},()=>{}))}

// ---------- ukládání ----------
const mapCur=()=>CH.maps.find(x=>x.id===MAPS.sel);
const itemCur=()=>CH.mapItems.find(x=>x.id===MAPS.item);
async function mapSave(mp){const chid=CH.open;const body={...mp};delete body.id;body.updated=Date.now();
  try{await cloud.db.doc(`chronicles/${chid}/maps/${mp.id}`).set(body);await mapRepublish(mp.id)}catch(e){toast("Mapu se nepodařilo uložit – nahrál jsi nová pravidla Firestore?")}}
async function itemSave(it){const chid=CH.open;if(!it)return;MAPS.dirty=false;clearTimeout(MAPS.t);const body={...it};delete body.id;body.pts=ptsToDb(it.pts);body.updated=Date.now();
  Object.keys(body).forEach(k=>{if(body[k]===undefined)delete body[k]});
  try{await cloud.db.doc(`chronicles/${chid}/mapItems/${it.id}`).set(body);await mapRepublish(it.map);const s=document.getElementById("mapState");if(s){s.textContent="Uloženo";s.className="need ok"}}
  catch(e){MAPS.dirty=true;toast("Prvek se nepodařilo uložit – nahrál jsi nová pravidla Firestore?")}}
function itemTouch(){MAPS.dirty=true;const s=document.getElementById("mapState");if(s){s.textContent="Ukládám…";s.className="need"}clearTimeout(MAPS.t);MAPS.t=setTimeout(()=>itemSave(itemCur()),700)}
async function mapNew(kind){const id=uid()+uid(),lay={id:uid(),name:"Obecné",color:"#d72638",rev:true};
  let mp={id,name:kind==="image"?"Nová mapa (obrázek)":"Nová mapa",kind,layers:[lay],rev:false,order:CH.maps.length,created:Date.now()};
  if(kind==="geo"){const cur=MAPS.map&&MAPS.base==="geo"?MAPS.map.getCenter():null;mp.center=cur?[cur.lat,cur.lng]:[50.3568,13.7967];mp.zoom=14}
  CH.maps.push(mp);MAPPEND.add(id);MAPS.sel=id;MAPS.item=null;await mapSave(mp);render()}
async function mapDelete(){const mp=mapCur(),chid=CH.open;if(!mp)return;UI.confirm=null;
  try{for(const it of CH.mapItems.filter(x=>x.map===mp.id))await cloud.db.doc(`chronicles/${chid}/mapItems/${it.id}`).delete();
    await cloud.db.doc(`chronicles/${chid}/mapPub/${mp.id}`).delete().catch(()=>{});await cloud.db.doc(`chronicles/${chid}/maps/${mp.id}`).delete();
    if(CH.tv?.kind==="map"&&CH.tv.mid===mp.id)await tvSet({kind:"clear"});CH.maps=CH.maps.filter(x=>x.id!==mp.id);MAPS.sel=null;MAPS.item=null;toast("Mapa smazána")}catch(e){toast("Smazání se nepovedlo.")}render()}
async function itemAdd(type,pts){const mp=mapCur();if(!mp)return;const lay=(mp.layers||[]).find(l=>!MAPS.hideLayers[l.id])||(mp.layers||[])[0];
  const it={id:uid()+uid(),map:mp.id,layer:lay?lay.id:"",type,pts,name:type==="label"?"Popisek":"",desc:"",color:lay?.color||"#d72638",rev:false,created:Date.now()};
  CH.mapItems.push(it);MAPPEND.add(it.id);MAPS.item=it.id;MAPS.mode="select";MAPS.draft=[];await itemSave(it);render();setTimeout(()=>document.getElementById("mi_name")?.focus(),50)}
async function itemDelete(){const it=itemCur(),chid=CH.open;if(!it)return;UI.confirm=null;
  try{await cloud.db.doc(`chronicles/${chid}/mapItems/${it.id}`).delete();CH.mapItems=CH.mapItems.filter(x=>x.id!==it.id);MAPS.item=null;await mapRepublish(it.map)}catch(e){toast("Smazání se nepovedlo.")}render()}
// vyhledání místa (OpenStreetMap Nominatim)
async function mapSearch(){const q=(document.getElementById("mapQ")?.value||"").trim();if(!q||!MAPS.map)return;
  try{const r=await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=cs&q="+encodeURIComponent(q));const j=await r.json();
    if(!j.length){toast("Místo nenalezeno.");return}MAPS.map.setView([+j[0].lat,+j[0].lon],15);toast("Nalezeno: "+j[0].display_name.split(",").slice(0,2).join(","))}catch(e){toast("Vyhledávání nefunguje.")}}

// ---------- Leaflet ----------
function mapEnsure(){if(!hasL())return null;if(!MAPS.el){MAPS.el=document.createElement("div");MAPS.el.className="mapcanvas";MAPS.el.id="mapCanvas"}return MAPS.el}
function mapMount(){const slot=document.getElementById("mapSlot");if(!slot||!hasL())return;const el=mapEnsure();if(el.parentNode!==slot)slot.appendChild(el);
  const manage=chCanManage(CH.d?.meta),src=manage?mapCur():CH.mapPub.find(x=>x.id===MAPS.sel);if(!src){if(MAPS.map){MAPS.map.remove();MAPS.map=null;MAPS.mapId=null}return}
  if(!MAPS.map||MAPS.mapId!==src.id||MAPS.base!==src.kind||(src.kind==="image"&&MAPS.imgUrl!==src.img)){mapBuild(src)}
  setTimeout(()=>MAPS.map&&MAPS.map.invalidateSize(),0);mapDraw()}
function mapBuild(src){if(MAPS.map){MAPS.map.remove();MAPS.map=null}const el=MAPS.el;el.innerHTML="";MAPS.mapId=src.id;MAPS.base=src.kind;MAPS.imgUrl=src.img;
  if(src.kind==="image"){const w=src.w||1000,h=src.h||1000,b=[[0,0],[h,w]];MAPS.map=L.map(el,{crs:L.CRS.Simple,minZoom:-4,maxZoom:3,zoomSnap:.25,attributionControl:false});
    if(src.img)L.imageOverlay(mapImgUrl(src.img),b).addTo(MAPS.map);MAPS.map.fitBounds(b)}
  else{MAPS.map=L.map(el,{zoomSnap:.5}).setView(src.center||[50.3568,13.7967],src.zoom||14);mapTiles(MAPS.map,el)}
  MAPS.group=L.layerGroup().addTo(MAPS.map);MAPS.tmp=L.layerGroup().addTo(MAPS.map);
  MAPS.map.on("click",mapClick);MAPS.map.on("dblclick",e=>{if(["area","line"].includes(MAPS.mode)){L.DomEvent.stop(e);mapFinish()}});
  MAPS.map.on("moveend zoomend",()=>mapTv());MAPS.map.doubleClickZoom.disable()}
const pinIcon=(c,dim,sel)=>L.divIcon({className:"mpin"+(dim?" dim":"")+(sel?" sel":""),html:`<svg viewBox="0 0 24 34" width="26" height="36"><path d="M12 1C6 1 1.5 5.5 1.5 11.3 1.5 19 12 33 12 33s10.5-14 10.5-21.7C22.5 5.5 18 1 12 1z" fill="${c}" stroke="#000" stroke-opacity=".6"/><circle cx="12" cy="11.5" r="4" fill="#120a0b"/></svg>`,iconSize:[26,36],iconAnchor:[13,35]});
const labelIcon=(t,c,dim,sel)=>L.divIcon({className:"mlabel"+(dim?" dim":"")+(sel?" sel":""),html:`<span style="color:${c}">${esc(t||"Popisek")}</span>`,iconSize:null});
function mapDraw(){if(!MAPS.map||!MAPS.group)return;MAPS.group.clearLayers();const manage=chCanManage(CH.d?.meta),m=CH.d?.meta;
  let items,mp;if(manage){mp=mapCur();if(!mp)return;items=CH.mapItems.filter(it=>it.map===mp.id)}else{mp=CH.mapPub.find(x=>x.id===MAPS.sel);if(!mp)return;items=mp.items||[]}
  items.forEach(it0=>{if(MAPS.hideLayers[it0.layer])return;const it=manage?it0:{...it0,pts:ptsFromDb(it0.pts)};const vis=manage?mapItemVisible(it,mp,m):true,dim=manage&&!vis,sel=manage&&it.id===MAPS.item,c=it.color||"#d72638";let lyr;
    if(it.type==="pin"){lyr=L.marker(it.pts[0],{icon:pinIcon(c,dim,sel),draggable:manage&&MAPS.mode==="select"});if(manage)lyr.on("dragend",e=>{const p=e.target.getLatLng();it.pts=[[p.lat,p.lng]];itemSave(it)})}
    else if(it.type==="label"){lyr=L.marker(it.pts[0],{icon:labelIcon(it.name,c,dim,sel),draggable:manage&&MAPS.mode==="select"});if(manage)lyr.on("dragend",e=>{const p=e.target.getLatLng();it.pts=[[p.lat,p.lng]];itemSave(it)})}
    else if(it.type==="area")lyr=L.polygon(it.pts,{color:c,weight:sel?4:2,fillOpacity:dim?.08:.22,opacity:dim?.5:.9,dashArray:dim?"6 6":null});
    else lyr=L.polyline(it.pts,{color:c,weight:sel?6:4,opacity:dim?.5:.9,dashArray:dim?"6 8":null});
    if(it.name&&it.type!=="label")lyr.bindTooltip(esc(it.name),{direction:"top",sticky:it.type!=="pin",offset:it.type==="pin"?[0,-34]:[0,0]});
    lyr.on("click",e=>{L.DomEvent.stopPropagation(e);if(MAPS.mode!=="select")return mapClick(e);mapOpenItem(it.id)});lyr.addTo(MAPS.group)});
  // úprava bodů vybraného území / čáry
  if(manage&&MAPS.edit){const it=itemCur();if(it&&(it.type==="area"||it.type==="line"))it.pts.forEach((p,i)=>{const v=L.marker(p,{draggable:true,icon:L.divIcon({className:"mvert",iconSize:[12,12]})});
    v.on("drag",e=>{const q=e.target.getLatLng();it.pts[i]=[q.lat,q.lng]});v.on("dragend",()=>{itemSave(it);mapDraw()});v.on("contextmenu",()=>{if(it.pts.length>(it.type==="area"?3:2)){it.pts.splice(i,1);itemSave(it);mapDraw()}});v.addTo(MAPS.group)})}
  mapDrawTmp()}
function mapDrawTmp(){if(!MAPS.tmp)return;MAPS.tmp.clearLayers();const d=MAPS.draft;if(!d.length)return;
  if(MAPS.mode==="area"&&d.length>1)L.polygon(d,{color:"#fff",weight:2,dashArray:"4 4",fillOpacity:.1}).addTo(MAPS.tmp);else if(d.length>1)L.polyline(d,{color:"#fff",weight:3,dashArray:"4 4"}).addTo(MAPS.tmp);
  d.forEach(p=>L.circleMarker(p,{radius:4,color:"#fff"}).addTo(MAPS.tmp))}
function mapClick(e){const manage=chCanManage(CH.d?.meta);if(!manage){if(MAPS.open){MAPS.open=null;render()}return}const p=[e.latlng.lat,e.latlng.lng];
  if(MAPS.mode==="pin"||MAPS.mode==="label"){itemAdd(MAPS.mode,[p]);return}
  if(MAPS.mode==="area"||MAPS.mode==="line"){MAPS.draft.push(p);mapDrawTmp();const b=document.getElementById("mapFinish");if(b)b.disabled=MAPS.draft.length<(MAPS.mode==="area"?3:2);return}
  if(MAPS.item||MAPS.open){MAPS.item=null;MAPS.open=null;MAPS.edit=false;render();mapTv(true)}}
function mapFinish(){const need=MAPS.mode==="area"?3:2;if(MAPS.draft.length<need){toast(`Potřebuješ aspoň ${need} body.`);return}itemAdd(MAPS.mode,MAPS.draft.slice())}
function mapOpenItem(id){if(MAPS.dirty)itemSave(itemCur());const manage=chCanManage(CH.d?.meta);if(MAPS.open===id&&!MAPS.edit){MAPS.open=null;if(manage)MAPS.item=null;render();if(manage)mapTv(true);return}if(manage){MAPS.item=id;MAPS.edit=false}MAPS.open=id;render();if(manage)mapTv(true)}
// TV: pošli výřez a otevřené místo
function mapTv(now){if(!MAPS.tv||!MAPS.map||!CH.open||!chCanManage(CH.d?.meta))return;if(Date.now()-(MAPS.syncT||0)<1500)return;clearTimeout(MAPS.tvT);const send=()=>{if(!MAPS.map)return;const b=MAPS.map.getBounds(),mp=mapCur();if(!mp)return;
    const pub=mapPubOf(mp,CH.d?.meta);if(!pub){tvSet({kind:"clear"}).catch(()=>{});if(MAPS.warned!==mp.id){MAPS.warned=mp.id;toast("Mapa je pro hráče skrytá, proto se na TV neukáže. Odhal ji vlevo („mapa je skrytá“).")}return}MAPS.warned=null;const op=MAPS.open&&pub.items.find(x=>x.id===MAPS.open);
    let npc=null;if(op&&op.npc){const n=CH.npcs.find(x=>x.id===op.npc);npc=n?npcPubOf(n,CH.d?.meta):null}
    tvSet({kind:"map",names:!!MAPS.tvNames,mid:mp.id,bounds:{s:b.getSouth(),w:b.getWest(),n:b.getNorth(),e:b.getEast()},open:op?{...op,npcPub:npc}:null}).catch(()=>{})};
  if(now)send();else MAPS.tvT=setTimeout(send,400)}

// ---------- zobrazení ----------
function placeCard(it,big,npcSrc){const n=it.npc?(npcSrc||[]).find(x=>x.id===it.npc):null;
  return `<div class="placecard">${it.img?`<div class="placeimg">${imgTag(it.img)}</div>`:""}<h3 class="npcname">${esc(it.name||MAP_TYPES[it.type]||"Místo")}</h3>${it.desc?`<p class="npcdesc">${esc(it.desc)}</p>`:""}
   ${n?`<div class="npcf">${T("Ruler","Vládne / patří")}<button class="btn sm" data-act="mapNpc" data-id="${esc(n.id)}">${esc(n.name||"Neznámý")}</button></div>`:""}</div>`}
function vMaps(m){const manage=chCanManage(m);if(!hasL())return `<p class="note">Knihovna map se nenačetla – zkontroluj připojení k internetu a obnov stránku.</p>`;
  queueMicrotask(mapMount);
  return manage?vMapsST(m):vMapsPl(m)}
function vMapsPl(m){const L0=CH.mapPub;if(MAPS.sel&&!L0.find(x=>x.id===MAPS.sel))MAPS.sel=null;if(!MAPS.sel&&L0.length)MAPS.sel=L0[0].id;const mp=L0.find(x=>x.id===MAPS.sel);
  const op=mp&&MAPS.open&&(mp.items||[]).find(x=>x.id===MAPS.open);
  return L0.length?`<div class="mapwrap"><div class="mapside">${L0.map(x=>`<button class="npcli${x.id===MAPS.sel?" cur":""}" data-act="mapSel" data-id="${esc(x.id)}"><b>${esc(x.name)}</b></button>`).join("")}
     ${mp&&mp.layers.length>1?`<div style="margin-top:12px"><span class="label">Vrstvy</span>${mp.layers.map(l=>`<label class="inline mlay"><input type="checkbox" data-act="mapHide" data-id="${esc(l.id)}"${MAPS.hideLayers[l.id]?"":" checked"}><span class="mdot" style="background:${esc(l.color)}"></span>${esc(l.name)}</label>`).join("")}</div>`:""}</div>
    <div class="mapmain"><div id="mapSlot" class="mapslot"></div>${op?`<div class="mapcard">${placeCard(op,false,CH.pub)}<button class="btn sm ghost" data-act="mapClose" style="margin-top:8px">Zavřít</button></div>`:""}</div></div>
    <p class="small muted" style="margin-top:6px">Klikni na místo na mapě pro podrobnosti. Vidíš jen to, co vám Vypravěč odhalil.</p>`:`<div class="empty">Vypravěč vám zatím žádnou mapu neukázal.</div>`}
function vMapsST(m){if(MAPS.sel&&!mapCur())MAPS.sel=null;if(!MAPS.sel&&CH.maps.length){MAPS.sel=CH.maps[0].id}const mp=mapCur(),it=itemCur();
  const lays=mp?.layers||[],pub=mp?mapPubOf(mp,m):null,cfg=npcCfg(m);
  const side=`<div class="mapside"><div class="inline" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"><button class="btn sm pri" data-act="mapNew" data-k="geo">+ Mapa města</button><button class="btn sm" data-act="mapNew" data-k="image">+ Z obrázku</button></div>
    ${CH.maps.map(x=>`<button class="npcli${x.id===MAPS.sel?" cur":""}" data-act="mapSel" data-id="${esc(x.id)}"><b class="grow" style="text-align:left">${esc(x.name)}</b><span class="chip${x.rev?" chron":""}">${x.rev?"hráči vidí":"skryto"}</span></button>`).join("")||'<p class="small muted">Zatím žádná mapa.</p>'}
    ${mp?`<div class="card" style="margin-top:12px;padding:10px"><label class="field"><span class="label">Název mapy</span><input type="text" id="mp_name" data-mp="name" value="${esc(mp.name||"")}"></label>
      <label class="revt${mp.rev?" on":""}" style="margin-top:8px;width:100%"><input type="checkbox" data-act="mapRev"${mp.rev?" checked":""}><span>${mp.rev?"👁 hráči mapu vidí":"mapa je skrytá"}</span></label>
      ${mp.kind==="image"?`<label class="field" style="margin-top:8px"><span class="label">Obrázek mapy (Google Disk)</span><input type="text" id="mp_img" value="${esc(mp.img||"")}" placeholder="odkaz pro sdílení"></label><button class="btn sm" data-act="mapImg" style="margin-top:6px">Načíst obrázek</button>`
        :`<div class="inline" style="gap:6px;margin-top:8px"><input type="text" id="mapQ" placeholder="Najít místo (např. Louny)" style="flex:1;min-width:0"><button class="btn sm" data-act="mapSearch">Najít</button></div><button class="btn sm" data-act="mapView" style="margin-top:6px">Uložit aktuální výřez jako výchozí</button>`}
      <div style="margin-top:12px"><span class="label">Vrstvy</span>${lays.map(l=>`<div class="mlayrow"><input type="checkbox" title="Zobrazit u mě" data-act="mapHide" data-id="${esc(l.id)}"${MAPS.hideLayers[l.id]?"":" checked"}><input type="color" value="${esc(l.color)}" data-ml="color" data-id="${esc(l.id)}" title="Barva"><input type="text" value="${esc(l.name)}" data-ml="name" data-id="${esc(l.id)}" id="ml_${esc(l.id)}"><label class="revt sm${l.rev?" on":""}" title="Odhalit vrstvu hráčům"><input type="checkbox" data-act="mapLayRev" data-id="${esc(l.id)}"${l.rev?" checked":""}><span>${l.rev?"👁":"skryto"}</span></label>${lays.length>1?`<button class="btn sm ghost" data-act="mapLayDel" data-id="${esc(l.id)}" title="Smazat vrstvu">×</button>`:""}</div>`).join("")}
       <button class="btn sm" data-act="mapLayAdd" style="margin-top:6px">+ Vrstva</button></div>
      <div style="margin-top:12px">${UI.confirm==="mapdel"?`<span class="confirm">Smazat mapu i se všemi prvky? <button class="btn sm pri" data-act="mapDelete">Smazat</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn sm ghost" data-act="askCh" data-k="mapdel">Smazat mapu…</button>`}</div></div>`:""}</div>`;
  const tools=mp?`<div class="inline btool" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">${[["select","↖ Výběr"],["pin",MAP_TYPES.pin],["area",MAP_TYPES.area],["line",MAP_TYPES.line],["label",MAP_TYPES.label]].map(([k,l])=>`<button class="btn sm${MAPS.mode===k?" pri":""}" data-act="mapMode" data-k="${k}">${l}</button>`).join("")}
     ${["area","line"].includes(MAPS.mode)?`<button class="btn sm pri" id="mapFinish" data-act="mapFinish"${MAPS.draft.length<(MAPS.mode==="area"?3:2)?" disabled":""}>Dokončit</button><button class="btn sm ghost" data-act="mapMode" data-k="select">Zrušit</button>`:""}
     <span style="margin-left:auto" class="inline"><label class="revt${MAPS.tv?" on":""}" style="min-width:0"><input type="checkbox" data-act="mapTvT"${MAPS.tv?" checked":""}><span>📺 TV sleduje můj pohled</span></label>${MAPS.tv?`<label class="revt${MAPS.tvNames?" on":""}" style="min-width:0;margin-left:6px" title="Vypnuto: na TV jsou jen špendlíky, název se ukáže jen u vybraného místa"><input type="checkbox" data-act="mapTvNames"${MAPS.tvNames?" checked":""}><span>🏷 Názvy na TV</span></label>`:""}</span></div>${MAPS.tv&&!mp.rev?`<p class="note" style="margin:0 0 8px">Mapa je pro hráče skrytá – na TV se neukáže, dokud ji neodhalíš.</p>`:""}
     <p class="small muted" style="margin:0 0 6px">${MAPS.mode==="pin"?"Klikni do mapy, kam dát špendlík.":MAPS.mode==="label"?"Klikni do mapy, kam dát popisek.":MAPS.mode==="area"?"Klikej body území, dvojklik nebo Dokončit uzavře plochu.":MAPS.mode==="line"?"Klikej body čáry, dvojklik nebo Dokončit.":"Klikni na prvek pro úpravu. Špendlíky a popisky jde přetáhnout."}${!mp.rev?" <b>Mapa je zatím pro hráče skrytá.</b>":""}</p>`:"";
  const ed=it?`<div class="card mapeditor"><div class="inline" style="gap:8px;flex-wrap:wrap;margin-bottom:8px"><b class="grow">${esc(MAP_TYPES[it.type])}${it.name?": "+esc(it.name):""}</b><span id="mapState" class="need ok">Uloženo</span></div>
     <div class="npcedgrid" style="grid-template-columns:1fr 1fr"><div>
      <label class="field"><span class="label">Název</span><input type="text" id="mi_name" data-mi="name" value="${esc(it.name||"")}"></label>
      <label class="field" style="margin-top:8px"><span class="label">Popis pro hráče</span><textarea id="mi_desc" data-mi="desc" rows="3">${esc(it.desc||"")}</textarea></label>
      <label class="field" style="margin-top:8px"><span class="label">Obrázek místa (Google Disk)</span><input type="text" id="mi_img" data-mi="img" value="${esc(it.img||"")}"></label>
      <label class="field" style="margin-top:8px"><span class="label">Poznámky ST <span class="small muted">– hráči nikdy neuvidí</span></span><textarea id="mi_notes" data-mi="notes" rows="2">${esc(it.notes||"")}</textarea></label></div>
     <div><div class="inline" style="gap:8px;flex-wrap:wrap"><label class="field grow"><span class="label">Vrstva</span><select id="mi_layer" data-mi="layer">${lays.map(l=>`<option value="${esc(l.id)}"${l.id===it.layer?" selected":""}>${esc(l.name)}${l.rev?"":" (skrytá)"}</option>`).join("")}</select></label>
       <label class="field"><span class="label">Barva</span><span class="inline" style="gap:3px">${MAP_COLORS.map(c=>`<button class="mcol${(it.color||"")===c?" on":""}" style="background:${c}" data-act="mapCol" data-c="${c}" aria-label="${c}"></button>`).join("")}</span></label></div>
      <label class="field" style="margin-top:8px"><span class="label">Patří NPC / vládne</span><select id="mi_npc" data-mi="npc"><option value="">— nikdo —</option>${CH.npcs.map(n=>`<option value="${esc(n.id)}"${n.id===it.npc?" selected":""}>${esc(n.name||"Bez jména")}</option>`).join("")}</select></label>
      <label class="field" style="margin-top:8px"><span class="label">Kdy to hráči uvidí</span><select id="mi_when" data-mi="when"><option value="">Až to ručně odhalím</option>${it.npc?["haven","name","img","faction","role","sect","clan","gen","desc","nick"].filter(k=>k==="name"||k==="img"||cfg[k]==="on").map(k=>`<option value="${k}"${it.link?.field===k?" selected":""}>Až u NPC odhalím: ${esc(k==="img"?"fotku":(NPC_F.find(x=>x[0]===k)||[])[2]||k)}</option>`).join(""):""}</select></label>
      <div style="margin-top:10px">${it.link?.field?`<span class="revt ${mapItemVisible(it,mp,m)?"on":""}" style="width:100%">${mapItemVisible(it,mp,m)?"👁 hráči vidí (odhaleno u NPC)":"skryto – odhalí se u NPC"}</span>`
        :`<label class="revt${it.rev?" on":""}" style="width:100%"><input type="checkbox" data-act="mapItemRev"${it.rev?" checked":""}><span>${it.rev?"👁 odhaleno":"skryto – klikni pro odhalení"}</span></label>`}
       ${it.rev||it.link?.field?((lays.find(l=>l.id===it.layer)||{}).rev?"":`<p class="small" style="color:var(--warn);margin:4px 0 0">Vrstva „${esc((lays.find(l=>l.id===it.layer)||{}).name||"")}“ je skrytá – hráči prvek neuvidí, dokud ji neodhalíš.</p>`):""}</div>
      <div class="inline" style="gap:6px;flex-wrap:wrap;margin-top:10px">${it.type==="area"||it.type==="line"?`<button class="btn sm${MAPS.edit?" pri":""}" data-act="mapEdit">${MAPS.edit?"Hotovo":"Upravit body"}</button>`:""}<button class="btn sm" data-act="mapClose">Zavřít</button>
       <span style="margin-left:auto">${UI.confirm==="midel"?`<span class="confirm">Smazat? <button class="btn sm pri" data-act="mapItemDel">Smazat</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn sm ghost" data-act="askCh" data-k="midel">Smazat prvek</button>`}</span></div>
      ${MAPS.edit?'<p class="small muted" style="margin:6px 0 0">Táhni body. Pravé tlačítko na bodu ho smaže.</p>':""}</div></div></div>`:"";
  return `${CH.tv?.kind==="map"?`<div class="note" style="margin-bottom:10px">📺 Na TV je mapa${CH.tv.open?`, otevřeno: <b>${esc(CH.tv.open.name||"místo")}</b>`:""}</div>`:""}
   <div class="mapwrap">${side}<div class="mapmain">${tools}${mp?`<div id="mapSlot" class="mapslot"></div>`:`<div class="empty">Založ první mapu vlevo.</div>`}${ed}
    ${mp?`<details class="card" id="mapPrevD" style="margin-top:10px"><summary style="cursor:pointer"><b>Co z mapy vidí hráči</b></summary><p class="small" style="margin:8px 0 0">${pub?`Mapa „${esc(pub.name)}“: ${pub.layers.length} ${plural(pub.layers.length,"vrstva","vrstvy","vrstev")}, ${pub.items.length} ${plural(pub.items.length,"prvek","prvky","prvků")}${pub.items.length?": "+pub.items.map(x=>esc(x.name||MAP_TYPES[x.type])).join(", "):""}`:"Nic – mapa je skrytá."}</p></details>`:""}</div></div>`}

document.addEventListener("input",e=>{const t=e.target;if(!t.dataset)return;
  if(t.dataset.mi){const it=itemCur();if(!it)return;const k=t.dataset.mi;
    if(k==="when"){it.link=t.value&&it.npc?{npc:it.npc,field:t.value}:null;itemSave(it).then(render);return}
    if(k==="npc"){it.npc=t.value||null;if(it.link)it.link=it.npc?{npc:it.npc,field:it.link.field}:null;itemSave(it).then(render);return}
    if(k==="layer"){it.layer=t.value;itemSave(it).then(render);return}
    it[k]=t.value;itemTouch();if(k==="name")mapDraw()}
  else if(t.dataset.mp){const mp=mapCur();if(!mp)return;mp[t.dataset.mp]=t.value;clearTimeout(MAPS.mt);MAPS.mt=setTimeout(()=>mapSave(mp),700)}
  else if(t.dataset.ml){const mp=mapCur();if(!mp)return;const l=mp.layers.find(x=>x.id===t.dataset.id);if(!l)return;l[t.dataset.ml]=t.value;clearTimeout(MAPS.mt);MAPS.mt=setTimeout(()=>{mapSave(mp);mapDraw()},500)}});
document.addEventListener("keydown",e=>{if(e.key!=="Escape"||UI.chTab!=="maps")return;if(MAPS.mode!=="select"){MAPS.mode="select";MAPS.draft=[];render()}else if((MAPS.open||MAPS.item)&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){A.mapClose()}});
Object.assign(A,{
  mapNew:t=>mapNew(t.dataset.k),mapSel:t=>{if(MAPS.dirty)itemSave(itemCur());MAPS.sel=t.dataset.id;MAPS.item=null;MAPS.open=null;MAPS.edit=false;MAPS.mode="select";MAPS.draft=[];render();setTimeout(()=>mapTv(true),300)},
  mapMode:t=>{MAPS.mode=t.dataset.k;MAPS.draft=[];MAPS.edit=false;render()},mapFinish:()=>mapFinish(),mapDelete:()=>mapDelete(),mapItemDel:()=>itemDelete(),
  mapClose:()=>{if(MAPS.dirty)itemSave(itemCur());MAPS.item=null;MAPS.open=null;MAPS.edit=false;render();mapTv(true)},mapEdit:()=>{MAPS.edit=!MAPS.edit;render()},
  mapRev:t=>{const mp=mapCur();if(!mp)return;mp.rev=!!t.checked;mapSave(mp).then(render)},
  mapLayRev:t=>{const mp=mapCur(),l=mp?.layers.find(x=>x.id===t.dataset.id);if(!l)return;l.rev=!!t.checked;mapSave(mp).then(render)},
  mapLayAdd:()=>{const mp=mapCur();if(!mp)return;mp.layers.push({id:uid(),name:"Nová vrstva",color:MAP_COLORS[mp.layers.length%MAP_COLORS.length],rev:false});mapSave(mp).then(render)},
  mapLayDel:t=>{const mp=mapCur();if(!mp||mp.layers.length<2)return;const id=t.dataset.id,to=mp.layers.find(x=>x.id!==id).id;mp.layers=mp.layers.filter(x=>x.id!==id);
    CH.mapItems.filter(x=>x.map===mp.id&&x.layer===id).forEach(x=>{x.layer=to;itemSave(x)});mapSave(mp).then(render);toast("Vrstva smazána, její prvky přesunuty do vrstvy "+mp.layers[0].name)},
  mapHide:t=>{MAPS.hideLayers[t.dataset.id]=!t.checked;mapDraw()},
  mapItemRev:t=>{const it=itemCur();if(!it)return;it.rev=!!t.checked;itemSave(it).then(render)},
  mapCol:t=>{const it=itemCur();if(!it)return;it.color=t.dataset.c;itemSave(it).then(render)},
  mapSearch:()=>mapSearch(),mapView:()=>{const mp=mapCur();if(!mp||!MAPS.map)return;const c=MAPS.map.getCenter();mp.center=[c.lat,c.lng];mp.zoom=MAPS.map.getZoom();mapSave(mp);toast("Výchozí výřez uložen")},
  mapImg:()=>{const mp=mapCur(),u=(document.getElementById("mp_img")?.value||"").trim();if(!mp||!u)return;const im=new Image();im.referrerPolicy="no-referrer";
    im.onload=()=>{mp.img=u;mp.w=im.naturalWidth;mp.h=im.naturalHeight;mapSave(mp).then(()=>{MAPS.mapId=null;render()});toast("Obrázek mapy načten")};im.onerror=()=>toast("Obrázek se nenačetl – je sdílený pro kohokoli s odkazem?");im.src=mapImgUrl(u)},
  mapTvNames:t=>{MAPS.tvNames=!!t.checked;render();mapTv(true)},
  mapTvT:t=>{MAPS.tv=!!t.checked;if(MAPS.tv&&typeof BOARD!=="undefined")BOARD.tv=false;render();if(MAPS.tv){setTimeout(()=>mapTv(true),100);toast("TV teď sleduje tvou mapu")}else tvClear()},
  mapNpc:t=>{const id=t.dataset.id;if(chCanManage(CH.d?.meta)){UI.chTab="npc";npcSelect(id)}else{UI.npcView=id;UI.chTab="npc";render()}}});

/* ---------- mapa na TV ---------- */
const TVM={map:null,mid:null,unsub:null,pub:null,s:null,group:null};
function tvMap(s){TVS.shown=true;TVM.s=s;const st=document.getElementById("tvStage");if(!st||!hasL())return;tvStatus("");
  if(TVS.cur){const old=st.querySelector(".tvitem:not(.tvdet)");if(old){old.classList.add("tvout");setTimeout(()=>old.remove(),1200)}TVS.cur=null}
  if(TVM.mid!==s.mid){tvMapOff(true);TVM.mid=s.mid;TVM.unsub=WEB.fs.doc(`chronicles/${TVMODE}/mapPub/${s.mid}`).onSnapshot(d=>{TVM.pub=d.exists?d.data():null;tvMapBuild();tvMapDraw()},e=>tvStatus("Mapu nejde načíst ("+(e.code||e.message)+")",true))}
  else{if(s.src!=="tv")tvMapView();tvMapDraw()}
  const cur=document.getElementById("tvMapDet"),o=s.open;
  if(o&&(!cur||cur.dataset.h!==JSON.stringify(o))){cur&&cur.remove();const d=document.createElement("div");d.id="tvMapDet";d.className="tvplace "+(cur&&cur.dataset.id===o.id?"tvupd":"tvin");d.dataset.id=o.id;d.dataset.h=JSON.stringify(o);
    d.innerHTML=`${o.img?`<div class="tvplimg">${imgTag(o.img)}</div>`:""}<div><h2 class="tvname" style="font-size:clamp(1.8rem,3.4vw,3.4rem)">${esc(o.name||"Místo")}</h2>${o.desc?`<p class="tvdesc" style="margin-top:1.5vh">${esc(o.desc)}</p>`:""}${o.npcPub?`<div class="tvfields"><div><span class="tvl">Vládne</span><span class="tvv">${esc(o.npcPub.name||"Neznámý")}</span></div></div>`:""}</div>`;st.appendChild(d)}
  else if(!o&&cur){cur.classList.add("tvout");cur.id="";setTimeout(()=>cur.remove(),1200)}}
function tvMapBuild(){const st=document.getElementById("tvStage"),p=TVM.pub;if(!st||!p)return;let w=document.getElementById("tvMapWrap");
  if(TVM.map&&TVM.kind===p.kind&&TVM.img===p.img)return;if(TVM.map){TVM.map.remove();TVM.map=null}
  if(!w){w=document.createElement("div");w.id="tvMapWrap";w.className="tvmap tvin";st.prepend(w)}w.innerHTML="";TVM.kind=p.kind;TVM.img=p.img;
  const opt={zoomControl:false,attributionControl:p.kind!=="image",dragging:true,scrollWheelZoom:true,doubleClickZoom:false,keyboard:false,zoomSnap:0,wheelPxPerZoomLevel:120};
  if(p.kind==="image"){TVM.map=L.map(w,{...opt,crs:L.CRS.Simple,minZoom:-5});const b=[[0,0],[p.h,p.w]];if(p.img)L.imageOverlay(mapImgUrl(p.img),b).addTo(TVM.map);TVM.map.fitBounds(b)}
  else{TVM.map=L.map(w,opt).setView(p.center,p.zoom);mapTiles(TVM.map,w)}
  TVM.group=L.layerGroup().addTo(TVM.map);TVM.map.on("click",()=>tvMapPick(null));TVM.map.on("moveend",tvMapMoved);tvMapView()}
function tvMapDraw(){if(!TVM.map||!TVM.pub)return;TVM.group.clearLayers();const ts=TVM.s||{},names=!!ts.names,openId=ts.open&&ts.open.id;(TVM.pub.items||[]).forEach(it0=>{const it={...it0,pts:ptsFromDb(it0.pts)};const c=it.color||"#d72638",on=it.id===openId;let l;
  if(it.type==="label"&&!names&&!on)return;
  if(it.type==="pin")l=L.marker(it.pts[0],{icon:pinIcon(c,false,on),zIndexOffset:on?1000:0});else if(it.type==="label")l=L.marker(it.pts[0],{icon:labelIcon(it.name,c,false,on)});else if(it.type==="area")l=L.polygon(it.pts,{color:c,weight:2,fillOpacity:.22});else l=L.polyline(it.pts,{color:c,weight:4});
  if(it.name&&it.type!=="label")l.bindTooltip(esc(it.name),{permanent:names||on,direction:"top",offset:it.type==="pin"?[0,on?-44:-34]:[0,0],className:"tvtip"+(on?" on":"")});if(it.type!=="label")l.on("click",e=>{L.DomEvent.stopPropagation(e);tvMapPick(it.id)});l.addTo(TVM.group)})}
function tvMapView(){const b=TVM.s&&TVM.s.bounds;if(TVM.map&&b){TVM.prog=Date.now();TVM.map.invalidateSize();TVM.map.flyToBounds(Array.isArray(b)?b:[[b.s,b.w],[b.n,b.e]],{duration:.6})}}
function tvMapOff(keepDet){if(TVM.unsub){try{TVM.unsub()}catch(e){}TVM.unsub=null}if(TVM.map){TVM.map.remove();TVM.map=null}TVM.mid=null;TVM.pub=null;
  const w=document.getElementById("tvMapWrap");if(w)w.remove();if(!keepDet){const d=document.getElementById("tvMapDet");if(d){d.classList.add("tvout");d.id="";setTimeout(()=>d.remove(),1200)}}}

/* ---------- ovládání mapy přímo na TV (myší na televizi) ----------
   TV okno je přihlášené stejným účtem Vypravěče, takže může zapsat stav do tv/now (src:"tv").
   Hlavní okno Vypravěče se pak srovná podle TV, aniž by stav poslalo zpátky. */
function tvMapWrite(patch){if(typeof TVMODE==="undefined"||!TVMODE||!TVM.s)return;const s={...TVM.s,...patch,src:"tv",at:Date.now()};TVM.s=s;
  WEB.fs.doc(`chronicles/${TVMODE}/tv/now`).set(s).catch(e=>tvStatus("TV nemůže ovládat mapu ("+(e.code||e.message)+")",true))}
function tvMapMoved(){if(!TVM.map||Date.now()-(TVM.prog||0)<1300)return;clearTimeout(TVM.mvT);
  TVM.mvT=setTimeout(()=>{if(!TVM.map)return;const b=TVM.map.getBounds();tvMapWrite({bounds:{s:b.getSouth(),w:b.getWest(),n:b.getNorth(),e:b.getEast()}})},450)}
async function tvMapPick(id){if(!TVM.s||!TVM.pub)return;const cur=TVM.s.open&&TVM.s.open.id;let open=null;
  if(id&&id!==cur){const it=(TVM.pub.items||[]).find(x=>x.id===id);if(!it)return;open={...it};
    if(it.npc)try{const d=await WEB.fs.doc(`chronicles/${TVMODE}/npcPub/${it.npc}`).get();open.npcPub=d.exists?{id:d.id,...d.data()}:null}catch(e){open.npcPub=null}}
  const s={...TVM.s,open,src:"tv"};tvMap(s);tvMapWrite({open})}
function mapTvSync(){const t=CH.tv;if(!MAPS.tv||!t||t.kind!=="map"||t.src!=="tv"||t.mid!==MAPS.sel||!MAPS.map)return;
  const b=t.bounds;if(b){MAPS.syncT=Date.now();MAPS.map.fitBounds([[b.s,b.w],[b.n,b.e]],{animate:true})}
  const oid=(t.open&&t.open.id)||null;if(oid!==MAPS.open){MAPS.syncT=Date.now();if(MAPS.dirty)itemSave(itemCur());MAPS.open=oid;MAPS.item=oid;MAPS.edit=false;if(liveTab("chron")&&UI.chTab==="maps")render()}}
