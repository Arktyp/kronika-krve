/* ===== Webová verze: přihlášení a ukládání přes Firebase ===== */
// 1) Sem vlož nastavení svého Firebase projektu (Firebase console → Project settings → Your apps → Web app → firebaseConfig)
const FIREBASE_CONFIG={
  apiKey:"AIzaSyAgwk1JiHnAWnuCQ2shJs0YrVvutzLNe7s",
  authDomain:"kronika-krve.firebaseapp.com",
  projectId:"kronika-krve",
  storageBucket:"kronika-krve.firebasestorage.app",
  messagingSenderId:"895403026603",
  appId:"1:895403026603:web:c9ad344ee2a523d4b66fee"
};
// 2) E-mail Vypravěče – jen tento účet vidí postavy všech hráčů (musí sedět i v pravidlech Firestore)
const STORYTELLER_EMAIL="patrik.stastny@email.cz";
// Vypravěč podle čísla účtu (Firebase → Authentication → Users → User UID) – nepotřebuje ověřený e-mail
const STORYTELLER_UIDS=["p5qnhlYFwoackavMYWD6owFkIYh2"];

const WEB={on:!!FIREBASE_CONFIG.apiKey,auth:null,fs:null,user:null};
function fbDocRef(path){return WEB.fs.doc(path)}
function fbAdapter(){const snapDoc=d=>({id:d.id,exists:d.exists,data:()=>d.exists?d.data():undefined});
  const docApi=path=>{const r=fbDocRef(path);return {id:r.id,path,get:async()=>snapDoc(await r.get()),set:(d,o)=>o?r.set(d,o):r.set(d),update:d=>r.update(d),delete:()=>{const m=path.match(/^chronicles\/([^/]+)\/chars\/(c_[^/]+)$/);if(m)fbDocRef(`chronicles/${m[1]}/profiles/${m[2]}`).delete().catch(()=>{});return r.delete()},onSnapshot:(cb,err)=>r.onSnapshot(d=>cb(snapDoc(d)),e=>{if(err)err(e)})}};
  const qApi=(q,path)=>({where:(f,op,v)=>qApi(q.where(f,op,v),path),get:async()=>{const x=await q.get();return {docs:x.docs.map(snapDoc),size:x.size,empty:x.empty}},
    // živé sledování: cb dostane stejný tvar jako get(); vrací funkci pro ukončení sledování
    onSnapshot:(cb,err)=>q.onSnapshot(x=>cb({docs:x.docs.map(snapDoc),size:x.size,empty:x.empty,metadata:{fromCache:!!(x.metadata&&x.metadata.fromCache)}}),e=>{if(err)err(e)})});
  const colApi=path=>{const r=WEB.fs.collection(path);return {path,doc:id=>docApi(path+"/"+id),...qApi(r,path)}};
  return {doc:docApi,collection:colApi}}
// admin = hlavní admin (STORYTELLER_UIDS, musí sedět s pravidly Firestore) nebo účet v seznamu config/roles → admins
async function fbIsAdmin(u){if(STORYTELLER_UIDS.includes(u.uid))return true;try{const d=await WEB.fs.doc("config/roles").get();return d.exists&&(d.data().admins||[]).includes(u.uid)}catch(e){return false}}
function fbUser(u){return {_name:u.displayName||u.email||"",id:async()=>u.uid,isOwner:async()=>fbIsAdmin(u),profiles:async()=>({})}}
function loginHTML(msg,err){return `<div class="modal-bg" style="z-index:80"><div class="modal" style="max-width:420px">
  <h3>Kronika krve</h3><p class="small muted" style="margin:4px 0 14px">Přihlas se – tvoje postavy se ukládají do tvého účtu a uvidíš je na každém počítači.</p>
  ${err?`<p class="note" style="color:var(--blood);margin-bottom:10px">${esc(err)}</p>`:""}${msg?`<p class="note" style="margin-bottom:10px">${esc(msg)}</p>`:""}
  <button class="btn pri" style="width:100%;margin-bottom:12px" data-act="fbGoogle">Přihlásit přes Google</button>
  <div class="small muted" style="text-align:center;margin:4px 0 10px">nebo e-mailem</div>
  <label class="field"><span class="label">E-mail</span><input type="email" id="fbMail" autocomplete="email"></label>
  <label class="field" style="margin-top:8px"><span class="label">Heslo</span><input type="password" id="fbPass" autocomplete="current-password"></label>
  <div class="inline" style="margin-top:12px;gap:8px;flex-wrap:wrap"><button class="btn pri" data-act="fbLogin">Přihlásit</button><button class="btn" data-act="fbRegister">Vytvořit účet</button><button class="btn ghost sm" data-act="fbReset">Zapomenuté heslo</button></div>
  <p class="small muted" style="margin-top:12px">Bez přihlášení: <button class="btn sm ghost" data-act="fbOffline">pokračovat jen v tomto prohlížeči</button></p></div></div>`}
function showLogin(msg,err){let el=document.getElementById("fbLogin");if(!el){el=document.createElement("div");el.id="fbLogin";document.body.appendChild(el)}el.innerHTML=loginHTML(msg,err)}
function hideLogin(){document.getElementById("fbLogin")?.remove()}
const fbErr=e=>({"auth/invalid-credential":"Špatný e-mail nebo heslo.","auth/wrong-password":"Špatné heslo.","auth/user-not-found":"Účet s tímto e-mailem neexistuje.","auth/email-already-in-use":"Účet s tímto e-mailem už existuje – přihlas se.","auth/weak-password":"Heslo musí mít aspoň 6 znaků.","auth/invalid-email":"Neplatný e-mail.","auth/popup-closed-by-user":"Přihlášení bylo zavřeno."})[e?.code]||("Chyba: "+(e?.message||e));
Object.assign(A,{
  fbGoogle:async()=>{try{await WEB.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())}catch(e){showLogin("",fbErr(e))}},
  fbLogin:async()=>{const m=document.getElementById("fbMail").value.trim(),p=document.getElementById("fbPass").value;try{await WEB.auth.signInWithEmailAndPassword(m,p)}catch(e){showLogin("",fbErr(e))}},
  fbRegister:async()=>{const m=document.getElementById("fbMail").value.trim(),p=document.getElementById("fbPass").value;try{const r=await WEB.auth.createUserWithEmailAndPassword(m,p);try{await r.user.sendEmailVerification()}catch(e){}toast("Účet vytvořen – na e-mail ti přišel odkaz k ověření.")}catch(e){showLogin("",fbErr(e))}},
  fbReset:async()=>{const m=document.getElementById("fbMail").value.trim();if(!m){showLogin("","Napiš e-mail, na který máš účet.");return}try{await WEB.auth.sendPasswordResetEmail(m);showLogin("Odkaz na nové heslo jsme poslali na "+m)}catch(e){showLogin("",fbErr(e))}},
  fbOffline:()=>{hideLogin();setStatus("local","Jen v tomto prohlížeči (nepřihlášen)")},
  fbLogoutNow:async()=>{await WEB.auth.signOut();location.reload()},
  fbLogout:async()=>{if(!confirm("Odhlásit se? Postavy zůstanou uložené ve tvém účtu."))return;await WEB.auth.signOut();try{localStorage.removeItem(LKEY);localStorage.removeItem(LKEY+"-uid")}catch(e){}location.reload()}});
function webBoot(){
  if(!WEB.on){setStatus("local","Uloženo v tomto prohlížeči (Firebase není nastavený)");return}
  firebase.initializeApp(FIREBASE_CONFIG);WEB.auth=firebase.auth();WEB.fs=firebase.firestore();
  // TV okno běží bez offline mezipaměti: jinak se s hlavním oknem přetahuje o „hlavní“ spojení
  // a když je jedno z oken na pozadí (streamuješ TV), načítání ve druhém se může zaseknout.
  if(!new URLSearchParams(location.search).get("tv"))try{WEB.fs.enablePersistence({synchronizeTabs:true}).catch(()=>{})}catch(e){}
  setStatus("busy","Přihlašuji…");
  WEB.auth.onAuthStateChanged(async u=>{
    if(!u){showLogin(typeof TVMODE!=="undefined"&&TVMODE?"TV okno: přihlas se účtem Vypravěče této kroniky.":"");if(typeof tvStatus==="function")tvStatus("");setStatus("local","Nepřihlášen");return}
    hideLogin();WEB.user=u;
    // jiný účet na stejném počítači → začni s čistou místní pamětí
    let prev=null;try{prev=localStorage.getItem(LKEY+"-uid")}catch(e){}
    if(prev&&prev!==u.uid){try{localStorage.removeItem(LKEY)}catch(e){}initState()}
    try{localStorage.setItem(LKEY+"-uid",u.uid)}catch(e){}
    window.claude={use:async n=>n==="db"?fbAdapter():n==="user"?fbUser(u):null};
    // zablokovaný účet (admin ho smazal nebo zablokoval) → dál nepouštět
    if(!STORYTELLER_UIDS.includes(u.uid)){try{const b=await WEB.fs.doc("blocked/"+u.uid).get();if(b.exists){showBlocked(u);return}}catch(e){}}
    // TV okno: jen promítání, postavy se nenačítají
    if(typeof TVMODE!=="undefined"&&TVMODE){tvStart();return}
    try{await WEB.fs.doc("users/"+u.uid).set({name:u.displayName||"",email:u.email||"",lastSeen:Date.now()},{merge:true})}catch(e){}
    await initCloud();addLogout(u);render();addVerifyBar(u)})}
function showBlocked(u){try{localStorage.removeItem(LKEY)}catch(e){}let el=document.getElementById("fbLogin");if(!el){el=document.createElement("div");el.id="fbLogin";document.body.appendChild(el)}
  el.innerHTML=`<div class="modal-bg" style="z-index:80"><div class="modal" style="max-width:420px"><h3>Účet není aktivní</h3><p class="small" style="margin:8px 0 14px">Účet ${esc(u.email||u.displayName||"")} byl v aplikaci zablokován nebo smazán administrátorem. Pokud jde o omyl, ozvi se mu.</p><button class="btn" data-act="fbLogoutNow">Odhlásit</button></div></div>`;setStatus("local","Účet zablokován")}
function addVerifyBar(u){document.getElementById("fbVerify")?.remove();const isSTmail=!!u.email&&u.email.toLowerCase()===STORYTELLER_EMAIL.toLowerCase();
  if(!isSTmail||STORYTELLER_UIDS.includes(u.uid)||u.emailVerified||u.providerData.some(p=>p.providerId==="google.com"))return;
  const bar=document.createElement("div");bar.id="fbVerify";bar.className="note";bar.style.cssText="margin:0 0 14px;border-left:3px solid var(--blood)";
  bar.innerHTML=`<b>Záložka Vypravěč se objeví po ověření e-mailu ${esc(u.email)}.</b> Ověřovací odkaz přichází z adresy <i>noreply@kronika-krve.firebaseapp.com</i> – zkontroluj i složku Spam / Hromadné. <span class="inline" style="margin-top:6px;gap:8px"><button class="btn sm" data-act="fbResend">Poslat ověřovací e-mail znovu</button><button class="btn sm pri" data-act="fbVerified">Už jsem ověřil – obnovit</button></span>`;
  const v=document.getElementById("view");v.parentNode.insertBefore(bar,v)}
Object.assign(A,{
  fbResend:async()=>{try{await WEB.user.sendEmailVerification();toast("Ověřovací e-mail odeslán na "+WEB.user.email)}catch(e){toast(e?.code==="auth/too-many-requests"?"Příliš mnoho pokusů – zkus to za pár minut.":fbErr(e))}},
  fbVerified:async()=>{try{await WEB.user.reload();await WEB.user.getIdToken(true)}catch(e){}if(WEB.user.emailVerified){toast("Ověřeno – načítám znovu…");setTimeout(()=>location.reload(),600)}else toast("E-mail zatím ověřený není – klikni na odkaz v e-mailu.")}});
function addLogout(u){if(document.getElementById("fbOut"))return;const st=document.getElementById("status");if(!st)return;const b=document.createElement("button");b.id="fbOut";b.className="btn sm ghost";b.dataset.act="fbLogout";b.title=u.email||"";b.textContent="Odhlásit ("+(u.displayName||u.email||"účet")+")";st.parentNode.insertBefore(b,st.nextSibling)}

