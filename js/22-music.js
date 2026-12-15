/* ================= Hudba – přehrávač pro Vypravěče ================= */
/* Hraje na PC, kde ho Vypravěč pustí. Přehrávač žije mimo #view, takže hraje dál při přepínání záložek.
   Aplikace si pamatuje jen odkazy (Drive / MP3 / YouTube) – soubory zůstávají u tebe na Drivu. */
const MUS={cur:null,playing:false,el:null,yt:null,ytReady:false,ytWant:null,kind:null,err:"",srcTry:0,fadeT:null,edit:null,grp:"",dur:{},ytTimer:null};
function musData(){if(!S.music||typeof S.music!=="object")S.music={tracks:[],vol:70,mode:"one",shuffle:false};const m=S.music;m.tracks=m.tracks||[];if(m.vol==null)m.vol=70;m.mode=m.mode||"one";return m}
function musOnTab(){return UI.tab==="music"||(UI.tab==="chron"&&UI.chTab==="music")}
function musSave(){S.music=musData();touch("music")}
function musSynced(){musBar();if(musOnTab())render()}
const musTrack=id=>musData().tracks.find(t=>t.id===id)||(MUS.shared||[]).find(t=>t.id===id);

/* ---------- rozpoznání odkazů ---------- */
function musParse(u){u=String(u||"").trim();if(!u)return null;
  let m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);if(m)return {kind:"yt",id:m[1]};
  m=u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]{20,})/)||u.match(/drive\.usercontent\.google\.com\/.*[?&]id=([\w-]{20,})/);if(m)return {kind:"drive",id:m[1]};
  if(/^https?:\/\//i.test(u))return {kind:"url",url:u};return null}
const MUS_SRC={yt:"YouTube",drive:"Drive",url:"Odkaz"};
const MUSCFG={driveKey:"",loaded:false};
async function musCfgLoad(){if(MUSCFG.loaded||typeof WEB==="undefined"||!WEB.fs)return;MUSCFG.loaded=true;try{const d=await WEB.fs.doc("config/media").get();MUSCFG.driveKey=d.exists?String(d.data().driveKey||"").trim():""}catch(e){}}
/* Disk: nejspolehlivější je Google Drive API (vlastní klíč z Administrace, jinak zkusí klíč Firebase), pak staré přímé odkazy */
function musDriveApi(id){const ks=[...new Set([MUSCFG.driveKey,(typeof FIREBASE_CONFIG!=="undefined"&&FIREBASE_CONFIG.apiKey)||""].filter(Boolean))];return ks.map(k=>`https://www.googleapis.com/drive/v3/files/${id}?alt=media&key=${encodeURIComponent(k)}`)}
function musSrcs(p){if(p.kind==="drive")return [...musDriveApi(p.id),`https://drive.usercontent.google.com/download?id=${p.id}&export=download`,`https://drive.google.com/uc?export=download&id=${p.id}`,`https://docs.google.com/uc?export=open&id=${p.id}`];return [p.url]}
const musTime=s=>!isFinite(s)||s<0?"–:––":`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;

/* ---------- audio prvek (mimo #view) ---------- */
function musEl(){if(MUS.el)return MUS.el;const a=new Audio();a.preload="auto";a.id="musAudio";MUS.el=a;
  a.addEventListener("timeupdate",musTick);a.addEventListener("loadedmetadata",()=>{if(MUS.cur&&isFinite(a.duration)){MUS.dur[MUS.cur]=a.duration}musTick()});
  a.addEventListener("ended",musEnded);
  a.addEventListener("error",()=>{if(MUS.kind!=="audio"||!MUS.cur)return;const p=musParse(musTrack(MUS.cur)?.url),srcs=p?musSrcs(p):[];
    if(MUS.srcTry+1<srcs.length){MUS.srcTry++;a.src=srcs[MUS.srcTry];a.play().catch(()=>{});return}
    if(p&&p.kind==="drive"){musDriveFrame(p.id);return}
    musFail(p&&p.kind==="drive"?"Drive soubor nejde přehrát. Zkontroluj sdílení „Kdokoli s odkazem“. U větších souborů Drive někdy přehrávání odmítne, pak pomůže YouTube nebo menší MP3.":"Odkaz nejde přehrát. Musí vést přímo na zvukový soubor (MP3, OGG…).")});
  a.addEventListener("playing",()=>{MUS.err="";MUS.playing=true;musBar()});a.addEventListener("pause",()=>{if(MUS.kind==="audio"){MUS.playing=false;musBar()}});
  document.body.appendChild(a);return a}
function musFail(msg){MUS.err=msg;MUS.playing=false;musBar();if(musOnTab())render();try{toast(msg)}catch(e){}}

/* ---------- YouTube (záloha pro Drive) ---------- */
function musYtLoad(){if(window.YT&&YT.Player)return Promise.resolve();if(MUS.ytP)return MUS.ytP;
  MUS.ytP=new Promise((res,rej)=>{const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev&&prev();res()};const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";s.onerror=()=>{MUS.ytP=null;rej()};document.head.appendChild(s);setTimeout(()=>rej(new Error("timeout")),12000)});return MUS.ytP}
async function musYt(vid,vol){
  try{await musYtLoad()}catch(e){musFail("YouTube se nepodařilo načíst (blokuje ho síť nebo rozšíření prohlížeče).");return}
  if(!MUS.yt){const box=document.getElementById("musYt");if(!box)return;const d=document.createElement("div");d.id="musYtP";box.appendChild(d);
    MUS.yt=new YT.Player("musYtP",{width:"112",height:"63",videoId:vid,playerVars:{autoplay:1,controls:0,disablekb:1,modestbranding:1,playsinline:1,rel:0},
      events:{onReady:e=>{MUS.ytReady=true;e.target.setVolume(musVol());if(MUS.ytWant){e.target.loadVideoById(MUS.ytWant);MUS.ytWant=null}else e.target.playVideo()},
        onStateChange:e=>{if(e.data===1){MUS.playing=true;MUS.err="";const d=e.target.getDuration();if(d)MUS.dur[MUS.cur]=d;musBar()}else if(e.data===2){MUS.playing=false;musBar()}else if(e.data===0)musEnded()},
        onError:e=>musFail(e.data===101||e.data===150?"Toto video nejde přehrát mimo YouTube (zakázané vložení).":"YouTube video nejde přehrát.")}});
  }else if(MUS.ytReady){MUS.yt.setVolume(vol);MUS.yt.loadVideoById(vid)}else MUS.ytWant=vid;
  clearInterval(MUS.ytTimer);MUS.ytTimer=setInterval(musTick,500)}

/* ---------- ovládání ---------- */
function musVol(){return Math.max(0,Math.min(100,+musData().vol||0))}
function musSetVolRaw(v){if(MUS.kind==="audio"&&MUS.el)MUS.el.volume=v/100;else if(MUS.kind==="yt"&&MUS.yt&&MUS.ytReady)MUS.yt.setVolume(v)}
function musFade(from,to,ms,done){clearInterval(MUS.fadeT);const t0=performance.now();musSetVolRaw(from);
  MUS.fadeT=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/ms);musSetVolRaw(from+(to-from)*k);if(k>=1){clearInterval(MUS.fadeT);MUS.fadeT=null;done&&done()}},40)}
function musHalt(){musFrameOff();clearInterval(MUS.fadeT);clearInterval(MUS.ytTimer);if(MUS.el){MUS.el.pause();MUS.el.removeAttribute("src");MUS.el.load()}if(MUS.yt&&MUS.ytReady)try{MUS.yt.stopVideo()}catch(e){}MUS.playing=false}
function musPlay(id){const t=musTrack(id);if(!t)return;if(!MUSCFG.loaded){musCfgLoad().then(()=>musPlay(id));return}const p=musParse(t.url);if(!p){musFail(`„${t.name}“ nemá platný odkaz.`);return}
  const start=()=>{musHalt();MUS.cur=id;MUS.err="";MUS.srcTry=0;const v=musVol();
    if(p.kind==="yt"){MUS.kind="yt";if(MUS.el)MUS.el.pause();musYt(p.id,0).then(()=>{if(MUS.ytReady)musFade(0,v,1200)})}
    else{MUS.kind="audio";const a=musEl();a.loop=false;a.src=musSrcs(p)[0];a.volume=0;a.play().then(()=>musFade(0,musVol(),1200)).catch(e=>{if(e&&e.name==="NotAllowedError")musFail("Prohlížeč zablokoval spuštění zvuku – klikni znovu na ▶.")})}
    musMedia(t);musBar();if(musOnTab())musListRefresh()};
  if(MUS.playing&&MUS.cur)musFade(musVol(),0,600,start);else start()}
function musToggle(){if(!MUS.cur){const t=musQueue()[0];if(t)musPlay(t.id);return}
  if(MUS.playing){musFade(musVol(),0,500,()=>{if(MUS.kind==="audio")MUS.el.pause();else if(MUS.yt&&MUS.ytReady)MUS.yt.pauseVideo();MUS.playing=false;musBar()})}
  else{const v=musVol();if(MUS.kind==="audio"){if(!MUS.el.src){musPlay(MUS.cur);return}MUS.el.volume=0;MUS.el.play().then(()=>musFade(0,v,700)).catch(()=>{})}else if(MUS.yt&&MUS.ytReady){MUS.yt.setVolume(0);MUS.yt.playVideo();musFade(0,v,700)}}}
function musStop(){const fin=()=>{musHalt();MUS.cur=null;MUS.kind=null;musBar();if(musOnTab())musListRefresh()};if(MUS.playing)musFade(musVol(),0,700,fin);else fin()}
function musQueue(){const m=musData();return MUS.grp?m.tracks.filter(t=>(t.grp||"")===MUS.grp):m.tracks}
function musStep(d){const q=musQueue();if(!q.length)return;const m=musData();let i=q.findIndex(t=>t.id===MUS.cur);
  if(m.shuffle&&q.length>1){let j;do{j=Math.floor(Math.random()*q.length)}while(j===i);i=j}else i=i<0?0:(i+d+q.length)%q.length;musPlay(q[i].id)}
function musEnded(){const m=musData();
  if(m.mode==="one"){if(MUS.kind==="audio"){MUS.el.currentTime=0;MUS.el.play().catch(()=>{})}else if(MUS.yt){MUS.yt.seekTo(0);MUS.yt.playVideo()}return}
  const q=musQueue(),i=q.findIndex(t=>t.id===MUS.cur);
  if(m.mode==="list"||m.shuffle)musStep(1);else if(m.mode==="next"&&i>=0&&i<q.length-1)musPlay(q[i+1].id);else{MUS.playing=false;musBar()}}
function musSeek(frac){if(MUS.kind==="audio"&&MUS.el&&isFinite(MUS.el.duration))MUS.el.currentTime=MUS.el.duration*frac;else if(MUS.kind==="yt"&&MUS.yt&&MUS.ytReady)MUS.yt.seekTo(MUS.yt.getDuration()*frac,true)}
function musPos(){if(MUS.kind==="audio"&&MUS.el)return [MUS.el.currentTime||0,MUS.el.duration];if(MUS.kind==="yt"&&MUS.yt&&MUS.ytReady)try{return [MUS.yt.getCurrentTime(),MUS.yt.getDuration()]}catch(e){}return [0,NaN]}
function musMedia(t){if(!("mediaSession" in navigator))return;try{navigator.mediaSession.metadata=new MediaMetadata({title:t.name,artist:t.grp||"Kronika krve",album:"Kronika krve"});
  [["play",()=>!MUS.playing&&musToggle()],["pause",()=>MUS.playing&&musToggle()],["nexttrack",()=>musStep(1)],["previoustrack",()=>musStep(-1)],["stop",musStop]].forEach(([a,f])=>navigator.mediaSession.setActionHandler(a,f))}catch(e){}}

/* ---------- plovoucí lišta ---------- */
const MODES=[["one","🔂 skladba","Opakovat pořád tuto skladbu"],["list","🔁 seznam","Opakovat celý seznam dokola"],["next","↪ seznam 1×","Přehrát seznam jednou a skončit"],["off","1× skladba","Přehrát jen tuto skladbu jednou"]];
function musBar(){if(typeof TVMODE!=="undefined"&&TVMODE)return;let b=document.getElementById("musBar");
  if(!b){b=document.createElement("div");b.id="musBar";b.setAttribute("role","region");b.setAttribute("aria-label","Přehrávač hudby");document.body.appendChild(b);
    b.innerHTML=`<div id="musYt" class="musyt"></div><div class="musinfo"><div class="musname" id="musName"></div><div class="musprog"><span id="musT0">0:00</span><input type="range" id="musSeek" min="0" max="1000" value="0" aria-label="Pozice"><span id="musT1">–:––</span></div></div>
     <div class="musctl"><button class="mb" data-act="musPrev" title="Předchozí">⏮</button><button class="mb big" data-act="musToggle" id="musPP" title="Přehrát / pauza">▶</button><button class="mb" data-act="musNext" title="Další">⏭</button><button class="mb" data-act="musStop" title="Zastavit">⏹</button>
     <button class="mb mbmode" data-act="musMode" id="musMode"></button><button class="mb" data-act="musShuf" id="musShuf" title="Náhodně">🔀</button>
     <input type="range" id="musVolR" min="0" max="100" aria-label="Hlasitost" title="Hlasitost"><button class="mb" data-act="musOpen" title="Seznam skladeb">☰</button><button class="mb" data-act="musMin" title="Zmenšit">–</button></div>`;
    b.querySelector("#musSeek").addEventListener("input",e=>{MUS.seeking=true;const [,d]=musPos();document.getElementById("musT0").textContent=musTime(d*e.target.value/1000)});
    b.querySelector("#musSeek").addEventListener("change",e=>{MUS.seeking=false;musSeek(e.target.value/1000)});
    b.querySelector("#musVolR").addEventListener("input",e=>{musData().vol=+e.target.value;if(!MUS.fadeT)musSetVolRaw(+e.target.value)});
    b.querySelector("#musVolR").addEventListener("change",()=>musSave())}
  const t=musTrack(MUS.cur),m=musData();b.hidden=!t;if(!t)return;
  b.classList.toggle("min",!!MUS.min);b.classList.toggle("err",!!MUS.err);b.classList.toggle("on",MUS.playing);
  document.getElementById("musName").innerHTML=`${MUS.playing?'<span class="eq"><i></i><i></i><i></i></span>':""}${esc(t.name)}${t.grp?` <span class="muted">· ${esc(t.grp)}</span>`:""}${MUS.err?`<span class="muserr">${esc(MUS.err)}</span>`:""}`;
  document.getElementById("musPP").textContent=MUS.playing?"⏸":"▶";
  const md=MODES.find(x=>x[0]===m.mode)||MODES[0];const mb=document.getElementById("musMode");mb.textContent=md[1];mb.title="Opakování: "+md[2]+" – klikni pro změnu";mb.setAttribute("aria-label","Opakování: "+md[2]);mb.dataset.m=md[0];
  const sh=document.getElementById("musShuf");sh.setAttribute("aria-pressed",String(!!m.shuffle));
  const vr=document.getElementById("musVolR");if(document.activeElement!==vr)vr.value=musVol();
  document.getElementById("musYt").hidden=MUS.kind!=="yt";musTick()}
function musTick(){if(MUS.seeking)return;const [c,d]=musPos(),s=document.getElementById("musSeek");if(!s)return;s.value=isFinite(d)&&d>0?Math.round(c/d*1000):0;
  document.getElementById("musT0").textContent=musTime(c);document.getElementById("musT1").textContent=musTime(d);
  if(musOnTab()){const r=document.querySelector(`.mrow[data-id="${MUS.cur}"] .mdur`);if(r&&isFinite(d))r.textContent=musTime(d)}}

/* ---------- záložka Hudba ---------- */
function musRow(t,i,n){const p=musParse(t.url),on=t.id===MUS.cur,E=MUS.edit===t.id;
  if(E)return `<div class="mrow edit" data-id="${t.id}"><input type="text" id="me_name" value="${esc(t.name)}" placeholder="Název" aria-label="Název"><input type="text" id="me_url" value="${esc(t.url)}" placeholder="Odkaz" aria-label="Odkaz"><input type="text" id="me_grp" value="${esc(t.grp||"")}" placeholder="Skupina" list="musGrps" aria-label="Skupina"><button class="btn sm pri" data-act="musEditSave" data-id="${t.id}">Uložit</button><button class="btn sm ghost" data-act="musEditCancel">Zrušit</button></div>`;
  return `<div class="mrow${on?" cur":""}${on&&MUS.playing?" on":""}" data-id="${t.id}"><button class="mplay" data-act="${on?"musToggle":"musPlayId"}" data-id="${t.id}" title="${on&&MUS.playing?"Pauza":"Přehrát"}">${on&&MUS.playing?"⏸":"▶"}</button>
   <div class="mmain"><div class="mt">${esc(t.name)}</div><div class="small muted">${p?`<span class="chip">${MUS_SRC[p.kind]}</span>`:`<span class="chip warn">neplatný odkaz</span>`}${t.grp?` <span class="chip">${esc(t.grp)}</span>`:""}</div></div>
   <span class="mdur mono small muted">${MUS.dur[t.id]?musTime(MUS.dur[t.id]):""}</span>
   <div class="mtools"><button class="btn sm ghost" data-act="musMove" data-id="${t.id}" data-d="-1" ${i===0?"disabled":""} title="Nahoru">↑</button><button class="btn sm ghost" data-act="musMove" data-id="${t.id}" data-d="1" ${i===n-1?"disabled":""} title="Dolů">↓</button><button class="btn sm ghost${t.shared?" on":""}" data-act="musShare" data-id="${t.id}" title="${t.shared?"Sdíleno s ostatními Vypravěči – klikni pro zrušení":"Nabídnout skladbu ostatním Vypravěčům"}">${t.shared?"✓ Sdíleno":"🔗 Sdílet"}</button><button class="btn sm ghost" data-act="musEdit" data-id="${t.id}">Upravit</button><button class="btn sm ghost danger" data-act="musDel" data-id="${t.id}" title="Smazat">✕</button></div></div>`}
function musListHtml(){const q=musQueue();return q.length?q.map((t,i)=>musRow(t,i,q.length)).join(""):`<div class="empty">${musData().tracks.length?"V této skupině nic není.":"Zatím žádná hudba. Přidej první skladbu nahoře."}</div>`}
function musListRefresh(){const l=document.getElementById("musList");if(l)l.innerHTML=musListHtml()}
function vMusic(inCh){const m=musData(),grps=[...new Set(m.tracks.map(t=>t.grp).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"cs"));if(MUS.grp&&!grps.includes(MUS.grp))MUS.grp="";
  const hd=inCh?`<p class="small muted" style="margin:0 0 10px">Hraje na tomhle počítači a nepřestane, když přepneš záložku nebo odejdeš z kroniky. Seznam skladeb je tvůj – stejný ve všech kronikách, které vedeš.</p>`:`<div class="sec-h"><h2>${T("Music","Hudba")}</h2></div>`;
  return `${inCh?"<div>":'<section class="sec">'}${hd}
  <div class="card mus-add"><div class="grid g3"><label class="field"><span class="label">Název</span><input type="text" id="mu_name" placeholder="např. Elysium – smyčcový ambient"></label>
   <label class="field"><span class="label">Odkaz</span><input type="text" id="mu_url" placeholder="Drive, YouTube nebo přímý odkaz na MP3"></label>
   <label class="field"><span class="label">Skupina <span class="muted small">(nepovinné)</span></span><input type="text" id="mu_grp" list="musGrps" placeholder="např. Boj, Elysium, Napětí"></label></div>
   <datalist id="musGrps">${grps.map(g=>`<option value="${esc(g)}">`).join("")}</datalist>
   <div class="inline" style="margin-top:10px;flex-wrap:wrap;gap:8px"><button class="btn pri" data-act="musAdd">+ Přidat skladbu</button><button class="btn ghost" data-act="musBulk">${UI.musBulk?"Skrýt hromadné vložení":"Vložit víc najednou…"}</button><span class="small muted">Soubor na Drivu musí mít sdílení „Kdokoli s odkazem“.</span></div>
   ${UI.musBulk?`<label class="field" style="margin-top:10px"><span class="label">Jedna skladba na řádek: <span class="mono">Název | odkaz | skupina</span> (stačí i jen odkaz)</span><textarea id="mu_bulk" rows="6" placeholder="Elysium | https://drive.google.com/file/d/…/view | Elysium\nhttps://youtu.be/…"></textarea></label><button class="btn" data-act="musBulkAdd">Přidat vše</button>`:""}</div>
  ${MUS.err?`<div class="card warnbox">${esc(MUS.err)}</div>`:""}
  <div class="pills" style="margin:14px 0 8px"><button class="pill" data-act="musGrp" data-g="" aria-pressed="${!MUS.grp}">Vše <span class="muted small">${m.tracks.length}</span></button>${grps.map(g=>`<button class="pill" data-act="musGrp" data-g="${esc(g)}" aria-pressed="${MUS.grp===g}">${esc(g)} <span class="muted small">${m.tracks.filter(t=>t.grp===g).length}</span></button>`).join("")}</div>
  <p class="small muted">${MUS.grp?`Smyčka seznamu a „Další“ teď běží jen ve skupině <strong>${esc(MUS.grp)}</strong>.`:"Smyčka seznamu a „Další“ běží přes celý seznam. Výběrem skupiny je omezíš jen na ni."}</p>
  <div class="mlist" id="musList">${musListHtml()}</div>${musSharedHtml()}${inCh?"</div>":"</section>"}`}

function musAddOne(name,url,grp){const p=musParse(url);if(!p)return false;const m=musData();m.tracks.push({id:uid(),name:(name||"").trim()||`Skladba ${m.tracks.length+1}`,url:url.trim(),grp:(grp||"").trim()});return true}
Object.assign(A,{
  musAdd:()=>{const v=id=>document.getElementById(id)?.value||"";if(!musAddOne(v("mu_name"),v("mu_url"),v("mu_grp"))){toast("Vlož platný odkaz (Drive, YouTube nebo https://…mp3).");return}musSave();render()},
  musBulk:()=>{UI.musBulk=!UI.musBulk;render()},
  musBulkAdd:()=>{const ls=(document.getElementById("mu_bulk")?.value||"").split("\n").map(l=>l.trim()).filter(Boolean);let ok=0,bad=0;
    ls.forEach(l=>{const parts=l.split("|").map(x=>x.trim());const ui=parts.findIndex(x=>musParse(x));if(ui<0){bad++;return}const rest=parts.filter((_,i)=>i!==ui);if(musAddOne(rest[0]||"",parts[ui],rest[1]||""))ok++;else bad++});
    if(ok){UI.musBulk=false;musSave();render()}toast(`Přidáno ${ok}${bad?`, ${bad} řádků bez platného odkazu`:""}.`)},
  musPlayId:t=>musPlay(t.dataset.id),musToggle:()=>{musToggle();setTimeout(musListRefresh,700)},musNext:()=>musStep(1),musPrev:()=>musStep(-1),musStop:()=>musStop(),
  musMode:()=>{const m=musData(),i=MODES.findIndex(x=>x[0]===m.mode);m.mode=MODES[(i+1)%MODES.length][0];musSave();musBar();toast(MODES.find(x=>x[0]===m.mode)[2])},
  musShuf:()=>{const m=musData();m.shuffle=!m.shuffle;musSave();musBar();toast(m.shuffle?"Náhodné pořadí zapnuto":"Náhodné pořadí vypnuto")},
  musOpen:()=>{const mine=(CH.list||[]).filter(m=>chCanManage(m)),last=(()=>{try{return localStorage.getItem(LKEY+"-lastch")}catch(e){return null}})();const id=CH.open||(mine.some(m=>m.id===last)?last:mine[0]?.id);UI.chTab="music";if(id&&CH.open!==id&&typeof chOpen==="function")chOpen(id);A.tab({dataset:{tab:"chron"}})},musMin:()=>{MUS.min=!MUS.min;musBar()},
  musGrp:t=>{MUS.grp=t.dataset.g;render()},
  musEdit:t=>{MUS.edit=t.dataset.id;musListRefresh()},musEditCancel:()=>{MUS.edit=null;musListRefresh()},
  musEditSave:t=>{const x=musTrack(t.dataset.id);if(!x)return;const u=document.getElementById("me_url").value.trim();if(!musParse(u)){toast("Neplatný odkaz.");return}
    x.name=document.getElementById("me_name").value.trim()||x.name;x.grp=document.getElementById("me_grp").value.trim();const ch=x.url!==u;x.url=u;MUS.edit=null;musSave();render();musBar();if(ch&&MUS.cur===x.id&&MUS.playing)musPlay(x.id)},
  musMove:t=>{const m=musData(),q=musQueue(),i=q.findIndex(x=>x.id===t.dataset.id),j=i+(+t.dataset.d);if(i<0||j<0||j>=q.length)return;
    const a=m.tracks.indexOf(q[i]),b=m.tracks.indexOf(q[j]);[m.tracks[a],m.tracks[b]]=[m.tracks[b],m.tracks[a]];musSave();musListRefresh()},
  musDel:t=>{const id=t.dataset.id;if(UI.confirm!=="mus:"+id){UI.confirm="mus:"+id;toast("Klikni na ✕ znovu pro smazání.");setTimeout(()=>{if(UI.confirm==="mus:"+id)UI.confirm=null},3000);return}
    UI.confirm=null;if(MUS.cur===id)musStop();const m=musData();m.tracks=m.tracks.filter(x=>x.id!==id);musSave();render()}
});
document.addEventListener("keydown",e=>{if(e.target.id==="mu_url"&&e.key==="Enter")A.musAdd()});
window.addEventListener("beforeunload",e=>{if(MUS.playing){e.preventDefault();e.returnValue=""}});

/* ---------- sdílená hudba mezi Vypravěči ----------
   Kolekce musicShared: {owner, ownerName, name, url, grp, at}. Sdílí se jen odkaz – soubor zůstává na Disku majitele
   (musí mít sdílení „Kdokoli s odkazem“). Ostatní si skladbu můžou rovnou pustit nebo přidat do svého seznamu. */
const musUid=()=>(typeof WEB!=="undefined"&&WEB.user&&WEB.user.uid)||null;
const musSid=t=>`${musUid()}_${t.id}`;
function musSharedDoc(t){const u=WEB.user;return {owner:u.uid,ownerName:u.displayName||(u.email||"").split("@")[0]||"Vypravěč",name:t.name,url:t.url,grp:t.grp||"",at:Date.now()}}
async function musLoadShared(force){if(!musUid()){MUS.shared=[];return}if(MUS.sharedLoading||(MUS.shared&&!force))return;MUS.sharedLoading=true;
  try{const q=await WEB.fs.collection("musicShared").get();MUS.shared=q.docs.map(d=>({id:"s:"+d.id,sid:d.id,...d.data()})).filter(x=>x.url)}catch(e){MUS.shared=[];MUS.sharedErr=e.code||e.message}
  MUS.sharedLoading=false;if(musOnTab())render()}
async function musShareOne(t,on){if(!musUid())throw new Error("offline");const ref=WEB.fs.doc("musicShared/"+musSid(t));if(on)await ref.set(musSharedDoc(t));else await ref.delete();t.shared=!!on;if(!on)delete t.shared}
function musSharedHtml(){if(!musUid())return `<p class="small muted" style="margin-top:20px">Sdílená hudba ostatních Vypravěčů je dostupná po přihlášení.</p>`;
  if(MUS.shared==null){setTimeout(()=>musLoadShared(),0);return `<div class="mshared"><div class="nst-h">Sdílená hudba</div><p class="small muted">Načítám…</p></div>`}
  const me=musUid(),mine=new Set(musData().tracks.map(t=>t.url.trim())),q=wNorm(UI.musSq||"");
  const xs=MUS.shared.filter(x=>x.owner!==me).filter(x=>!q||wNorm([x.name,x.grp,x.ownerName].join(" ")).includes(q)).sort((a,b)=>(a.grp||"~").localeCompare(b.grp||"~","cs")||a.name.localeCompare(b.name,"cs"));
  let last=null;const rows=xs.map(x=>{const on=x.id===MUS.cur,have=mine.has((x.url||"").trim()),p=musParse(x.url);const g=(x.grp||"Bez skupiny")!==last?`<div class="mgrp">${esc(x.grp||"Bez skupiny")}</div>`:"";last=x.grp||"Bez skupiny";
    return g+`<div class="mrow${on?" cur":""}${on&&MUS.playing?" on":""}"><button class="mplay" data-act="${on?"musToggle":"musPlayId"}" data-id="${esc(x.id)}" title="Přehrát">${on&&MUS.playing?"⏸":"▶"}</button>
     <div class="mmain"><div class="mt">${esc(x.name)}</div><div class="small muted">${p?`<span class="chip">${MUS_SRC[p.kind]}</span>`:""} sdílí ${esc(x.ownerName||"Vypravěč")}</div></div>
     <div class="mtools">${have?`<span class="small muted">✓ máš v seznamu</span>`:`<button class="btn sm" data-act="musTake" data-id="${esc(x.id)}">+ Do mého seznamu</button>`}</div></div>`}).join("");
  return `<div class="mshared"><div class="inline" style="gap:10px;flex-wrap:wrap;align-items:center;margin:26px 0 8px"><div class="nst-h" style="margin:0">Sdílená hudba od ostatních Vypravěčů <span class="muted">${MUS.shared.filter(x=>x.owner!==me).length}</span></div>
    <input type="search" id="musSq" value="${esc(UI.musSq||"")}" placeholder="Hledat (název, skupina, kdo sdílí)" style="max-width:280px"><button class="btn sm ghost" data-act="musSharedReload">↻ Načíst znovu</button>
    ${musData().tracks.some(t=>!t.shared)?`<button class="btn sm ghost" data-act="musShareAll" style="margin-left:auto" title="${MUS.grp?`Sdílí všechny skladby ze skupiny ${esc(MUS.grp)}`:"Sdílí všechny tvé skladby"}">🔗 Sdílet ${MUS.grp?"celou skupinu":"vše"}</button>`:""}</div>
    <p class="small muted" style="margin:0 0 8px">Skladby, které někdo sdílí tlačítkem „🔗 Sdílet“. Můžeš si je rovnou pustit, nebo přidat do svého seznamu. Sdílí se jen odkaz – soubor zůstává na Disku toho, kdo ho sdílí.</p>
    ${MUS.sharedErr?`<div class="note">Sdílenou hudbu nejde načíst (${esc(MUS.sharedErr)}). Jsou nahraná nová pravidla Firestore?</div>`:""}
    <div class="mlist">${rows||`<div class="empty">${q?"Nic nenalezeno.":"Zatím nikdo jiný nic nesdílí."}</div>`}</div></div>`}
document.addEventListener("input",e=>{if(e.target.id==="musSq"){UI.musSq=e.target.value;clearTimeout(MUS.sqT);MUS.sqT=setTimeout(()=>{render();const i=document.getElementById("musSq");if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250)}});
Object.assign(A,{
  musShare:async t=>{const x=musData().tracks.find(y=>y.id===t.dataset.id);if(!x)return;const on=!x.shared;
    try{await musShareOne(x,on);musSave();render();toast(on?"Skladba je sdílená s ostatními Vypravěči":"Sdílení zrušeno")}catch(e){toast("Sdílení se nepovedlo"+(e.code==="permission-denied"?" – chybí nová pravidla Firestore.":"."))}},
  musShareAll:async()=>{const xs=musQueue().filter(t=>!t.shared&&musParse(t.url));let ok=0;for(const t of xs){try{await musShareOne(t,true);ok++}catch(e){break}}musSave();render();toast(ok?`Sdíleno ${ok} ${plural(ok,"skladba","skladby","skladeb")}`:"Sdílení se nepovedlo.")},
  musTake:t=>{const x=(MUS.shared||[]).find(y=>y.id===t.dataset.id);if(!x)return;musAddOne(x.name,x.url,x.grp);musSave();render();toast(`„${x.name}“ přidáno do tvého seznamu`)},
  musSharedReload:()=>{MUS.shared=null;MUS.sharedErr=null;render()}
});
/* úpravy a mazání sdílené skladby se propíšou i do sdílené knihovny */
{const _es=A.musEditSave;A.musEditSave=t=>{_es(t);const x=musData().tracks.find(y=>y.id===t.dataset.id);if(x&&x.shared&&musUid())WEB.fs.doc("musicShared/"+musSid(x)).set(musSharedDoc(x)).catch(()=>{})}}
{const _d=A.musDel;A.musDel=t=>{const x=musData().tracks.find(y=>y.id===t.dataset.id),armed=UI.confirm==="mus:"+t.dataset.id;_d(t);if(armed&&x&&x.shared&&musUid())WEB.fs.doc("musicShared/"+musSid(x)).delete().catch(()=>{})}}

/* Záložní přehrávání: vložený přehrávač Disku. Spouští se klepnutím přímo v okénku (Google to jinak nedovolí),
   smyčku a prolínání v něm aplikace ovládat nemůže. */
function musDriveFrame(id){MUS.kind="frame";MUS.playing=false;MUS.err="";const b=document.getElementById("musBar");if(!b)return;let f=document.getElementById("musFrame");
  if(!f){f=document.createElement("div");f.id="musFrame";f.className="musframe";b.insertBefore(f,b.firstChild)}
  f.innerHTML=`<iframe src="https://drive.google.com/file/d/${encodeURIComponent(id)}/preview" allow="autoplay" title="Přehrávač Disku"></iframe><div class="small">Tento soubor přehraje jen přehrávač Disku – <b>spusť ho ▶ v okénku</b>. Smyčka a prolínání u něj nefungují.${ST&&ST.owner?" Pro plné ovládání nastav v Administraci klíč Google Drive API.":""}</div>`;
  musBar();const pp=document.getElementById("musPP");if(pp)pp.disabled=true}
function musFrameOff(){const f=document.getElementById("musFrame");if(f)f.remove();const pp=document.getElementById("musPP");if(pp)pp.disabled=false}
