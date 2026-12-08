/* ================= Adresy záložek a tlačítko Zpět ================= */
/* Každá záložka má vlastní adresu (#/kroniky, #/chron/<id>/npc, #/wiki/clans/Brujah…). Tlačítko Zpět v prohlížeči
   tak vrací na předchozí záložku místo opuštění aplikace a obnovení stránky (F5) zůstane tam, kde jsi byl.
   Zůstává to jedna stránka, takže hudba ani přihlášení se při přepínání nepřeruší. */
const ROUTE={cur:null,pop:false,pend:null,first:true};
const routeTV=()=>typeof TVMODE!=="undefined"&&TVMODE;
function routeOf(){const t=UI.tab||"home";
  if(t==="chron"&&CH.open)return `#/chron/${encodeURIComponent(CH.open)}/${UI.chTab||"over"}`;
  if(t==="wiki"&&UI.wiki&&UI.wiki.k)return `#/wiki/${UI.wiki.cat}/${encodeURIComponent(UI.wiki.k)}`;
  if(t==="wiki"&&UI.wiki&&UI.wiki.cat&&UI.wiki.cat!=="clans")return `#/wiki/${UI.wiki.cat}`;
  return t==="home"?"#/":`#/${t}`}
function routeParse(h){const p=String(h||"").replace(/^#\/?/,"").split("/").filter(Boolean).map(decodeURIComponent);return p}
function routeApply(p,boot){const t=p[0]||"home";UI.tab=t;
  if(t==="chron"&&p[1]){UI.chTab=p[2]||"over";if(CH.open!==p[1]){if(boot||!(typeof WEB!=="undefined"&&WEB.user))ROUTE.pend={ch:p[1],chTab:UI.chTab};else chOpen(p[1]).then(()=>{UI.chTab=p[2]||"over";render()})}}
  else if(t==="chron"&&!p[1]&&CH.open){chUnlive();CH.open=null;CH.d=null;if(!LIVE.list)chLoadList()}
  if(t==="wiki"&&UI.wiki){UI.wiki.cat=p[1]||"clans";UI.wiki.k=p[2]||null;UI.wiki.q=""}
  try{localStorage.setItem(LKEY+"-ui",JSON.stringify({tab:UI.tab}))}catch(e){}}
function routeBootTab(){if(routeTV()||!location.hash||location.hash==="#"||location.hash==="#/")return null;const p=routeParse(location.hash);routeApply(p,true);return UI.tab}
function routeSync(){if(routeTV())return;
  if(ROUTE.pend&&typeof WEB!=="undefined"&&WEB.user&&Array.isArray(CH.list)){const P=ROUTE.pend;ROUTE.pend=null;if(CH.list.some(m=>m.id===P.ch))chOpen(P.ch).then(()=>{UI.chTab=P.chTab;render()});return}
  const r=routeOf();if(r===ROUTE.cur)return;
  try{if(ROUTE.first||ROUTE.pop)history.replaceState({kk:1},"",r);else history.pushState({kk:1},"",r)}catch(e){}ROUTE.cur=r;ROUTE.first=false}
{const _r=render;render=function(){const x=_r.apply(this,arguments);try{routeSync()}catch(e){}return x}}
window.addEventListener("popstate",()=>{if(routeTV())return;const p=routeParse(location.hash);
  ROUTE.pop=true;routeApply(p,false);UI.confirm=null;render();ROUTE.pop=false;window.scrollTo(0,0)});
