/* ===================== ŽÁDOST O VSTUP DO KRONIKY (bez postavy) =====================
   Všechny kroniky jsou vidět všem. Kdo v kronice není, pošle žádost (chronicles/<id>/requests/u_<uid>, kind "join").
   Schválit ji může jen Vypravěč té kroniky nebo admin – vznikne členství (members/<uid>). Admin může vstoupit do každé kroniky. */
async function chMembLoad(){if(!cloud||!cloud.db||!CH.list)return;const me=chMe();if(!me)return;
  const memb=new Set(),jr=new Set();
  await Promise.all(CH.list.filter(m=>m.st!==me).map(async m=>{
    try{const d=await cloud.db.doc(`chronicles/${m.id}/members/${me}`).get();if(d.exists)memb.add(m.id)}catch(e){}
    try{const d=await cloud.db.doc(`chronicles/${m.id}/requests/u_${me}`).get();if(d.exists)jr.add(m.id)}catch(e){}}));
  const ch=!CH.memb||[...memb].join()!==[...CH.memb].join()||[...jr].join()!==[...(CH.joinReq||[])].join();CH.memb=memb;CH.joinReq=jr;if(ch&&UI.tab==="chron"&&!CH.open)render()}
{const _l=chLoadList;chLoadList=async function(){const r=await _l.apply(this,arguments);try{await chMembLoad()}catch(e){}return r}}
function chJoinBox(m){if(!m||chIsST(m)||ST.owner)return "";const me=chMe();if(!me)return "";
  if(CH.memb&&CH.memb.has(m.id))return "";
  if(CH.joinReq&&CH.joinReq.has(m.id))return `<span class="small">⏳ Žádost o vstup čeká na Vypravěče. </span>${UI.confirm==="unjoin:"+m.id?`<span class="confirm">Zrušit žádost? <button class="btn sm pri" data-act="chJoinCancel" data-id="${esc(m.id)}">Zrušit</button><button class="btn sm" data-act="cancel">Ne</button></span>`:`<button class="btn sm ghost" data-act="askCh" data-k="unjoin:${esc(m.id)}">zrušit</button>`}`;
  if(CH.joinFor===m.id)return `<span class="inline chjoin" style="gap:6px;flex-wrap:wrap;width:100%"><input type="text" id="chJoinMsg" maxlength="300" placeholder="Zpráva pro Vypravěče (nepovinné) – kdo jsi, proč chceš hrát…" style="flex:1 1 260px"><button class="btn sm pri" data-act="chJoin" data-id="${esc(m.id)}">Odeslat žádost</button><button class="btn sm ghost" data-act="chJoinFor" data-id="">Zrušit</button></span>`;
  return `<button class="btn sm pri" data-act="chJoinFor" data-id="${esc(m.id)}"${m.open===false?" disabled title=\"Vypravěč teď nepřijímá nové hráče\"":""}>Požádat o vstup</button>`}
{const _b=chReqBox;chReqBox=function(m){const j=chJoinBox(m);return j+(j?" ":"")+_b.apply(this,arguments)}}
{const _a=chApprove;chApprove=async function(docId){const D=CH.d,chid=CH.open,rq=D&&D.requests.find(x=>x.id===docId);if(!rq||rq.kind!=="join")return _a.apply(this,arguments);
  try{await cloud.db.doc(`chronicles/${chid}/members/${rq.uid}`).set({name:rq.who||"",joined:Date.now()},{merge:true});await cloud.db.doc(`chronicles/${chid}/requests/${docId}`).delete();toast(`${rq.who||"Hráč"} je členem kroniky`)}
  catch(e){toast("Schválení se nepovedlo – hráč mezitím mohl žádost zrušit.")}}}
Object.assign(A,{
  chJoinFor:t=>{CH.joinFor=t.dataset.id||null;render();setTimeout(()=>{const i=document.getElementById("chJoinMsg");if(i)i.focus()},30)},
  chJoin:async t=>{const chid=t.dataset.id,me=chMe();if(!chid||!me)return;const msg=((document.getElementById("chJoinMsg")||{}).value||"").trim();
    try{await cloud.db.doc(`chronicles/${chid}/requests/u_${me}`).set({uid:me,kind:"join",who:cloud.dispName||"",msg,at:Date.now()});CH.joinReq=CH.joinReq||new Set();CH.joinReq.add(chid);CH.joinFor=null;render();toast("Žádost odeslána Vypravěči")}
    catch(e){toast("Žádost se nepodařilo odeslat.")}},
  chJoinCancel:async t=>{const chid=t.dataset.id,me=chMe();try{await cloud.db.doc(`chronicles/${chid}/requests/u_${me}`).delete();CH.joinReq&&CH.joinReq.delete(chid);UI.confirm=null;render();toast("Žádost zrušena")}catch(e){toast("Nepodařilo se zrušit.")}}});
