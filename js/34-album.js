/* ===================== VEŘEJNÉ PROFILY, ALBA (Google Disk) A OBRÁZKY NA TV =====================
   chronicles/<id>/profiles/c_<id>  = veřejný profil postavy: jméno + obrázek vždy, zbytek jen to, co hráč zaškrtne.
                                      Skryté údaje se do dokumentu vůbec nezapisují – k ostatním hráčům se nedostanou.
   stAlbum/<uid>                    = album Vypravěče (odkazy na Google Disk), odkud posílá obrázky na TV.
   tv/now kind "img"                = obrázek na TV ({u, cap}). */

/* ---------- údaje, které jde zveřejnit ---------- */
const PUBF=[["clan","Klan",c=>c.clan],["pred","Typ predátora",c=>c.predator],["concept","Koncept",c=>c.concept],["gen","Generace",c=>c.generation],
  ["sire","Stvořitel",c=>c.sire],["embrace","Přeměněn",c=>c.embrace],["amb","Ambice",c=>c.ambition],["des","Touha",c=>c.desire],
  ...STORY.map(([k,en,cz])=>["st_"+k,cz,c=>(c.story||{})[k]]),
  ["prof","Osobní údaje",c=>PROF.filter(([k])=>String((c.profile||{})[k]||"").trim()).map(([k,cz])=>`${cz}: ${c.profile[k]}`).join("\n")],
  ["conv","Přesvědčení",c=>c.convictions],["touch","Ukotvení",c=>c.touchstones],
  ["disc","Disciplíny",c=>(c.disc||[]).filter(d=>(+d.v||0)>0).map(d=>`${d.name} ${"●".repeat(+d.v)}`).join(", ")],
  ["adv","Výhody a slabosti",c=>(c.adv||[]).filter(a=>a.name).map(a=>`${a.name}${+a.v?" "+"●".repeat(+a.v):""}`).join(", ")]];
function pubEnsure(c){if(!c)return null;if(!c.pub||typeof c.pub!=="object")c.pub={};const P=c.pub;if(!P.show||typeof P.show!=="object")P.show={};if(!Array.isArray(P.album))P.album=[];if(typeof P.bio!=="string")P.bio="";return P}
{const _f=fixChar;fixChar=function(){const c=_f.apply(this,arguments);try{pubEnsure(c)}catch(e){}return c}}
LOCK_OK.push(/^pub\./);
const pubVal=(c,f)=>String(f[2](c)??"").trim();
function pubOf(c,u,who){const P=pubEnsure(c);return {uid:u||"",cid:c.id,name:c.name||"",who:who||"",portrait:c.portrait||"",portraitFull:c.portraitFull||"",
  fields:PUBF.filter(f=>P.show[f[0]]).map(f=>({k:f[1],v:pubVal(c,f)})).filter(x=>x.v),bio:P.bio.trim(),
  album:P.album.filter(a=>a&&a.sh&&a.u).map(a=>({u:a.u,cap:a.cap||""}))}}
const PUBW=new Map();
async function pubWrite(chid,u,c,who){if(!chid||!c||!cloud||!cloud.db)return;const o=pubOf(c,u,who),key=chid+"|"+c.id,sig=JSON.stringify(o);if(PUBW.get(key)===sig)return;
  await cloud.db.doc(`chronicles/${chid}/profiles/c_${c.id}`).set({...o,updated:Date.now()});PUBW.set(key,sig)}
{const _w=chSumWrite;chSumWrite=async function(chid,u,c,who){const r=await _w.apply(this,arguments);try{await pubWrite(chid,u,c,who)}catch(e){}return r}}

/* ---------- obecné okno s obrázkem (lightbox) ---------- */
const bigImg=u=>{const s=driveImg(u);return /drive\.google\.com\/thumbnail/.test(s)?s.replace(/sz=w\d+/,"sz=w2400"):s};
function lbOpen(src,cap,opt){opt=opt||{};lbClose();const el=document.createElement("div");el.className="portov portlb";el.id="imgLb";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",cap||"Obrázek");
  el.innerHTML=`<figure class="portfig"><img src="${esc(/^data:/.test(src)?src:bigImg(src))}" alt="${esc(cap||"")}" referrerpolicy="no-referrer" onerror="this.alt='Obrázek se nenačetl – je soubor na Disku sdílený pro kohokoli s odkazem?';this.classList.add('imgbad')">${cap?`<figcaption>${esc(cap)}</figcaption>`:""}
   <div class="inline" style="gap:6px;justify-content:center">${opt.tv?`<button class="btn sm" data-lb="tv">📺 Na TV</button>`:""}${/^data:/.test(src)?"":`<a class="btn sm ghost" href="${esc(src)}" target="_blank" rel="noopener">Otevřít originál ↗</a>`}<button class="btn sm pri" data-lb="close">Zavřít</button></div></figure>`;
  el._tv=opt.tv||null;document.body.appendChild(el);setTimeout(()=>{const b=el.querySelector("[data-lb=close]");if(b)b.focus()},30)}
function lbClose(){const e=document.getElementById("imgLb");if(e)e.remove()}
document.addEventListener("click",e=>{const lb=document.getElementById("imgLb");if(!lb||!lb.contains(e.target))return;const b=e.target.closest("[data-lb]");
  if(!b){if(e.target===lb)lbClose();return}if(b.dataset.lb==="tv"&&lb._tv){tvImg(lb._tv.u,lb._tv.cap,lb._tv.ch);return}lbClose()});
async function tvImg(u,cap,chid){chid=chid||CH.open;if(!chid){toast("Vyber kroniku, do jejíž TV se má obrázek poslat");return}try{await cloud.db.doc(`chronicles/${chid}/tv/now`).set({kind:"img",u:/^data:/.test(u)?u:bigImg(u),cap:cap||"",at:Date.now()});toast("Na TV: "+(cap||"obrázek"))}catch(e){toast("Na TV to nejde poslat – otevři TV okno a zkontroluj pravidla Firestore")}}

/* ---------- editor na listu postavy ---------- */
const pubTrim=(s,n)=>{s=String(s||"").replace(/\s+/g," ").trim();return s.length>n?s.slice(0,n-1)+"…":s};
function pubSection(c){const P=pubEnsure(c),on=PUBF.filter(f=>P.show[f[0]]).length,sh=P.album.filter(a=>a.sh).length;
  const where=c.chron?`Profil vidí hráči a Vypravěč kroniky <b>${esc(chName(c.chron))}</b>.`:`Postava zatím není v kronice – profil se nikomu neukazuje. Až ji přihlásíš do kroniky, uvidí ho ostatní hráči.`;
  const chk=f=>{const v=pubVal(c,f);return `<label class="pubchk${v?"":" pempty"}"><input type="checkbox" data-f="pub.show.${f[0]}"${P.show[f[0]]?" checked":""}><span><b>${esc(f[1])}</b><span class="small muted">${v?esc(pubTrim(v,70)):"(prázdné)"}</span></span></label>`};
  const item=(a,i)=>`<div class="pubal${a.sh?"":" off"}"><button class="pubthumb" data-act="pubAlView" data-i="${i}" title="Zobrazit">${imgTag(a.u)}</button>
    <div class="grow" style="min-width:0"><input type="text" data-f="pub.album.${i}.cap" value="${esc(a.cap||"")}" placeholder="Popisek (nepovinný)" aria-label="Popisek obrázku">
    <div class="inline small" style="gap:6px;margin-top:4px;flex-wrap:wrap"><label class="inline" style="gap:4px;cursor:pointer"><input type="checkbox" data-f="pub.album.${i}.sh"${a.sh?" checked":""}> ukázat ostatním</label>
    <span class="grow"></span><button class="btn sm ghost" data-act="pubAlMv" data-i="${i}" data-d="-1"${i?"":" disabled"} aria-label="Výš">↑</button><button class="btn sm ghost" data-act="pubAlMv" data-i="${i}" data-d="1"${i<P.album.length-1?"":" disabled"} aria-label="Níž">↓</button><button class="btn sm ghost" data-act="pubAlRm" data-i="${i}" aria-label="Odebrat">✕</button></div></div></div>`;
  return `<section class="sec"><div class="sec-h"><h2>${T("Public profile","Veřejný profil a album","")}</h2><span class="hint">${on} ${plural(on,"údaj","údaje","údajů")} a ${sh} ${plural(sh,"obrázek","obrázky","obrázků")} zveřejněno</span></div>
   <p class="small" style="margin:0 0 10px">${where} <b>Jméno a obrázek postavy uvidí vždy.</b> Ostatní jen to, co tady zaškrtneš – nezaškrtnuté se nikam neposílá.</p>
   <div class="grid g2" style="gap:14px"><div class="card"><div class="card-h"><span class="label">Co ukážu ostatním</span><span class="inline" style="margin-left:auto;gap:4px"><button class="btn sm ghost" data-act="pubAll" data-v="1">Vše</button><button class="btn sm ghost" data-act="pubAll" data-v="">Nic</button></span></div>
     <div class="pubchks">${PUBF.map(chk).join("")}</div>
     <label class="field" style="margin-top:10px"><span class="label">Veřejný popis <span class="small muted" style="text-transform:none;letter-spacing:0">– co o sobě postava ráda řekne; uvidí ho všichni</span></span><textarea data-f="pub.bio" rows="3" placeholder="Např. jak ji znají ostatní v Elysiu, pověsti, vizitka…">${esc(P.bio)}</textarea></label>
     <button class="btn sm" data-act="pubPreview" style="margin-top:8px">👁 Jak to uvidí ostatní</button></div>
    <div class="card"><div class="card-h"><span class="label">Album</span><span class="small muted" style="margin-left:auto">${P.album.length} ${plural(P.album.length,"obrázek","obrázky","obrázků")}</span></div>
     <p class="small muted" style="margin:0 0 8px">Obrázky se neukládají do aplikace, jen odkazy. Nahraj obrázek na svůj Google Disk, dej Sdílet → <b>Kdokoli s odkazem</b> a odkaz vlož sem.</p>
     ${P.album.map(item).join("")||`<p class="small muted">Zatím prázdné.</p>`}
     <div class="pubadd"><input type="url" id="pubAlU" placeholder="Odkaz na obrázek (Google Disk)" aria-label="Odkaz na obrázek"><input type="text" id="pubAlC" placeholder="Popisek" aria-label="Popisek"><button class="btn sm pri" data-act="pubAlAdd">+ Přidat</button></div></div></div></section>`}
// volá ji 32-layout (před řazením sekcí), aby šla sekce přesouvat jako ostatní
function sheetExtra(h){const c=cur();if(!c)return h;const i=h.lastIndexOf("</section>");if(i<0)return h;return h.slice(0,i+10)+pubSection(c)+h.slice(i+10)}

/* ---------- okno s profilem ---------- */
function pubModal(p,manage){pubClose();const el=document.createElement("div");el.className="portov";el.id="pubView";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Profil "+(p.name||""));
  const big=p.portraitFull||p.portrait;
  el.innerHTML=`<div class="pubbox"><button class="btn sm ghost pubx" data-pp="close" aria-label="Zavřít">✕</button>
   <div class="pubhead">${p.portrait?`<button class="pubport" data-pp="port" title="Zobrazit obrázek"><img src="${esc(p.portrait)}" alt=""></button>`:`<div class="pubport empty">${esc((p.name||"?").charAt(0).toUpperCase())}</div>`}
    <div><h2 style="margin:0">${esc(p.name||"Bez jména")}</h2>${p.who?`<div class="small muted">hraje ${esc(p.who)}</div>`:""}${manage&&big?`<button class="btn sm" data-pp="tvport" style="margin-top:6px">📺 Obrázek na TV</button>`:""}</div></div>
   ${p.bio?`<p class="pubbio">${esc(p.bio)}</p>`:""}
   ${(p.fields||[]).length?`<dl class="pubdl">${p.fields.map(f=>`<dt>${esc(f.k)}</dt><dd>${esc(f.v)}</dd>`).join("")}</dl>`:(p.bio?"":`<p class="small muted">Hráč zatím nic dalšího nezveřejnil.</p>`)}
   ${(p.album||[]).length?`<div class="label" style="margin:14px 0 6px">Album</div><div class="pubgal">${p.album.map((a,i)=>`<button class="pubthumb" data-pp="al" data-i="${i}" title="${esc(a.cap||"Zobrazit")}">${imgTag(a.u)}${a.cap?`<span>${esc(pubTrim(a.cap,40))}</span>`:""}</button>`).join("")}</div>`:""}</div>`;
  el._p=p;el._m=!!manage;document.body.appendChild(el);setTimeout(()=>{const b=el.querySelector("[data-pp=close]");if(b)b.focus()},30)}
function pubClose(){const e=document.getElementById("pubView");if(e)e.remove()}
document.addEventListener("click",e=>{const el=document.getElementById("pubView");if(!el||!el.contains(e.target)||document.getElementById("imgLb"))return;const b=e.target.closest("[data-pp]");
  if(!b){if(e.target===el)pubClose();return}const p=el._p,a=b.dataset.pp;
  if(a==="close")pubClose();else if(a==="port")lbOpen(p.portraitFull||p.portrait,p.name,el._m?{tv:{u:p.portraitFull||p.portrait,cap:p.name}}:null);
  else if(a==="tvport")tvImg(p.portraitFull||p.portrait,p.name);
  else if(a==="al"){const x=p.album[+b.dataset.i];if(x)lbOpen(x.u,x.cap||p.name,el._m?{tv:{u:x.u,cap:x.cap||p.name}}:null)}});
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(document.getElementById("imgLb")){lbClose();e.stopPropagation()}else if(document.getElementById("pubView")){pubClose();e.stopPropagation()}},true);

/* ---------- kronika: záložka Koterie (profily) ---------- */
const PUB={chid:null,list:[],unsub:null,loading:false,err:""};
function pubLive(chid){if(PUB.chid===chid)return;if(PUB.unsub)try{PUB.unsub()}catch(e){}PUB.chid=chid;PUB.list=[];PUB.loading=true;PUB.err="";
  try{PUB.unsub=cloud.db.collection(`chronicles/${chid}/profiles`).onSnapshot(q=>{if(PUB.chid!==chid)return;PUB.loading=false;PUB.list=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>String(a.name).localeCompare(String(b.name),"cs"));
    if(UI.tab==="chron"&&UI.chTab==="pc")render()},e=>{PUB.loading=false;PUB.err="Profily nejde načíst ("+(e.code||e.message)+"). Nahrál Vypravěč nová pravidla Firestore?";if(UI.chTab==="pc")render()})}
  catch(e){PUB.loading=false;PUB.err="Profily nejde načíst."}}
function vPubs(m){if(!cloud||!cloud.db)return `<p class="note">Profily fungují jen s přihlášením.</p>`;pubLive(CH.open);const manage=chCanManage(m);
  const mine=new Set(S.order);
  const card=p=>{const f=(p.fields||[]).slice(0,2);return `<button class="pubcard${mine.has(p.cid)?" mine":""}" data-act="pubOpen" data-id="${esc(p.id)}">
    <span class="pubcport">${p.portrait?`<img src="${esc(p.portrait)}" alt="">`:`<span>${esc((p.name||"?").charAt(0).toUpperCase())}</span>`}</span>
    <span class="pubcname">${esc(p.name||"Bez jména")}${mine.has(p.cid)?' <span class="chip">tvoje</span>':""}</span>${p.who?`<span class="small muted">${esc(p.who)}</span>`:""}
    ${f.map(x=>`<span class="small"><span class="muted">${esc(x.k)}:</span> ${esc(pubTrim(x.v,50))}</span>`).join("")}${(p.album||[]).length?`<span class="small muted">🖼 ${p.album.length}</span>`:""}</button>`};
  return `<p class="small muted" style="margin:0 0 12px">Veřejné profily postav v kronice. Jméno a obrázek jsou vidět vždy, zbytek jen to, co hráč sám zveřejní (List postavy → Veřejný profil a album).${manage?" Jako Vypravěč můžeš obrázky z profilů posílat na TV.":""}</p>
   ${PUB.err?`<p class="note">${esc(PUB.err)}</p>`:""}${PUB.loading?`<p class="muted">Načítám…</p>`:PUB.list.length?`<div class="pubgrid">${PUB.list.map(card).join("")}</div>`:`<p class="note">Zatím tu nejsou žádné profily. Objeví se, jakmile hráči uloží své postavy v kronice.</p>`}`}

/* ---------- album Vypravěče ---------- */
const STA={items:null,loading:false,err:"",cat:"",edit:null};
async function staLoad(){if(STA.loading||!cloud||!cloud.db||!cloud.id)return;STA.loading=true;try{const d=await cloud.db.doc("stAlbum/"+cloud.id).get();STA.items=d.exists&&Array.isArray(d.data().items)?d.data().items:[];STA.err=""}
  catch(e){STA.items=STA.items||[];STA.err="Album nejde načíst ("+(e.code||e.message)+"). Nahrál jsi nová pravidla Firestore?"}STA.loading=false;render()}
async function staSave(){try{await cloud.db.doc("stAlbum/"+cloud.id).set({items:STA.items,updated:Date.now()})}catch(e){toast("Album se nepodařilo uložit – zkontroluj pravidla Firestore")}}
function vSta(m){if(STA.items===null){staLoad();return `<p class="muted">Načítám album…</p>`}
  const cats=[...new Set(STA.items.map(x=>x.cat||"").filter(Boolean))].sort((a,b)=>a.localeCompare(b,"cs")),list=STA.items.filter(x=>!STA.cat||(x.cat||"")===STA.cat);
  const tvU=CH.tv&&CH.tv.kind==="img"?CH.tv.u:"";
  const card=x=>STA.edit===x.id?`<div class="stacard edit"><input type="url" id="staEU" value="${esc(x.u)}" aria-label="Odkaz"><input type="text" id="staEN" value="${esc(x.name||"")}" placeholder="Název" aria-label="Název"><input type="text" id="staEC" value="${esc(x.cat||"")}" placeholder="Kategorie" list="staCats" aria-label="Kategorie">
      <div class="inline" style="gap:6px"><button class="btn sm pri" data-act="staEditSave" data-id="${esc(x.id)}">Uložit</button><button class="btn sm" data-act="staEditNo">Zrušit</button></div></div>`
    :`<div class="stacard${tvU&&tvU===bigImg(x.u)?" ontv":""}"><button class="pubthumb" data-act="staView" data-id="${esc(x.id)}" title="Zobrazit">${imgTag(x.u)}</button>
      <div class="stameta"><b>${esc(x.name||"Bez názvu")}</b>${x.cat?`<span class="small muted">${esc(x.cat)}</span>`:""}</div>
      <div class="inline" style="gap:4px;flex-wrap:wrap"><button class="btn sm pri" data-act="staTv" data-id="${esc(x.id)}">📺 Na TV</button><button class="btn sm ghost" data-act="staEdit" data-id="${esc(x.id)}" aria-label="Upravit">✎</button>${UI.confirm==="sta:"+x.id?`<span class="confirm">Smazat? <button class="btn sm pri" data-act="staRm" data-id="${esc(x.id)}">Ano</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn sm ghost" data-act="askCh" data-k="sta:${esc(x.id)}" aria-label="Smazat">✕</button>`}</div></div>`;
  return `<p class="small muted" style="margin:0 0 10px">Tvoje album obrázků – místa, Elysium, významné budovy, postavy… Je společné pro všechny tvé kroniky a vidíš ho jen ty. Hráči uvidí obrázek, až ho pošleš na TV. Odkazy jsou z Google Disku (Sdílet → Kdokoli s odkazem).</p>
   ${STA.err?`<p class="note">${esc(STA.err)}</p>`:""}
   <div class="card staadd"><input type="url" id="staU" placeholder="Odkaz na obrázek (Google Disk)" aria-label="Odkaz na obrázek"><input type="text" id="staN" placeholder="Název, např. Elysium – galerie" aria-label="Název"><input type="text" id="staC" placeholder="Kategorie, např. Místa" list="staCats" aria-label="Kategorie" value="${esc(STA.cat)}"><button class="btn pri" data-act="staAdd">+ Přidat</button>
    <datalist id="staCats">${[...new Set([...cats,"Elysium","Místa","Budovy","Postavy","Předměty","Nálada"])].map(c=>`<option value="${esc(c)}">`).join("")}</datalist></div>
   <div class="inline" style="gap:6px;flex-wrap:wrap;margin:12px 0">${cats.length?`<button class="btn sm${STA.cat?"":" pri"}" data-act="staCat" data-v="">Vše (${STA.items.length})</button>${cats.map(c=>`<button class="btn sm${STA.cat===c?" pri":""}" data-act="staCat" data-v="${esc(c)}">${esc(c)} (${STA.items.filter(x=>x.cat===c).length})</button>`).join("")}`:""}
    <span class="grow"></span>${UI.tab==="chron"&&CH.tv&&CH.tv.kind==="img"?`<span class="small">Na TV: <b>${esc(CH.tv.cap||"obrázek")}</b></span>`:""}${staCh()?`<button class="btn sm" data-act="staTvClear">Zhasnout TV</button>`:""}</div>
   ${list.length?`<div class="stagrid">${list.map(card).join("")}</div>`:`<p class="note">${STA.items.length?"V této kategorii nic není.":"Album je zatím prázdné. Přidej první obrázek nahoře."}</p>`}`}

/* ---------- napojení na kroniku ---------- */
{const _n=chNav;chNav=function(m){let h=_n.apply(this,arguments);const add=`<button class="btn${UI.chTab==="pc"?" pri":""}" data-act="chTab" data-v="pc">Koterie${PUB.chid===CH.open&&PUB.list.length?` (${PUB.list.length})`:""}</button>`+(m&&chCanManage(m)?`<button class="btn${UI.chTab==="album"?" pri":""}" data-act="chTab" data-v="album">🖼 Album</button>`:"");
  const i=h.indexOf('data-act="chTab"');if(i<0)return h;const j=h.indexOf("</button>",h.indexOf('data-v="over"'));return j<0?h:h.slice(0,j+9)+add+h.slice(j+9)}}
{const _v=vChronOne;vChronOne=function(){if(UI.chTab!=="pc"&&UI.chTab!=="album")return _v.apply(this,arguments);const D=CH.d||{},m=D.meta||CH.meta[CH.open]||{};
  if(D.loading||D.err)return _v.apply(this,arguments);if(UI.chTab==="album"&&!chCanManage(m)){UI.chTab="over";return _v.apply(this,arguments)}
  const keep=UI.chTab;UI.chTab="__x";let h;try{h=_v.apply(this,arguments)}finally{UI.chTab=keep}
  const nav=chNav(m),i=h.indexOf(nav);const body=keep==="pc"?vPubs(m):vSta(m);
  if(i>=0)return h.slice(0,i+nav.length)+`<div class="pubwrap">${body}</div></section>`;
  return `<section class="sec">${nav}${body}</section>`}}

/* ---------- TV: obrázek ---------- */
{const _t=tvShow;tvShow=function(s){if(!s||s.kind!=="img")return _t.apply(this,arguments);const st=document.getElementById("tvStage");if(!st)return;
  if(typeof tvMapOff==="function")tvMapOff();if(typeof tvBoardOff==="function")tvBoardOff();tvStatus("");TVS.shown=true;
  const key="i:"+s.u+"|"+(s.cap||""),same=TVS.cur&&TVS.cur.key===key;if(same)return;TVS.cur={key};
  const box=document.createElement("div");box.className="tvitem tvin";box.innerHTML=`<figure class="tvimg"><img src="${esc(s.u)}" alt="" referrerpolicy="no-referrer">${s.cap?`<figcaption>${esc(s.cap)}</figcaption>`:""}</figure>`;
  const old=st.firstElementChild;if(old){old.classList.add("tvout");setTimeout(()=>old.remove(),1200)}st.appendChild(box)}}

Object.assign(A,{
  pubAll:t=>{const c=cur();if(!c)return;const P=pubEnsure(c);PUBF.forEach(f=>{P.show[f[0]]=!!t.dataset.v&&!!pubVal(c,f)});touchChar();render()},
  pubAlAdd:()=>{const c=cur();if(!c)return;const u=(document.getElementById("pubAlU")||{}).value||"",cap=(document.getElementById("pubAlC")||{}).value||"";
    if(!/^https?:\/\//i.test(u.trim())){toast("Vlož odkaz na obrázek (začíná https://)");return}pubEnsure(c).album.push({id:uid(),u:u.trim(),cap:cap.trim(),sh:true});touchChar();render();toast("Obrázek přidán do alba")},
  pubAlRm:t=>{const c=cur();if(!c)return;pubEnsure(c).album.splice(+t.dataset.i,1);touchChar();render()},
  pubAlMv:t=>{const c=cur();if(!c)return;const a=pubEnsure(c).album,i=+t.dataset.i,j=i+(+t.dataset.d);if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];touchChar();render()},
  pubAlView:t=>{const c=cur(),a=c&&pubEnsure(c).album[+t.dataset.i];if(a)lbOpen(a.u,a.cap||c.name)},
  pubPreview:()=>{const c=cur();if(c)pubModal(pubOf(c,"",c.player||""),false)},
  pubOpen:t=>{const p=PUB.list.find(x=>x.id===t.dataset.id);if(p)pubModal(p,chCanManage((CH.d&&CH.d.meta)||{}))},
  staAdd:()=>{const g=id=>((document.getElementById(id)||{}).value||"").trim(),u=g("staU");if(!/^https?:\/\//i.test(u)){toast("Vlož odkaz na obrázek (začíná https://)");return}
    STA.items.unshift({id:uid(),u,name:g("staN"),cat:g("staC")});staSave();render();toast("Obrázek přidán do alba")},
  staCat:t=>{STA.cat=t.dataset.v||"";render()},staEdit:t=>{STA.edit=t.dataset.id;render()},staEditNo:()=>{STA.edit=null;render()},
  staEditSave:t=>{const x=STA.items.find(i=>i.id===t.dataset.id);if(!x)return;const g=id=>((document.getElementById(id)||{}).value||"").trim();const u=g("staEU");if(/^https?:\/\//i.test(u))x.u=u;x.name=g("staEN");x.cat=g("staEC");STA.edit=null;staSave();render()},
  staRm:t=>{STA.items=STA.items.filter(i=>i.id!==t.dataset.id);UI.confirm=null;staSave();render()},
  staTv:t=>{const x=STA.items.find(i=>i.id===t.dataset.id);if(x)tvImg(x.u,x.name,staCh())},
  staView:t=>{const x=STA.items.find(i=>i.id===t.dataset.id);if(x)lbOpen(x.u,x.name,{tv:{u:x.u,cap:x.name,ch:staCh()}})}});

/* ---------- Album jako samostatná záložka nahoře ---------- */
const staMine=()=>(CH.list||[]).filter(m=>chCanManage(m));
const staAllowed=()=>typeof WEB!=="undefined"&&WEB.on&&(!!ST.owner||staMine().length>0||(STA.items||[]).length>0);
function staCh(){if(UI.tab==="chron")return CH.open;const L=staMine();if(STA.tvCh&&L.some(m=>m.id===STA.tvCh))return STA.tvCh;
  if(CH.open&&L.some(m=>m.id===CH.open))return CH.open;try{const k=localStorage.getItem(LKEY+"-staCh");if(k&&L.some(m=>m.id===k))return k}catch(e){}return L[0]?L[0].id:null}
function vAlbumTab(){if(!(typeof WEB!=="undefined"&&WEB.on))return `<section class="sec"><p class="note">Album funguje jen s přihlášením.</p></section>`;
  if(!CH.list&&!CH.loading&&typeof chLoadList==="function")chLoadList();
  const L=staMine(),ch=staCh();
  return `<section class="sec"><div class="sec-h"><h2>${T("Album","Album obrázků","")}</h2><span class="hint">${STA.items?STA.items.length+" "+plural(STA.items.length,"obrázek","obrázky","obrázků"):""}</span></div>
   ${L.length?`<div class="card staTvbar"><span class="label" style="margin:0">Posílat na TV kroniky</span><select id="staCh" aria-label="Kronika pro TV">${L.map(m=>`<option value="${esc(m.id)}"${m.id===ch?" selected":""}>${esc(m.name||m.id)}</option>`).join("")}</select>
     <button class="btn sm" data-act="staTvOpen">📺 Otevřít TV okno</button></div>`:`<p class="note small">Na TV můžeš obrázky posílat, až budeš vést nějakou kroniku. Album si ale můžeš chystat už teď.</p>`}
   ${vSta(null)}</section>`}
{const _t=tabsList;tabsList=function(){const t=_t.apply(this,arguments);if(PEEK||!(staAllowed()||UI.tab==="album"))return t;if(t.some(x=>x[0]==="album"))return t;
  const i=t.findIndex(x=>x[0]==="set");t.splice(i<0?t.length:i,0,["album","🖼 Album"]);return t}}
{const _h=vHome;vHome=function(){const h=_h.apply(this,arguments);if(!staAllowed())return h;const n=(STA.items||[]).length;
  const tl=tile({tab:"album",ico:"lib",t:"Album",sub:"Obrázky pro TV – místa, Elysium…",stat:n?`${n} ${plural(n,"obrázek","obrázky","obrázků")}`:""});
  const mark='<button class="tile" data-act="tab" data-tab="set"';const i=h.indexOf(mark);return i<0?h:h.slice(0,i)+tl+h.slice(i)}}
document.addEventListener("change",e=>{if(e.target.id==="staCh"){STA.tvCh=e.target.value;try{localStorage.setItem(LKEY+"-staCh",STA.tvCh)}catch(x){}}});
Object.assign(A,{
  staTvClear:async()=>{const ch=staCh();if(!ch)return;try{await cloud.db.doc(`chronicles/${ch}/tv/now`).set({kind:"clear",at:Date.now()});toast("TV zatemněna")}catch(e){toast("Nepovedlo se.")}},
  staTvOpen:()=>{const ch=staCh();if(!ch)return;cloud.db.doc(`chronicles/${ch}/tv/now`).set({kind:"clear",at:Date.now()}).catch(()=>{});const w=window.open(location.pathname+"?tv="+encodeURIComponent(ch),"kk-tv","width=1280,height=720");if(!w)toast("Prohlížeč okno zablokoval – povol vyskakovací okna pro tuto stránku.")}});
