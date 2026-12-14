/* ===================== OBRÁZEK POSTAVY: výřez (posun, zoom, na hlavu) + prohlížení ===================== */
const PORT_FULL=900,PORT_OUT=320;
const portChar=id=>PEEK&&PEEK.c&&PEEK.c.id===id?PEEK.c:S.chars[id];
const portCanEdit=id=>PEEK&&PEEK.c&&PEEK.c.id===id?!PEEK.ro:!!S.chars[id];
const portSrc=c=>c&&(c.portraitFull||c.portrait)||"";
const loadImg=src=>new Promise((ok,ko)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=ko;im.src=src});
function portClamp(cr,W,H){const s=Math.min(W,H)/Math.max(1,cr.z),hx=s/2/W,hy=s/2/H;
  cr.cx=Math.min(1-hx,Math.max(hx,cr.cx));cr.cy=Math.min(1-hy,Math.max(hy,cr.cy));return cr}
function portHead(W,H){if(H>W*1.15){const s=Math.min(W,H*0.2);return portClamp({cx:.5,cy:(s/2+H*.01)/H,z:Math.min(W,H)/s},W,H)}
  return portClamp({cx:.5,cy:.38,z:1.5},W,H)}
function portDefault(W,H){return portClamp({cx:.5,cy:H>W?.4:.5,z:1},W,H)}
async function portRender(c){const im=await loadImg(portSrc(c)),W=im.naturalWidth,H=im.naturalHeight,cr=portClamp({...(c.portraitCrop||portDefault(W,H))},W,H),s=Math.min(W,H)/cr.z;
  const cv=document.createElement("canvas");cv.width=cv.height=PORT_OUT;const g=cv.getContext("2d");g.fillStyle="#1a1414";g.fillRect(0,0,PORT_OUT,PORT_OUT);
  g.imageSmoothingQuality="high";g.drawImage(im,cr.cx*W-s/2,cr.cy*H-s/2,s,s,0,0,PORT_OUT,PORT_OUT);return cv.toDataURL("image/jpeg",.86)}
function portTouch(c){if(PEEK&&PEEK.c===c){PEEK.dirty=true;touch("c_"+c.id)}else touch("c_"+c.id)}

// nahrání: uloží se zmenšený originál + výřez; hned se otevře úprava výřezu
setPortrait=async function(id,file){const c=portChar(id);if(!c)return;if(!/^image\//.test(file.type)){toast("Tohle není obrázek.");return}
  try{const url=URL.createObjectURL(file),im=await loadImg(url);let W=im.naturalWidth,H=im.naturalHeight;const k=Math.min(1,PORT_FULL/Math.max(W,H));W=Math.round(W*k);H=Math.round(H*k);
    const cv=document.createElement("canvas");cv.width=W;cv.height=H;const g=cv.getContext("2d");g.fillStyle="#1a1414";g.fillRect(0,0,W,H);g.imageSmoothingQuality="high";g.drawImage(im,0,0,W,H);URL.revokeObjectURL(url);
    c.portraitFull=cv.toDataURL("image/jpeg",.82);c.portraitCrop=H>W*1.5?portHead(W,H):portDefault(W,H);c.portrait=await portRender(c);portTouch(c);render();
    portEdit(id,true)}catch(e){toast("Obrázek se nepodařilo načíst.")}};
{const _rm=A.rmPortrait;A.rmPortrait=()=>{const c=cur();if(c){delete c.portraitFull;delete c.portraitCrop}_rm()}}

/* ---------- úprava výřezu ---------- */
let PE=null;
async function portEdit(id,fresh){const c=portChar(id);if(!c||!portSrc(c))return;portClose();
  const im=await loadImg(portSrc(c)),W=im.naturalWidth,H=im.naturalHeight,V=300;
  PE={id,c,W,H,V,src:im.src,cr:portClamp({...(c.portraitCrop||portDefault(W,H))},W,H)};
  const el=document.createElement("div");el.className="portov";el.id="portEdit";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Výřez obrázku");
  el.innerHTML=`<div class="portbox"><h3 style="margin:0 0 4px">Výřez obrázku</h3>
    <p class="small muted" style="margin:0 0 10px">${fresh?"Obrázek je nahraný. ":""}Táhni obrázek myší nebo prstem, kolečkem nebo posuvníkem přibliž. V kruhu je to, co bude vidět v ikoně postavy.</p>
    <div class="portvp" style="width:${V}px;height:${V}px"><img src="${PE.src}" alt="" draggable="false"><div class="portmask"></div></div>
    <label class="small portzoom">Přiblížení <input type="range" min="1" max="6" step="0.01" value="${PE.cr.z}" id="portZ"></label>
    <div class="inline" style="gap:6px;flex-wrap:wrap;justify-content:center;margin:6px 0 12px"><button class="btn sm" data-pe="head">🎯 Zaměřit na hlavu</button><button class="btn sm ghost" data-pe="fit">Celý obrázek</button></div>
    <div class="inline" style="gap:8px;justify-content:flex-end"><button class="btn" data-pe="cancel">Zrušit</button><button class="btn pri" data-pe="save">Uložit výřez</button></div></div>`;
  document.body.appendChild(el);portDraw();setTimeout(()=>el.querySelector("[data-pe=save]").focus(),30)}
function portDraw(){if(!PE)return;const {W,H,V,cr}=PE,s=Math.min(W,H)/cr.z,k=V/s,img=document.querySelector("#portEdit .portvp img");if(!img)return;
  img.style.width=W*k+"px";img.style.height=H*k+"px";img.style.left=(V/2-cr.cx*W*k)+"px";img.style.top=(V/2-cr.cy*H*k)+"px";const z=document.getElementById("portZ");if(z&&+z.value!==cr.z)z.value=cr.z}
function portClose(){const e=document.getElementById("portEdit");if(e)e.remove();PE=null}
async function portSave(){if(!PE)return;const {c,cr}=PE;portClose();c.portraitCrop={cx:+cr.cx.toFixed(4),cy:+cr.cy.toFixed(4),z:+cr.z.toFixed(3)};
  if(!c.portraitFull&&c.portrait)c.portraitFull=c.portrait;c.portrait=await portRender(c);portTouch(c);render();toast("Výřez uložen")}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pe]");if(!b||!PE)return;const a=b.dataset.pe;
  if(a==="cancel")portClose();else if(a==="save")portSave();else if(a==="head"){PE.cr=portHead(PE.W,PE.H);portDraw()}else if(a==="fit"){PE.cr=portDefault(PE.W,PE.H);PE.cr.cx=.5;PE.cr.cy=.5;portClamp(PE.cr,PE.W,PE.H);portDraw()}});
document.addEventListener("input",e=>{if(e.target.id==="portZ"&&PE){PE.cr.z=+e.target.value;portClamp(PE.cr,PE.W,PE.H);portDraw()}});
{let D=null;
  document.addEventListener("pointerdown",e=>{const vp=e.target.closest&&e.target.closest("#portEdit .portvp");if(!vp||!PE)return;e.preventDefault();D={x:e.clientX,y:e.clientY};try{vp.setPointerCapture(e.pointerId)}catch(x){}vp.classList.add("drag")});
  document.addEventListener("pointermove",e=>{if(!D||!PE)return;const {W,H,V,cr}=PE,s=Math.min(W,H)/cr.z,k=V/s;cr.cx-=(e.clientX-D.x)/(W*k);cr.cy-=(e.clientY-D.y)/(H*k);D={x:e.clientX,y:e.clientY};portClamp(cr,W,H);portDraw()});
  const up=()=>{D=null;const vp=document.querySelector("#portEdit .portvp");if(vp)vp.classList.remove("drag")};document.addEventListener("pointerup",up);document.addEventListener("pointercancel",up)}
document.addEventListener("wheel",e=>{if(!PE||!(e.target.closest&&e.target.closest("#portEdit .portvp")))return;e.preventDefault();PE.cr.z=Math.min(6,Math.max(1,PE.cr.z*(e.deltaY<0?1.08:1/1.08)));portClamp(PE.cr,PE.W,PE.H);portDraw()},{passive:false});

/* ---------- prohlížení obrázku (klik na ikonu) ---------- */
function portView(id){const c=portChar(id);if(!c||!portSrc(c))return;portViewClose();const ed=portCanEdit(id);
  const el=document.createElement("div");el.className="portov portlb";el.id="portView";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Obrázek postavy");
  el.innerHTML=`<figure class="portfig"><img src="${portSrc(c)}" alt="Obrázek postavy ${esc(c.name||"")}"><figcaption><b>${esc(c.name||"Bez jména")}</b>${c.clan?` <span class="muted">· ${esc(c.clan)}</span>`:""}</figcaption>
    <div class="inline" style="gap:6px;flex-wrap:wrap;justify-content:center">${ed?`<button class="btn sm" data-pv="crop">✂ Upravit výřez</button><button class="btn sm" data-pv="new">Nahrát jiný</button><button class="btn sm ghost" data-pv="rm">Odebrat</button>`:""}<button class="btn sm pri" data-pv="close">Zavřít</button></div></figure>`;
  el.dataset.id=id;document.body.appendChild(el);setTimeout(()=>el.querySelector("[data-pv=close]").focus(),30)}
function portViewClose(){const e=document.getElementById("portView");if(e)e.remove()}
document.addEventListener("click",e=>{const lb=document.getElementById("portView");if(!lb||!lb.contains(e.target))return;const b=e.target.closest("[data-pv]"),id=lb.dataset.id;
  if(!b){if(e.target===lb)portViewClose();return}const a=b.dataset.pv;portViewClose();
  if(a==="crop")portEdit(id);else if(a==="new"){const inp=document.querySelector(`.avatar input[data-id="${CSS.escape(id)}"]`);if(inp)inp.click()}
  else if(a==="rm"){const c=portChar(id);if(c){delete c.portrait;delete c.portraitFull;delete c.portraitCrop;portTouch(c);render();toast("Obrázek odebrán")}}});
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(document.getElementById("portEdit")){portClose();e.stopPropagation()}else if(document.getElementById("portView")){portViewClose();e.stopPropagation()}},true);
// klik na ikonu s obrázkem = zobrazit (nahrání jen u prázdné ikony)
document.addEventListener("click",e=>{const av=e.target.closest&&e.target.closest(".avatar");if(!av||av.classList.contains("empty")||e.target.tagName==="INPUT")return;
  const inp=av.querySelector("input[data-id]");if(!inp)return;e.preventDefault();e.stopPropagation();portView(inp.dataset.id)},true);
// texty u ikony
{const _s=vSheet;vSheet=function(){let h=_s.apply(this,arguments);const c=cur();if(!c||!c.portrait)return h;
  h=h.split('title="Změnit obrázek"').join('title="Zobrazit obrázek"');
  return h.replace('<button class="btn sm ghost" data-act="rmPortrait">Odebrat obrázek</button>','Klikni na obrázek pro zobrazení. <button class="btn sm" data-act="portCrop">✂ Upravit výřez</button> <button class="btn sm ghost" data-act="rmPortrait">Odebrat obrázek</button>')}}
A.portCrop=()=>{const c=cur();if(c)portEdit(c.id)};
{const _v=vChars;vChars=function(){return _v.apply(this,arguments).split('title="Změnit obrázek"').join('title="Zobrazit obrázek"')}}
