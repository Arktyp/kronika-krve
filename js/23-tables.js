/* ================= Inspirace – náhodné tabulky pro Vypravěče ================= */
/* Hotové tabulky + značky, které se doplní z dat kroniky (NPC, místa z map, vztahy, frakce).
   Vlastní tabulky a vlastní řádky do hotových tabulek se ukládají do účtu Vypravěče (dokument "tables"). */
const GEN_TOKENS=[["{npc}","náhodné NPC z kroniky (i {npc2}, {npc3} – vždy jiné)"],["{place}","místo z tvých map (i {place2})"],["{rel}","existující vztah mezi NPC"],["{faction}","frakce nebo sekta"],["{clan}","klan"],["{mortal}","náhodný smrtelník se jménem a prací"],["{name}","české jméno"],["{time}","noční čas"],["{d6}","číslo 1–6 (i {d10}, {2-5}…)"],["{t:Název}","hod na jinou tabulku"]];
const GEN_BUILTIN=[
{id:"lov",grp:"Ve hře",n:"Komplikace při lovu",d:"Když lov nejde hladce.",l:[
"Oběť je pod vlivem. Krev chutná po alkoholu nebo drogách a postava cítí jejich účinek do konce scény.",
"Kousek opodál někdo natáčí na mobil. Zatím neví, co přesně vidí.",
"Oběť nese pach cizí vitae – je to ghoul. Jeho pán ({npc}) si zítra všimne, že někdo pil z jeho majetku.",
"Na tomhle místě už dnes někdo lovil. Na zemi je krev a z dálky se blíží siréna.",
"Oběť se brání nečekaně dobře – policista mimo službu, nebo bývalý boxer.",
"Kořist je blízký člověk někoho z koterie. Pozná to až po prvním doušku.",
"Tohle je cizí revír a jeho páni to vezmou jako urážku. Revír patří: {faction}.",
"Oběť má horečku. Krev je řídká a hlad zažene hůř, než by měla.",
"Oběť se vytrhla a utekla. Ví, že existuje „něco“, a začne to hledat.",
"Pes oběti začne zběsile štěkat a v okolních domech se rozsvěcují okna.",
"Krev nese silnou rezonanci ({t:Rezonance}). Postava tu cizí emoci cítí celou noc.",
"Kořist byla nastrčená návnada. Někdo z dálky pozoruje, kdo se chytí.",
"Nad vchodem visí kamera. Záznam zítra uvidí majitel podniku.",
"Opilá oběť začne blábolit o věcech, které by smrtelník znát neměl. Zazní i jméno: {npc}.",
"Oběť má doma někoho, kdo ji bude hledat: {mortal}.",
"Všechno proběhne hladce. Až moc hladce – za rohem stojí {npc} a usmívá se."]},
{id:"ulice",grp:"Ve hře",n:"Pouliční setkání",d:"Co koterii potká cestou.",l:[
"Parta opilců hledá potíže a vybrala si zrovna vás.",
"Bezdomovec u zdi ví víc, než by měl. Za láhev prozradí, co viděl – jde o tohle NPC: {npc}.",
"Policejní hlídka kontroluje doklady a nikam nespěchá.",
"Na druhé straně ulice stojí neznámý Kainita a jen se dívá. Když se otočíte, je pryč.",
"Žena v šoku prosí o pomoc – někdo jí ukradl kabelku i s léky.",
"Člověk z doby před Přeměnou poznává jednu z postav a nevěřícně ji osloví jménem.",
"Spěchající ghoul nese balík. Míří k místu: {place}.",
"Pouliční malíř nabízí portréty. Jeden z hotových obrazů vypadá přesně jako jedna z postav.",
"Celá čtvrť zhasne. Výpadek proudu potrvá {d10} minut.",
"{place}: stojí tu policejní auto s blikajícími majáky.",
"Krysy, vrány a toulavý pes se chovají nepřirozeně klidně. Někdo poblíž používá Animalism.",
"Mladý pár se hádá. Jeden z nich má na krku dvě malé ranky.",
"Na sloupu visí plakát s pohřešovanou osobou: {mortal}.",
"Kurýr na kole doručí obálku. Uvnitř stojí: „Dnes. Sám.“ Odesílatel: {npc}."]},
{id:"zvesti",grp:"Ve hře",n:"Zvěsti v Elysiu",d:"Šeptanda mezi Kainity. Hod ukáže i to, kolik je na ní pravdy.",post:"Pravda: {t:Je to pravda?}",l:[
"Prý {npc} tajně jedná s frakcí {faction}.",
"Říká se, že {npc} dluží velkou laskavost a věřitel si ji brzy vybere. Věřitel: {npc2}.",
"{npc} se prý ukazuje se smrtelníkem, který k Rodině nepatří. Místo: {place}.",
"{npc} prý padl/a do torporu. Jiní tvrdí, že je pryč definitivně.",
"Šeptá se o diablerii – v auře prý má černé žilky. Podezřelý: {npc}.",
"Prý se uvolní místo u dvora a {npc} si na něj už brousí zuby.",
"{npc} a {npc2} se prý pohádali tak, že to málem skončilo krví.",
"{place}: prý se tu po půlnoci schází cizí koterie.",
"Druhá inkvizice prý vyslýchala někoho z města. Nikdo neví koho.",
"{npc} prý tajně shání krev Kainity z klanu {clan}.",
"Do města přijel cizí {clan} a ještě se nepředstavil.",
"{npc} tají, že mu/jí někdo krade z úkrytu.",
"Vztah {rel} prý už není, co býval.",
"Šušká se o Krvavém honu na toho, kdo porušil Maškarádu. Místo činu: {place}."]},
{id:"svedek",grp:"Ve hře",n:"Smrtelník viděl, co neměl",d:"Reakce svědka na porušení Maškarády.",l:[
"Utíká a křičí. Do pěti minut tu budou lidi.",
"Ztuhne, nemůže se hnout – a pak omdlí.",
"Vytáhne telefon a začne natáčet.",
"Myslí si, že se tu točí film, a jde blíž.",
"Schová se a šeptem volá policii.",
"Je fascinovaný. Chce být jako vy a bude se vracet.",
"Pozná jednoho z vás a osloví ho jménem.",
"Mlčky odejde. Zítra to bude vyprávět v hospodě.",
"Začne se nahlas modlit a hrozit Božím trestem.",
"Je to novinář a právě našel příběh svého života.",
"Je opilý, takže mu nikdo neuvěří. Až na jednoho člověka.",
"Zaútočí – brání někoho, koho miluje.",
"Usměje se a navrhne „dohodu“. Vydírání.",
"Někomu zavolá: „Měl jsi pravdu. Oni opravdu existují.“"]},
{id:"atmosfera",grp:"Atmosféra",n:"Atmosféra noci",d:"Smysly, počasí, drobnosti do popisu.",l:[
"Mrholí. Asfalt se leskne oranžovým světlem lamp.",
"Od řeky se plazí mlha a tlumí každý zvuk.",
"Mrzne. Smrtelníkům se od úst kouří – vám ne, a někdo si toho všimne.",
"Vítr nese pach spáleniny.",
"Za vámi se ozývají kroky, které nepatří nikomu z vás.",
"Psi v celé čtvrti se najednou rozštěkají a stejně náhle ztichnou.",
"Z otevřeného okna hraje stará píseň, kterou jedna z postav znala za života.",
"Pouliční lampa bliká v nepravidelném rytmu, skoro jako by něco vzkazovala.",
"Z řeznictví na rohu je cítit sladká krev. Šelma se pohne.",
"Takové ticho, že je slyšet bzučení elektrického vedení.",
"Měsíc je dnes v noci nezvykle rudý.",
"Kostelní zvon odbije jednou, přestože je {time}.",
"Teplá noc, lidé sedí venku a smějí se. Snadný lov, ale spousta očí.",
"Z komínů starých domů táhne kouř a pach uhlí.",
"V dálce houká siréna. Pořád se blíží a nikdy nedorazí."]},
{id:"motiv",grp:"Postavy",n:"Co NPC chce",d:"Rychlá motivace pro NPC, které se nečekaně objeví.",l:[
"{npc} potřebuje, aby někdo vyzvedl zásilku a neptal se. Místo předání: {place}.",
"{npc} chce zjistit, kdo z koterie se stýká s jeho/jejím soupeřem. Soupeř: {npc2}.",
"{npc} hledá spojence do sporu. Protivník: {npc2}.",
"{npc} si přišel/přišla vybrat laskavost, kterou mu/jí někdo z koterie dluží.",
"{npc} se bojí. Někdo ho/ji sleduje a {npc} neví kdo.",
"{npc} chce koupit informace o místě: {place}.",
"{npc} potřebuje do zítřka krev s rezonancí {t:Rezonance}.",
"{npc} chce, aby koterie zmizela z tohoto místa. Navždy. Místo: {place}.",
"{npc} se chce zalíbit Princi a hledá příležitost – klidně na váš účet.",
"{npc} hledá ztraceného služebníka: {mortal}.",
"{npc} touží po pomstě a zatím neví, na kom ji vykonat.",
"{npc} chce jen mluvit. V rozhovoru ale zazní lež.",
"{npc} chce jednu z postav získat pro svou frakci ({faction}).",
"{npc} potřebuje na jeden den úkryt a nemá kam jít."]},
{id:"smrtelnik",grp:"Postavy",n:"Náhodný smrtelník",d:"Jméno, práce, povaha a tajemství.",l:["{mortal}. {t:Povaha}\nTajemství: {t:Tajemství}"]},
{id:"hacek",grp:"Zápletky",n:"Háček na sezení",d:"Když potřebuješ rozjet večer.",l:[
"{place}: našli tu smrtelníka vysátého do poslední kapky. Maškaráda visí na vlásku.",
"{npc} zmizel/a. Naposledy ho/ji viděl/a {npc2}.",
"Koterie dostane pozvánku na soukromou večeři. Bez podpisu.",
"Blízký člověk jedné z postav se zaplete s někým nebezpečným: {npc}.",
"Do města měl dorazit posel z klanu {clan} se zprávou pro Prince. Nedorazil.",
"Napětí ve vztahu {rel} dnes v noci praskne.",
"Policie vyšetřuje sérii vražd, které vypadají jako práce upíra. Nejsou.",
"{place}: ve sklepě našli zazděnou rakev. Někdo v ní spí.",
"Druhá inkvizice zabavila notebook se seznamem jmen.",
"{npc} prosí koterii o ochranu na jednu noc. Proč – to neřekne.",
"Někdo otrávil krev v místní krevní bance.",
"Na jednoho z koterie byl vyhlášen Krvavý hon. Omylem?",
"Ghoul jedné z postav nepřišel domů.",
"Starý dluh se nečekaně přesune na koterii. Dlužník: {npc}, věřitel: {npc2}."]},
{id:"zvrat",grp:"Zápletky",n:"Zvrat ve scéně",d:"Když scéna stojí na místě.",l:[
"Někdo tu lže – a ostatní to vědí.",
"Dorazí {npc}, který/á tu nemá co dělat.",
"Zhasne světlo.",
"Přijíždí policie nebo ochranka.",
"Rozhovor někdo odposlouchává – mikrofon, Auspex, nebo ghoul za dveřmi.",
"Spojenec přejde na druhou stranu.",
"Jednomu z koterie hrozí frenzy. Něco ho vyprovokuje: oheň, krev, urážka.",
"Svítání je blíž, než si mysleli.",
"Cíl není ten, za koho ho měli.",
"Objeví se člověk, kterého postava znala za života.",
"Na telefon přijde zpráva: „Vím, co jsi udělal.“",
"Začne hořet.",
"Druhá strana najednou nabídne lepší obchod.",
"Poblíž je někdo zraněný a krvácí. Šelma se hlásí o slovo (Hunger test)."]},
{id:"stopy",grp:"Zápletky",n:"Vodítka a stopy",d:"Co koterie najde při pátrání.",l:[
"Účtenka s časem {time}. Podnik: {place}.",
"Krev, která nepatří člověku.",
"Vzkaz psaný latinsky a starým písmem.",
"Záznam z kamery – obličej je rozmazaný, jako by tam nikdo nestál.",
"Svědek si nic nepamatuje. Nepřirozeně nic – někdo mu vymazal paměť.",
"Klíč s vyrytým číslem {d10}{d10}.",
"Lístek s telefonním číslem. Volá na něj jen {npc}.",
"Prázdný sáček od krevní konzervy.",
"Hluboké rýhy po drápech v betonu.",
"Stará fotografie jedné z postav z doby před Přeměnou.",
"Hromádka popela. Tady skončil upír – definitivně.",
"Zvířata se tomuhle místu vyhýbají.",
"Někdo tu šeptem zmínil jméno: {npc}.",
"Mapa s červeně zakroužkovaným místem: {place}."]},
{id:"ukryt",grp:"Zápletky",n:"Problém s úkrytem",d:"Co se může stát přes den, když spíte.",l:[
"Majitel domu chce přijít „jen něco opravit“.",
"Praskla trubka. Přes den přijde instalatér a otevře okenice.",
"Vloupání. Zloději odnesli něco důležitého.",
"Někdo přes den sleduje dům.",
"Soused volá policii kvůli podivnému zápachu.",
"V ulici se staví. Celý den se vrtá a vypadávají pojistky.",
"Služebník nestihl včas zatemnit okno.",
"Na dveřích se objevil namalovaný znak.",
"Přišel úřední dopis: kontrola, vystěhování, nebo dědické řízení.",
"Ve zdech se usadily krysy. Možná něčí oči.",
"V sousedním domě hoří.",
"Přes den někdo za dveřmi nechal dárek."]},
{id:"inkvizice",grp:"Zápletky",n:"Druhá inkvizice",d:"Stopy lovců.",l:[
"{place}: auto s tónovanými skly tu stojí už třetí noc.",
"Policista se vyptává na „lidi, co chodí ven jen v noci“.",
"Někdo zjistil, že {npc} nemá žádnou historii před rokem 19{d10}{d10}.",
"Krevní banka hlásí neobvyklé krádeže a začala je pečlivě evidovat.",
"V kostele se usadil kněz s nezvykle dobrou výbavou.",
"Svědek, který vás viděl, zmizel. Odvezli ho lidé ze „státní služby“.",
"Po setmění nad střechami létají drony.",
"Turista s fotoaparátem, který má podivně silný UV blesk.",
"Na internetu se objevil seznam adres. Jedna z nich je {place}.",
"{npc} přestal/a odpovídat. Úkryt je prázdný a pečlivě vyčištěný.",
"Místní rozhlas hlásí „bezpečnostní cvičení“ ve čtvrti.",
"Někdo nabízí ke koupi velké množství krve. Past?"]},
/* pomocné tabulky – používají je ostatní, samostatně se nezobrazují */
{id:"pravda",n:"Je to pravda?",hidden:1,l:["Lež. Někdo ji šíří záměrně.","Lež. Ale věří jí spousta lidí.","Zkreslené – jádro je pravdivé, detaily ne.","Zkreslené – týká se to někoho jiného.","Pravda. A je to horší, než se říká.","Pravda, jenže zastaralá. Už se to změnilo."]},
{id:"rezonance",n:"Rezonance",hidden:1,l:["Sanguine (radost, touha)","Choleric (vztek, vášeň)","Melancholic (smutek, žal)","Phlegmatic (klid, apatie)"]},
{id:"povaha",n:"Povaha",hidden:1,l:["Nervózní, kouše si nehty.","Hlasitý a sebevědomý, rád se předvádí.","Tichý pozorovatel, nic mu neunikne.","Unavený životem, chce mít klid.","Zvědavý, ptá se na všechno.","Laskavý, ale snadno se nechá zmanipulovat.","Cynický a vtipný.","Věřící, nosí křížek.","Podezíravý ke všem cizím.","Romantik, který hledá dobrodružství.","Arogantní, dává najevo, že má peníze.","Vystrašený – něco nedávno viděl."]},
{id:"tajemstvi",n:"Tajemství",hidden:1,l:["Má dluhy u nebezpečných lidí.","Podvádí partnera.","Bere léky na předpis, které mu nepatří.","Ví o jednom upírovi – a mlčí.","Kdysi někoho srazil autem a ujel.","Krade v práci.","Je informátor policie.","Píše anonymní blog o „divných věcech ve městě“.","Je ghoulem, i když o tom sám neví.","Hledá svou zmizelou sestru.","Má sbírku krevních vzorků.","Nemá žádné. Opravdu ne."]},
{id:"kainita",n:"Neznámý Kainita",hidden:1,l:["neznámý Toreador s květinou v klopě","starý Nosferatu z kanálů","Ventrue v drahém obleku","Brujah z punkového klubu","mladý Caitiff bez jména","Malkaviánka mluvící v hádankách","Tremere s koženou brašnou","Gangrel s pachem lesa","Lasombra vyhýbající se zrcadlům","Banu Haqim s nečitelným pohledem","Hecata v černém, s vůní kadidla","Ministr s medovým hlasem"]},
{id:"misto",n:"Místo",hidden:1,l:["opuštěná továrna","noční nádraží","hřbitov u kostela","podzemní parkoviště","nonstop bar","nemocnice","most přes řeku","prázdné náměstí","sklep pod radnicí","zahrádkářská kolonie","skatepark","benzínka u silnice","stará sokolovna","kasino na předměstí"]}
];
const GEN_FACTIONS=["Camarilla","Anarchové","Sabbat","Hecata","Ministerstvo","Druhá inkvizice"];
UI.gen=UI.gen||{hist:[],edit:null,camp:true,q:""};
function genData(){if(!S.tables||typeof S.tables!=="object")S.tables={custom:[],extra:{}};const t=S.tables;t.custom=t.custom||[];t.extra=t.extra||{};return t}
function genSave(){S.tables=genData();touch("tables")}
function genAll(){const d=genData();return [...GEN_BUILTIN.map(b=>({...b,l:[...b.l,...(d.extra[b.id]||[])],own:(d.extra[b.id]||[]).length})),...d.custom.map(c=>({id:c.id,grp:"Moje tabulky",n:c.name||"Bez názvu",d:c.desc||"",l:c.lines||[],custom:1}))]}
function genFind(key){const k=wNorm(key).trim();return genAll().find(t=>t.id===key||wNorm(t.n)===k)}

/* ---------- vyplnění značek ---------- */
function genCtx(){const camp=UI.gen.camp;const npcs=camp?(CH.npcs||[]).filter(n=>(n.name||"").trim()):[];
  const places=camp?(CH.mapItems||[]).filter(i=>(i.name||"").trim()&&i.type!=="line").map(i=>i.name.trim()):[];
  const rels=[];if(camp)npcs.forEach(n=>(n.rels||[]).forEach(r=>{const to=npcs.find(x=>x.id===r.to);if(to)rels.push([n,to,r.type])}));
  const facs=camp?[...new Set(npcs.flatMap(n=>[n.faction,n.sect]).map(x=>(x||"").trim()).filter(Boolean))]:[];
  return {npcs,places,rels,facs,usedN:new Set(),usedP:new Set(),depth:0}}
const genPick=(arr,used)=>{const free=arr.filter(x=>!used||!used.has(x));const p=pick(free.length?free:arr);if(used)used.add(p);return p};
function genNpcH(n){return {h:`<button class="gnpc" data-act="genNpc" data-id="${esc(n.id)}" title="Otevřít NPC">${esc(n.name)}</button>`,t:n.name}}
function genTok(tok,C){const lc=tok.toLowerCase();let m;if(C.memo&&C.memo[lc])return C.memo[lc];const r0=genTok0(tok,lc,C);if(/^(npc\d?|place\d?)$/.test(lc)){C.memo=C.memo||{};C.memo[lc]=r0}return r0}
function genTok0(tok,lc,C){let m;
  if(/^npc\d?$/.test(lc)){if(C.npcs.length&&C.usedN.size<C.npcs.length){const n=genPick(C.npcs,C.usedN);return genNpcH(n)}const k=genRoll(genFind("kainita"),C);return k}
  if(/^place\d?$/.test(lc)){if(C.places.length&&C.usedP.size<C.places.length){const p=genPick(C.places,C.usedP);return {h:`<span class="gplace">${esc(p)}</span>`,t:p}}return genRoll(genFind("misto"),C)}
  if(lc==="rel"){if(C.rels.length){const [a,b,ty]=pick(C.rels),A=genNpcH(a),B=genNpcH(b),tn=(RELT[ty]?.n||ty).toLowerCase();return {h:`${A.h} → ${B.h} <span class="muted">(${esc(tn)})</span>`,t:`${A.t} → ${B.t} (${tn})`}}
    const A=genTok("npc",C),B=genTok("npc2",C),tn=pick(REL_TYPES)[1].toLowerCase();return {h:`${A.h} a ${B.h} <span class="muted">(${esc(tn)})</span>`,t:`${A.t} a ${B.t} (${tn})`}}
  if(lc==="faction"){const v=pick(C.facs.length?C.facs:GEN_FACTIONS);return {h:esc(v),t:v}}
  if(lc==="clan"){const cs=(S.lib?.clans||[]).filter(c=>c.source==="V5"&&!/caitiff|thin/i.test(c.name));const v=pick(cs.length?cs:S.lib.clans).name;return {h:esc(v),t:v}}
  if(lc==="name"){const v=rndName();return {h:esc(v),t:v}}
  if(lc==="mortal"){const v=`${rndName()} – ${pick(OCC)}`;return {h:esc(v),t:v}}
  if(lc==="time"){const h=pick([21,22,23,0,1,2,3,4]),v=`${h}:${String(rint(0,59)).padStart(2,"0")}`;return {h:v,t:v}}
  if((m=lc.match(/^d(\d+)$/))){const v=String(rint(1,+m[1]||6));return {h:v,t:v}}
  if((m=lc.match(/^(\d+)-(\d+)$/))){const v=String(rint(+m[1],+m[2]));return {h:v,t:v}}
  if((m=tok.match(/^t:(.+)$/i))){const tb=genFind(m[1]);if(tb&&C.depth<4){C.depth++;const r=genRoll(tb,C);C.depth--;return r}return {h:`<span class="chip warn">tabulka „${esc(m[1])}“ neexistuje</span>`,t:`[${m[1]}?]`}}
  return {h:esc("{"+tok+"}"),t:"{"+tok+"}"}}
function genFill(txt,C){let h="",t="",last=0;const re=/\{([^{}]{1,60})\}/g;let m;
  while((m=re.exec(txt))){h+=esc(txt.slice(last,m.index));t+=txt.slice(last,m.index);const r=genTok(m[1].trim(),C);h+=r.h;t+=r.t;last=re.lastIndex}
  h+=esc(txt.slice(last));t+=txt.slice(last);return {h:h.replace(/\n/g,"<br>"),t}}
const genCap=s=>s.replace(/^(\s*)(\p{Ll})/u,(m,a,b)=>a+b.toUpperCase());
function genRoll(tb,C){if(!tb||!tb.l.length)return {h:"—",t:"—"};C=C||genCtx();const line=pick(tb.l);const r=genFill(line,C);r.t=genCap(r.t);r.h=genCap(r.h);
  if(tb.post){const p=genFill(tb.post,C);r.h+=`<div class="gpost">${p.h}</div>`;r.t+="\n"+p.t}return r}
function genPush(title,r){const H=UI.gen.hist;H.unshift({id:uid(),title,h:r.h,t:r.t,at:Date.now()});if(H.length>25)H.length=25}

/* ---------- pohled ---------- */
function vGen(m){const G=UI.gen,all=genAll().filter(t=>!t.hidden),grps=[...new Set(all.map(t=>t.grp))];
  const hasCamp=(CH.npcs||[]).some(n=>(n.name||"").trim())||(CH.mapItems||[]).some(i=>(i.name||"").trim());
  const last=G.hist[0];
  return `<div class="gen">
  <div class="genhead"><div><h3 style="margin:0">${T("Inspiration","Inspirace")}</h3><p class="small muted" style="margin:4px 0 0">Klikni na tabulku a hodí se. Jména NPC a místa se berou z této kroniky${hasCamp?"":" – zatím tu žádná nejsou, tak se použijí obecná"}.</p></div>
   <div class="inline" style="gap:8px;flex-wrap:wrap"><label class="inline small"><input type="checkbox" id="genCamp"${G.camp?" checked":""}> Používat NPC a místa z kroniky</label><button class="btn pri" data-act="genScene" title="Místo + atmosféra + zvrat + kdo tam je">🎲 Scéna z ničeho</button><button class="btn" data-act="genNew">+ Vlastní tabulka</button></div></div>
  <div class="genlay"><div class="gentables">${grps.map(g=>`<div class="ggrp">${esc(g)}</div><div class="gcards">${all.filter(t=>t.grp===g).map(t=>`<div class="gcard${G.edit===t.id?" editing":""}"><button class="groll" data-act="genRoll" data-id="${esc(t.id)}"><span class="gdie">🎲</span><span><strong>${esc(t.n)}</strong><span class="small muted">${esc(t.d||"")}</span><span class="small muted">${t.l.length} ${plural(t.l.length,"řádek","řádky","řádků")}${t.own?` · ${t.own} tvých`:""}</span></span></button><button class="btn sm ghost gedit" data-act="genEdit" data-id="${esc(t.id)}" title="${t.custom?"Upravit tabulku":"Přidat vlastní řádky"}">✎</button></div>`).join("")}</div>`).join("")}
   ${G.edit?genEditor(G.edit):""}</div>
  <aside class="genres">${last?`<div class="gbig"><div class="gtitle">${esc(last.title)}</div><div class="gtext">${last.h}</div><div class="inline" style="gap:6px;margin-top:10px"><button class="btn sm" data-act="genAgain">🎲 Znovu</button><button class="btn sm ghost" data-act="genCopy" data-id="${last.id}">Kopírovat</button></div></div>`:`<div class="empty">Tady se objeví výsledek hodu.</div>`}
   ${G.hist.length>1?`<div class="ghist"><div class="ggrp">Předchozí hody</div>${G.hist.slice(1).map(x=>`<div class="ghi"><span class="small muted">${esc(x.title)}</span><div>${x.h}</div></div>`).join("")}<button class="btn sm ghost" data-act="genClear" style="margin-top:8px">Vymazat historii</button></div>`:""}</aside></div></div>`}
function genEditor(id){const b=GEN_BUILTIN.find(x=>x.id===id),d=genData();const tok=`<details class="gtok"><summary class="small">Značky, které můžeš použít</summary><div class="small">${GEN_TOKENS.map(([k,v])=>`<div><code>${esc(k)}</code> – ${esc(v)}</div>`).join("")}<div class="muted" style="margin-top:4px">Názvy tabulek pro {t:…}: ${genAll().map(t=>esc(t.n)).join(", ")}</div></div></details>`;
  if(b)return `<div class="card geditor"><div class="inline" style="justify-content:space-between"><strong>${esc(b.n)}</strong><button class="btn sm ghost" data-act="genEdit" data-id="">Zavřít</button></div>
    <details style="margin:8px 0"><summary class="small">Hotové řádky (${b.l.length})</summary><ol class="small gbl">${b.l.map(l=>`<li>${esc(l)}</li>`).join("")}</ol></details>
    <label class="field"><span class="label">Tvoje vlastní řádky – jeden na řádek, přidají se k hotovým</span><textarea id="genExtra" rows="6" placeholder="Např.: {npc} čeká u {place} a nervózně kouří.">${esc((d.extra[b.id]||[]).join("\n"))}</textarea></label>${tok}
    <button class="btn pri" data-act="genSaveExtra" data-id="${b.id}" style="margin-top:8px">Uložit</button></div>`;
  const c=d.custom.find(x=>x.id===id);if(!c)return "";
  return `<div class="card geditor"><div class="inline" style="justify-content:space-between"><strong>Vlastní tabulka</strong><button class="btn sm ghost" data-act="genEdit" data-id="">Zavřít</button></div>
   <div class="grid g2" style="margin-top:8px"><label class="field"><span class="label">Název</span><input type="text" id="genName" value="${esc(c.name)}" placeholder="např. Louny – podniky"></label><label class="field"><span class="label">Popis</span><input type="text" id="genDesc" value="${esc(c.desc||"")}" placeholder="k čemu tabulka je"></label></div>
   <label class="field" style="margin-top:8px"><span class="label">Řádky – jeden na řádek</span><textarea id="genLines" rows="8" placeholder="U {place} se pere dvojice opilců.&#10;{npc} hledá někoho, kdo umí mlčet.">${esc((c.lines||[]).join("\n"))}</textarea></label>${tok}
   <div class="inline" style="gap:8px;margin-top:8px"><button class="btn pri" data-act="genSaveCustom" data-id="${c.id}">Uložit</button><button class="btn ghost danger" data-act="genDelCustom" data-id="${c.id}">${UI.confirm==="gen:"+c.id?"Opravdu smazat?":"Smazat tabulku"}</button></div></div>`}

const genLines=v=>v.split("\n").map(l=>l.trim()).filter(Boolean);
Object.assign(A,{
  genRoll:t=>{const tb=genFind(t.dataset.id);if(!tb)return;UI.gen.lastRoll=tb.id;genPush(tb.n,genRoll(tb));if(typeof hubClick==="function")try{hubClick()}catch(e){}render()},
  genAgain:()=>{const id=UI.gen.lastRoll;if(id==="__scene")A.genScene();else if(id)A.genRoll({dataset:{id}})},
  genScene:()=>{const C=genCtx(),pl=genTok("place",C),at=genRoll(genFind("atmosfera"),C),who=genTok("npc",C),zv=genRoll(genFind("zvrat"),C);UI.gen.lastRoll="__scene";
    genPush("Scéna z ničeho",{h:`<div class="gsr"><span class="glab">Kde</span>${pl.h}</div><div class="gsr"><span class="glab">Nálada</span>${at.h}</div><div class="gsr"><span class="glab">Kdo tam je</span>${who.h}</div><div class="gsr"><span class="glab">Zvrat</span>${zv.h}</div>`,t:`Kde: ${pl.t}\nNálada: ${at.t}\nKdo tam je: ${who.t}\nZvrat: ${zv.t}`});render()},
  genCopy:t=>{const x=UI.gen.hist.find(h=>h.id===t.dataset.id);if(!x)return;try{navigator.clipboard.writeText(x.t);toast("Zkopírováno")}catch(e){toast("Kopírování se nepovedlo")}},
  genClear:()=>{UI.gen.hist=UI.gen.hist.slice(0,1);render()},
  genNpc:t=>{UI.chTab="npc";npcSelect(t.dataset.id)},
  genEdit:t=>{UI.gen.edit=t.dataset.id||null;UI.confirm=null;render()},
  genNew:()=>{const d=genData(),c={id:uid(),name:"",desc:"",lines:[]};d.custom.push(c);UI.gen.edit=c.id;genSave();render();setTimeout(()=>document.getElementById("genName")?.focus(),50)},
  genSaveExtra:t=>{const d=genData(),ls=genLines(document.getElementById("genExtra").value);if(ls.length)d.extra[t.dataset.id]=ls;else delete d.extra[t.dataset.id];genSave();UI.gen.edit=null;toast("Uloženo");render()},
  genSaveCustom:t=>{const c=genData().custom.find(x=>x.id===t.dataset.id);if(!c)return;c.name=document.getElementById("genName").value.trim()||"Moje tabulka";c.desc=document.getElementById("genDesc").value.trim();c.lines=genLines(document.getElementById("genLines").value);genSave();UI.gen.edit=null;toast("Tabulka uložena");render()},
  genDelCustom:t=>{const id=t.dataset.id;if(UI.confirm!=="gen:"+id){UI.confirm="gen:"+id;render();return}const d=genData();d.custom=d.custom.filter(x=>x.id!==id);UI.confirm=null;UI.gen.edit=null;genSave();render()}
});
document.addEventListener("change",e=>{if(e.target.id==="genCamp"){UI.gen.camp=e.target.checked}});
