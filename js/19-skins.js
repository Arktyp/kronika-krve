/* ===================== STYLY ELYSIUM, TREMERE, HECATA ===================== */
["elysium","tremere","hecata"].forEach(k=>ORNATE.add(k));
const fxRect=el=>el.getBoundingClientRect();
const fxScene=(cls,html)=>{const o=document.createElement("div");o.className="fxscene "+cls;o.innerHTML=html;document.body.appendChild(o);return o};
const fxHubGo=tile=>{const hub=tile.closest(".hub");if(hub)hub.classList.add("going");tile.classList.add("go")};
const later=(f,ms)=>setTimeout(f,ms);
function fxRun(go){FX.key="__scene";go();FX.key=fxKey()}

/* ---------- ELYSIUM ---------- */
function fxCurtain(){document.querySelectorAll(".curtainfx").forEach(x=>x.remove());const o=fxLayer("curtainfx");o.innerHTML='<i class="cl"></i><i class="cr"></i><i class="val"></i>';
  requestAnimationFrame(()=>requestAnimationFrame(()=>o.classList.add("open")));later(()=>o.remove(),1250)}
function fxDoors(tile,go){fxHubGo(tile);later(()=>{const o=fxScene("doorscene",'<i class="dlight"></i><div class="door dl"><i></i><i></i><b></b></div><div class="door dr"><i></i><i></i><b></b></div>');
    fxRun(go);requestAnimationFrame(()=>requestAnimationFrame(()=>o.classList.add("open")));later(()=>{fxAppearView()},450);later(()=>{o.remove();FX.scening=false},1500)},240)}
function fxPetals(el){if(!el)return;const {c,r}=fxClone(el);if(r.width<4)return;c.classList.add("petalclone");document.body.appendChild(c);
  const P=document.createElement("div");P.className="petalfx";document.body.appendChild(P);
  for(let i=0;i<Math.min(48,Math.round(r.width*r.height/2500)+14);i++){const s=document.createElement("i");
    s.style.cssText=`left:${r.left+Math.random()*r.width}px;top:${r.top+Math.random()*r.height}px;animation-delay:${Math.random()*.35}s;--dx:${(Math.random()-.5)*160}px;--dy:${140+Math.random()*220}px;--rot:${(Math.random()-.5)*720}deg;--s:${.7+Math.random()*.8};background:${["#8e0f2a","#b3123a","#6d0a20","#c42a4a"][i%4]}`;P.appendChild(s)}
  later(()=>{c.remove();P.remove()},2300)}

/* ---------- TREMERE ---------- */
const RUNES="ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";
function fxSigil(size=300){const R=size/2-6,txt=Array.from({length:34},(_,i)=>RUNES[i%RUNES.length]).join(" ");const star=[0,1,2,3,4].map(i=>{const a=-Math.PI/2+i*4*Math.PI/5;return `${size/2+Math.cos(a)*(R-38)},${size/2+Math.sin(a)*(R-38)}`}).join(" ");
  return `<svg class="sigil" viewBox="0 0 ${size} ${size}"><defs><path id="rc${size}" d="M ${size/2} ${size/2} m -${R-18},0 a ${R-18},${R-18} 0 1,1 ${2*(R-18)},0 a ${R-18},${R-18} 0 1,1 -${2*(R-18)},0"/></defs>
    <circle cx="${size/2}" cy="${size/2}" r="${R}" class="sl"/><circle cx="${size/2}" cy="${size/2}" r="${R-30}" class="sl"/><polygon points="${star}" class="sl"/><circle cx="${size/2}" cy="${size/2}" r="${R/4}" class="sl"/>
    <text class="rn"><textPath href="#rc${size}">${txt}</textPath></text></svg>`}
function fxCircle(){document.querySelectorAll(".circlefx").forEach(x=>x.remove());const o=fxLayer("circlefx");o.innerHTML=`<i class="hole"></i>${fxSigil(420)}`;
  requestAnimationFrame(()=>requestAnimationFrame(()=>o.classList.add("draw")));later(()=>o.classList.add("open"),380);later(()=>o.remove(),1300)}
function fxGrimoire(tile,go){fxHubGo(tile);later(()=>{const o=fxScene("bookscene",`<i class="burst"></i><div class="book"><div class="pages"><i></i><i></i></div><div class="cover">${fxSigil(200)}<span>Liber Sanguinis</span></div></div>`);
    requestAnimationFrame(()=>requestAnimationFrame(()=>o.classList.add("open")));later(()=>{fxRun(go);o.classList.add("burst")},620);later(()=>{o.classList.add("out");fxAppearView()},900);later(()=>{o.remove();FX.scening=false},1500)},240)}
function fxSeal(el){if(!el)return;const r=fxRect(el);if(r.width<4)return;const box=document.createElement("div");box.className="sealfx";document.body.appendChild(box);
  const q=[["0 0","50% 0","50% 50%","0 50%",-1,-1],["50% 0","100% 0","100% 50%","50% 50%",1,-1],["0 50%","50% 50%","50% 100%","0 100%",-1,1],["50% 50%","100% 50%","100% 100%","50% 100%",1,1]];
  q.forEach(([a,b,c2,d,sx,sy])=>{const {c}=fxClone(el);c.style.clipPath=`polygon(${a},${b},${c2},${d})`;c.classList.add("shard");c.style.setProperty("--x",sx*(40+Math.random()*60)+"px");c.style.setProperty("--y",sy*(30+Math.random()*50)+60+"px");c.style.setProperty("--r",sx*(8+Math.random()*20)+"deg");box.appendChild(c)});
  const sz=Math.min(r.width,r.height,260),g=document.createElement("div");g.className="sealmark";g.style.cssText=`left:${r.left+r.width/2-sz/2}px;top:${r.top+r.height/2-sz/2}px;width:${sz}px;height:${sz}px`;g.innerHTML=fxSigil(200);box.appendChild(g);
  for(let i=0;i<24;i++){const s=document.createElement("b");s.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;--a:${i*15}deg;--d:${60+Math.random()*120}px;animation-delay:.3s`;box.appendChild(s)}
  later(()=>box.remove(),1700)}

/* ---------- HECATA / GIOVANNI ---------- */
function fxMist(){document.querySelectorAll(".mistfx").forEach(x=>x.remove());const o=fxLayer("mistfx");
  o.innerHTML=Array.from({length:11},(_,i)=>`<i style="left:${(i%4)*28-10+Math.random()*10}%;top:${Math.floor(i/4)*36-12+Math.random()*10}%;--dx:${(i%2?1:-1)*(25+Math.random()*25)}vw"></i>`).join("");
  requestAnimationFrame(()=>requestAnimationFrame(()=>o.classList.add("out")));later(()=>o.remove(),1500)}
const GHOST=`<svg viewBox="0 0 60 80"><path d="M30 4C16 4 8 16 8 30v44l7-6 7 6 8-6 8 6 7-6 7 6V30C52 16 44 4 30 4z" fill="rgba(200,240,236,.18)" stroke="rgba(200,240,236,.35)"/><ellipse cx="22" cy="30" rx="4" ry="6" fill="#020405"/><ellipse cx="38" cy="30" rx="4" ry="6" fill="#020405"/><ellipse cx="30" cy="46" rx="4" ry="6" fill="#020405" opacity=".7"/></svg>`;
function fxVeil(tile,go){fxHubGo(tile);later(()=>{const o=fxScene("veilscene",`<div class="veil">${[18,46,74].map((x,i)=>`<span class="ghost" style="left:${x}%;animation-delay:${i*.12}s">${GHOST}</span>`).join("")}</div>`);
    requestAnimationFrame(()=>requestAnimationFrame(()=>o.classList.add("up")));
    later(()=>{fxRun(go);const v=document.getElementById("view");if(v){v.classList.remove("veilin");void v.offsetWidth;v.classList.add("veilin")}o.classList.add("pass")},560);
    later(()=>{o.remove();FX.scening=false;fxAppearView()},1400)},240)}
function fxSoul(el){if(!el)return;const a=fxClone(el),b=fxClone(el);if(a.r.width<4)return;a.c.classList.add("bodyclone");b.c.classList.add("soulclone");document.body.appendChild(a.c);document.body.appendChild(b.c);later(()=>{a.c.remove();b.c.remove()},1900)}

Object.assign(FXS,{
  elysium:{trans:()=>fxCurtain(),scene:(t,g)=>fxDoors(t,g),appear:"goldin",del:e=>fxPetals(e)},
  tremere:{trans:()=>fxCircle(),scene:(t,g)=>fxGrimoire(t,g),appear:"sigilin",del:e=>fxSeal(e)},
  hecata:{trans:()=>fxMist(),scene:(t,g)=>fxVeil(t,g),appear:"ghostin",del:e=>fxSoul(e)}});
Object.assign(FX_NAMES,{
  elysium:{trans:["Sametová opona","při přechodu se rozhrne opona"],scene:["Dveře plesového sálu","vstup z menu – rozrazí se dveře Elysia"],appear:["Zlatý třpyt","okna a karty se objeví v záblesku zlata"],del:["Okvětní lístky","mazané věci se rozpadnou v lístky růží"]},
  tremere:{trans:["Rituální kruh","při přechodu se nakreslí kruh a otevře obsah"],scene:["Grimoár","vstup z menu – otevře se kniha kouzel"],appear:["Pečeť","okna a karty se zjeví v záři pečeti"],del:["Rozbitá pečeť","mazané věci se rozpadnou na střepy"]},
  hecata:{trans:["Mlha Stínozemě","při přechodu obsah zahalí mlha"],scene:["Průchod závojem","vstup z menu – přejdeš závojem mezi duchy"],appear:["Zhmotnění","okna a karty se přízračně zhmotní"],del:["Odchod duše","mazané věci zešednou a duše odletí"]}});
fxApply();
