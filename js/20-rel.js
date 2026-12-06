/* ===================== FÁZE 6: IMPORT/EXPORT NPC A SÍŤ VZTAHŮ ===================== */
// Vztahy jsou uložené v úplném NPC (chronicles/<id>/npcs, jen ST): n.rels=[{to:<nid>,type,note}]. Hráčům se nikdy nezveřejní.
const REL_TYPES=[["sire","Sire (stvořitel)","#d72638"],["childe","Childe (potomek)","#ff7b54"],["ally","Spojenec","#7bc47f"],["enemy","Nepřítel","#ff3b3b"],["rival","Rival","#e0a43a"],
  ["family","Rodina / krevní linie","#b38bdb"],["lover","Láska / vášeň","#ff6fae"],["boonOwes","Dluží mu laskavost (boon)","#5aa9e6"],["boonOwed","Má u něj laskavost (boon)","#3d7fc2"],
  ["boss","Nadřízený","#c9a24b"],["sub","Podřízený","#a38a4b"],["ghoul","Ghoul / služebník","#8fd6cf"],["bond","Pouto krve (blood bond)","#9c0b1d"],["other","Jiné","#9a9a9a"]];
const RELT=Object.fromEntries(REL_TYPES.map(([k,n,c])=>[k,{n,c}]));
// historie vztahů: rel.hist=[{d:"2026-12-05",from:"ally"|null,to:"enemy"|null}], ukončené vztahy v n.relEnded
const relDay=()=>new Date().toISOString().slice(0,10);
const relFmtD=d=>{const [y,m,dd]=String(d||"").split("-");return y?`${+dd}. ${+m}. ${y}`:""};
function relLog(r,from,to){r.hist=r.hist||[];r.hist.push({d:relDay(),from:from||null,to:to||null})}
function relHistTxt(r){return (r.hist||[]).map(h=>`${relFmtD(h.d)}: ${h.from?(RELT[h.from]?.n||h.from)+" → ":"vznik – "}${h.to?(RELT[h.to]?.n||h.to):"ukončeno"}`).join(" · ")}
function relEnd(n,i){const r=n.rels.splice(i,1)[0];if(!r)return;relLog(r,r.type,null);n.relEnded=n.relEnded||[];n.relEnded.push(r)}
// uloží jen vztahy jednoho NPC (veřejná verze se nemění – vztahy v ní nejsou)
async function relSave(n){const chid=CH.open;try{await cloud.db.doc(`chronicles/${chid}/npcs/${n.id}`).set({rels:n.rels||[],relEnded:n.relEnded||[],updated:Date.now()},{merge:true});
    const i=CH.npcs.findIndex(x=>x.id===n.id);if(i>=0){CH.npcs[i].rels=clone(n.rels||[]);CH.npcs[i].relEnded=clone(n.relEnded||[])}
    if(NPCED.data&&NPCED.id===n.id){NPCED.data.rels=clone(n.rels||[]);NPCED.data.relEnded=clone(n.relEnded||[])}}catch(e){toast("Vztah se nepodařilo uložit.")}}
const relByName=t=>{t=lc(String(t||"").trim());if(!t)return null;const f=REL_TYPES.find(([k,n])=>lc(n)===t||k.toLowerCase()===t||lc(n).split(" ")[0]===t.split(" ")[0]);return f?f[0]:"other"};
const REV_OPTS=["nic","jméno","jméno a fotka","vše povolené"];
const XL_SECTS=["Camarilla","Anarchové","Sabat","Nezávislí","Thin-blood","Neznámá"];
const XL_COLS=[["id","ID (nevyplňuj)","Vyplní aplikace při exportu – podle něj se NPC při dalším importu aktualizuje.",14],["name","Jméno *","Jediné povinné pole.",22],["nick","Přezdívka","",16],["clan","Klan","",14],["gen","Generace","číslo, např. 9",10],
  ["sect","Sekta","výběr ze seznamu",14],["faction","Frakce","např. Anarchové z Žatecké",18],["role","Funkce","Princ, Šerif, Harpyje…",16],["haven","Útočiště / území","",22],["desc","Popis pro hráče","co se smí dozvědět",40],
  ["notes","Poznámky ST (tajné)","hráči nikdy neuvidí",40],["img","Obrázek (odkaz)","odkaz na Google Disk",28],["reveal","Odhaleno hráčům","výběr: nic / jméno / jméno a fotka / vše povolené",16]];
const XL_RELN=5;const XL_ROWS=100;
// ExcelJS se načítá až když je potřeba (velká knihovna)
let XL=null;function xlLoad(){if(window.ExcelJS)return Promise.resolve(window.ExcelJS);if(XL)return XL;
  XL=new Promise((ok,bad)=>{const urls=["https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js","https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js"];let i=0;
    const next=()=>{if(i>=urls.length){XL=null;bad(new Error("Knihovnu pro Excel se nepodařilo načíst."));return}const s=document.createElement("script");s.src=urls[i++];s.onload=()=>ok(window.ExcelJS);s.onerror=()=>{s.remove();next()};document.head.appendChild(s)};next()});return XL}
function xlDownload(buf,name){const b=new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
const colL=n=>{let s="";n++;while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s};

// ---------- šablona / export ----------
async function xlBuild(npcs,chName){const EJ=await xlLoad();const wb=new EJ.Workbook();wb.creator="Kronika krve";wb.created=new Date();
  const hdrFill={type:"pattern",pattern:"solid",fgColor:{argb:"FF5A0611"}},relFill={type:"pattern",pattern:"solid",fgColor:{argb:"FF2E1A3D"}},hintFill={type:"pattern",pattern:"solid",fgColor:{argb:"FFF2ECEA"}};
  const ws=wb.addWorksheet("NPC",{views:[{state:"frozen",xSplit:2,ySplit:2}],properties:{tabColor:{argb:"FFD72638"}}});
  const heads=[...XL_COLS.map(c=>c[1])],hints=[...XL_COLS.map(c=>c[2])];for(let r=1;r<=XL_RELN;r++){heads.push(`Vztah ${r} – s kým`,`Vztah ${r} – typ`,`Vztah ${r} – poznámka`);hints.push("jméno NPC z tohoto listu","výběr ze seznamu","krátce")}
  ws.addRow(heads);ws.addRow(hints);
  ws.getRow(1).eachCell((c,i)=>{c.font={bold:true,color:{argb:"FFFFFFFF"}};c.fill=i>XL_COLS.length?relFill:hdrFill;c.alignment={vertical:"middle",wrapText:true};c.border={bottom:{style:"medium",color:{argb:"FFD72638"}}}});ws.getRow(1).height=32;
  ws.getRow(2).eachCell(c=>{c.font={italic:true,size:9,color:{argb:"FF6B5B5B"}};c.fill=hintFill;c.alignment={wrapText:true,vertical:"top"}});ws.getRow(2).height=30;
  XL_COLS.forEach((c,i)=>ws.getColumn(i+1).width=c[3]);for(let r=0;r<XL_RELN;r++){ws.getColumn(XL_COLS.length+1+r*3).width=20;ws.getColumn(XL_COLS.length+2+r*3).width=22;ws.getColumn(XL_COLS.length+3+r*3).width=24}
  const byId=Object.fromEntries(npcs.map(n=>[n.id,n]));const nrows=Math.max(XL_ROWS,npcs.length+20);
  npcs.forEach(n=>{const rv=n.rev||{};const rev=rv.name&&rv.img&&rv.faction?"vše povolené":rv.name&&rv.img?"jméno a fotka":rv.name?"jméno":"nic";
    const row=XL_COLS.map(([k])=>k==="reveal"?rev:k==="id"?n.id:(n[k]??""));(n.rels||[]).filter(r=>byId[r.to]).slice(0,XL_RELN).forEach(r=>{row.push(byId[r.to]?.name||"",RELT[r.type]?.n||"Jiné",r.note||"")});ws.addRow(row)});
  while(ws.rowCount<nrows+2)ws.addRow([]);
  const last=nrows+2,nameCol="B",sectCol="F";
  for(let r=3;r<=last;r++){const row=ws.getRow(r);if(r%2===0)for(let c=1;c<=heads.length;c++)row.getCell(c).fill={type:"pattern",pattern:"solid",fgColor:{argb:"FFFAF7F6"}};
    row.getCell(XL_COLS.findIndex(c=>c[0]==="sect")+1).dataValidation={type:"list",allowBlank:true,formulae:[`"${XL_SECTS.join(",")}"`]};
    row.getCell(XL_COLS.findIndex(c=>c[0]==="reveal")+1).dataValidation={type:"list",allowBlank:true,formulae:[`"${REV_OPTS.join(",")}"`]};
    for(let k=0;k<XL_RELN;k++){row.getCell(XL_COLS.length+1+k*3).dataValidation={type:"list",allowBlank:true,showErrorMessage:false,formulae:[`$${nameCol}$3:$${nameCol}$${last}`]};
      row.getCell(XL_COLS.length+2+k*3).dataValidation={type:"list",allowBlank:true,formulae:["Typy!$A$2:$A$"+(REL_TYPES.length+1)]}}
    ["desc","notes"].forEach(k=>row.getCell(XL_COLS.findIndex(c=>c[0]===k)+1).alignment={wrapText:true,vertical:"top"});row.getCell(1).font={color:{argb:"FF9A8E8E"},size:9}}
  // barvy řádků podle sekty (jako v přehledu postav)
  const sc={Camarilla:"FFDCE6F5",Anarchové:"FFF6DCDC",Sabat:"FFE3DAEE",Nezávislí:"FFDDEFE0","Thin-blood":"FFF4EBD6"};
  ws.addConditionalFormatting({ref:`A3:${colL(heads.length-1)}${last}`,rules:Object.entries(sc).map(([k,col],i)=>({type:"expression",priority:i+1,formulae:[`$${sectCol}3="${k}"`],style:{fill:{type:"pattern",pattern:"solid",bgColor:{argb:col}}}}))});
  ws.autoFilter={from:"A1",to:colL(heads.length-1)+"1"};
  // typy vztahů
  const wt=wb.addWorksheet("Typy",{properties:{tabColor:{argb:"FF2E1A3D"}}});wt.addRow(["Typ vztahu","Význam"]);wt.getRow(1).font={bold:true};
  const mean={sire:"tento NPC je sire (stvořitel) toho druhého",childe:"tento NPC je childe toho druhého",boonOwes:"tento NPC dluží tomu druhému laskavost",boonOwed:"ten druhý dluží laskavost tomuto NPC",boss:"tento NPC je nadřízený toho druhého",sub:"tento NPC je podřízený toho druhého",ghoul:"ten druhý je ghoul / služebník tohoto NPC",bond:"tento NPC je krví poután k tomu druhému"};
  REL_TYPES.forEach(([k,n])=>wt.addRow([n,mean[k]||""]));wt.getColumn(1).width=30;wt.getColumn(2).width=60;
  // návod
  const wn=wb.addWorksheet("Návod",{properties:{tabColor:{argb:"FFC9A24B"}}});wn.getColumn(1).width=110;
  const lines=[["KRONIKA KRVE – šablona NPC"+(chName?` (${chName})`:""),"t"],["",""],["Jak postupovat","h"],
    ["1. Vyplň list „NPC“ – jeden řádek = jedna postava. Druhý řádek (šedý) je nápověda, nemaž ho.",""],
    ["2. Povinné je jen JMÉNO. Ostatní sloupce vyplň, pokud je znáš – prázdné nevadí.",""],
    ["3. Pořadí: nejdřív všechna jména, pak údaje, nakonec vztahy (ve vztazích vybíráš z jmen na tomto listu).",""],
    ["4. Sekta a „Odhaleno hráčům“ se vybírají ze seznamu. Řádky se podle sekty samy obarví.",""],
    ["5. Vztahy: u každého NPC až "+XL_RELN+" vztahů. „S kým“ = jméno jiného NPC z listu, „typ“ = výběr ze seznamu (viz list Typy). Vztah stačí zapsat u jednoho z dvojice.",""],
    ["6. Sloupec ID nech prázdný. Při exportu z aplikace ho aplikace vyplní – když pak soubor upravíš a znovu nahraješ, postavy se aktualizují místo zdvojení.",""],
    ["7. V aplikaci: kronika → NPC → Import z Excelu. Než se cokoli uloží, uvidíš náhled: co přibude, co se změní a co je špatně.",""],
    ["",""],["Odhaleno hráčům","h"],["nic – hráči o NPC nevědí; jméno – znají jen jméno; jméno a fotka – i obličej; vše povolené – všechno, co kronika dovoluje odhalit (podle nastavení kroniky).",""],
    ["Poznámky ST a vztahy hráči nikdy neuvidí.",""],["",""],["Obrázky","h"],["Na Google Disku: soubor → Sdílet → Kdokoli s odkazem → Kopírovat odkaz. Odkaz vlož do sloupce Obrázek.",""],
    ["",""],["Příklad vyplnění najdeš na listu „Příklad“.","i"]];
  lines.forEach(([t,s])=>{const r=wn.addRow([t]);if(s==="t")r.font={bold:true,size:16,color:{argb:"FF8C0D1A"}};else if(s==="h")r.font={bold:true,size:12};else if(s==="i")r.font={italic:true};r.alignment={wrapText:true}});
  // příklad
  const wp=wb.addWorksheet("Příklad",{properties:{tabColor:{argb:"FF7BC47F"}}});wp.addRow(heads);wp.getRow(1).eachCell(c=>{c.font={bold:true,color:{argb:"FFFFFFFF"}};c.fill=hdrFill});
  const ex=[["","Baron Kovář","Kovář","Brujah",9,"Anarchové","Anarchové z Žatecké","Baron","Žatecká brána","Starý anarchista, drží Louny železnou rukou.","Ve skutečnosti spolupracuje s Princem.","","jméno a fotka","Lucie Malá","Childe (potomek)","jeho jediný childe","Princ Veselý","Rival","spor o Žateckou bránu"],
    ["","Lucie Malá","","Brujah",10,"Anarchové","","Kurýrka","Byt nad zastavárnou","Mladá a prchlivá.","","","jméno","Baron Kovář","Sire (stvořitel)",""],
    ["","Princ Veselý","","Ventrue",8,"Camarilla","","Princ","Radnice","Usměvavý a nebezpečný.","Má boon u Barona.","","vše povolené","Baron Kovář","Má u něj laskavost (boon)","menší laskavost z roku 1998"]];
  ex.forEach(r=>wp.addRow(r));XL_COLS.forEach((c,i)=>wp.getColumn(i+1).width=c[3]);
  return wb.xlsx.writeBuffer()}
async function npcTemplate(){try{toast("Připravuji šablonu…");const buf=await xlBuild([],chName(CH.open));xlDownload(buf,`Sablona NPC - ${chName(CH.open)}.xlsx`.replace(/[\\/:*?"<>|]/g,""))}catch(e){toast(e.message||"Šablonu se nepodařilo vytvořit.")}}
async function npcExport(){try{toast("Připravuji export…");const buf=await xlBuild(CH.npcs.slice().sort(npcSort),chName(CH.open));xlDownload(buf,`NPC - ${chName(CH.open)}.xlsx`.replace(/[\\/:*?"<>|]/g,""))}catch(e){toast(e.message||"Export se nepodařil.")}}

// ---------- import ----------
const IMP={rows:null,file:"",busy:false};
function csvParse(t){const out=[];let row=[],f="",q=false;const d=t.includes(";")&&!t.split("\n")[0].includes(",")?";":",";
  for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===d){row.push(f);f=""}else if(c==="\n"){row.push(f);out.push(row);row=[];f=""}else if(c!=="\r")f+=c}
  if(f||row.length){row.push(f);out.push(row)}return out}
const cellTxt=v=>{if(v==null)return "";if(typeof v==="object"){if(v.richText)return v.richText.map(x=>x.text).join("");if(v.text!=null)return String(v.text);if(v.result!=null)return String(v.result);if(v.hyperlink)return v.hyperlink}return String(v).trim()};
async function npcImportFile(file){IMP.file=file.name;IMP.rows=null;let grid=[];
  try{if(/\.csv$/i.test(file.name))grid=csvParse(await file.text());
    else{const EJ=await xlLoad();const wb=new EJ.Workbook();await wb.xlsx.load(await file.arrayBuffer());const ws=wb.getWorksheet("NPC")||wb.worksheets[0];
      ws.eachRow({includeEmpty:false},(row)=>{const a=[];for(let c=1;c<=XL_COLS.length+XL_RELN*3;c++)a.push(cellTxt(row.getCell(c).value));grid.push(a)})}}
  catch(e){toast("Soubor se nepodařilo přečíst – je to šablona z aplikace (.xlsx) nebo CSV?");return}
  // první řádek = hlavička; druhý může být nápověda
  const start=grid.length>1&&/povinné|nevyplňuj|výběr/i.test(grid[1].join(" "))?2:1;
  const data=grid.slice(start).filter(r=>r.some(x=>String(x).trim()));
  const ids=new Set(CH.npcs.map(n=>n.id)),byName={};CH.npcs.forEach(n=>{if(n.name)byName[lc(n.name)]=n});
  const rows=data.map((r,i)=>{const o={line:i+start+1,err:[],warn:[]};XL_COLS.forEach(([k],j)=>o[k]=String(r[j]??"").trim());
    o.rels=[];for(let k=0;k<XL_RELN;k++){const to=String(r[XL_COLS.length+k*3]??"").trim(),ty=String(r[XL_COLS.length+1+k*3]??"").trim(),note=String(r[XL_COLS.length+2+k*3]??"").trim();if(to)o.rels.push({toName:to,type:relByName(ty)||"other",note,rawType:ty})}
    if(!o.name)o.err.push("chybí jméno");
    o.match=o.id&&ids.has(o.id)?CH.npcs.find(n=>n.id===o.id):(o.name&&byName[lc(o.name)])||null;
    if(o.reveal&&!REV_OPTS.includes(lc(o.reveal)))o.warn.push(`neznámé „Odhaleno“: ${o.reveal} (beru jako „nic“)`);
    o.rels.forEach(x=>{if(x.rawType&&relByName(x.rawType)==="other"&&lc(x.rawType)!=="jiné")x.warnType=true});return o});
  const names=new Set([...rows.map(r=>lc(r.name)),...CH.npcs.map(n=>lc(n.name||""))]);const seen={};
  rows.forEach(r=>{if(r.name){const k=lc(r.name);if(seen[k])r.err.push(`jméno je v souboru dvakrát (řádek ${seen[k]})`);else seen[k]=r.line}
    r.rels.forEach(x=>{if(!names.has(lc(x.toName)))r.warn.push(`vztah k „${x.toName}“ – takové NPC neexistuje, vztah se přeskočí`);if(x.warnType)r.warn.push(`neznámý typ vztahu „${x.rawType}“ → Jiné`)})});
  IMP.rows=rows;render()}
async function npcImportRun(){const rows=(IMP.rows||[]).filter(r=>!r.err.length);if(!rows.length)return;IMP.busy=true;render();const chid=CH.open,m=CH.d?.meta;let ok=0,bad=0;
  // 1) id pro všechny řádky (kvůli vztahům mezi nimi)
  const idOf={};CH.npcs.forEach(n=>{if(n.name)idOf[lc(n.name)]=n.id});rows.forEach(r=>{r.nid=r.match?r.match.id:(uid()+uid());idOf[lc(r.name)]=r.nid});
  for(const r of rows){const base=r.match?clone(r.match):{id:r.nid,rev:{},created:Date.now()};
    XL_COLS.forEach(([k])=>{if(k==="id"||k==="reveal")return;if(r[k]!==""||!r.match)base[k]=r[k]});
    const rv=lc(r.reveal||"");if(r.reveal!==""||!r.match){const cfg=npcCfg(m);base.rev={};if(rv==="jméno"||rv==="jméno a fotka"||rv==="vše povolené")base.rev.name=true;if(rv==="jméno a fotka"||rv==="vše povolené")base.rev.img=true;
      if(rv==="vše povolené")NPC_CFGABLE.forEach(k=>{if(cfg[k]==="on")base.rev[k]=true})}
    const rels=r.rels.filter(x=>idOf[lc(x.toName)]&&idOf[lc(x.toName)]!==base.id).map(x=>{const old=(base.rels||[]).find(y=>y.to===idOf[lc(x.toName)]&&y.type===x.type);const o={to:idOf[lc(x.toName)],type:x.type,note:x.note,hist:old?.hist||[]};if(!old)relLog(o,null,x.type);return o});
    if(rels.length||!r.match){const keep=(base.rels||[]).filter(x=>!rels.some(y=>y.to===x.to&&y.type===x.type));base.rels=[...keep,...rels]}
    base.updated=Date.now();if(npcPubOf(base,m)&&!base.firstRev)base.firstRev=Date.now();
    try{const body={...base};delete body.id;Object.keys(body).forEach(k=>{if(body[k]===undefined)delete body[k]});await cloud.db.doc(`chronicles/${chid}/npcs/${base.id}`).set(body);
      const pub=npcPubOf(base,m),pref=cloud.db.doc(`chronicles/${chid}/npcPub/${base.id}`);if(pub){pub.at=base.firstRev;await pref.set(pub)}else await pref.delete().catch(()=>{});
      const i=CH.npcs.findIndex(x=>x.id===base.id);if(i>=0)CH.npcs[i]=base;else CH.npcs.push(base);ok++}catch(e){bad++}}
  if(typeof mapRepublishAll==="function")await mapRepublishAll();
  IMP.busy=false;IMP.rows=null;toast(`Import hotový: ${ok} NPC uloženo${bad?`, ${bad} se nepovedlo`:""}`);render()}
function vImport(){const R=IMP.rows;if(!R)return "";const nw=R.filter(r=>!r.err.length&&!r.match).length,up=R.filter(r=>!r.err.length&&r.match).length,er=R.filter(r=>r.err.length).length,relc=R.reduce((a,r)=>a+r.rels.length,0);
  return `<div class="modal-bg"><div class="modal impmodal" data-stop="1"><h3 style="margin:0 0 6px">Import NPC – náhled</h3><p class="small muted" style="margin:0 0 10px">Soubor: ${esc(IMP.file)}. Nic se zatím neuložilo.</p>
    <div class="inline" style="gap:8px;flex-wrap:wrap;margin-bottom:10px"><span class="chip chron">+ ${nw} nových</span><span class="chip">↻ ${up} aktualizací</span><span class="chip">${relc} vztahů</span>${er?`<span class="chip warnchip">✕ ${er} s chybou (přeskočí se)</span>`:""}</div>
    <div class="imptable"><table class="chtable"><thead><tr><th>Řádek</th><th>Jméno</th><th>Co se stane</th><th>Sekta / frakce</th><th>Odhaleno</th><th>Vztahy</th><th>Upozornění</th></tr></thead><tbody>
    ${R.map(r=>`<tr class="${r.err.length?"imperr":""}"><td class="mono">${r.line}</td><td><b>${esc(r.name||"—")}</b></td><td>${r.err.length?"přeskočí se":r.match?"aktualizace":"nové NPC"}</td><td>${esc([r.sect,r.faction].filter(Boolean).join(" · "))}</td><td>${esc(r.reveal||"nic")}</td>
      <td class="small">${r.rels.map(x=>`${esc(RELT[x.type]?.n||"Jiné")} → ${esc(x.toName)}`).join("<br>")}</td><td class="small">${[...r.err.map(e=>`<span style="color:var(--blood)">${esc(e)}</span>`),...r.warn.map(esc)].join("<br>")}</td></tr>`).join("")}</tbody></table></div>
    <div class="inline" style="gap:8px;margin-top:12px"><button class="btn pri" data-act="npcImpRun"${IMP.busy||!(nw+up)?" disabled":""}>${IMP.busy?"Ukládám…":`Importovat ${nw+up} NPC`}</button><button class="btn" data-act="npcImpCancel"${IMP.busy?" disabled":""}>Zrušit</button></div></div></div>`}

// ---------- vztahy v editoru NPC ----------
function relEditor(E){const others=CH.npcs.filter(n=>n.id!==E.id).sort(npcSort),inc=CH.npcs.filter(n=>n.id!==E.id&&(n.rels||[]).some(r=>r.to===E.id));
  return `<details class="card" id="npcRelD" style="margin-top:12px"${(E.rels||[]).length?" open":""}><summary style="cursor:pointer"><b>Vztahy</b> <span class="small muted">– jen pro Vypravěče (${(E.rels||[]).length})</span></summary>
   ${(E.rels||[]).map((r,i)=>`<div class="inline relrow" style="gap:6px;margin-top:8px;flex-wrap:wrap"><span class="mdot" style="background:${RELT[r.type]?.c||"#999"}"></span>
     <select data-rel="type" data-i="${i}" id="rel_t${i}">${REL_TYPES.map(([k,n])=>`<option value="${k}"${r.type===k?" selected":""}>${esc(n)}</option>`).join("")}</select><span>→</span>
     <select data-rel="to" data-i="${i}" id="rel_to${i}">${others.map(n=>`<option value="${esc(n.id)}"${r.to===n.id?" selected":""}>${esc(n.name||"Bez jména")}</option>`).join("")}</select>
     <input type="text" data-rel="note" data-i="${i}" id="rel_n${i}" value="${esc(r.note||"")}" placeholder="poznámka" style="flex:1;min-width:140px"><button class="btn sm ghost" data-act="relDel" data-i="${i}" title="Ukončit vztah (zůstane v archivu)">×</button></div>
     ${(r.hist||[]).length?`<div class="relhist">${esc(relHistTxt(r))}</div>`:""}`).join("")}
   ${others.length?`<button class="btn sm" data-act="relAdd" style="margin-top:8px">+ Přidat vztah</button>`:`<p class="small muted">Nejdřív založ další NPC.</p>`}
   ${(E.relEnded||[]).length?`<details style="margin-top:10px"><summary class="small" style="cursor:pointer">Ukončené vztahy (${E.relEnded.length})</summary>${E.relEnded.map((r,i)=>`<div class="small" style="margin-top:6px"><span class="mdot" style="background:${RELT[r.type]?.c||"#999"};opacity:.5"></span> <s>${esc(RELT[r.type]?.n||"Jiné")} → ${esc(CH.npcs.find(n=>n.id===r.to)?.name||"?")}</s>${r.note?` – ${esc(r.note)}`:""} <button class="btn sm ghost" data-act="relRestore" data-i="${i}">obnovit</button><div class="relhist">${esc(relHistTxt(r))}</div></div>`).join("")}</details>`:""}
   ${inc.length?`<p class="small muted" style="margin:10px 0 0">Vztahy od ostatních: ${inc.map(n=>(n.rels||[]).filter(r=>r.to===E.id).map(r=>`${esc(n.name||"?")} (${esc(RELT[r.type]?.n||"Jiné")})`).join(", ")).join(", ")}</p>`:""}</details>`}
document.addEventListener("input",e=>{const t=e.target;if(!t.dataset||!t.dataset.rel||t.dataset.rel==="rev"||!NPCED.data)return;const r=(NPCED.data.rels||[])[+t.dataset.i];if(!r)return;
  if(t.dataset.rel==="type"&&r.type!==t.value)relLog(r,r.type,t.value);r[t.dataset.rel]=t.value;npcTouch();if(t.dataset.rel!=="note")setTimeout(render,0)});

// ---------- síť vztahů (graf) ----------
const NET={pos:{},x:0,y:0,z:1,drag:null,sel:null,hide:{},init:null,sim:0};
function netNodes(){return CH.npcs.map(n=>({id:n.id,name:n.name||"Bez jména",img:n.img,col:netCol(n),n}))}
function netEdges(){const ids=new Set(CH.npcs.map(n=>n.id)),E=[];CH.npcs.forEach(n=>(n.rels||[]).forEach((r,i)=>{if(ids.has(r.to)&&!NET.hide[r.type])E.push({a:n.id,b:r.to,type:r.type,note:r.note,i,r})}));return E}
const NET_SECT={camarilla:"#5aa9e6",anarchové:"#d72638",sabat:"#8e5bd9",nezávislí:"#7bc47f","thin-blood":"#e0a43a"};
function netCol(n){return NET_SECT[lc(n.sect||"")]||"#8a7c7c"}
// jednoduchá silová simulace – rozmístí uzly, aby se nepřekrývaly a spojené byly blízko
function netLayout(){const N=netNodes(),E=netEdges(),P=NET.pos;const W=900,H=650;
  N.forEach((n,i)=>{if(!P[n.id]){const a=i*2.4,r=60+8*i;P[n.id]={x:W/2+Math.cos(a)*r,y:H/2+Math.sin(a)*r}}});
  for(let it=0;it<260;it++){const F={};N.forEach(n=>F[n.id]={x:0,y:0});
    for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=P[N[i].id],b=P[N[j].id];let dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||1;const f=9000/(d*d);F[N[i].id].x+=dx/d*f;F[N[i].id].y+=dy/d*f;F[N[j].id].x-=dx/d*f;F[N[j].id].y-=dy/d*f}
    E.forEach(e=>{const a=P[e.a],b=P[e.b];if(!a||!b)return;let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;const f=(d-170)*.04;F[e.a].x+=dx/d*f;F[e.a].y+=dy/d*f;F[e.b].x-=dx/d*f;F[e.b].y-=dy/d*f});
    N.forEach(n=>{F[n.id].x+=(W/2-P[n.id].x)*.004;F[n.id].y+=(H/2-P[n.id].y)*.004;const t=Math.max(.5,8*(1-it/260));P[n.id].x+=Math.max(-t,Math.min(t,F[n.id].x));P[n.id].y+=Math.max(-t,Math.min(t,F[n.id].y))})}}
function vNet(m){if(!chCanManage(m))return `<div class="empty">Síť vztahů vidí jen Vypravěč.</div>`;
  const N=netNodes();if(NET.init!==CH.open+":"+N.length){NET.init=CH.open+":"+N.length;netLayout();setTimeout(netFit,0)}
  const E=netEdges(),P=NET.pos,sel=NET.sel&&CH.npcs.find(n=>n.id===NET.sel);
  const used=new Set();CH.npcs.forEach(n=>(n.rels||[]).forEach(r=>used.add(r.type)));
  const pairs={};E.forEach(e=>{const k=[e.a,e.b].sort().join("|");pairs[k]=(pairs[k]||0)+1});const seen={};
  const edges=E.map(e=>{const a=P[e.a],b=P[e.b];if(!a||!b)return "";const k=[e.a,e.b].sort().join("|"),idx=(seen[k]=(seen[k]||0)+1)-1,cnt=pairs[k];const off=(idx-(cnt-1)/2)*34*(e.a>e.b?-1:1);
    const mx=(a.x+b.x)/2,my=(a.y+b.y)/2,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,cx=mx-dy/d*off,cy=my+dx/d*off;
    const ex=b.x-dx/d*34,ey=b.y-dy/d*34,c=RELT[e.type]?.c||"#999",dim=NET.sel&&e.a!==NET.sel&&e.b!==NET.sel;
    return `<g class="nedge${dim?" dim":""}" data-a="${esc(e.a)}" data-i="${e.i}"><path class="hit" d="M${a.x},${a.y} Q${cx},${cy} ${ex},${ey}"/><path d="M${a.x},${a.y} Q${cx},${cy} ${ex},${ey}" stroke="${c}" marker-end="url(#ar_${e.type})"/><title>${esc(CH.npcs.find(n=>n.id===e.a)?.name||"")} → ${esc(RELT[e.type]?.n||"")} → ${esc(CH.npcs.find(n=>n.id===e.b)?.name||"")}${e.note?": "+esc(e.note):""}${(e.r.hist||[]).length?"\n"+esc(relHistTxt(e.r)):""}</title></g>`}).join("");
  const nodes=N.map(n=>{const p=P[n.id],dim=NET.sel&&n.id!==NET.sel&&!E.some(e=>(e.a===NET.sel&&e.b===n.id)||(e.b===NET.sel&&e.a===n.id));const hid=!npcPubOf(n.n,m);
    return `<g class="nnode${n.id===NET.sel?" sel":""}${dim?" dim":""}" data-nid="${esc(n.id)}" transform="translate(${p.x},${p.y})"><circle r="30" fill="#120a0c" stroke="${n.col}" stroke-width="3"${hid?' stroke-dasharray="5 4"':""}/>
      ${n.img?`<clipPath id="cp_${esc(n.id)}"><circle r="27"/></clipPath><image href="${esc(driveImg(n.img))}" x="-27" y="-27" width="54" height="54" clip-path="url(#cp_${esc(n.id)})" preserveAspectRatio="xMidYMid slice"/>`:`<text class="ninit" text-anchor="middle" dominant-baseline="central">${esc(n.name.split(/\s+/).filter(Boolean).map(w=>w[0]).slice(0,2).join("").toUpperCase()||"?")}</text>`}
      <text class="nlab" y="46" text-anchor="middle">${esc(n.name)}</text></g>`}).join("");
  const rels=sel?[...(sel.rels||[]).map(r=>({dir:"→",o:CH.npcs.find(n=>n.id===r.to),r})),...CH.npcs.filter(n=>n.id!==sel.id).flatMap(n=>(n.rels||[]).filter(r=>r.to===sel.id).map(r=>({dir:"←",o:n,r})))]:[];
  return `<div class="inline btool" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"><button class="btn sm" data-act="netZoom" data-d="1.25">＋</button><button class="btn sm" data-act="netZoom" data-d="0.8">－</button><button class="btn sm" data-act="netFit">Zobrazit vše</button><button class="btn sm" data-act="netRelayout">Znovu rozložit</button><button class="btn sm${NET.mode==="draw"?" pri":""}" data-act="netDraw" title="Táhni od jednoho NPC k druhému">✎ Kreslit vztah</button>
     <span class="small muted" style="margin-left:8px">Typy:</span>${REL_TYPES.filter(([k])=>used.has(k)).map(([k,n,c])=>`<label class="netlg${NET.hide[k]?" off":""}"><input type="checkbox" data-act="netHide" data-k="${k}"${NET.hide[k]?"":" checked"}><span class="mdot" style="background:${c}"></span>${esc(n)}</label>`).join("")||'<span class="small muted">zatím žádné vztahy</span>'}</div>
   <div class="netwrap"><div class="board netboard" id="netBoard"><svg id="netSvg" width="100%" height="100%"><defs>${REL_TYPES.map(([k,,c])=>`<marker id="ar_${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join("")}</defs>
     <g id="netPlane" transform="translate(${NET.x},${NET.y}) scale(${NET.z})">${edges}<line id="netTmp" class="nettmp" x1="0" y1="0" x2="0" y2="0" style="display:none"/>${nodes}</g></svg>${N.length?"":`<div class="bempty">Zatím žádná NPC.</div>`}</div>
    ${sel?`<div class="card netside"><div class="inline" style="gap:8px"><b class="grow">${esc(sel.name||"Bez jména")}</b><button class="btn sm ghost" data-act="netSel" data-id="">×</button></div><p class="small muted" style="margin:2px 0 8px">${esc([sel.clan,sel.sect,sel.faction,sel.role].filter(Boolean).join(" · "))}</p>
      ${rels.length?rels.map(x=>`<div class="small" style="padding:4px 0;border-bottom:1px dashed var(--line)"><span class="mdot" style="background:${RELT[x.r.type]?.c}"></span> ${x.dir==="→"?`<b>${esc(RELT[x.r.type]?.n||"")}</b> → ${esc(x.o?.name||"?")}`:`${esc(x.o?.name||"?")} → <b>${esc(RELT[x.r.type]?.n||"")}</b>`}${x.r.note?`<br><span class="muted">${esc(x.r.note)}</span>`:""}${(x.r.hist||[]).length>1?`<div class="relhist">${esc(relHistTxt(x.r))}</div>`:""}</div>`).join(""):'<p class="small muted">Žádné vztahy.</p>'}
      <button class="btn sm" data-act="netEdit" data-id="${esc(sel.id)}" style="margin-top:10px">Upravit NPC</button></div>`:""}</div>
   <p class="small muted" style="margin-top:6px">${NET.mode==="draw"?"<b>Režim kreslení:</b> táhni od NPC, které vztah má, k tomu druhému. Šipka povede od prvního k druhému.":"Táhni plochu, kolečkem přibližuj, uzly jde přesouvat. Klik na NPC zvýrazní jeho vztahy, klik na šipku vztah upraví."} Barva kruhu = sekta, přerušovaný kruh = hráči o NPC neví.</p>
   ${netPopup()}`}
function netPopup(){const P=NET.pick;if(!P)return "";const a=CH.npcs.find(n=>n.id===P.a),b=CH.npcs.find(n=>n.id===(P.edit?a?.rels?.[P.i]?.to:P.b));if(!a||!b)return "";const r=P.edit?a.rels[P.i]:null;
  return `<div class="modal-bg" data-act="netPickClose"><div class="modal" data-stop="1" style="max-width:460px"><h3 style="margin:0 0 4px">${P.edit?"Upravit vztah":"Nový vztah"}</h3><p class="small muted" style="margin:0 0 12px"><b>${esc(a.name||"?")}</b> → <b>${esc(b.name||"?")}</b></p>
   <label class="field"><span class="label">Typ vztahu</span><select id="netPickType">${REL_TYPES.map(([k,n])=>`<option value="${k}"${(r?.type||"ally")===k?" selected":""}>${esc(n)}</option>`).join("")}</select></label>
   <label class="field" style="margin-top:8px"><span class="label">Poznámka</span><input type="text" id="netPickNote" value="${esc(r?.note||"")}" placeholder="např. zradil ho na Elysiu"></label>
   ${r&&(r.hist||[]).length?`<div class="relhist" style="margin-top:8px">Historie: ${esc(relHistTxt(r))}</div>`:""}
   <div class="inline" style="gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn pri" data-act="netPickSave">Uložit</button><button class="btn" data-act="netPickClose">Zrušit</button>${r?`<span style="margin-left:auto"><button class="btn ghost" data-act="netPickEnd">Ukončit vztah</button></span>`:""}</div></div></div>`}
function netApply(){const g=document.getElementById("netPlane");if(g)g.setAttribute("transform",`translate(${NET.x},${NET.y}) scale(${NET.z})`)}
function netFit(){const b=document.getElementById("netBoard"),ps=Object.entries(NET.pos).filter(([id])=>CH.npcs.some(n=>n.id===id)).map(([,p])=>p);if(!b||!ps.length)return;
  const x0=Math.min(...ps.map(p=>p.x))-60,x1=Math.max(...ps.map(p=>p.x))+60,y0=Math.min(...ps.map(p=>p.y))-50,y1=Math.max(...ps.map(p=>p.y))+70,W=b.clientWidth,H=b.clientHeight;
  NET.z=Math.max(.2,Math.min(1.6,Math.min(W/(x1-x0),H/(y1-y0))));NET.x=(W-(x1-x0)*NET.z)/2-x0*NET.z;NET.y=(H-(y1-y0)*NET.z)/2-y0*NET.z;netApply()}
document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("#netBoard");if(!b||e.button>0)return;const nd=e.target.closest(".nnode"),ed=e.target.closest(".nedge");
  if(NET.mode==="draw"&&nd){const p=NET.pos[nd.dataset.nid];NET.link={a:nd.dataset.nid};const l=document.getElementById("netTmp");if(l){l.setAttribute("x1",p.x);l.setAttribute("y1",p.y);l.setAttribute("x2",p.x);l.setAttribute("y2",p.y);l.style.display=""}b.setPointerCapture&&b.setPointerCapture(e.pointerId);e.preventDefault();return}
  if(ed&&!nd){NET.edgeDown={a:ed.dataset.a,i:+ed.dataset.i,sx:e.clientX,sy:e.clientY}}
  NET.drag={sx:e.clientX,sy:e.clientY,x:NET.x,y:NET.y,id:nd?nd.dataset.nid:null,el:nd,moved:false,px:nd?NET.pos[nd.dataset.nid].x:0,py:nd?NET.pos[nd.dataset.nid].y:0};b.setPointerCapture&&b.setPointerCapture(e.pointerId);e.preventDefault()});
document.addEventListener("pointermove",e=>{if(NET.link){const b=document.getElementById("netBoard"),l=document.getElementById("netTmp");if(b&&l){const r=b.getBoundingClientRect();l.setAttribute("x2",(e.clientX-r.left-NET.x)/NET.z);l.setAttribute("y2",(e.clientY-r.top-NET.y)/NET.z)}return}
  const D=NET.drag;if(!D)return;const dx=e.clientX-D.sx,dy=e.clientY-D.sy;if(!D.moved&&Math.hypot(dx,dy)<4)return;D.moved=true;
  if(D.id){NET.pos[D.id]={x:D.px+dx/NET.z,y:D.py+dy/NET.z};D.el.setAttribute("transform",`translate(${NET.pos[D.id].x},${NET.pos[D.id].y})`)}else{NET.x=D.x+dx;NET.y=D.y+dy;netApply()}});
document.addEventListener("pointerup",e=>{if(NET.link){const L=NET.link;NET.link=null;const l=document.getElementById("netTmp");if(l)l.style.display="none";
    const t=document.elementFromPoint(e.clientX,e.clientY),nd=t&&t.closest&&t.closest(".nnode");if(nd&&nd.dataset.nid!==L.a){NET.pick={a:L.a,b:nd.dataset.nid};render()}return}
  const ED=NET.edgeDown;NET.edgeDown=null;const D=NET.drag;if(!D)return;NET.drag=null;if(ED&&!D.moved&&!D.id){NET.pick={a:ED.a,i:ED.i,edit:true};render();return}if(D.id&&!D.moved){NET.sel=NET.sel===D.id?null:D.id;render()}else if(D.id)render()});
document.addEventListener("wheel",e=>{const b=e.target.closest&&e.target.closest("#netBoard");if(!b)return;e.preventDefault();const r=b.getBoundingClientRect(),cx=e.clientX-r.left,cy=e.clientY-r.top,f=e.deltaY<0?1.12:1/1.12,nz=Math.max(.2,Math.min(3,NET.z*f));
  NET.x=cx-(cx-NET.x)*(nz/NET.z);NET.y=cy-(cy-NET.y)*(nz/NET.z);NET.z=nz;netApply()},{passive:false});
// během tažení v grafu nepřekreslovat (živé aktualizace počkají)
{const _lr=liveRender;liveRender=function(){if(NET.drag)return;_lr()}}

Object.assign(A,{
  npcTpl:()=>npcTemplate(),npcExp:()=>npcExport(),npcImp:()=>document.getElementById("npcImpFile")?.click(),
  npcImpRun:()=>npcImportRun(),npcImpCancel:()=>{IMP.rows=null;render()},
  relAdd:()=>{const E=NPCED.data;if(!E)return;const o=CH.npcs.find(n=>n.id!==E.id);if(!o)return;E.rels=E.rels||[];const r={to:o.id,type:"ally",note:""};relLog(r,null,"ally");E.rels.push(r);npcSaveNow().then(render)},
  relDel:t=>{const E=NPCED.data;if(!E)return;relEnd(E,+t.dataset.i);npcSaveNow().then(render);toast("Vztah ukončen – najdeš ho v archivu")},
  relRestore:t=>{const E=NPCED.data;if(!E)return;const r=E.relEnded.splice(+t.dataset.i,1)[0];if(!r)return;relLog(r,null,r.type);E.rels=E.rels||[];E.rels.push(r);npcSaveNow().then(render)},
  netZoom:t=>{const b=document.getElementById("netBoard");if(!b)return;const f=+t.dataset.d,cx=b.clientWidth/2,cy=b.clientHeight/2,nz=Math.max(.2,Math.min(3,NET.z*f));NET.x=cx-(cx-NET.x)*(nz/NET.z);NET.y=cy-(cy-NET.y)*(nz/NET.z);NET.z=nz;netApply()},
  netFit:()=>netFit(),netRelayout:()=>{NET.pos={};netLayout();render();setTimeout(netFit,0)},netHide:t=>{NET.hide[t.dataset.k]=!t.checked;render()},
  netSel:t=>{NET.sel=t.dataset.id||null;render()},
  netDraw:()=>{NET.mode=NET.mode==="draw"?null:"draw";render()},
  netPickClose:(t,e)=>{if(e&&e.target.closest("[data-stop]")&&!t.matches("button"))return;NET.pick=null;render()},
  netPickSave:async()=>{const P=NET.pick,a0=CH.npcs.find(n=>n.id===P?.a);if(!a0)return;const a=clone(a0);a.rels=a.rels||[];const type=document.getElementById("netPickType").value,note=document.getElementById("netPickNote").value.trim();
    if(P.edit){const r=a.rels[P.i];if(!r)return;if(r.type!==type)relLog(r,r.type,type);r.type=type;r.note=note}else{const r={to:P.b,type,note};relLog(r,null,type);a.rels.push(r)}
    NET.pick=null;await relSave(a);render();toast(P.edit?"Vztah upraven":"Vztah přidán")},
  netPickEnd:async()=>{const P=NET.pick,a0=CH.npcs.find(n=>n.id===P?.a);if(!a0||!P.edit)return;const a=clone(a0);relEnd(a,P.i);NET.pick=null;await relSave(a);render();toast("Vztah ukončen – zůstane v archivu u NPC")},netEdit:t=>{UI.chTab="npc";npcSelect(t.dataset.id)}});
document.addEventListener("change",e=>{if(e.target.id==="npcImpFile"&&e.target.files[0]){npcImportFile(e.target.files[0]);e.target.value=""}});
