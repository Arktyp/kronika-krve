/* ===================== STYL ROZHRANÍ A VAMPÝRSKÉ EFEKTY ===================== */
// Styl: gothic (výchozí, jako hlavní menu) | schrecknet (terminál Nosferatu) | classic (původní, podle barevného tématu)
// Efekty: blood (krev při přechodu), smoke (černý kouř u oken a karet), dust (rozpad v prach při mazání)
const FX={skin:"gothic",blood:true,smoke:true,dust:true,key:null,busy:false,modal:null};
const fxMobile=()=>window.matchMedia("(max-width:700px), (pointer:coarse)").matches;
(function(){try{const o=JSON.parse(localStorage.getItem(LKEY+"-fx")||"null");if(o)Object.assign(FX,o);else if(fxMobile())Object.assign(FX,{blood:false,smoke:false,dust:false})}catch(e){}
  fxApply()})();
function fxSave(){try{localStorage.setItem(LKEY+"-fx",JSON.stringify({skin:FX.skin,blood:FX.blood,smoke:FX.smoke,dust:FX.dust}))}catch(e){}}
function fxApply(){const h=document.documentElement;h.dataset.skin=FX.skin;
  if(FX.skin!=="classic"){h.dataset.theme="dark"}else{let v="dark";try{v=localStorage.getItem(LKEY+"-theme")||"dark"}catch(e){}if(typeof applyTheme==="function")applyTheme(v)}
  if(!document.getElementById("bgfx")){const d=document.createElement("div");d.id="bgfx";d.setAttribute("aria-hidden","true");d.innerHTML='<div class="bgfog"></div><div class="bggrain"></div><div class="bgscan"></div>';document.body.prepend(d)}}
const fxOn=k=>FX[k]&&HUB.motion&&!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion:reduce)").matches);

// ---------- krev při přechodu ----------
function fxBloodSvg(){const W=1000;let p=`M0 40 L0 1000 `;for(let x=0;x<W;x+=40){const d=Math.random()<.45?60+Math.random()*260:Math.random()*30,w=8+Math.random()*16;
    p+=`L${x} 1000 L${x+20-w/2} 1000 C ${x+20-w/2} ${1000+d*.7}, ${x+20-w*.9} ${1000+d}, ${x+20} ${1000+d} C ${x+20+w*.9} ${1000+d}, ${x+20+w/2} ${1000+d*.7}, ${x+20+w/2} 1000 `}
  p+=`L${W} 1000 L${W} 40 `;for(let x=W;x>0;x-=50)p+=`Q ${x-25} ${Math.random()*55} ${x-50} ${15+Math.random()*30} `;p+="Z";
  return `<svg viewBox="0 -60 1000 1400" preserveAspectRatio="none"><defs><linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a020a"/><stop offset=".55" stop-color="#7a0716"/><stop offset="1" stop-color="#9c0b1d"/></linearGradient>
    <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".07"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <path d="${p}" fill="url(#bg1)"/><path d="${p}" fill="url(#bg2)"/></svg>`}
function fxBlood(){if(FX.busy)return;FX.busy=true;const v=document.getElementById("view");if(v)v.classList.add("fxhide");
  const o=document.createElement("div");o.className="bloodfx";o.innerHTML=fxBloodSvg();document.body.appendChild(o);
  requestAnimationFrame(()=>o.classList.add("in"));
  setTimeout(()=>{if(v)v.classList.remove("fxhide");o.classList.add("out");fxSmokeView()},560);
  setTimeout(()=>{o.remove();FX.busy=false},1350)}

// ---------- černý kouř ----------
function fxSmokeAt(r,n=7,dark=1){if(!r||r.width<4)return;const L=document.createElement("div");L.className="smokefx";document.body.appendChild(L);
  for(let i=0;i<n;i++){const s=document.createElement("i"),sz=Math.max(r.width,r.height)*(.45+Math.random()*.5);
    s.style.cssText=`left:${r.left+Math.random()*r.width-sz/2}px;top:${r.top+Math.random()*r.height-sz/2}px;width:${sz}px;height:${sz}px;animation-delay:${Math.random()*.15}s;opacity:${dark}`;L.appendChild(s)}
  setTimeout(()=>L.remove(),1500)}
function fxSmokeIn(el,delay=0){if(!el)return;el.classList.remove("smkin");void el.offsetWidth;el.style.animationDelay=delay+"s";el.classList.add("smkin");
  setTimeout(()=>fxSmokeAt(el.getBoundingClientRect(),4,.9),delay*1000)}
function fxSmokeView(){if(!fxOn("smoke"))return;const els=[...document.querySelectorAll("#view .card,#view .npccard,#view .hdcard,#view .chcard,#view .npcli,#view .bcard,#view .mapslot")].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}).slice(0,14);
  els.forEach((e,i)=>fxSmokeIn(e,i*.05))}

// ---------- rozpad v prach ----------
function fxDust(el){if(!el)return;const r=el.getBoundingClientRect();if(r.width<4||r.height<4)return;
  const c=el.cloneNode(true);c.classList.add("dustclone");c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;z-index:9500;pointer-events:none`;
  c.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));document.body.appendChild(c);
  const P=document.createElement("div");P.className="dustfx";document.body.appendChild(P);const n=Math.min(260,Math.round(r.width*r.height/450));
  for(let i=0;i<n;i++){const s=document.createElement("i"),x=Math.random()*r.width,y=Math.random()*r.height,d=(x/r.width)*.9+Math.random()*.25,sz=1.5+Math.random()*3.2;
    s.style.cssText=`left:${r.left+x}px;top:${r.top+y}px;width:${sz}px;height:${sz}px;background:${Math.random()<.18?"#7d0c18":Math.random()<.5?"#3b3434":"#6f6464"};animation-delay:${d}s;--dx:${40+Math.random()*160}px;--dy:${-30-Math.random()*140}px`;P.appendChild(s)}
  setTimeout(()=>{c.remove();P.remove()},2600)}
const FX_DEL=new Set(["delChar","libDel","npcDel","chDelete","admDelCh","admDelete","npcDelete","mapDelete","mapItemDel","hdDelete"]);
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-act]");if(!t||!FX_DEL.has(t.dataset.act)||!fxOn("dust"))return;
  const box=t.closest(".npced,.mapeditor,.card,.npccard,.hdcard,.chcard");if(box)fxDust(box);const li=document.querySelector("#view .npcli.cur");if(li&&box&&box.classList.contains("npced"))fxDust(li)},true);

// ---------- napojení na vykreslování ----------
function fxKey(){if(PEEK)return "peek";let k=UI.tab;if(UI.tab==="chron")k+="|"+(CH.open||"")+"|"+(CH.open?(UI.chTab||"over"):"");if(UI.tab==="st")k+="|"+(typeof ADM!=="undefined"?ADM.view:"");return k}
function fxAfterRender(){const k=fxKey(),changed=FX.key!==null&&FX.key!==k;FX.key=k;
  if(changed&&!(typeof TVMODE!=="undefined"&&TVMODE)){if(fxOn("blood"))fxBlood();else if(fxOn("smoke"))fxSmokeView()}
  // modal: kouř při objevení i zmizení
  const m=document.querySelector(".modal-bg .modal");if(fxOn("smoke")){if(m&&!FX.modal){m.classList.add("smkin");fxSmokeAt(m.getBoundingClientRect(),8)}else if(!m&&FX.modal)fxSmokeAt(FX.modal,8)}
  FX.modal=m?m.getBoundingClientRect():null}
{const _r2=render;render=function(){_r2();fxAfterRender()}}
// gotický/SchreckNet styl nepotřebuje obyčejný přechod „vin“, když běží krev
{const _h=hubAfterRender;hubAfterRender=function(){const b=fxOn("blood");if(b)HUB.last=UI.tab;_h()}}

// ---------- nastavení ----------
function fxSettingsCard(){const sk=[["gothic","Gotický spis","jako hlavní menu – tma, lampa, krev (výchozí)"],["schrecknet","SchreckNet","tajný terminál Nosferatu – zelený fosfor, řádkování obrazovky"],["classic","Klasický","původní vzhled podle barevného tématu"]];
  const ef=[["blood","Krev zaleje obrazovku","při každém přechodu mezi sekcemi"],["smoke","Černý kouř","okna, karty a modaly se zjevují a mizí v kouři"],["dust","Rozpad v prach","mazaná postava, NPC, handout či mapa se rozpadne na popel"]];
  return `<div class="card" style="grid-column:1/-1"><div class="card-h"><span class="label">Styl rozhraní a efekty</span>${fxMobile()?'<span class="small muted" style="margin-left:auto">Na mobilu jsou efekty ve výchozím stavu vypnuté.</span>':""}</div>
   <div class="skinpick">${sk.map(([k,n,d])=>`<button class="skinopt${FX.skin===k?" on":""}" data-act="fxSkin" data-k="${k}"><span class="skinsw sw-${k}"></span><b>${n}</b><span class="small muted">${d}</span></button>`).join("")}</div>
   <div class="grid g3" style="gap:10px;margin-top:12px">${ef.map(([k,n,d])=>`<label style="display:flex;gap:10px;cursor:pointer"><input type="checkbox" data-act="fxTog" data-k="${k}"${FX[k]?" checked":""}><span><b>${n}</b><br><span class="small muted">${d}</span></span></label>`).join("")}</div>
   <div class="inline" style="gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn sm" data-act="fxTest" data-k="blood">Ukázat krev</button><button class="btn sm" data-act="fxTest" data-k="smoke">Ukázat kouř</button><button class="btn sm" data-act="fxTest" data-k="dust">Ukázat prach</button></div></div>`}
{const _vs=vSet;vSet=function(){let h=_vs();h=h.replace('<div class="grid g2" style="gap:12px">','<div class="grid g2" style="gap:12px">'+fxSettingsCard());
  if(FX.skin!=="classic")h=h.replace('<select id="setTheme">','<select id="setTheme" disabled title="Barevné téma platí jen pro klasický styl">');return h}}
Object.assign(A,{
  fxSkin:t=>{FX.skin=t.dataset.k;fxSave();fxApply();render()},
  fxTog:t=>{FX[t.dataset.k]=!!t.checked;fxSave()},
  fxTest:t=>{const k=t.dataset.k,was=FX[k];FX[k]=true;if(k==="blood")fxBlood();else if(k==="smoke")fxSmokeIn(t.closest(".card"));else{const c=t.closest(".card");fxDust(c);c.style.visibility="hidden";setTimeout(()=>c.style.visibility="",2400)}FX[k]=was}});
