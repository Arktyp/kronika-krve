/* ================= Síť vztahů 2: hráčské postavy, Koterie, čitelnější graf, zveřejnění hráčům a na TV ================= */
/* Vztah je uložený vždy u NPC (n.rels). Cíl může být NPC (id), hráčská postava ("pc:<id souhrnu>") nebo Koterie ("coterie").
   r.rev=true znamená opačný směr šipky: od postavy/Koterie k tomuto NPC.
   Zveřejnění hráčům = snímek v dokumentu kroniky (pole netPub), který si hráči čtou. Do té doby o síti nevědí nic. */
const NET_COT="coterie";
const netIsNpc=id=>!String(id).startsWith("pc:")&&id!==NET_COT;
const netCotName=m=>((m||CH.d?.meta||{}).coterie||"").trim()||"Koterie";
function netPCs(){return ((CH.d&&CH.d.chars)||[]).map(c=>({id:"pc:"+c.id,name:c.name||"Hráčská postava",kind:"pc",col:"#e0c36a",sub:c.player||c.who||""}))}
function netNodeName(id){if(id===NET_COT)return netCotName();if(String(id).startsWith("pc:"))return (netPCs().find(p=>p.id===id)||{}).name||"Postava";return (CH.npcs.find(n=>n.id===id)||{}).name||"?"}

/* ---- data grafu ---- */
function netGraphST(){const m=CH.d?.meta;
  const nodes=[{id:NET_COT,name:netCotName(m),kind:"coterie",col:"#e0c36a"},...netPCs(),...CH.npcs.map(n=>({id:n.id,name:n.name||"Bez jména",img:n.img,kind:"npc",col:netCol(n),hid:!npcPubOf(n,m)}))];
  const ids=new Set(nodes.map(n=>n.id)),edges=[];
  CH.npcs.forEach(n=>(n.rels||[]).forEach((r,i)=>{if(!ids.has(r.to))return;const rv=!!r.rev&&!netIsNpc(r.to);edges.push({a:rv?r.to:n.id,b:rv?n.id:r.to,type:r.type,note:r.note||"",owner:n.id,i,r})}));
  return {nodes,edges}}
function netGraphPub(m){const g=(m&&m.netPub)||{nodes:[],edges:[]};return {nodes:(g.nodes||[]).map(x=>({...x})),edges:(g.edges||[]).map((e,i)=>({...e,owner:null,i}))}}
function netGraph(m){return chCanManage(m)?netGraphST():netGraphPub(m)}
const netR=n=>n.kind==="coterie"?42:n.kind==="pc"?32:30;

/* ---- rozložení: několik pokusů silové simulace, vybere se ten s nejmenším počtem křížení a překryvů ---- */
function netCross(N,E,P){let c=0;const seg=E.map(e=>[P[e.a],P[e.b]]).filter(s=>s[0]&&s[1]);
  const ccw=(a,b,c)=>(c.y-a.y)*(b.x-a.x)>(b.y-a.y)*(c.x-a.x);
  for(let i=0;i<seg.length;i++)for(let j=i+1;j<seg.length;j++){const [a,b]=seg[i],[c2,d]=seg[j];if(a===c2||a===d||b===c2||b===d)continue;if(ccw(a,c2,d)!==ccw(b,c2,d)&&ccw(a,b,c2)!==ccw(a,b,d))c++}
  for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=P[N[i].id],b=P[N[j].id];if(Math.hypot(a.x-b.x,a.y-b.y)<110)c+=3}return c}
function netSim(N,E,P,its){const W=1000,H=720,link=Math.max(180,Math.min(260,120+N.length*3)),adj={};E.forEach(e=>{adj[e.a]=1;adj[e.b]=1});
  for(let it=0;it<its;it++){const F={};N.forEach(n=>F[n.id]={x:0,y:0});
    for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=P[N[i].id],b=P[N[j].id];let dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||1;
      const lw=(Math.min(22,(N[i].name||"").length)+Math.min(22,(N[j].name||"").length))*3.6;let f=14000/(d*d);if(d<lw+70&&Math.abs(dy)<60)f+=(lw+70-d)*.25;
      F[N[i].id].x+=dx/d*f;F[N[i].id].y+=dy/d*f;F[N[j].id].x-=dx/d*f;F[N[j].id].y-=dy/d*f}
    E.forEach(e=>{const a=P[e.a],b=P[e.b];if(!a||!b||a===b)return;let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;const f=(d-link)*.05;F[e.a].x+=dx/d*f;F[e.a].y+=dy/d*f;F[e.b].x-=dx/d*f;F[e.b].y-=dy/d*f});
    const t=Math.max(.6,12*(1-it/its));
    N.forEach(n=>{const g=adj[n.id]?.006:.02;F[n.id].x+=(W/2-P[n.id].x)*g;F[n.id].y+=(H/2-P[n.id].y)*g;if(n.id===NET_COT&&adj[NET_COT]){F[n.id].x+=(W/2-P[n.id].x)*.05;F[n.id].y+=(H/2-P[n.id].y)*.05}
      P[n.id].x+=Math.max(-t,Math.min(t,F[n.id].x));P[n.id].y+=Math.max(-t,Math.min(t,F[n.id].y))})}
  for(let pass=0;pass<12;pass++){let moved=false;for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=P[N[i].id],b=P[N[j].id];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    const min=netR(N[i])+netR(N[j])+44;if(d<min){if(d<.01){dx=Math.random()-.5;dy=Math.random()-.5;d=Math.hypot(dx,dy)}const push=(min-d)/2;a.x-=dx/d*push;a.y-=dy/d*push;b.x+=dx/d*push;b.y+=dy/d*push;moved=true}}if(!moved)break}}
function netLayoutG(G,P,keep){const N=G.nodes,E=G.edges.concat(N.filter(n=>n.kind==="pc").map(n=>({a:n.id,b:NET_COT}))).filter(e=>N.some(n=>n.id===e.a)&&N.some(n=>n.id===e.b));
  const W=1000,H=720,miss=N.filter(n=>!P[n.id]);
  if(keep&&!miss.length){if(keep==="nudge")netSim(N,E,P,70);return}
  if(keep){miss.forEach(n=>{const nb=E.find(e=>e.a===n.id&&P[e.b])||E.find(e=>e.b===n.id&&P[e.a]);const c=nb?P[nb.a===n.id?nb.b:nb.a]:{x:W/2,y:H/2};const a=Math.random()*6.28;P[n.id]={x:c.x+Math.cos(a)*200,y:c.y+Math.sin(a)*200}});netSim(N,E,P,80);return}
  let best=null,bs=1e9;const tries=N.length>70?2:N.length>35?4:6;
  for(let t=0;t<tries;t++){const Q={};N.forEach((n,i)=>{const a=(i/N.length)*6.283+t*.9+Math.random()*.5,r=n.id===NET_COT?0:n.kind==="pc"?140:260+Math.random()*120;Q[n.id]={x:W/2+Math.cos(a)*r,y:H/2+Math.sin(a)*r}});
    netSim(N,E,Q,320);const sc=netCross(N,E,Q);if(sc<bs){bs=sc;best=Q}}
  Object.keys(P).forEach(k=>delete P[k]);Object.assign(P,best||{})}
function netLayout(){const G=netGraph(CH.d?.meta);netLayoutG(G,NET.pos,false)}
function netFit(){const b=document.getElementById("netBoard"),ids=new Set(netGraph(CH.d?.meta).nodes.map(n=>n.id)),ps=Object.entries(NET.pos).filter(([id])=>ids.has(id)).map(([,p])=>p);if(!b||!ps.length)return;
  const x0=Math.min(...ps.map(p=>p.x))-90,x1=Math.max(...ps.map(p=>p.x))+90,y0=Math.min(...ps.map(p=>p.y))-60,y1=Math.max(...ps.map(p=>p.y))+80,W=b.clientWidth,H=b.clientHeight;
  NET.z=Math.max(.15,Math.min(1.6,Math.min(W/(x1-x0),H/(y1-y0))));NET.x=(W-(x1-x0)*NET.z)/2-x0*NET.z;NET.y=(H-(y1-y0)*NET.z)/2-y0*NET.z;netApply()}

/* ---- kreslení SVG (Vypravěč, hráči i TV) ---- */
function netMarkers(pfx){return REL_TYPES.map(([k,,c])=>`<marker id="${pfx}${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="15" markerHeight="15" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join("")}
function netSvgInner(G,P,o){const byId=Object.fromEntries(G.nodes.map(n=>[n.id,n])),sel=o.sel,pfx=o.pfx||"ar_";
  const near=sel?new Set([sel,...G.edges.filter(e=>e.a===sel||e.b===sel).flatMap(e=>[e.a,e.b])]):null;
  const memb=G.nodes.filter(n=>n.kind==="pc"&&byId[NET_COT]).map(n=>{const a=P[n.id],b=P[NET_COT];return a&&b?`<line class="nmemb" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`:""}).join("");
  const pairs={};G.edges.forEach(e=>{const k=[e.a,e.b].sort().join("|");pairs[k]=(pairs[k]||0)+1});const seen={};
  const edges=G.edges.map(e=>{const a=P[e.a],b=P[e.b];if(!a||!b||o.hide&&o.hide[e.type])return "";const k=[e.a,e.b].sort().join("|"),idx=(seen[k]=(seen[k]||0)+1)-1,cnt=pairs[k];
    const off=(idx-(cnt-1)/2)*38*(e.a>e.b?-1:1)+(cnt===1?14:0);const mx=(a.x+b.x)/2,my=(a.y+b.y)/2,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,cx=mx-dy/d*off,cy=my+dx/d*off;
    const rb=netR(byId[e.b]||{})+4,ra=netR(byId[e.a]||{});const tx=b.x-cx,ty=b.y-cy,td=Math.hypot(tx,ty)||1,ex=b.x-tx/td*rb,ey=b.y-ty/td*rb,sx0=a.x-(a.x-cx)/(Math.hypot(a.x-cx,a.y-cy)||1)*ra,sy0=a.y-(a.y-cy)/(Math.hypot(a.x-cx,a.y-cy)||1)*ra;
    const c=RELT[e.type]?.c||"#999",dim=near&&!(e.a===sel||e.b===sel),lx=.25*a.x+.5*cx+.25*b.x,ly=.25*a.y+.5*cy+.25*b.y,tn=RELT[e.type]?.n||"Jiné";
    const tt=`${byId[e.a]?.name||""} → ${tn} → ${byId[e.b]?.name||""}${e.note?": "+e.note:""}${e.r&&(e.r.hist||[]).length?"\n"+relHistTxt(e.r):""}`;
    return `<g class="nedge${dim?" dim":""}${sel&&!dim?" hl":""}" data-a="${esc(e.owner||"")}" data-i="${e.i}"><path class="hit" d="M${sx0},${sy0} Q${cx},${cy} ${ex},${ey}"/><path class="nline" d="M${sx0},${sy0} Q${cx},${cy} ${ex},${ey}" stroke="${c}" marker-end="url(#${pfx}${e.type})"/>${o.labels||(sel&&!dim)?`<text class="nrel" x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="central" fill="${c}">${esc(tn.split(" (")[0])}</text>`:""}<title>${esc(tt)}</title></g>`}).join("");
  const nodes=G.nodes.map(n=>{const p=P[n.id];if(!p)return "";const dim=near&&!near.has(n.id),r=netR(n),cls=`nnode k-${n.kind}${n.id===sel?" sel":""}${dim?" dim":""}`;
    const ini=esc((n.name||"?").split(/\s+/).filter(Boolean).map(w=>w[0]).slice(0,2).join("").toUpperCase()||"?");
    const shape=n.kind==="coterie"?`<polygon points="${[0,1,2,3,4,5].map(i=>`${Math.cos(i*Math.PI/3-Math.PI/2)*r},${Math.sin(i*Math.PI/3-Math.PI/2)*r}`).join(" ")}" fill="#1a1208" stroke="${n.col}" stroke-width="3.5"/>`
      :n.kind==="pc"?`<rect x="${-r}" y="${-r}" width="${2*r}" height="${2*r}" rx="10" fill="#17120a" stroke="${n.col}" stroke-width="3"/>`
      :`<circle r="${r}" fill="#120a0c" stroke="${n.col}" stroke-width="3"${n.hid?' stroke-dasharray="5 4"':""}/>`;
    const img=n.img&&n.kind==="npc"?`<clipPath id="${pfx}cp_${esc(n.id)}"><circle r="${r-3}"/></clipPath><image href="${esc(driveImg(n.img))}" x="${-r+3}" y="${-r+3}" width="${2*r-6}" height="${2*r-6}" clip-path="url(#${pfx}cp_${esc(n.id)})" preserveAspectRatio="xMidYMid slice"/>`
      :`<text class="ninit" text-anchor="middle" dominant-baseline="central">${n.kind==="coterie"?"✦":ini}</text>`;
    return `<g class="${cls}" data-nid="${esc(n.id)}" transform="translate(${p.x},${p.y})">${shape}${img}</g>`}).join("");
  const labs=G.nodes.map(n=>{const p=P[n.id];if(!p)return "";const dim=near&&!near.has(n.id);return `<text class="nlab k-${n.kind}${dim?" dim":""}" x="${p.x}" y="${p.y+netR(n)+17}" text-anchor="middle">${esc(n.name)}</text>`}).join("");
  return memb+edges+nodes+labs}

/* ---- pohled ---- */
function vNet(m){const man=chCanManage(m),G=netGraph(m);
  if(!man&&!(m&&m.netPub))return `<div class="empty">Vypravěč zatím síť vztahů nezveřejnil.</div>`;
  const key=(man?"st:":"pub:"+(m.netPub.at||0)+":")+CH.open+":"+G.nodes.length+":"+G.edges.length;
  if(NET.init!==key){const same=man&&NET.init&&NET.init.startsWith("st:"+CH.open+":"),keep=same?(NET.init.split(":")[2]==String(G.nodes.length)?"nudge":true):false;NET.init=key;if(!man){NET.pos={};G.nodes.forEach(n=>{if(n.x!=null)NET.pos[n.id]={x:n.x,y:n.y}})}netLayoutG(G,NET.pos,keep||!man);if(keep!=="nudge")setTimeout(netFit,0)}
  const used=new Set(G.edges.map(e=>e.type)),sel=NET.sel&&G.nodes.find(n=>n.id===NET.sel);
  const rels=sel?G.edges.filter(e=>e.a===sel.id||e.b===sel.id).map(e=>({dir:e.a===sel.id?"→":"←",o:G.nodes.find(n=>n.id===(e.a===sel.id?e.b:e.a)),e})):[];
  const pubAt=m&&m.netPub&&m.netPub.at;
  const tools=`<div class="inline btool" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"><button class="btn sm" data-act="netZoom" data-d="1.25">＋</button><button class="btn sm" data-act="netZoom" data-d="0.8">－</button><button class="btn sm" data-act="netFit">Zobrazit vše</button>
    ${man?`<button class="btn sm" data-act="netRelayout" title="Zkusí několik rozložení a vybere to s nejmenším křížením">Znovu rozložit</button><button class="btn sm${NET.mode==="draw"?" pri":""}" data-act="netDraw" title="Táhni od jednoho uzlu k druhému">✎ Kreslit vztah</button>`:""}
    <label class="netlg"><input type="checkbox" data-act="netLabels"${NET.labels?" checked":""}><span>Názvy vztahů</span></label>
    ${man?`<span style="margin-left:auto" class="inline"><button class="btn sm" data-act="netTv" title="Promítne aktuální síť na TV">📺 Na TV</button><button class="btn sm${pubAt?" pri":""}" data-act="netPubOpen">👁 ${pubAt?"Zveřejněno hráčům":"Ukázat hráčům"}</button></span>`:`<span class="small muted" style="margin-left:auto">Zveřejněno ${pubAt?new Date(pubAt).toLocaleDateString("cs"):""}</span>`}</div>
   <div class="inline" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"><span class="small muted">Typy:</span>${REL_TYPES.filter(([k])=>used.has(k)).map(([k,n,c])=>`<label class="netlg${NET.hide[k]?" off":""}"><input type="checkbox" data-act="netHide" data-k="${k}"${NET.hide[k]?"":" checked"}><span class="mdot" style="background:${c}"></span>${esc(n)}</label>`).join("")||'<span class="small muted">zatím žádné vztahy</span>'}
    ${man?`<label class="inline small" style="margin-left:auto;gap:6px">Název koterie <input type="text" id="netCotName" value="${esc((m&&m.coterie)||"")}" placeholder="Koterie" style="width:150px"></label>`:""}</div>`;
  const side=sel?`<div class="card netside"><div class="inline" style="gap:8px"><b class="grow">${esc(sel.name||"Bez jména")}</b><button class="btn sm ghost" data-act="netSel" data-id="">×</button></div>
     <p class="small muted" style="margin:2px 0 8px">${sel.kind==="coterie"?"Koterie hráčů":sel.kind==="pc"?"Hráčská postava":man?esc((n=>[n.clan,n.sect,n.faction,n.role].filter(Boolean).join(" · "))(CH.npcs.find(n=>n.id===sel.id)||{})):"NPC"}</p>
     ${rels.length?rels.map(x=>`<div class="small" style="padding:4px 0;border-bottom:1px dashed var(--line)"><span class="mdot" style="background:${RELT[x.e.type]?.c}"></span> ${x.dir==="→"?`<b>${esc(RELT[x.e.type]?.n||"")}</b> → ${esc(x.o?.name||"?")}`:`${esc(x.o?.name||"?")} → <b>${esc(RELT[x.e.type]?.n||"")}</b>`}${x.e.note?`<br><span class="muted">${esc(x.e.note)}</span>`:""}${man&&x.e.r&&(x.e.r.hist||[]).length>1?`<div class="relhist">${esc(relHistTxt(x.e.r))}</div>`:""}</div>`).join(""):'<p class="small muted">Žádné vztahy.</p>'}
     ${man&&sel.kind==="npc"?`<button class="btn sm" data-act="netEdit" data-id="${esc(sel.id)}" style="margin-top:10px">Upravit NPC</button>`:""}</div>`:"";
  return `${tools}<div class="netwrap"><div class="board netboard${man?"":" ro"}" id="netBoard"><svg id="netSvg" width="100%" height="100%"><defs>${netMarkers("ar_")}</defs>
     <g id="netPlane" transform="translate(${NET.x},${NET.y}) scale(${NET.z})">${netSvgInner(G,NET.pos,{sel:NET.sel,hide:NET.hide,labels:NET.labels,pfx:"ar_"})}<line id="netTmp" class="nettmp" x1="0" y1="0" x2="0" y2="0" style="display:none"/></g></svg></div>${side}</div>
   <p class="small muted" style="margin-top:6px">${man?(NET.mode==="draw"?"<b>Režim kreslení:</b> táhni od toho, kdo vztah má, k tomu druhému – i od Koterie nebo hráčské postavy k NPC. Šipka povede od prvního k druhému.":"Táhni plochu, kolečkem přibližuj, uzly jde přesouvat. Klik na uzel zvýrazní jeho vztahy i s názvy, klik na šipku vztah upraví.")+" Kruh = NPC (barva = sekta, přerušovaný = hráči o něm neví), čtverec = hráčská postava, šestiúhelník = Koterie.":"Klikni na postavu – zvýrazní se její vztahy. Táhni plochu, kolečkem přibližuj."}</p>
   ${man?netPopup()+netPubPopup(m):""}`}

/* nový / upravený vztah z grafu – uloží se k NPC */
function netPopup(){const P=NET.pick;if(!P)return "";let own,i=P.i,r=null,a,b;
  if(P.edit){own=CH.npcs.find(n=>n.id===P.a);r=own?.rels?.[i];if(!r)return "";const rv=!!r.rev&&!netIsNpc(r.to);a=rv?r.to:own.id;b=rv?own.id:r.to}else{a=P.a;b=P.b;if(!netIsNpc(a)&&!netIsNpc(b)){NET.pick=null;setTimeout(()=>toast("Vztah musí mít na jednom konci NPC – mezi hráči a Koterií se nekreslí."),0);return ""}}
  return `<div class="modal-bg" data-act="netPickClose"><div class="modal" data-stop="1" style="max-width:460px"><h3 style="margin:0 0 4px">${P.edit?"Upravit vztah":"Nový vztah"}</h3><p class="small muted" style="margin:0 0 12px"><b>${esc(netNodeName(a))}</b> → <b>${esc(netNodeName(b))}</b></p>
   <label class="field"><span class="label">Typ vztahu</span><select id="netPickType">${REL_TYPES.map(([k,n])=>`<option value="${k}"${(r?.type||"ally")===k?" selected":""}>${esc(n)}</option>`).join("")}</select></label>
   <label class="field" style="margin-top:8px"><span class="label">Poznámka</span><input type="text" id="netPickNote" value="${esc(r?.note||"")}" placeholder="např. zradil ho na Elysiu"></label>
   ${r&&(r.hist||[]).length?`<div class="relhist" style="margin-top:8px">Historie: ${esc(relHistTxt(r))}</div>`:""}
   <div class="inline" style="gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn pri" data-act="netPickSave">Uložit</button><button class="btn" data-act="netPickClose">Zrušit</button>${r?`<span style="margin-left:auto"><button class="btn ghost" data-act="netPickEnd">Ukončit vztah</button></span>`:""}</div></div></div>`}

/* ---- zveřejnění hráčům ---- */
function netPubPopup(m){if(!NET.pubOpen)return "";const on=!!(m&&m.netPub),O=NET.pubOpt;
  return `<div class="modal-bg" id="netPubBg"><div class="modal" style="max-width:500px"><h3 style="margin:0 0 6px">Ukázat síť vztahů hráčům</h3>
   <p class="small muted" style="margin:0 0 12px">Hodí se na velké finále. Hráči v kronice uvidí záložku „Síť vztahů“ s tím, co teď vidíš ty (podle filtrů typů). Zveřejní se snímek – další změny se ukážou, až dáš „Aktualizovat“.</p>
   <label class="inline" style="gap:8px"><input type="checkbox" id="netPubHid"${O.hid?" checked":""}> i NPC, o kterých hráči zatím nevědí (jinak jen odhalená, pod odhalenými jmény)</label>
   <label class="inline" style="gap:8px;margin-top:6px"><input type="checkbox" id="netPubNote"${O.note?" checked":""}> i poznámky u vztahů</label>
   <div class="inline" style="gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn pri" data-act="netPubGo">${on?"Aktualizovat":"Zveřejnit"}</button>${on?`<button class="btn ghost danger" data-act="netPubOff">Skrýt hráčům</button>`:""}<button class="btn" data-act="netPubClose">Zavřít</button></div></div></div>`}
function netSnapshot(o){const m=CH.d?.meta,G=netGraphST(),P=NET.pos;const keep=new Set();const nodes=[];
  G.nodes.forEach(n=>{if(n.kind==="npc"){const raw=CH.npcs.find(x=>x.id===n.id),pub=npcPubOf(raw,m);if(!pub&&!o.hid)return;const nm=o.hid?(raw.name||"Bez jména"):(pub.name||"Neznámý");const img=o.hid?raw.img:pub.img;
    nodes.push({id:n.id,name:nm,kind:"npc",col:n.col,...(img?{img}:{}),...(P[n.id]?{x:Math.round(P[n.id].x),y:Math.round(P[n.id].y)}:{})})}
   else nodes.push({id:n.id,name:n.name,kind:n.kind,col:n.col,...(P[n.id]?{x:Math.round(P[n.id].x),y:Math.round(P[n.id].y)}:{})});keep.add(n.id)});
  const ok=new Set(nodes.map(n=>n.id));
  const edges=G.edges.filter(e=>ok.has(e.a)&&ok.has(e.b)&&!NET.hide[e.type]).map(e=>({a:e.a,b:e.b,type:e.type,...(o.note&&e.note?{note:e.note}:{})}));
  return {at:Date.now(),nodes,edges}}
async function netPublish(){const o={hid:!!document.getElementById("netPubHid")?.checked,note:!!document.getElementById("netPubNote")?.checked};NET.pubOpt=o;const snap=netSnapshot(o);
  try{await cloud.db.doc("chronicles/"+CH.open).set({netPub:snap},{merge:true});if(CH.d&&CH.d.meta)CH.d.meta.netPub=snap;NET.pubOpen=false;render();toast("Síť vztahů je zveřejněná hráčům")}catch(e){toast("Zveřejnění se nepovedlo.")}}
async function netUnpublish(){try{await cloud.db.doc("chronicles/"+CH.open).set({netPub:null},{merge:true});if(CH.d&&CH.d.meta)CH.d.meta.netPub=null;NET.pubOpen=false;render();toast("Síť je hráčům zase skrytá")}catch(e){toast("Nepovedlo se.")}}
NET.pubOpt=NET.pubOpt||{hid:true,note:false};

/* ---- TV ---- */
async function netToTv(){const snap=netSnapshot({hid:true,note:false});try{await tvSet({kind:"net",g:snap});toast("Síť vztahů je na TV")}catch(e){toast("Promítnutí se nepovedlo.")}}
function tvNet(s){const st=document.getElementById("tvStage");if(!st)return;TVS.shown=true;tvStatus("");
  if(TVS.cur){const old=st.querySelector(".tvitem");if(old){old.classList.add("tvout");setTimeout(()=>old.remove(),1200)}TVS.cur=null}
  const G={nodes:(s.g?.nodes||[]),edges:(s.g?.edges||[]).map((e,i)=>({...e,i}))},P={};G.nodes.forEach(n=>{if(n.x!=null)P[n.id]={x:n.x,y:n.y}});netLayoutG(G,P,true);
  const ps=Object.values(P);if(!ps.length)return;const x0=Math.min(...ps.map(p=>p.x))-90,x1=Math.max(...ps.map(p=>p.x))+90,y0=Math.min(...ps.map(p=>p.y))-60,y1=Math.max(...ps.map(p=>p.y))+80;
  let w=document.getElementById("tvNetWrap");const h=`<svg viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet"><defs>${netMarkers("tvar_")}</defs>${netSvgInner(G,P,{pfx:"tvar_"})}</svg>`;
  if(!w){w=document.createElement("div");w.id="tvNetWrap";w.className="tvnet tvin";st.appendChild(w)}w.innerHTML=h}
function tvNetOff(){const w=document.getElementById("tvNetWrap");if(w){w.classList.add("tvout");w.id="";setTimeout(()=>w.remove(),1200)}}
if(typeof tvShow==="function"){const _ts=tvShow;tvShow=function(s){if(s&&s.kind==="net"){if(typeof tvMapOff==="function")tvMapOff();if(typeof tvBoardOff==="function")tvBoardOff();tvNet(s);return}tvNetOff();return _ts(s)}}

/* ---- editor vztahů u NPC: i hráčské postavy a Koterie, s volbou směru ---- */
function relEditor(E){const npcs=CH.npcs.filter(n=>n.id!==E.id).sort(npcSort),pcs=netPCs(),cot=netCotName();
  const inc=CH.npcs.filter(n=>n.id!==E.id&&(n.rels||[]).some(r=>r.to===E.id));const any=npcs.length||pcs.length||true;
  const opts=r=>`<optgroup label="Koterie"><option value="${NET_COT}"${r.to===NET_COT?" selected":""}>${esc(cot)}</option></optgroup>${pcs.length?`<optgroup label="Hráčské postavy">${pcs.map(p=>`<option value="${esc(p.id)}"${r.to===p.id?" selected":""}>${esc(p.name)}</option>`).join("")}</optgroup>`:""}${npcs.length?`<optgroup label="NPC">${npcs.map(n=>`<option value="${esc(n.id)}"${r.to===n.id?" selected":""}>${esc(n.name||"Bez jména")}</option>`).join("")}</optgroup>`:""}`;
  return `<details class="card" id="npcRelD" style="margin-top:12px"${(E.rels||[]).length?" open":""}><summary style="cursor:pointer"><b>Vztahy</b> <span class="small muted">– jen pro Vypravěče (${(E.rels||[]).length})</span></summary>
   ${(E.rels||[]).map((r,i)=>{const np=!netIsNpc(r.to);return `<div class="inline relrow" style="gap:6px;margin-top:8px;flex-wrap:wrap"><span class="mdot" style="background:${RELT[r.type]?.c||"#999"}"></span>
     ${np?`<select data-rel="rev" data-i="${i}" id="rel_d${i}" title="Směr vztahu"><option value=""${r.rev?"":" selected"}>${esc(E.name||"NPC")} →</option><option value="1"${r.rev?" selected":""}>${esc(E.name||"NPC")} ←</option></select>`:""}
     <select data-rel="type" data-i="${i}" id="rel_t${i}">${REL_TYPES.map(([k,n])=>`<option value="${k}"${r.type===k?" selected":""}>${esc(n)}</option>`).join("")}</select><span>${np&&r.rev?"←":"→"}</span>
     <select data-rel="to" data-i="${i}" id="rel_to${i}">${opts(r)}</select>
     <input type="text" data-rel="note" data-i="${i}" id="rel_n${i}" value="${esc(r.note||"")}" placeholder="poznámka" style="flex:1;min-width:140px"><button class="btn sm ghost" data-act="relDel" data-i="${i}" title="Ukončit vztah (zůstane v archivu)">×</button></div>
     ${(r.hist||[]).length?`<div class="relhist">${esc(relHistTxt(r))}</div>`:""}`}).join("")}
   ${any?`<button class="btn sm" data-act="relAdd" style="margin-top:8px">+ Přidat vztah</button>`:""}
   ${(E.relEnded||[]).length?`<details style="margin-top:10px"><summary class="small" style="cursor:pointer">Ukončené vztahy (${E.relEnded.length})</summary>${E.relEnded.map((r,i)=>`<div class="small" style="margin-top:6px"><span class="mdot" style="background:${RELT[r.type]?.c||"#999"};opacity:.5"></span> <s>${esc(RELT[r.type]?.n||"Jiné")} ${r.rev?"←":"→"} ${esc(netNodeName(r.to))}</s>${r.note?` – ${esc(r.note)}`:""} <button class="btn sm ghost" data-act="relRestore" data-i="${i}">obnovit</button><div class="relhist">${esc(relHistTxt(r))}</div></div>`).join("")}</details>`:""}
   ${inc.length?`<p class="small muted" style="margin:10px 0 0">Vztahy od ostatních: ${inc.map(n=>(n.rels||[]).filter(r=>r.to===E.id).map(r=>`${esc(n.name||"?")} (${esc(RELT[r.type]?.n||"Jiné")})`).join(", ")).join(", ")}</p>`:""}
   <p class="small muted" style="margin:8px 0 0">Vztah může vést i k hráčské postavě nebo ke Koterii – u nich vybereš směr šipky (→ NPC má vztah k nim, ← oni mají vztah k NPC).</p></details>`}
document.addEventListener("input",e=>{const t=e.target;if(!t.dataset||t.dataset.rel!=="rev"||!NPCED.data)return;const r=(NPCED.data.rels||[])[+t.dataset.i];if(!r)return;if(t.value)r.rev=true;else delete r.rev;npcTouch();setTimeout(render,0)},true);
document.addEventListener("change",e=>{const t=e.target;if(t.id==="netCotName"){const v=t.value.trim().slice(0,40);if(CH.d&&CH.d.meta)CH.d.meta.coterie=v;cloud.db.doc("chronicles/"+CH.open).set({coterie:v},{merge:true}).catch(()=>toast("Název se nepodařilo uložit."));render()}});

Object.assign(A,{
  relAdd:()=>{const E=NPCED.data;if(!E)return;E.rels=E.rels||[];const o=CH.npcs.find(n=>n.id!==E.id);const to=o?o.id:NET_COT;const r={to,type:"ally",note:""};relLog(r,null,"ally");E.rels.push(r);npcSaveNow().then(render)},
  netLabels:t=>{NET.labels=!!t.checked;render()},
  netRelayout:()=>{NET.pos={};netLayout();render();setTimeout(netFit,0)},
  netPickSave:async()=>{const P=NET.pick;if(!P)return;const type=document.getElementById("netPickType").value,note=document.getElementById("netPickNote").value.trim();let own,r;
    if(P.edit){own=clone(CH.npcs.find(n=>n.id===P.a));r=own?.rels?.[P.i];if(!r)return;if(r.type!==type)relLog(r,r.type,type);r.type=type;r.note=note}
    else{if(netIsNpc(P.a)){own=clone(CH.npcs.find(n=>n.id===P.a));r={to:P.b,type,note}}else if(netIsNpc(P.b)){own=clone(CH.npcs.find(n=>n.id===P.b));r={to:P.a,type,note,rev:true}}else{toast("Vztah musí mít na jednom konci NPC.");NET.pick=null;render();return}
      if(!own)return;own.rels=own.rels||[];relLog(r,null,type);own.rels.push(r)}
    NET.pick=null;await relSave(own);render();toast(P.edit?"Vztah upraven":"Vztah přidán")},
  netPubOpen:()=>{NET.pubOpen=true;render()},netPubClose:()=>{NET.pubOpen=false;render()},
  netPubGo:()=>netPublish(),netPubOff:()=>netUnpublish(),netTv:()=>netToTv()
});
document.addEventListener("click",e=>{if(e.target.id==="netPubBg"){NET.pubOpen=false;render()}});
