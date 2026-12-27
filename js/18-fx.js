/* ===================== STYL ROZHRANÍ A EFEKTY ===================== */
// Styl: gothic (výchozí) | schrecknet (terminál Nosferatu) | classic (původní, podle barevného tématu)
// Každý styl má vlastní efekty:      gothic            schrecknet
//   trans  přechod mezi sekcemi      krev              glitch
//   scene  vstup z hlavního menu     kapka krve        hackerský útok
//   appear zjevování oken a karet    černý kouř        skenovací paprsek
//   del    mazání                    rozpad v prach    skartace
const FX={skin:"gothic",trans:true,scene:true,appear:true,del:true,key:null,modal:null,scening:false};
// registr efektů podle stylu (další styly přidává 19-skins.js)
const FXS={gothic:{trans:()=>fxBlood(),scene:(t,g)=>fxDropScene(t,g),appear:"smkin",del:e=>fxDust(e)},
  schrecknet:{trans:()=>fxGlitch(),scene:(t,g)=>fxHackScene(t,g),appear:"scanin",del:e=>fxShred(e)}};
const ORNATE=new Set(["gothic"]);
const fxS=()=>FXS[FX.skin]||FXS.gothic;
const fxMobile=()=>window.matchMedia("(max-width:700px), (pointer:coarse)").matches;
(function(){try{const o=JSON.parse(localStorage.getItem(LKEY+"-fx")||"null");
    if(o){if("blood" in o){o.trans=o.blood;o.appear=o.smoke;o.del=o.dust;if(o.scene===undefined)o.scene=o.blood}Object.assign(FX,o)}
    else if(fxMobile())Object.assign(FX,{trans:false,scene:false,appear:false,del:false})}catch(e){}
  fxApply()})();
function fxSave(){try{localStorage.setItem(LKEY+"-fx",JSON.stringify({skin:FX.skin,trans:FX.trans,scene:FX.scene,appear:FX.appear,del:FX.del}))}catch(e){}}
function fxApply(){const h=document.documentElement;h.dataset.skin=FX.skin;h.classList.toggle("ornate",ORNATE.has(FX.skin));
  if(FX.skin!=="classic"){h.dataset.theme="dark"}else{let v="dark";try{v=localStorage.getItem(LKEY+"-theme")||"dark"}catch(e){}if(typeof applyTheme==="function")applyTheme(v)}
  if(!document.getElementById("bgfx")){const d=document.createElement("div");d.id="bgfx";d.setAttribute("aria-hidden","true");d.innerHTML='<div class="bgfog"></div><div class="bggrain"></div><div class="bgscan"></div>';document.body.prepend(d)}}
const fxOn=k=>FX[k]&&FX.skin!=="classic"&&HUB.motion&&!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion:reduce)").matches);

// horní okraj obsahu = spodek lišty záložek (efekty přechodu běží jen pod ní)
function fxTop(){const n=document.getElementById("tabs");if(!n||document.body.classList.contains("athome"))return 0;return Math.max(0,Math.round(n.getBoundingClientRect().bottom))}
function fxLayer(cls,top){const o=document.createElement("div");o.className=cls;o.style.top=(top==null?fxTop():top)+"px";document.body.appendChild(o);return o}

/* ---------- GOTIKA: krev (okamžitě zakryje obsah a steče) ---------- */
function fxBloodSvg(){const W=1000;let p=`M0 40 L0 1000 `;
  for(let x=0;x<W;x+=40){const d=Math.random()<.45?60+Math.random()*260:Math.random()*30,w=8+Math.random()*16;
    p+=`L${x} 1000 L${x+20-w/2} 1000 C ${x+20-w/2} ${1000+d*.7}, ${x+20-w*.9} ${1000+d}, ${x+20} ${1000+d} C ${x+20+w*.9} ${1000+d}, ${x+20+w/2} ${1000+d*.7}, ${x+20+w/2} 1000 `}
  p+=`L${W} 1000 L${W} 40 `;for(let x=W;x>0;x-=50)p+=`Q ${x-25} ${Math.random()*55} ${x-50} ${15+Math.random()*30} `;p+="Z";
  return `<svg viewBox="0 -60 1000 1400" preserveAspectRatio="none"><defs><linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a020a"/><stop offset=".55" stop-color="#7a0716"/><stop offset="1" stop-color="#9c0b1d"/></linearGradient>
    <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".07"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <path d="${p}" fill="url(#bg1)"/><path d="${p}" fill="url(#bg2)"/></svg>`}
function fxBlood(){document.querySelectorAll(".bloodfx").forEach(x=>x.remove());const o=fxLayer("bloodfx");o.innerHTML=fxBloodSvg();
  requestAnimationFrame(()=>requestAnimationFrame(()=>o.classList.add("out")));setTimeout(()=>o.remove(),1150)}

/* ---------- SCHRECKNET: glitch přechod ---------- */
const GLY="01アイウエオカキクケコｦｱｳｴｵ#$%&*+=<>/\\|ABCDEF0123456789";
const rnd=n=>Array.from({length:n},()=>GLY[Math.floor(Math.random()*GLY.length)]).join("");
function fxGlitch(){document.querySelectorAll(".hackfx").forEach(x=>x.remove());const o=fxLayer("hackfx");const rows=Math.ceil((innerHeight-fxTop())/18);
  o.innerHTML=`<pre>${Array.from({length:rows},()=>rnd(Math.ceil(innerWidth/9))).join("\n")}</pre><i class="hbar"></i>`;
  const v=document.getElementById("view");if(v){v.classList.remove("glitchin");void v.offsetWidth;v.classList.add("glitchin")}
  let k=0;const iv=setInterval(()=>{const pre=o.querySelector("pre");if(!pre||++k>4){clearInterval(iv);return}pre.textContent=Array.from({length:rows},()=>Math.random()<.5?rnd(Math.ceil(innerWidth/9)):"").join("\n")},60);
  setTimeout(()=>o.remove(),520)}

/* ---------- zjevování: kouř (gotika) / skenovací paprsek (SchreckNet) ---------- */
function fxSmokeAt(r,n=7,dark=1){if(!r||r.width<4)return;const L=document.createElement("div");L.className="smokefx";document.body.appendChild(L);
  for(let i=0;i<n;i++){const s=document.createElement("i"),sz=Math.max(r.width,r.height)*(.45+Math.random()*.5);
    s.style.cssText=`left:${r.left+Math.random()*r.width-sz/2}px;top:${r.top+Math.random()*r.height-sz/2}px;width:${sz}px;height:${sz}px;animation-delay:${Math.random()*.08}s;opacity:${dark}`;L.appendChild(s)}
  setTimeout(()=>L.remove(),1300)}
function fxAppearEl(el,delay=0,smoke=true){if(!el)return;const c=fxS().appear;el.classList.remove("smkin","scanin","goldin","sigilin","ghostin","arcanein");void el.offsetWidth;el.style.animationDelay=delay+"s";el.classList.add(c);
  if(FX.skin==="gothic"&&smoke)setTimeout(()=>fxSmokeAt(el.getBoundingClientRect(),3,.85),delay*1000)}
function fxAppearView(){if(!fxOn("appear"))return;const els=[...document.querySelectorAll("#view .pc,#view .card,#view .npccard,#view .hdcard,#view .chcard,#view .npcli,#view .bcard,#view .mapslot")].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}).slice(0,14);
  els.slice(0,18).forEach((e,i)=>fxAppearEl(e,i*.03,i<5))}

/* ---------- mazání: prach (gotika) / skartace (SchreckNet) ---------- */
function fxClone(el){const r=el.getBoundingClientRect();const c=el.cloneNode(true);c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;z-index:9500;pointer-events:none`;c.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));return {c,r}}
function fxDust(el){if(!el)return;const {c,r}=fxClone(el);if(r.width<4||r.height<4)return;c.classList.add("dustclone");document.body.appendChild(c);
  const P=document.createElement("div");P.className="dustfx";document.body.appendChild(P);const n=Math.min(260,Math.round(r.width*r.height/450));
  for(let i=0;i<n;i++){const s=document.createElement("i"),x=Math.random()*r.width,y=Math.random()*r.height,d=(x/r.width)*.9+Math.random()*.25,sz=1.5+Math.random()*3.2;
    s.style.cssText=`left:${r.left+x}px;top:${r.top+y}px;width:${sz}px;height:${sz}px;background:${Math.random()<.18?"#7d0c18":Math.random()<.5?"#3b3434":"#6f6464"};animation-delay:${d}s;--dx:${40+Math.random()*160}px;--dy:${-30-Math.random()*140}px`;P.appendChild(s)}
  setTimeout(()=>{c.remove();P.remove()},2600)}
function fxShred(el){if(!el)return;const r=el.getBoundingClientRect();if(r.width<4||r.height<4)return;const N=9,box=document.createElement("div");box.className="shredfx";document.body.appendChild(box);
  for(let i=0;i<N;i++){const {c}=fxClone(el);const a=i/N*100,b=(i+1)/N*100;c.style.clipPath=`inset(${a}% 0 ${100-b}% 0)`;c.classList.add("shred");c.style.setProperty("--sx",(i%2?1:-1)*(80+Math.random()*220)+"px");c.style.animationDelay=(Math.random()*.15)+"s";box.appendChild(c)}
  const t=document.createElement("div");t.className="shredtxt";t.textContent="[ DATA SKARTOVÁNA ]";t.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px`;box.appendChild(t);
  setTimeout(()=>box.remove(),1500)}
const FX_DEL=new Set(["delChar","libDel","npcDel","chDelete","admDelCh","admDelete","npcDelete","mapDelete","mapItemDel","hdDelete"]);
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-act]");if(!t||!FX_DEL.has(t.dataset.act)||!fxOn("del"))return;
  const box=t.closest(".npced,.mapeditor,.pc,.card,.npccard,.hdcard,.chcard");const f=fxS().del;if(box)f(box);const li=document.querySelector("#view .npcli.cur");if(li&&box&&box.classList.contains("npced"))f(li)},true);

/* ---------- vstup z hlavního menu: kapka krve / hackerský útok ---------- */
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest(".hub .tile[data-act]");if(!t||FX.scening||!fxOn("scene"))return;
  e.stopPropagation();e.preventDefault();FX.scening=true;const go=()=>{const f=A[t.dataset.act];if(f)f(t,e)};
  fxS().scene(t,go)},true);
function fxDropScene(tile,go){const hub=tile.closest(".hub");hub.classList.add("going");tile.classList.add("go");
  const r=tile.getBoundingClientRect(),cx=r.left+r.width/2,cy=Math.min(innerHeight*.55,r.top+r.height/2);
  setTimeout(()=>{const o=document.createElement("div");o.className="dropscene";o.style.setProperty("--cx",cx+"px");o.style.setProperty("--cy",cy+"px");
    o.innerHTML=`<svg class="drop" viewBox="0 0 40 60"><path d="M20 2C20 2 4 26 4 38a16 16 0 0 0 32 0C36 26 20 2 20 2z" fill="#8f0a1b"/><path d="M14 34c0-6 4-12 6-15" stroke="#ff8a95" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/></svg><i class="hole"></i><i class="ring"></i>${Array.from({length:10},(_,i)=>`<b style="--a:${i*36+Math.random()*20}deg;--d:${50+Math.random()*90}px"></b>`).join("")}`;
    document.body.appendChild(o);FX.key="__scene";go();FX.key=fxKey();
    requestAnimationFrame(()=>o.classList.add("fall"));setTimeout(()=>{o.classList.add("splash");fxAppearView()},380);setTimeout(()=>{o.remove();FX.scening=false},1250)},260)}
function fxHackScene(tile,go){tile.classList.add("hackgo");const name=(tile.querySelector(".tilet")?.textContent||"UZEL").toUpperCase();
  const o=document.createElement("div");o.className="hackscene";document.body.appendChild(o);
  const L=["> SCHRECKNET :: navazuji šifrované spojení…",`> trasa: ${rnd(4)} → ${rnd(6)} → ${rnd(6)} → uzel ${rnd(3)}`,"> obcházím firewall Kamarily … [OK]","> podvrhuji podpis Nosferatu … [OK]",`> dešifruji uzel ${name} … ████████████ 100%`,"> PŘÍSTUP POVOLEN"];
  let i=0;const add=()=>{const d=document.createElement("div");d.textContent=L[i];if(i===L.length-1)d.className="ok";o.appendChild(d);i++;if(i<L.length)setTimeout(add,85);else setTimeout(fin,260)};
  const fin=()=>{FX.key="__scene";go();FX.key=fxKey();o.classList.add("out");fxAppearView();setTimeout(()=>{o.remove();FX.scening=false},520)};
  setTimeout(add,120)}

/* ---------- napojení na vykreslování ---------- */
function fxKey(){if(PEEK)return "peek";let k=UI.tab;if(UI.tab==="chron")k+="|"+(CH.open||"")+"|"+(CH.open?(UI.chTab||"over"):"");if(UI.tab==="st")k+="|"+(typeof ADM!=="undefined"?ADM.view:"");return k}
function fxAfterRender(){const k=fxKey(),prev=FX.key,changed=prev!==null&&prev!==k&&prev!=="__scene";FX.key=k;
  // přechod jen když ho vyvolal hráč (klik/klávesa před chvílí) a ne víckrát za sebou – při načítání se
  // klíč mění několikrát (obnovení záložky, otevření kroniky z adresy…) a opakované animace působily jako problikávání
  const user=typeof DICE!=="undefined"&&Date.now()-(DICE.act||0)<1200,calm=Date.now()-(FX.lastT||0)>700;
  if(changed&&user&&calm&&!(typeof TVMODE!=="undefined"&&TVMODE)&&UI.tab!=="home"&&!FX.scening){FX.lastT=Date.now();
    if(fxOn("trans"))fxS().trans();if(fxOn("appear"))fxAppearView()}
  const m=document.querySelector(".modal-bg .modal");if(fxOn("appear")){if(m&&!FX.modal){m.classList.add(fxS().appear);if(FX.skin==="gothic")fxSmokeAt(m.getBoundingClientRect(),8)}else if(!m&&FX.modal&&FX.skin==="gothic")fxSmokeAt(FX.modal,8)}
  FX.modal=m?m.getBoundingClientRect():null}
{const _r2=render;render=function(){_r2();fxAfterRender()}}
// běžný jemný přechod „vin“ jen tam, kde neběží efekt stylu
{const _h=hubAfterRender;hubAfterRender=function(){if(fxOn("trans")||fxOn("appear"))HUB.last=UI.tab;_h()}}

/* ---------- nastavení ---------- */
const FX_NAMES={gothic:{trans:["Krev","při přechodu krev zaleje obsah a steče"],scene:["Kapka krve","vstup z hlavního menu – kapka dopadne a rozlije se"],appear:["Černý kouř","okna a karty se zjevují a mizí v kouři"],del:["Rozpad v prach","mazané věci se rozpadnou na popel"]},
  schrecknet:{trans:["Glitch","obraz se roztrhá na digitální šum"],scene:["Hackerský útok","vstup z menu jako průnik do sítě"],appear:["Skenování","okna a karty načte skenovací paprsek"],del:["Skartace","mazaná data se rozřežou na proužky"]}};
function fxSettingsCard(){const sk=[["gothic","Gotický spis","tma, lampa, krev (výchozí)"],["elysium","Elysium","Toreador – samet, zlato, svíce"],["tremere","Tremere","kapitula – Pyramida, wardy, krvavá magie"],["hecata","Hecata / Giovanni","za závojem – mlha, kost, duchové"],["magic","Magie","runy, fialová záře, grimoár"],["schrecknet","SchreckNet","tajný terminál Nosferatu"],["classic","Klasický","původní vzhled podle barevného tématu, bez efektů"]];
  const nm=FX_NAMES[FX.skin];
  return `<div class="card" style="grid-column:1/-1"><div class="card-h"><span class="label">Styl rozhraní a efekty</span>${fxMobile()?'<span class="small muted" style="margin-left:auto">Na mobilu jsou efekty ve výchozím stavu vypnuté.</span>':""}</div>
   <div class="skinpick">${sk.map(([k,n,d])=>`<button class="skinopt${FX.skin===k?" on":""}" data-act="fxSkin" data-k="${k}"><span class="skinsw sw-${k}"></span><b>${n}</b><span class="small muted">${d}</span></button>`).join("")}</div>
   ${nm?`<div class="grid g2" style="gap:10px;margin-top:12px">${["trans","scene","appear","del"].map(k=>`<label style="display:flex;gap:10px;cursor:pointer"><input type="checkbox" data-act="fxTog" data-k="${k}"${FX[k]?" checked":""}><span><b>${nm[k][0]}</b><br><span class="small muted">${nm[k][1]}</span></span></label>`).join("")}</div>
   <div class="inline" style="gap:8px;margin-top:12px;flex-wrap:wrap">${["trans","appear","del"].map(k=>`<button class="btn sm" data-act="fxTest" data-k="${k}">Ukázat: ${nm[k][0]}</button>`).join("")}<span class="small muted">Scénu „${nm.scene[0]}“ uvidíš při vstupu z hlavního menu.</span></div>`:`<p class="small muted" style="margin:10px 0 0">Klasický styl je bez efektů.</p>`}</div>`}
{const _vs=vSet;vSet=function(){let h=_vs();h=h.replace('<div class="grid g2" style="gap:12px">','<div class="grid g2" style="gap:12px">'+fxSettingsCard());
  if(FX.skin!=="classic")h=h.replace('<select id="setTheme">','<select id="setTheme" disabled title="Barevné téma platí jen pro klasický styl">');return h}}
Object.assign(A,{
  fxSkin:t=>{FX.skin=t.dataset.k;fxSave();fxApply();render()},
  fxTog:t=>{FX[t.dataset.k]=!!t.checked;fxSave()},
  fxTest:t=>{const k=t.dataset.k,c=t.closest(".card");if(k==="trans")fxS().trans();else if(k==="appear")fxAppearEl(c);else{fxS().del(c);c.style.visibility="hidden";setTimeout(()=>c.style.visibility="",1800)}}});
