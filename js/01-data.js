/* ===================== DATA ===================== */
// [klíč, anglicky, česky, k čemu slouží, návrhy specializací]
const ATTRS=[["Physical","Fyzické",[
 ["str","Strength","Síla","Hrubá fyzická síla. Boj holýma rukama a chladnými zbraněmi, zvedání, vyrážení dveří, zápasení."],
 ["dex","Dexterity","Obratnost","Hbitost, koordinace a přesnost. Střelba, plížení, řízení, uhýbání a jemná práce rukama."],
 ["sta","Stamina","Odolnost","Výdrž těla. Určuje Health (Stamina + 3) a pomáhá snášet bolest, únavu a dlouhou námahu."]]],
["Social","Společenské",[
 ["cha","Charisma","Charisma","Přirozené kouzlo a osobní vliv. Okouzlit, inspirovat, vést dav, zaujmout na první pohled."],
 ["man","Manipulation","Manipulace","Přimět druhé, aby udělali, co chceš – lží, lichotkou, vyjednáváním nebo nátlakem."],
 ["com","Composure","Vyrovnanost","Klid a sebeovládání pod tlakem. Odolávání strachu a provokacím. Spolu s Resolve tvoří Willpower."]]],
["Mental","Duševní",[
 ["int","Intelligence","Inteligence","Vzdělání, logika a paměť. Výzkum, řešení záhad, odborné znalosti."],
 ["wit","Wits","Bystrost","Pohotovost a postřeh. Rychlé reakce, všimnout si léčky, improvizovat v rozhovoru i v boji."],
 ["res","Resolve","Odhodlání","Soustředění a vytrvalost. Dlouhé pátrání, odolávání ovládnutí mysli. Spolu s Composure tvoří Willpower."]]]];
const SKILLS=[["Physical","Fyzické",[
 ["ath","Athletics","Atletika","Běh, skoky, šplh, plavání, házení a akrobacie.",["Běh","Šplhání","Plavání","Parkour","Házení"]],
 ["bra","Brawl","Rvačka","Boj beze zbraně – pěsti, chvaty, kousnutí. Strength + Brawl na útok.",["Grappling","Kickbox","Hospodské rvačky","Kousnutí","Špinavé triky"]],
 ["cra","Craft","Řemesla","Výroba, opravy a umělecké řemeslo. Vyžaduje specializaci.",["Truhlářství","Malba","Šperkařství","Kovářství","Elektroinstalace"]],
 ["drv","Drive","Řízení","Řízení pod tlakem – honičky, úniky, kaskadérské kousky.",["Honičky","Motorky","Dodávky","Úniky","Off-road"]],
 ["fir","Firearms","Střelné zbraně","Střelba a péče o zbraně. Dexterity + Firearms na výstřel.",["Pistole","Pušky","Brokovnice","Odstřelování","Rychlé tasení"]],
 ["lar","Larceny","Zlodějina","Zámky, kapsářství, vloupání, padělání a obcházení zabezpečení.",["Lock Picking","Kapsářství","Forgery","Security","Autokrádeže"]],
 ["mel","Melee","Chladné zbraně","Boj s noži, obušky, meči a improvizovanými zbraněmi.",["Nože","Obušky","Šavle","Improvizované zbraně","Odzbrojení"]],
 ["ste","Stealth","Plížení","Skrývání, tichý pohyb a sledování bez povšimnutí.",["Shadowing","Break-in","Davy","Stakeout","Ambushes"]],
 ["sur","Survival","Přežití","Orientace v divočině, stopování, lov a hledání úkrytu.",["Hunting","Stopování","Les","The Road","Úkryt přes den"]]]],
["Social","Společenské",[
 ["ani","Animal Ken","Zvířata","Porozumění zvířatům, výcvik a uklidnění.",["Psi","Kočky","Krysy","Ptáci","Koně"]],
 ["eti","Etiquette","Etiketa","Společenské zvyklosti – od Elysia po firemní večírek.",["Elysium","Vysoká společnost","Camarilla","Podsvětí","Diplomacie"]],
 ["ins","Insight","Vhled","Číst emoce, motivy a lži druhých.",["Lži","Motivace","Strach","Empatie","Výslech"]],
 ["inti","Intimidation","Zastrašování","Zastrašit výhrůžkou, pohledem nebo silou.",["Stickups","Coercion","Výslech","Pohled","Kindred"]],
 ["lea","Leadership","Vůdcovství","Vést, motivovat a velet skupině.",["Dav","Hunting Pack","Ghoulové","Coterie","Kindred"]],
 ["per","Performance","Vystupování","Umění před publikem – hudba, herectví, řečnictví. Vyžaduje specializaci.",["Zpěv","Herectví","Kytara","Tanec","Řečnictví"]],
 ["pers","Persuasion","Přesvědčování","Přesvědčit argumenty, vyjednávat a svádět.",["Vyjednávání","Seduction","Vessels","Gaslighting","Marketing"]],
 ["str2","Streetwise","Ulice","Znalost ulice, podsvětí, drog a černého trhu.",["Black Market","Gangy","Drogy","Drby","Noční kluby"]],
 ["sub","Subterfuge","Klam","Lži, převleky, krytí stop a svádění.",["Seduction","Coverups","Lži","Převleky","Alibi"]]]],
["Mental","Duševní",[
 ["aca","Academics","Vzdělání","Humanitní vzdělání: historie, umění, filozofie, právo. Vyžaduje specializaci.",["Historie","Právo","Teologie","Dějiny umění","Filozofie"]],
 ["awa","Awareness","Bdělost","Všímavost a instinkt – postřehnout nebezpečí, sledovače i nadpřirozeno.",["Death","Léčky","Nadpřirozeno","Instinkt","Sledovači"]],
 ["fin","Finance","Finance","Peníze, účetnictví, investice a praní peněz.",["Praní peněz","Burza","Účetnictví","Ocenění","Krypto"]],
 ["inv","Investigation","Vyšetřování","Pátrání, stopy, kriminalistika a dohledávání informací.",["Profiling","Kriminalistika","Archivy","Vampire Cant","Pohřešovaní"]],
 ["med","Medicine","Medicína","První pomoc, anatomie, léky a chirurgie.",["Phlebotomy","Anesthetics","Cadavers","Chirurgie","Toxikologie"]],
 ["occ","Occult","Okultismus","Nadpřirozené, mýty, rituály a tajná učení.",["Grave Rituals","Démonologie","Kainovská legenda","Voodoo","Alchymie"]],
 ["pol","Politics","Politika","Moc, úřady a intriky – smrtelné i upíří.",["Camarilla","Anarchové","Magistrát","Policie","Odbory"]],
 ["sci","Science","Věda","Přírodní vědy: chemie, biologie, fyzika. Vyžaduje specializaci.",["Chemie","Biologie","Fyzika","Hematologie","Astronomie"]],
 ["tec","Technology","Technologie","Počítače, sítě, elektronika a hackování.",["Hacking","Sociální sítě","Elektronika","Sledovací technika","Šifrování"]]]]];
const ATTR_LIST=ATTRS.flatMap(g=>g[2]), SKILL_LIST=SKILLS.flatMap(g=>g[2]);
const SK=Object.fromEntries(SKILL_LIST.map(s=>[s[0],s])), SK_BY_EN=Object.fromEntries(SKILL_LIST.map(s=>[s[1].toLowerCase(),s[0]]));
const FREE_SPEC=["aca","cra","per","sci"];

// slovníček herních pojmů: anglicky → [česky, k čemu to je]
const GL={
 Identity:["Identita",""],Name:["Jméno",""],Player:["Hráč",""],Chronicle:["Kronika","Příběh či kampaň, ve které postava hraje."],Concept:["Koncept","Jedna věta o tom, kdo postava je."],
 Clan:["Klan","Upíří rodina. Dává tři klanové disciplíny, Bane a Compulsion."],"Predator Type":["Typ predátora","Jak se postava živí. Určuje Hunting pool a dá bonusy při tvorbě."],
 Generation:["Generace","Kolik kroků jsi od Kaina. Nižší číslo = starší a silnější krev."],Sire:["Stvořitel","Upír, který tě přeměnil."],
 Ambition:["Ambice","Dlouhodobý cíl postavy."],Desire:["Touha","Co postava chce právě teď, na tomto sezení."],Embraced:["Přeměněn","Kdy tě přeměnili."],
 "Blood Potency":["Síla krve","Síla tvé upíří krve (0–10). Vyšší = silnější Blood Surge a disciplíny, ale vybíravější strava."],
 Attributes:["Atributy","Vrozené schopnosti. Hod se skoro vždy skládá z Attribute + Skill."],Skills:["Dovednosti","Naučené schopnosti. Přičítají se k atributu při hodu."],
 Disciplines:["Disciplíny","Nadpřirozené moci upírů. Každá tečka odemkne jednu sílu (Power)."],Powers:["Síly","Konkrétní schopnosti disciplíny. Na každou tečku si vybereš jednu."],
 "Merits, Flaws & Backgrounds":["Výhody, slabosti a zázemí","Backgrounds = svět kolem tebe, Merits = tvé přednosti, Flaws = komplikace."],
 Equipment:["Vybavení",""],"Convictions & Touchstones":["Přesvědčení a opěrné body","Zásady, které tě drží člověkem, a lidé, kteří je ztělesňují."],
 Convictions:["Přesvědčení","Morální zásady postavy. Když jednáš podle nich, snáze unikneš Stains."],Conviction:["Přesvědčení","Morální zásada, kterou se řídíš."],
 Touchstones:["Opěrné body","Živí smrtelníci, kteří ztělesňují tvá Convictions. Když o ně přijdeš, trpí tvá Humanity."],Touchstone:["Opěrný bod","Živý smrtelník spojený s tvým Conviction."],
 Hunger:["Hlad","Jak moc tvá Šelma touží po krvi (0–5). Každá tečka nahradí jednu kostku v hodu hladovou kostkou."],
 Health:["Zdraví","Kolik zranění vydržíš (Stamina + 3). Superficial = povrchová, Aggravated = těžká (oheň, slunce, drápy)."],
 Willpower:["Vůle","Psychická odolnost (Composure + Resolve). Za 1 bod přehodíš až 3 normální kostky."],
 Humanity:["Lidskost","Jak moc jsi ještě člověkem (0–10). Klesá, když porušuješ své zásady."],
 Stains:["Skvrny","Morální šrámy. Na konci sezení hodíš Remorse – neuspěješ-li, ztratíš Humanity."],
 Bane:["Prokletí","Slabost, kterou sdílí celý klan. Síla prokletí (Bane Severity) roste s Blood Potency."],
 "Variant Bane":["Alternativní prokletí","Volitelné prokletí z Players Guide místo základního. Domluv se s Vypravěčem."],
 Compulsion:["Nutkání","Chování, ke kterému tě Šelma tlačí, typicky po Messy Critical nebo Bestial Failure."],
 Specialty:["Specializace","Úzká oblast dovednosti. Když sedí, dá +1 kostku."],Specialties:["Specializace","Úzké oblasti dovedností. Každá dá +1 kostku, když sedí."],
 Modifier:["Modifikátor","Kostky navíc nebo méně podle situace."],Difficulty:["Obtížnost","Kolik úspěchů (6+) potřebuješ."],"Hunger dice":["Hladové kostky","Červené kostky. Desítky na nich způsobí Messy Critical, jedničky Bestial Failure."],
 Experience:["Zkušenosti","XP za sezení. Utrácíš je za zlepšení postavy."],"Hunting pool":["Pool lovu","Hod, kterým loviš krev."],Benefits:["Bonusy",""],
 "In-clan Disciplines":["Klanové disciplíny","Disciplíny, které tvůj klan zná přirozeně a levněji se učí."],Source:["Zdroj",""],Description:["Popis",""],Type:["Druh",""],Dots:["Tečky",""],
 "Starting XP":["Startovní XP","XP, které můžeš hned utratit."],Group:["Skupina",""],Requires:["Vyžaduje",""],Excludes:["Vylučuje",""],Levels:["Úrovně",""],
 "Age & Generation":["Věk a generace",""],"Merits & Flaws":["Výhody a slabosti",""],Summary:["Shrnutí",""]
};
const RES={Sanguine:["Sangvinická","radost, touha, vzrušení, láska",["Blood Sorcery","Presence"]],Choleric:["Cholerická","vztek, vášeň, soupeření, násilí",["Celerity","Potence"]],Melancholic:["Melancholická","smutek, žal, strach, nostalgie",["Fortitude","Obfuscate"]],Phlegmatic:["Flegmatická","klid, lhostejnost, apatie",["Auspex","Dominate"]],Animal:["Zvířecí krev","krev zvířat",["Animalism","Protean"]],Empty:["Prázdná","bezcitní lidé a sociopati",["Oblivion"]]};
const TEMP={Negligible:["Zanedbatelná","bez účinku"],Fleeting:["Prchavá","bez kostky navíc, ale ospravedlní nákup tečky v disciplíně této rezonance"],Intense:["Intenzivní","+1 kostka k disciplínám této rezonance do dalšího krmení nebo do Hunger 5"],Acute:["Akutní","+1 kostka jako Intense a možná Dyscrasia (oběť zabiješ, nebo se z ní krmíš 3 noci)"]};
GL.Resonance=["Rezonance","Emoce v krvi oběti. Intense a Acute dají +1 kostku k disciplínám této rezonance do dalšího krmení nebo do Hunger 5."];
const KINDS={merit:["Merit","Výhoda"],flaw:["Flaw","Slabost"],background:["Background","Zázemí"]};

// ---- disciplíny: [úroveň, název, popis, amalgam] ----
const D=(name,source,desc,powers)=>({name,source,desc,powers:(powers||[]).map(([level,n,d,req])=>({level,name:n,desc:d||"",pool:"",req:req||""}))});
const SEED_DISC=[
D("Animalism","V5","Vláda nad zvířaty a nad Šelmou. Mluvíš se zvířaty, posíláš je na zvědy a umíš utlumit nebo rozdmýchat zuřivost v druhých. Pro samotáře a vyzvědače.",[
 [1,"Bond Famulus","Spoutáš si zvíře jako věrného pomocníka (famulus), který rozumí tvým příkazům."],[1,"Sense the Beast","Vycítíš Šelmu a nepřátelské úmysly v lidech i upírech."],
 [2,"Feral Whispers","Mluvíš se zvířaty a můžeš je přivolat."],[3,"Animal Succulence","Zvířecí krev tě nasytí víc než obvykle."],[3,"Quell the Beast","Utlumíš Šelmu či vášně v člověku nebo upírovi – zklidní se a ztratí vůli jednat."],
 [3,"Unliving Hive","Ve tvém těle žije roj hmyzu, který ovládáš.","Obfuscate 2"],[4,"Subsume the Spirit","Vtělíš svou mysl do zvířete a ovládáš ho."],
 [5,"Animal Dominion","Ovládneš celou smečku nebo hejno najednou."],[5,"Drawing Out the Beast","Přeneseš svou zuřivost (Frenzy) na někoho jiného."]]),
D("Auspex","V5","Nadpřirozené smysly. Vidíš aury, tušíš nebezpečí, čteš myšlenky a odhalíš skryté. Ideální pro vyšetřovatele a manipulátory.",[
 [1,"Heightened Senses","Zesílené smysly – vidíš ve tmě, slyšíš šepot přes zeď."],[1,"Sense the Unseen","Vnímáš nadpřirozené: duchy, skryté upíry, působení kouzel."],
 [2,"Premonition","Záblesky budoucnosti a varování před hrozbou."],[3,"Scry the Soul","Přečteš auru – emoce, povahu a zda je cíl nadpřirozený."],[3,"Share the Senses","Napojíš se na smysly jiné osoby."],
 [4,"Spirit's Touch","Dotykem předmětu vidíš jeho minulost a emoce lidí, kteří ho drželi."],[5,"Clairvoyance","Vidíš dění ve svém okolí, jako bys tam stál."],
 [5,"Possession","Vstoupíš do těla smrtelníka a ovládáš ho.","Dominate 3"],[5,"Telepathy","Čteš myšlenky a vkládáš svá slova do cizí mysli."]]),
D("Blood Sorcery","V5","Krvavá magie (Tremere, Banu Haqim). Ovládáš krev svou i cizí a učíš se rituály. Mocná, ale nápadná a podezřelá.",[
 [1,"Corrosive Vitae","Tvá krev rozleptá neživé materiály – zámky, dřevo, kov."],[1,"A Taste for Blood","Ochutnáním krve poznáš generaci, hlad a stopy cizí moci."],
 [2,"Extinguish Vitae","Zvýšíš Hunger jiného upíra na dálku."],[3,"Blood of Potency","Dočasně zvýšíš svou Blood Potency."],[3,"Scorpion's Touch","Z vlastní krve uděláš jed, který zraní a oslabí."],
 [4,"Theft of Vitae","Vytáhneš krev z oběti na dálku a vypiješ ji."],[5,"Baal's Caress","Krev na zbrani působí těžká (Aggravated) zranění."],[5,"Cauldron of Blood","Uvaříš krev v těle oběti."]]),
D("Celerity","V5","Nadlidská rychlost. Uhýbáš střelám, běháš po zdech a útočíš dřív, než se kdokoli pohne. Pro boj a únik.",[
 [1,"Cat's Grace","Dokonalá rovnováha – lano, římsa, zábradlí."],[1,"Rapid Reflexes","Rychlé reakce: drobné akce zdarma a lepší obrana proti střelám."],
 [2,"Fleetness","Celerity se přičte k obraně a rychlým nebojovým akcím."],[3,"Blink","Bleskový přesun na krátkou vzdálenost, i s útokem."],[3,"Traversal","Běh po zdech a po hladině."],
 [4,"Draught of Elegance","Tvá krev dočasně propůjčí Celerity jinému."],[4,"Unerring Aim","Svět se zpomalí – tvůj výstřel nebo hod skoro jistě zasáhne.","Auspex 2"],
 [5,"Lightning Strike","Útok tak rychlý, že se proti němu nedá bránit."],[5,"Split Second","Změníš událost těsně předtím, než se stane."]]),
D("Dominate","V5","Ovládání mysli pohledem a slovy. Rozkazy, mazání vzpomínek, přepisování myšlenek. Pro intrikány a strážce Maškarády.",[
 [1,"Cloud Memory","Oběť zapomene posledních pár minut."],[1,"Compel","Krátký rozkaz (pár slov), který oběť okamžitě splní."],
 [2,"Mesmerize","Složitější rozkaz s očním kontaktem."],[2,"Dementation","Rozvrátíš mysl oběti – paranoia, halucinace, výbuchy emocí.","Obfuscate 2"],
 [3,"Forgetful Mind","Přepíšeš celé vzpomínky."],[3,"Submerged Directive","Vložíš rozkaz, který se spustí později na smluvený podnět."],
 [4,"Rationalize","Oběť věří, že všechno udělala ze své vůle."],[5,"Mass Manipulation","Ovládneš celou skupinu najednou."],[5,"Terminal Decree","Rozkaz platí, i když jde proti pudu sebezáchovy."]]),
D("Fortitude","V5","Nezničitelnost. Vydržíš zbraně, slunce i oheň a odoláš ovlivnění mysli. Pro ty, kdo jdou do dveří první.",[
 [1,"Resilience","Přičteš Fortitude ke svému Health."],[1,"Unswayable Mind","Odolnost proti ovládnutí mysli a emocí."],
 [2,"Toughness","Snížíš každé povrchové zranění."],[2,"Enduring Beasts","Předáš odolnost svým zvířatům.","Animalism 1"],
 [3,"Defy Bane","Proměníš těžká zranění (oheň, slunce) na povrchová."],[3,"Fortify the Inner Facade","Tvá mysl a aura odolají čtení pomocí Auspexu."],
 [4,"Draught of Endurance","Tvá krev propůjčí Fortitude jinému."],[5,"Flesh of Marble","Ignoruješ první zásah v každém kole."],[5,"Prowess from Pain","Zranění tě posilují místo toho, aby tě oslabovala."]]),
D("Obfuscate","V5","Skrývání. Staneš se neviditelným, nenápadným nebo převezmeš cizí tvář. Pro špehy a zabijáky.",[
 [1,"Cloak of Shadows","Když se nehýbeš ve stínu, nikdo tě nevidí."],[1,"Silence of Death","Nevydáváš žádný zvuk."],
 [2,"Unseen Passage","Zůstaneš neviditelný i v pohybu."],[2,"Chimerstry","Drobné iluze pro jeden smysl.","Presence 1"],
 [3,"Ghost in the Machine","Obfuscate působí i přes kamery, telefony a záznamy."],[3,"Mask of a Thousand Faces","Vypadáš jako někdo jiný – nenápadný cizinec nebo konkrétní typ člověka."],
 [3,"Fata Morgana","Složité iluze, které vidí více lidí.","Presence 2"],[4,"Conceal","Skryješ předmět, auto nebo i budovu.","Auspex 3"],[4,"Vanish","Zmizíš, i když se na tebe někdo dívá."],
 [5,"Cloak the Gathering","Skryješ celou skupinu."],[5,"Impostor's Guise","Dokonale převezmeš podobu konkrétní osoby."]]),
D("Oblivion","V5","Moc stínů a smrti (Lasombra, Hecata). Ovládáš tmu, vidíš duchy a necháš věci vadnout. Ceremonie zapiš jako vlastní síly.",[
 [1,"Shadow Cloak","Stíny tě halí – lépe se skryješ a působíš děsivě."],[1,"Oblivion's Sight","Vidíš ve tmě a vnímáš duchy."],
 [2,"Arms of Ahriman","Stínová chapadla, která útočí a drží.","Potence 2"],[2,"Shadow Cast","Vrhneš živý stín, který zpomaluje a děsí."],
 [3,"Aura of Decay","Okolí kolem tebe hnije, rezaví a chátrá."],[3,"Passion Feast","Nasytíš se emocemi a duchy místo krve.","Fortitude 2"],[3,"Shadow Perspective","Vidíš a slyšíš skrze stíny jinde."],
 [4,"Stygian Shroud","Oblak absolutní tmy, který pohltí světlo."],[3,"Touch of Oblivion","Dotykem způsobíš vadnutí masa."],
 [5,"Shadow Step","Vstoupíš do stínu a vyjdeš z jiného."],[5,"Skuld Fulfilled","V oběti se vrátí staré nemoci a zranění."],[5,"Tenebrous Avatar","Proměníš se ve stín."]]),
D("Potence","V5","Nadlidská síla. Rozbiješ zeď, skočíš přes ulici a jednou ranou srazíš člověka.",[
 [1,"Lethal Body","Holé ruce zraňují jako zbraň, i smrtelníky vážně."],[1,"Soaring Leap","Nadlidské skoky do výšky i dálky."],
 [2,"Prowess","Přičteš Potence k síle i ke zranění."],[3,"Brutal Feed","Vysaješ oběť během okamžiku."],[3,"Spark of Rage","Rozdmýcháš vztek v lidech kolem."],[3,"Uncanny Grip","Udržíš se na čemkoli, i na stropě."],
 [4,"Draught of Might","Tvá krev propůjčí Potence jinému."],[5,"Earthshock","Úderem do země povalíš všechny okolo."],[5,"Fist of Caine","Tvé rány působí těžká (Aggravated) zranění."]]),
D("Presence","V5","Ovládání emocí. Okouzlíš dav, vyděsíš nepřítele nebo přinutíš lidi, aby tě zbožňovali. Pro sociální hru.",[
 [1,"Awe","Přitahuješ pozornost a obdiv, lidé tě chtějí poslouchat."],[1,"Daunt","Odpuzuješ – nikdo se k tobě nechce přiblížit."],
 [2,"Lingering Kiss","Tvůj polibek (krmení) je návykový a oběť se vrací."],[3,"Dread Gaze","Pohledem vyděsíš člověka k útěku."],[3,"Entrancement","Oběť tě zbožňuje a chce ti vyhovět."],
 [4,"Irresistible Voice","Dominate funguje i bez očního kontaktu – stačí tvůj hlas.","Dominate 1"],[4,"Summon","Přivoláš člověka, kterého znáš, kamkoli."],
 [5,"Majesty","Nikdo proti tobě nedokáže zvednout ruku."],[5,"Star Magnetism","Presence působí i přes telefon, video a stream."]]),
D("Protean","V5","Proměny těla. Drápy, oči šelmy, splynutí se zemí, proměna ve zvíře nebo v mlhu.",[
 [1,"Eyes of the Beast","Vidíš v úplné tmě, oči rudě září."],[1,"Weight of the Feather","Staneš se lehkým – pád ani náraz tě nezraní."],
 [2,"Feral Weapons","Drápy a tesáky jako smrtící zbraně."],[2,"Vicissitude","Tvaruješ vlastní maso a kosti.","Dominate 2"],
 [3,"Earth Meld","Splyneš se zemí a v ní přečkáš den."],[3,"Shapechange","Proměníš se ve zvíře své velikosti."],[3,"Fleshcrafting","Tvaruješ maso a kosti jiných.","Dominate 2"],
 [4,"Metamorphosis","Proměníš se v jakékoli zvíře."],[4,"Horrid Form","Monstrózní bojová podoba.","Dominate 2"],
 [5,"Mist Form","Proměníš se v mlhu."],[5,"The Unfettered Heart","Tvé srdce se v těle pohybuje – kůl ho skoro netrefí."],[5,"One with the Land","Splyneš s krajinou svého území.","Animalism 2"]]),
D("Thin-Blood Alchemy","V5","Alchymie řídkokrevných. Mícháš krev do formulí, které napodobují disciplíny. Formule najdeš níže – za každou tečku jednu zdarma; připravuješ je předem destilací.",[
 [1,"Far Reach","Telekineze – hýbeš předměty myslí."],[1,"Haze","Vytvoříš kolem sebe mlžný oblak."],[2,"Envelop","Mlha obklopí a dusí cíl."],
 [3,"Defractionate","Zbavíš krev konzervantů, takže ji upír může pít."],[3,"Profane Hieros Gamos","Proměníš svůj vzhled, včetně pohlaví."]]),
// ---- homebrew převody V20 disciplín do V5 (vlastní tvorba pro Kronika krve) ----
D("Mytherceria","Homebrew","Fae magie Kiasydů (vlastní převod do V5). Hádanky, kletby, smlouvy a věci, které nejsou tím, čím se zdají. Pro podivíny a intrikány.",[
 [1,"Fae Sight","Vidíš kletby, kouzla a věci skryté pod závojem. Pool: Wits + Mytherceria."],[1,"Riddle Phantastique","Položíš hádanku; dokud ji cíl nevyřeší, má −2 kostky na vše ostatní."],
 [2,"Folderol","Drobný předmět v dosahu zmizí z rukou cíle a objeví se u tebe."],[2,"Aura of Ill Fortune","Kolem cíle se drží smůla: jednou za scénu musí přehodit úspěšný hod."],
 [3,"Changeling's Ear","Každou lež vyslovenou ve tvé blízkosti slyšíš jako falešný tón.","Auspex 1"],[3,"Fae Contract","Uzavřeš smlouvu; kdo ji poruší, utrpí těžkou kletbu."],
 [4,"Wyrd Path","Cesta cíle se zamotá – bloudí, dokud ho nepustíš nebo neskončí noc."],[4,"Kiss of Lethe","Polibkem vezmeš vzpomínku a uzavřeš ji do předmětu.","Dominate 2"],
 [5,"Geas","Uložíš cíli zákaz nebo úkol; porušení přinese kletbu podle tvé vůle."],[5,"Changeling's Guise","Na noc získáš nadpozemskou krásu a hrůzu víly: +3 kostky k sociálním hodům."]]),
D("Thanatosis","Homebrew","Moc smrti a rozkladu rodu Samedi (vlastní převod do V5).",[
 [1,"Hags' Wrinkles","Tvaruješ svou mrtvou kůži; v záhybech ukryješ drobné předměty."],[1,"Grave's Chill","Tvůj dotek mrazí jako hrob – smrtelník ztratí kostky na fyzické akce."],
 [2,"Putrefaction","Dotykem způsobíš hnití masa (povrchová zranění, Masquerade riziko)."],[3,"Ashes to Ashes","Rozpadneš se v popel a později se znovu poskládáš."],[3,"Withering","Končetina cíle uschne a přestane fungovat."],
 [4,"Necrosis","Rozklad se šíří a působí těžká zranění.","Fortitude 2"],[5,"Death's Embrace","Zabitý smrtelník povstane jako tvůj dočasný služebník.","Oblivion 2"]]),
D("Visceratika","Homebrew","Kamenné umění Chrličů (vlastní převod do V5).",[
 [1,"Skin of the Chameleon","Splyneš s kamennou zdí, pokud se nehýbeš."],[1,"Scry the Hearthstone","Cítíš každého, kdo je v budově, ve které stojíš."],
 [2,"Bond with the Mountain","Dokud se dotýkáš kamene, jsi neviditelný i v pohybu."],[3,"Armor of Terra","Kamenná kůže: snížíš všechna zranění o 1.","Fortitude 1"],[3,"Flow Within the Mountain","Projdeš kamennou zdí."],
 [4,"Stone Sleep","Den přečkáš jako socha – slunce tě v kamenné podobě nezraní."],[5,"Living Gargoyle","Kamenná křídla a tělo: létáš a odoláš zbraním.","Potence 2"]]),
D("Melpominee","Homebrew","Moc hlasu Dcer kakofonie (vlastní převod do V5).",[
 [1,"Missing Voice","Tvůj hlas zazní kdekoli, kam dohlédneš."],[1,"Phantom Speaker","Promluvíš cizím hlasem."],
 [2,"Madrigal","Zpěvem vyvoláš v posluchačích jednu emoci.","Presence 1"],[3,"Siren's Beckoning","Tvá píseň přiláká a omámí vybrané posluchače."],
 [4,"Virtuosa","Melpominee působí na každého, kdo tě slyší, i přes nahrávku.","Presence 2"],[5,"Shattering Crescendo","Výkřik, který tříští sklo a působí těžká zranění."]]),
D("Temporis","Homebrew","Vláda nad časem rodu True Brujah (vlastní převod do V5).",[
 [1,"Hourglass of the Mind","Vždy víš přesný čas a cítíš zásahy do jeho toku."],[2,"Recurring Contemplation","Cíl uvízne ve smyčce jedné myšlenky."],
 [3,"Leaden Moment","Zpomalíš čas pro jeden cíl – ztratí akci."],[3,"Patience of the Norns","Připravíš si akci a spustíš ji kdykoli během scény."],
 [4,"Clotho's Gift","Na jedno kolo máš dvě plné akce.","Celerity 2"],[5,"Kiss of Lachesis","Vrátíš poslední kolo – jedna událost se nestala."]]),
D("Daimoinon","Homebrew","Démonické umění Baali (vlastní převod do V5). Hříchy, strach a pekelný oheň. Velmi temné – domluv se s Vypravěčem.",[
 [1,"Sense the Sin","Poznáš největší slabost nebo hřích cíle."],[1,"Fear of the Void","Vyvoláš v cíli děs z prázdnoty: −2 kostky na scénu."],
 [2,"Conflagration","V dlani vzplane pekelný oheň, který působí těžká zranění."],[3,"Psychomachia","Rozdmýcháš v cíli jeho vlastní hřích – musí odolat, nebo mu podlehne."],
 [3,"Condemnation","Prokleješ cíl, dokud nesplní, co ti dluží.","Presence 2"],[4,"Contagion of Sin","Hřích se šíří: cíl svádí ke stejnému činu i ostatní.","Dominate 1"],
 [5,"Hell's Calling","Na scénu přivoláš démonickou přítomnost, která děsí a zraňuje vše živé."]]),
D("Valeren","Homebrew","Léčení i boj Salubri (vlastní převod do V5). Ochránci, léčitelé a válečníci se třetím okem.",[
 [1,"Sense Vitality","Vidíš zdraví, nemoci a zranění cíle."],[1,"Anesthetic Touch","Dotykem utišíš bolest nebo uspíš smrtelníka."],
 [2,"Healer's Hand","Svou krví zhojíš smrtelníkovi zranění."],[3,"Burning Touch","Dotyk způsobí nesnesitelnou bolest: cíl ztratí akci."],
 [3,"Armor of Caine's Fury","Rudá záře kolem tebe snižuje všechna zranění o 1.","Fortitude 1"],[4,"Vengeance of Samiel","Útok, který předvídá obranu – soupeř nemůže uhnout.","Auspex 2"],
 [5,"Unburdening","Vytrhneš z cíle krvavé pouto nebo kus jeho Šelmy."]]),
D("Serpentis","Homebrew","Hadí umění Následovníků Setha (vlastní převod do V5). Hypnóza, jed a hadí proměny.",[
 [1,"Hypnotic Gaze","Pohledem znehybníš smrtelníka, dokud se nepohneš."],[1,"Tongue of the Asp","Dlouhý jazyk: krmíš se i na krátkou vzdálenost."],
 [2,"Skin of the Adder","Šupinatá kůže: protáhneš se úzkými otvory, lépe vydržíš rány."],[3,"Venom Blood","Tvá krev je jed, který oslabí smrtelníky i upíry.","Protean 1"],
 [3,"Form of the Cobra","Proměníš se v obřího hada."],[4,"Heart of Darkness","Vyjmeš si srdce a schováš ho – kůl tě nezastaví."],[5,"Typhonic Coil","Hypnóza celé skupiny – všichni tě sledují jako kořist hada.","Presence 3"]]),
D("Quietus","Homebrew","Asamitská umění smrti (vlastní převod do V5). Ticho, jed a tichá poprava.",[
 [1,"Hush of the Grave","Kolem tebe je absolutní ticho."],[1,"Weakening Touch","Dotykem dočasně snížíš Stamina cíle."],
 [2,"Venom Kiss","Tvá krev na čepeli působí těžké zranění navíc."],[3,"Dagon's Call","Dotkneš se cíle a později ho na dálku necháš krvácet zevnitř."],
 [3,"Blood Agony","Krev na zbrani působí trýznivou bolest: −2 kostky oběti.","Blood Sorcery 1"],[4,"Taste of Death","Plivneš krev jako kyselinu."],[5,"Silent Execution","Útok ze skrytu, který nikdo neuvidí ani neuslyší.","Obfuscate 3"]]),
D("Necromancy","Homebrew","Klasická nekromancie Giovanni a Nagaraja (vlastní převod do V5, doplněk k Oblivion).",[
 [1,"Witness of Death","Vidíš a slyšíš duchy kolem sebe."],[1,"Corpse's Last Sight","Dotykem mrtvoly uvidíš její poslední chvíle."],
 [2,"Summon Soul","Přivoláš ducha, jehož jméno znáš."],[3,"Compel Soul","Přikážeš duchovi, co má udělat.","Dominate 1"],[3,"Tremens","Rozhýbeš mrtvé tělo – sedne si, promluví, ukáže."],
 [4,"Haunting","Připoutáš ducha k místu nebo člověku."],[5,"Shambling Hordes","Oživíš mrtvé jako tupé služebníky."]]),
D("Chimerstry","Homebrew","Iluze Ravnosů jako samostatná disciplína (vlastní převod do V5; oficiálně je to amalgam Obfuscate + Presence).",[
 [1,"Ignis Fatuus","Drobná iluze pro jeden smysl – zvuk, záblesk, vůně."],[2,"Fata Morgana","Složitá nehybná iluze, kterou vidí všichni."],
 [3,"Apparition","Iluze se pohybuje a reaguje."],[3,"Permanency","Iluze vydrží i bez tvého soustředění."],
 [4,"Horrid Reality","Iluze zraňuje, pokud jí oběť uvěří.","Presence 2"],[5,"Mirage of the World","Celá místnost nebo ulice vypadá podle tvé vůle."]]),
D("Spiritus","Homebrew","Duchovní magie rodu Ahrimanes (vlastní převod do V5). Duchové přírody a živly.",[
 [1,"Spirit Speech","Mluvíš s duchy přírody a míst."],[1,"Sense the Umbra","Cítíš, kde je hranice světa duchů tenká."],
 [2,"Spirit Ally","Přivoláš drobného ducha na službu."],[3,"Elemental Grasp","Ovládneš živel v malém – vítr, vodu, oheň svíčky."],[3,"Spirit Hunt","Duchové ti ukážou stopu kořisti.","Animalism 2"],
 [4,"Spirit Walk","Tvá duše opustí tělo a putuje."],[5,"Pact of the Wild","Mocný duch se k tobě připoutá jako spojenec."]]),
D("Abombwe","Homebrew","Zvířecí moc afrických Laibonů (vlastní převod do V5). Šelma, strach a nadvláda.",[
 [1,"Lion's Gaze","Pohledem šelmy zastrašíš lidi i zvířata."],[2,"Ghost of the Beast","Tvá Šelma se zjeví jako zvířecí stín, který děsí."],
 [3,"Skin of the Predator","Zvířecí kůže a drápy bez ztráty lidské podoby.","Protean 1"],[3,"Feast of Fear","Nasytíš se strachem oběti místo krve."],
 [4,"Taming the Beast","Ovládneš Šelmu jiného upíra a uklidníš jeho zuřivost.","Animalism 2"],[5,"Laibon's Majesty","Zvířata i lidé uznají tvou nadvládu bez boje."]]),
D("Ogham","Homebrew","Runová a druidská magie rodu Lhiannan (vlastní převod do V5).",[
 [1,"Inscribe","Vyryješ runu do předmětu – drobné požehnání nebo kletba."],[1,"Moonlight Sight","V měsíčním světle vidíš jasně a daleko."],
 [2,"Crimson Woad","Krvavé tetování ti dá zbroj: snížíš povrchová zranění."],[3,"Druid's Mark","Znamení ochrany nebo kletby na člověku či místě."],[3,"Voice of the Grove","Mluvíš se stromy a kameny.","Animalism 1"],
 [4,"Wyrd Stones","Vrhneš kameny a dozvíš se kus budoucnosti."],[5,"Gate of the Hollow Hills","Projdeš přírodním průchodem a vyjdeš jinde."]]),
D("Sanguinus","Homebrew","Pokrevní pouto Blood Brothers (vlastní převod do V5). Síla skupiny, která je jedno tělo.",[
 [1,"Bond of Brothers","Vždy cítíš, kde jsou tvoji bratři a jak se mají."],[1,"Shared Strength","Půjčíš bratrovi tečky Potence nebo Fortitude na scénu."],
 [2,"Sanguine Assistance","Spojíte síly do jednoho hodu."],[3,"Gestalt","Sdílíte smysly celé skupiny."],
 [4,"Unify","Splynete v jedno obrovské tělo.","Fortitude 2"],[5,"Hive Mind","Celá skupina jedná jako jedna mysl – nikdo nemůže být překvapen."]]),
D("Obtenebration","V20","Klasická vláda nad stíny (V20). Ve V5 ji nahrazuje Oblivion; síly doplň podle sebe."),
D("Thaumaturgy","V20","Stezky a rituály krvavé magie (V20). Ve V5 ji nahrazuje Blood Sorcery."),
D("Obeah","V20","Léčivá umění Salubri (V20). Ve V5 použij Valeren nebo Auspex + Fortitude.")];

// ---- homebrew síly do V5 disciplín (vlastní tvorba pro Kronika krve) ----
// [úroveň, název, popis, amalgam, cena, pool, hod proti, trvání]
const HB_POWERS={
 Animalism:[[1,"Hound's Nose","Čichem šelmy sleduješ stopu konkrétního člověka až několik hodin starou.","","1 Rouse","Resolve + Animalism","—","scéna"],[2,"Pack Whisper","Pošleš jednoduchou zprávu všem zvířatům jednoho druhu v okolí.","","1 Rouse","Charisma + Animalism","—","scéna"],[3,"Vermin Network","Krysy a holubi ti povědí, co ve čtvrti viděli za poslední noc.","","1 Rouse","Manipulation + Animalism","—","noc"],[4,"Muzzle the Beast","Udržíš cizí Šelmu na uzdě – cíl na scénu nemůže propadnout zuřivosti.","Dominate 1","1 Rouse","Charisma + Animalism","Composure + Resolve (dobrovolně bez hodu)","scéna"]],
 Auspex:[[1,"Echo of Words","Zaslechneš ozvěnu posledního rozhovoru, který v místnosti proběhl.","","1 Rouse","Wits + Auspex","—","tah"],[2,"Taste of Lies","Každá lež vyslovená k tobě má na jazyku hořkou pachuť.","","zdarma","Resolve + Auspex","Composure + Subterfuge","scéna"],[3,"Weigh the Crowd","Jedním pohledem poznáš, kdo ve skupině velí, kdo se bojí a kdo lže.","","1 Rouse","Intelligence + Auspex","Composure + Subterfuge (nejlepší ze skupiny)","okamžitě"],[4,"Dream Walk","Vstoupíš do snu spícího člověka a můžeš v něm mluvit.","Dominate 2","2 Rouse","Resolve + Auspex","Composure + Resolve","dokud cíl spí"]],
 "Blood Sorcery":[[1,"Blood Script","Krví napíšeš zprávu, kterou uvidí a přečte jen adresát.","","zdarma","Intelligence + Blood Sorcery","—","do úsvitu"],[2,"Clotting Seal","Zastavíš krvácení a zapečetíš rány sobě nebo jinému.","","1 Rouse","Resolve + Blood Sorcery","—","okamžitě"],[3,"Sanguine Leash","Kdo pil tvou krev, cítí tvé jednoduché přání jako vlastní nutkání.","Dominate 1","1 Rouse","Manipulation + Blood Sorcery","Composure + Resolve","scéna"],[4,"Boiling Ward","Nakreslíš krvavý kruh, který pálí každého upíra, jenž ho překročí.","","2 Rouse","Resolve + Blood Sorcery","Stamina + Occult / Fortitude","noc"]],
 Celerity:[[1,"Quick Hands","Tasíš, přebíjíš nebo kradeš v mžiku – bez ztráty akce.","","zdarma","—","—","pasivní"],[2,"Bullet Weave","+2 kostky k obraně proti střelbě, i když tě překvapí.","","1 Rouse","—","—","scéna"],[3,"Blur","Kamery i oči tě zachytí jen jako rozmazanou šmouhu.","Obfuscate 1","1 Rouse","—","Wits + Awareness (aby tě poznal)","scéna"],[5,"Stolen Moment","Na jeden tah se svět zastaví jen pro tebe – nikdo si nevšimne, co jsi udělal.","","2 Rouse","—","—","tah"]],
 Dominate:[[1,"Glance of Doubt","Cíl zapochybuje o tom, co právě viděl nebo slyšel.","","zdarma","Manipulation + Dominate","Wits + Composure","okamžitě"],[2,"False Witness","Vložíš falešnou krátkou vzpomínku na drobnost.","","1 Rouse","Manipulation + Dominate","Intelligence + Resolve","trvale"],[3,"Borrowed Hands","Na chvíli ovládáš tělo smrtelníka jako loutku.","","2 Rouse","Resolve + Dominate","Stamina + Resolve","tahy podle rozdílu"],[4,"Chorus","Jeden rozkaz platí pro všechny, kdo slyší tvůj hlas.","Presence 2","1 Rouse + cena rozkazu","jako použitý rozkaz","jako použitý rozkaz","jako použitý rozkaz"]],
 Fortitude:[[1,"Cold Blood","Neublíží ti chlad, horko ani jedy a drogy smrtelníků.","","zdarma","—","—","pasivní"],[2,"Iron Nerves","Na scénu odoláš strachové zuřivosti (Rötschreck).","","1 Rouse","—","—","scéna"],[3,"Bulwark","Kryješ spojence vedle sebe – zranění určená jemu jdou na tebe.","Potence 1","1 Rouse","—","—","scéna"],[4,"Sun-Hardened","Na pár tahů snížíš zranění ze slunce o polovinu.","","2 Rouse","Stamina + Fortitude","—","tahy podle úspěchů"]],
 Obfuscate:[[1,"Forgettable","Jakmile odejdeš, lidé si nevybaví tvou tvář.","","zdarma","—","Wits + Auspex","pasivní"],[2,"Hidden Voice","Tvůj hlas nejde lokalizovat – zní jakoby odevšad.","","1 Rouse","—","Wits + Awareness","scéna"],[3,"Ghost Touch","Předmět, který podáš, zůstane skrytý i v rukou jiného.","","1 Rouse","Wits + Obfuscate","Wits + Awareness","scéna"],[4,"Erased Trail","Tvé stopy zmizí ze záznamů – kamery, účtenky, databáze.","Auspex 1","2 Rouse","Intelligence + Obfuscate","Intelligence + Investigation","noc"]],
 Oblivion:[[1,"Grave Whisper","Slyšíš šepot lidí, kteří na tomto místě nedávno zemřeli.","","zdarma","Wits + Oblivion","—","scéna"],[2,"Shroud of Silence","Tvůj stín pohlcuje zvuk kolem tebe.","","1 Rouse","—","—","scéna"],[3,"Cold Embrace","Chlad onoho světa tě chrání a zraňuje toho, kdo se tě dotkne.","Fortitude 1","1 Rouse","Stamina + Oblivion","Stamina + Medicine / Fortitude","scéna"],[5,"Ferryman's Toll","Zadržíš ducha umírajícího a můžeš s ním vyjednávat.","","2 Rouse + Stain","Resolve + Oblivion","Resolve + Composure (duch)","noc"]],
 Potence:[[1,"Iron Grip","Z tvého sevření se nikdo nevytrhne bez Potence.","","zdarma","—","Strength + Potence (jen upír)","pasivní"],[2,"Breaker","Jedním úderem rozbiješ zámek, dveře nebo kost.","","1 Rouse","Strength + Potence","—","jeden úder"],[3,"Thunderclap","Tleskneš a tlaková vlna omráčí všechny kolem.","Presence 1","1 Rouse","Strength + Potence","Stamina + Resolve","tah"],[4,"Titan's Burden","Zvedneš auto, zeď nebo cokoli rozumné velikosti.","","1 Rouse","Strength + Potence","—","scéna"]],
 Presence:[[1,"Magnetic Voice","Tvůj hlas prořízne hluk a místnost ztichne.","","zdarma","—","—","scéna"],[2,"Velvet Leash","Oběť ti zůstane oddaná ještě celou noc po setkání.","","1 Rouse","Charisma + Presence","Composure + Resolve","noc"],[3,"Courtly Mask","Působíš jako ten, koho cíl nejvíc obdivuje.","Obfuscate 1","1 Rouse","Manipulation + Presence","Composure + Wits","scéna"],[4,"Crowd Surge","Dav se vydá tam, kam ukážeš.","Dominate 1","2 Rouse","Charisma + Presence","Composure + Resolve (nejsilnější v davu)","scéna"]],
 Protean:[[1,"Night Fur","Tělo zaroste srstí – nevadí ti mráz, déšť ani špína.","","1 Rouse","—","—","scéna"],[2,"Serpent Spine","Zkroutíš se a protáhneš mřížemi či šachtou.","","1 Rouse","Dexterity + Protean","—","scéna"],[3,"Chameleon Hide","Kůže převezme barvu a texturu okolí – splyneš se zdí.","Obfuscate 1","1 Rouse","Wits + Protean","Wits + Awareness","scéna"],[4,"Gliding Wings","Vyrostou ti kožnatá křídla, na kterých plachtíš.","","1 Rouse","Dexterity + Athletics","—","scéna"]],
 "Thin-Blood Alchemy":[[1,"Bloodlight","Lahvička tekutiny svítí ve tmě a ukáže stopy krve.","","zdarma","—","—","noc"],[2,"Vitae Smoke","Dým, který v upírech probudí hlad a rozptýlí je.","","1 Rouse","Wits + Alchemy","Composure + Resolve","scéna"],[3,"Mortal Mask","Na noc vypadáš, voníš a cítíš se jako živý člověk.","","1 Rouse","Stamina + Alchemy","Wits + Auspex","noc"]]};
SEED_DISC.forEach(d=>(HB_POWERS[d.name]||[]).forEach(([level,name,desc,req,cost,pool,resist,dur])=>d.powers.push({level,name,desc,pool,req:req||"",src:"Homebrew",cost,resist,dur,gen:true,seed:true})));
const OFF_EXTRA={"Animalism": [[2, "Animal Messenger", "Pošleš famula se zprávou ke konkrétnímu člověku.", "Auspex 1", "1 Rouse za noc", "—", "—", "noc a víc", "Players Guide"], [2, "Atavism", "Vrátíš zvířata k čistě primitivním instinktům – útok nebo útěk.", "", "1 Rouse", "Composure + Animalism", "—", "rozdíl +1 kol", "Winter's Teeth"], [2, "Leash the Beast", "Usměrníš krev tak, aby se Šelma nepřebudila.", "Fortitude 1", "1–2 Rouse", "—", "—", "—", "Live from the Succubus Club"], [2, "Tracing the Blood", "Vycítíš, kdo poblíž burcuje krev, a z kterého směru.", "", "1 Rouse", "Resolve + Animalism", "—", "scéna", "Courts of the Damned"], [3, "Messenger's Command", "Použiješ Compel nebo Mesmerize skrze svého famula.", "Dominate 1", "jako Compel/Mesmerize", "jako Compel/Mesmerize", "jako Compel/Mesmerize", "jako Animal Messenger", "Players Guide"], [3, "Plague of Beasts", "Označíš člověka – zvířata ho všude sledují a obtěžují.", "", "1 Rouse", "Manipulation + Animalism", "Composure + Animal Ken", "noc", "Players Guide"], [3, "Scent of Prey", "Vystopuješ smrtelníka, který viděl porušení Maškarády.", "", "1 Rouse", "Resolve + Animalism", "—", "scéna", "Sabbat: The Black Hand"], [3, "Augury", "Roj ti odpoví na položenou otázku.", "Auspex 1", "1 Rouse", "Manipulation + Animalism", "—", "pár minut", "Tattered Façade"], [3, "Awaken the Parasite", "Probudíš parazity v těle oběti.", "", "1 Rouse", "Resolve + Animalism", "Composure + Resolve", "scéna", "Tattered Façade"], [4, "Sway the Flock", "Všechna zvířata v oblasti se chovají, jak určíš.", "", "1+ Rouse", "Composure + Animalism", "—", "noc", "Players Guide"], [5, "Coax the Bestial Temper", "Zvýšíš nebo snížíš obtížnost Frenzy upírům kolem sebe.", "", "1 Rouse", "Manipulation + Animalism", "—", "dokud bručíš", "Players Guide"], [5, "Spirit Walk", "Tvé vědomí přeskakuje mezi zvířaty, aniž by se vrátilo do těla.", "", "—", "—", "—", "neurčito", "Gehenna War"]], "Auspex": [[2, "Panacea", "Dotykem uklidníš mysl – vyléčíš Willpower a strach, zmírníš šílenství.", "Fortitude 1", "1 Rouse", "Composure + Auspex", "—", "—", "Players Guide"], [2, "Reveal Temperament", "Poznáš Resonanci a emoce smrtelníka, Predator Type upíra.", "", "1 Rouse", "Intelligence + Auspex", "Composure + Subterfuge", "scéna", "Players Guide"], [2, "Unerring Pursuit", "Označíš cíl a vždy víš, kterým směrem je.", "Dominate 1", "1 Rouse", "Resolve + Auspex", "—", "noc + 1 za úspěch", "Sabbat: The Black Hand"], [3, "Vermin Vision", "Díváš se očima havěti v okolí.", "Animalism 2", "1 Rouse", "Resolve + Animalism", "—", "scéna", "Fall of London"], [3, "Fatal Flaw", "Odhalíš slabinu cíle – útoky na ni jsou snazší.", "Oblivion 1", "1 Rouse", "Intelligence + Auspex", "Composure / Stamina + Subterfuge", "scéna", "Players Guide"], [3, "Haruspex", "Z vnitřností oběti vyčteš budoucnost.", "Oblivion 1", "1 Rouse", "Resolve + Auspex", "—", "noc", "Tattered Façade"], [3, "Read the Room", "Přečteš náladu a vztahy v celé místnosti.", "", "1 Rouse", "Intelligence + Auspex", "—", "okamžitě (scéna při kritu)", "Courts of the Damned"], [3, "Reveal the Invisible Leash", "Poznáš krevní pouta a Dominate na dotčeném cíli.", "", "1 Rouse", "Intelligence + Auspex", "Composure + Resolve", "dokud se dotýkáš", "Courts of the Damned"], [4, "Heart Laid Bare", "Zjistíš nejhlubší touhu cíle.", "", "1 Rouse", "Intelligence + Auspex", "Composure + Subterfuge", "—", "Tattered Façade"], [5, "Unburdening the Bestial Soul", "Očistíš duši upíra – odebereš mu Stains, chráníš Humanity.", "Dominate 3", "2 Rouse + 1 Stain", "Composure + Auspex", "—", "jedno sezení", "Players Guide"]], "Celerity": [[1, "Fluent Swiftness", "Jednou přehodíš Rouse check u Dexterity nebo Celerity.", "", "zdarma", "—", "—", "jednou", "Gehenna War"], [2, "Rush Job", "Dlouhý úkol s dovedností zvládneš během vteřin.", "", "1 Rouse", "—", "—", "scéna", "Players Guide"], [3, "Weaving", "Uhýbáš více střelcům najednou bez postihu.", "", "1 Rouse", "—", "—", "scéna", "Players Guide"], [3, "A Thousand Cuts", "Přidáš Celerity k Brawl/Melee – ale Maškaráda trpí.", "", "1 Rouse", "—", "—", "jedna akce", "Tattered Façade"], [4, "Blurred Momentum", "Útoky s méně úspěchy, než máš Celerity, tě minou.", "", "1 Rouse za tah", "—", "—", "dokud udržíš", "Players Guide"], [4, "Unseen Strike", "Zmizíš a znovu se objevíš s překvapivým útokem.", "Obfuscate 4", "2 Rouse", "Dexterity + Celerity", "Wits + Awareness", "tah", "Players Guide"], [4, "Faster than Light", "Při Blink projdeš sluncem nebo ohněm bez zranění.", "", "1 Rouse", "—", "—", "jedna akce", "Live from the Succubus Club"]], "Dominate": [[1, "Slavish Devotion", "Tví ovládnutí lépe odolávají cizímu Dominate.", "Fortitude 1", "zdarma", "—", "—", "pasivní", "Players Guide"], [2, "Domitor's Favor", "Tvé krevní pouto se hůř láme.", "", "1 Rouse", "—", "—", "měsíc", "Players Guide"], [2, "The Stolen Voice", "Cíl nemůže mluvit, psát ani gestikulovat.", "", "1 Rouse", "Composure + Dominate", "Resolve + Performance", "scéna", "Tattered Façade"], [3, "Chain of Command", "Ovládaný dostane složitější příkazy a jedná uvážlivěji.", "", "1 Rouse", "—", "—", "do splnění / konec scény", "Courts of the Damned"], [4, "Ancestral Dominion", "Přinutíš potomka své krve jednat i proti jeho přesvědčení.", "Blood Sorcery 2", "1 Rouse", "Manipulation + Dominate", "Resolve + Occult", "do splnění / konec scény", "Players Guide"], [4, "Implant Suggestion", "Dočasně změníš názory nebo osobnost cíle.", "Presence 1", "1 Rouse", "Manipulation + Dominate", "Composure + Resolve", "scéna", "Players Guide"], [4, "Tabula Rasa", "Vymažeš oběti paměť tak, že neví, kdo je.", "", "2 Rouse", "Resolve + Dominate", "Composure + Resolve", "trvale", "Sabbat: The Black Hand"], [5, "Lethe's Call", "Vymažeš týdny vzpomínek.", "", "1 Rouse", "Manipulation + Dominate", "Intelligence + Resolve", "trvale", "Gehenna War"]], "Fortitude": [[1, "Fluent Endurance", "Jednou přehodíš Rouse check u Stamina nebo Fortitude.", "", "zdarma", "—", "—", "jednou", "Gehenna War"], [2, "Earth's Perseverance", "Nikdo tě nepohne z místa.", "", "1 Rouse", "—", "—", "scéna", "Players Guide"], [2, "Invigorating Vitae", "Tvá krev léčí smrtelníky rychleji.", "Auspex 1", "jen Rouse za krev", "—", "—", "pasivní", "Players Guide"], [2, "Obdurate", "Udržíš rovnováhu i při silném nárazu.", "Potence 2", "1 Rouse", "Wits + Survival", "—", "scéna", "Winter's Teeth"], [2, "Self-Assurance", "V sociálním boji snížíš poškození Willpower o Fortitude.", "", "1 Rouse", "—", "—", "scéna", "Live from the Succubus Club"], [3, "Seal the Beast's Maw", "Na scénu ignoruješ Hunger, ale ztrácíš kostky.", "", "2 Rouse", "—", "—", "scéna", "Forbidden Religions"], [3, "Valeren", "Léčíš zraněného upíra – jednoho za noc.", "Auspex 1", "1 Rouse", "Intelligence + Fortitude", "—", "—", "Players Guide"], [3, "Calloused Soul", "Předem přijmeš Stains a další tě na noc míjí.", "", "2 Stains", "—", "—", "noc", "Tattered Façade"], [4, "Gorgon's Scales", "Podle Resonance získáš odolnost proti různým hrozbám.", "", "1 Rouse", "—", "—", "scéna / do ztráty Resonance", "Players Guide"], [4, "Shatter", "Kdo tě udeří, utrpí zranění, které odrazí tvá Toughness.", "", "1 Rouse", "—", "—", "scéna / do zásahu", "Cults of the Blood Gods"], [5, "Meat Shields", "Fortitude roste s počtem smrtelníků kolem tebe (max. 5).", "", "1 Rouse", "—", "—", "scéna", "Tattered Façade"]], "Obfuscate": [[1, "Ensconce", "Lidé přehlížejí malé předměty, které neseš.", "", "zdarma", "—", "—", "scéna", "Gehenna War"], [1, "Mask of Ages", "Vypadáš starší nebo mladší, než jsi.", "", "1 Rouse", "—", "—", "do úsvitu", "Live from the Succubus Club"], [2, "Cache", "Skryješ předměty, které právě nedržíš.", "", "1 Rouse", "—", "—", "scéna / do úsvitu", "Gehenna War"], [2, "Ghost's Passing", "Propůjčíš Obfuscate zvířeti.", "Animalism 1", "1 Rouse", "—", "—", "sezení", "Forbidden Religions"], [2, "Ventriloquism", "Tvůj hlas slyší jen ten, komu je určen.", "Auspex 2", "1 Rouse", "Wits + Obfuscate", "Resolve + Composure", "scéna", "Fall of London"], [2, "Doubletalk", "Říkáš jedno, ale adresát slyší skrytou zprávu.", "Auspex 1", "1 Rouse", "Composure + Obfuscate", "Wits + Auspex", "jedna věta", "Blood Stained Love"], [3, "Mask of Isolation", "Vnutíš oběti cizí tvář – nikdo ji nepozná.", "Dominate 1", "1 Rouse", "Manipulation + Obfuscate", "Charisma + Insight", "noc + rozdíl", "Sabbat: The Black Hand"], [3, "Mental Maze", "Oběť úplně ztratí orientaci a nenajde cestu ven.", "Dominate 1", "1 nebo 3 Rouse", "Charisma + Obfuscate", "Wits + Resolve", "noc", "Players Guide"], [3, "Mind Masque", "Skryješ a podvrhneš své myšlenky a emoce před čtením.", "Dominate 2", "1 Rouse", "Intelligence + Obfuscate", "—", "scéna", "Players Guide"], [3, "Guise of the Departed", "Převezmeš vzhled a gesta nedávno zemřelého.", "Oblivion 1", "1 Rouse", "Wits + Obfuscate", "—", "do úsvitu", "Tattered Façade"], [4, "Seclusion", "Cíl přestane vidět a slyšet jednu konkrétní bytost.", "Dominate 1", "1 Rouse", "Manipulation + Obfuscate", "Resolve + Awareness", "rozdíl scén/nocí", "Tattered Façade"]], "Potence": [[1, "Fluent Strength", "Jednou přehodíš Rouse check u Strength nebo Potence.", "", "zdarma", "—", "—", "jednou", "Gehenna War"], [2, "Relentless Grasp", "Nadpřirozeně silný stisk – co chytíš, nepustíš.", "", "1 Rouse", "—", "—", "scéna", "Players Guide"], [3, "Exuberance", "Síly Potence počítáš o 2 úrovně výš, ale kritický neúspěch zraní tebe.", "", "zdarma", "—", "—", "pasivní", "Tattered Façade"], [3, "Wrecker", "Proti věcem (ne živým) zdvojnásobíš Potence.", "", "zdarma", "—", "—", "jako Prowess", "Players Guide"], [4, "Crash Down", "Dopad ze skoku zraní a srazí lidi kolem.", "", "1 Rouse", "Strength + Potence", "Dexterity + Athletics", "—", "Players Guide"], [5, "Subtle Hammer", "Soustředíš celou sílu do jednoho bodu těla.", "", "zdarma", "—", "—", "pasivní", "Players Guide"]], "Presence": [[1, "Eyes of the Serpent", "Pohledem znehybníš oběť.", "Protean 1", "zdarma", "Charisma + Presence", "Wits + Composure", "dokud trvá oční kontakt", "Players Guide"], [2, "Melpominee", "Presence působí i na ty, kdo tě jen slyší.", "", "zdarma", "Charisma + Presence", "—", "—", "Players Guide"], [2, "Predator's Lure", "Probudíš zvědavost a cíl sám přijde k tobě.", "", "1 Rouse", "Charisma + Leadership", "Composure + Resolve", "scéna", "Courts of the Damned"], [3, "Clear the Field", "Klidně a spořádaně vyprázdníš místnost.", "Dominate 3", "1 Rouse", "Composure + Presence", "Wits + Composure", "—", "Fall of London"], [3, "Passion Leech", "Vysaješ smrtelníkovi vášeň a na chvíli máš Humanity 10.", "Auspex 2", "1 Rouse", "Composure + Auspex", "—", "do západu slunce", "Tattered Façade"], [3, "Thrown Voice", "Tvůj hlas zní z místa, které vidíš.", "Auspex 1", "1 Rouse", "—", "—", "scéna", "Players Guide"], [3, "True Love's Face", "Oběť v tobě vidí člověka, kterého miluje.", "Obfuscate 3", "1 Rouse", "Manipulation + Presence", "Composure + Wits", "scéna", "Cults of the Blood Gods"], [3, "Invigorating Display", "Po vystoupení před davem nasaješ jeho energii a Resonanci.", "", "1 Rouse", "Composure + Presence", "—", "scéna", "Live from the Succubus Club"], [4, "Inflame Desire", "Rozdmýcháš touhu oběti, až myslí jen na ni.", "Obfuscate 1", "1 Rouse", "Manipulation + Presence", "Composure + Resolve", "scéna", "Tattered Façade"], [4, "Magnum Opus", "Vtiskneš Presence do uměleckého díla.", "Auspex 3", "1+ Rouse", "Charisma / Manipulation + Craft", "—", "—", "Winter's Teeth"], [4, "Suffuse the Edifice", "Rozšíříš Presence na celou budovu.", "", "jako přenášená síla", "jako přenášená síla", "jako přenášená síla", "jako přenášená síla", "Players Guide"], [4, "Wingman", "Propůjčíš svou Presence jiné postavě.", "", "1 Rouse + síla", "—", "—", "jako použitá síla", "Blood Stained Love"]], "Protean": [[1, "Squirm", "Změkčíš tělo a protáhneš se úzkými otvory.", "", "zdarma / 1 Rouse", "—", "—", "libovolně", "Tattered Façade"], [2, "Serpent's Kiss", "Při kousnutí vstříkneš oběti krev.", "", "1 Rouse", "—", "—", "scéna", "Blood Stained Love"], [2, "The False Sip", "Vypitá krev se nevstřebá a můžeš ji vyvrhnout.", "Fortitude 1", "1 Rouse", "—", "—", "scéna a víc", "Blood Stained Love"], [3, "Visceral Absorption", "Vstřebáš krev a ostatky těl – sníží se Hunger a scéna je čistá.", "Blood Sorcery 2", "1 Rouse", "Strength + Protean", "—", "tah za tělo", "Sabbat: The Black Hand"], [3, "Masque of Death", "Vypadáš jako mrtvola, zranit tě jde jen vážně.", "Oblivion 2", "1 Rouse", "—", "—", "do úsvitu", "Live from the Succubus Club"], [5, "Blood Form", "Promění se v beztvarou masu krve.", "Blood Sorcery 2", "1 Rouse", "—", "—", "scéna", "Gehenna War"], [5, "The Heart of Darkness", "Vyjmeš si srdce a ukryješ ho mimo tělo.", "Fortitude 2", "zdarma", "—", "—", "trvale", "Cults of the Blood Gods"], [5, "Master of Forms", "Proměníš se v jakékoli zvíře, ne jen v jedno.", "", "jako Shapechange", "—", "—", "jako Shapechange", "Gehenna War"], [5, "Swarm", "Proměníš se v roj hmyzu nebo havěti.", "", "2 Rouse", "—", "—", "scéna", "Tattered Façade"], [5, "Face of the Victim", "Převezmeš podobu toho, z koho ses naposledy krmil.", "", "1 Rouse", "—", "—", "do Hunger 5", "Live from the Succubus Club"]], "Blood Sorcery": [[1, "Shape the Sanguine Sacrament", "Tvaruješ krev do tvarů a obrazů.", "", "zdarma (1 Rouse s vlastní krví)", "Manipulation + Blood Sorcery", "—", "scéna", "Winter's Teeth"], [1, "Koldunic Sorcery", "Spojíš se s živlem a vnímáš skrze něj.", "", "1 Rouse + Aggravated", "Resolve + Blood Sorcery", "Wits / Resolve + Obfuscate", "scéna", "Blood Sigils"], [2, "Blood's Curse", "Dočasně zesílíš prokletí (Bane) jiného upíra.", "", "1 Rouse", "Intelligence + Blood Sorcery", "Stamina + Occult / Fortitude", "do úsvitu", "Gehenna War"], [2, "Scour Secrets", "Bleskově projdeš hromady textů a najdeš, co hledáš.", "", "1 Rouse", "Intelligence + Blood Sorcery", "—", "noc", "Players Guide"], [2, "Vinculum Magnum", "Udržíš víc krevních pout najednou.", "", "zdarma", "—", "—", "pasivní", "Courts of the Damned"], [3, "Transitive Bond", "Krevní pouto se přenáší dál skrze tvou vitae.", "", "1 Rouse", "—", "—", "—", "Sabbat: The Black Hand"], [3, "Ripples of the Heart", "Změníš Resonanci cizí krve nebo vnutíš Compulsion.", "", "1 Rouse", "—", "—", "—", "Blood Stained Love"], [4, "Blood Aegis", "Krevní bariéra sníží zranění o 5 za každý Rouse.", "", "1+ Rouse", "—", "—", "scéna", "Players Guide"], [4, "Fulminating Vitae", "Z nádoby s vitae uděláš bombu.", "", "2 Rouse", "Stamina + Blood Sorcery", "Wits + Athletics", "do úsvitu", "Tattered Façade"], [4, "Marionette", "Ovládáš krev v živém i mrtvém těle jako loutku.", "", "1 Rouse", "Manipulation + Blood Sorcery", "Stamina + Occult / Fortitude", "tah za bod rozdílu", "Tattered Façade"], [5, "Reclamation of Vitae", "Vezmeš si zpět krev, kterou jsi vytvořil ghúly – i na dálku.", "", "1+ Stains", "—", "—", "—", "Sabbat: The Black Hand"]], "Oblivion": [[2, "Fatal Prediction", "Smrtelníka čeká v příštích hodinách nehoda.", "Auspex 2", "1 Rouse", "Resolve + Oblivion", "Wits + Occult", "24 hodin", "Players Guide"], [4, "Profane the Sanctified", "Omráčíš věřící a znesvětíš svaté symboly.", "", "1 Rouse", "Resolve + Oblivion", "test Willpower", "tah / trvale", "Tattered Façade"], [4, "Umbrous Clutch", "Vtáhneš oběť ze stínu přímo k sobě.", "", "1 Rouse + 1 Stain", "Wits + Oblivion", "Dexterity + Wits", "okamžitě", "Sabbat: The Black Hand"], [5, "The Darkness Within", "Vyvoláš v oběti temnou entitu, která ji ničí.", "", "2 Rouse", "Manipulation + Oblivion", "Composure + Resolve", "scéna", "Tattered Façade"]]};
SEED_DISC.forEach(d=>(OFF_EXTRA[d.name]||[]).forEach(([level,name,desc,req,cost,pool,resist,dur,book])=>{if(d.powers.some(p=>p.name.toLowerCase()===name.toLowerCase()&&p.src!=="Homebrew"))return;d.powers.push({level,name,desc,pool,req:req||"",src:book,cost,resist,dur,gen:false,seed:true})}));
const OLD_HB=["Scent of Prey","Leash the Beast","Read the Room","Shatter","Swarm Form"];

// ---------- meta disciplín: typ, ohrožení Maškarády, rezonance, kdy a jak, pool, hod proti ----------
const DM=(type,masq,reson,use,pool,resist,note="")=>({type,masq,reson,use,dpool:pool,dresist:resist,note});
const SRC_WIKI="Údaje podle VTM Wiki (V5).",SRC_GEN="Dotvořeno pro Kronika krve – pooly a pravidla jsou odvozené, ověř s Vypravěčem.";
const DMETA={
 Animalism:DM("Mental","Low–Medium","Animal","Kdy: průzkum přes zvířata, sledování, uklidnění nebo vyprovokování Šelmy. Jak: většina sil stojí Rouse check a hází se Charisma nebo Manipulation + Animalism. Mluvení se zvířaty je nenápadné, útočící hejno krys už ne.","Charisma / Manipulation + Animalism","Composure + Resolve (u sil na Šelmu)",SRC_WIKI),
 Auspex:DM("Mental","Low","Phlegmatic","Kdy: pátrání, čtení lidí, odhalení skrytého a nadpřirozeného. Jak: Wits, Intelligence nebo Resolve + Auspex. Proti Obfuscate hážeš Wits + Auspex proti jeho Wits + Obfuscate. Okolí nic nepozná.","Wits / Intelligence / Resolve + Auspex","Composure + Subterfuge (čtení mysli), Wits + Obfuscate (skrytý cíl)",SRC_WIKI),
 "Blood Sorcery":DM("Sorcery","Low–High","Sanguine","Kdy: když potřebuješ ovládat krev – vlastní i cizí – nebo provést rituál. Jak: síly za Rouse check, rituály hodem Intelligence + Blood Sorcery a s ingrediencemi (trvá to déle). Camarilla krvavou magii hlídá a jiné klany jí nedůvěřují.","Intelligence / Resolve / Strength + Blood Sorcery","Stamina + Occult nebo Fortitude",SRC_WIKI),
 Celerity:DM("Physical","Medium–High","Choleric","Kdy: boj, útěk, honička, rychlá krádež. Jak: většinou bez hodu – síly dají kostky navíc nebo akci navíc; hází se běžný pool akce (Dexterity + Athletics, Firearms…). Před svědky vypadá nadlidsky.","Dexterity + Athletics / Firearms / Melee (podle akce)","Obránce si hází svou běžnou obranu",SRC_WIKI),
 Dominate:DM("Mental","Low","Phlegmatic","Kdy: když potřebuješ, aby někdo něco udělal nebo zapomněl. Jak: oční kontakt a hlas, Charisma nebo Manipulation + Dominate. Nefunguje na upíry silnější krve (nižší generace). Ideální nástroj ke krytí Maškarády.","Charisma / Manipulation + Dominate","Intelligence + Resolve (většina), Wits + Resolve (Cloud Memory)",SRC_WIKI),
 Fortitude:DM("Physical","Medium","Melancholic","Kdy: když tě střílí, pálí, bije nebo ti někdo leze do hlavy. Jak: většinou pasivně nebo za Rouse check, bez hodu. Člověk, který přežije ránu brokovnicí, vzbudí otázky.","většinou bez hodu (Wits + Survival u Defy Bane)","—",SRC_WIKI),
 Obfuscate:DM("Mental","Low","Melancholic","Kdy: sledování, vloupání, únik, převleky. Jak: většinou bez hodu; hází se, až když tě někdo aktivně hledá. Útok, hlasitý zvuk nebo dotek tě obvykle odhalí.","Wits + Obfuscate (když se hází)","Wits + Auspex nebo Wits + Awareness",SRC_WIKI),
 Oblivion:DM("Mental","Medium–High","Empty","Kdy: práce se stíny, duchy a smrtí. Jak: Wits, Stamina nebo Resolve + Oblivion; ceremonie hodem Resolve + Oblivion. Pozor: když při Rouse checku za Oblivion padne 1 nebo 10, dostaneš Stain. Chapadla tmy jsou nepřehlédnutelná.","Wits / Stamina / Resolve + Oblivion","Stamina + Medicine / Fortitude (tělo), Resolve + Composure (duše)",SRC_WIKI),
 Potence:DM("Physical","Medium–High","Choleric","Kdy: boj, rozbíjení, skoky, rychlé krmení. Jak: přidává kostky a zranění, většina sil bez hodu. Prorazit zeď před svědky je problém.","Strength + Brawl / Melee / Athletics (podle akce)","Obránce si hází svou běžnou obranu",SRC_WIKI),
 Presence:DM("Mental","Low–Medium","Sanguine","Kdy: sociální scény, davy, zastrašení, svádění. Jak: Charisma nebo Manipulation + Presence; Awe a Daunt působí bez hodu na všechny kolem. Okolí to vnímá jako silné charisma.","Charisma / Manipulation + Presence","Composure + Resolve nebo Composure + Wits",SRC_WIKI),
 Protean:DM("Physical","High","Animal","Kdy: boj, únik, přečkání dne mimo úkryt. Jak: většinou Rouse check bez hodu, proměny trvají scénu. Drápy, mlha a zvířecí podoba jsou jasné porušení Maškarády.","většinou bez hodu (Resolve + Protean u Vicissitude)","Stamina + Resolve (Fleshcrafting)",SRC_WIKI),
 "Thin-Blood Alchemy":DM("Varied","Varied","Varied","Kdy: řídkokrevní místo klasických disciplín. Jak: formuli nejdřív připravíš (Stamina, Manipulation nebo Intelligence + Alchemy a Rouse check) a pak ji použiješ jako disciplínu. Najednou může působit jen jedna.","Resolve / Wits / Stamina + Alchemy","podle formule",SRC_WIKI),
 Mytherceria:DM("Mental","Low","Phlegmatic","Kdy: intriky, hádanky, kletby a smlouvy. Jak: Wits nebo Manipulation + Mytherceria, Rouse check. Kletby jsou nenápadné, viditelná víla ne.","Wits / Manipulation + Mytherceria","Composure + Resolve",SRC_GEN),
 Thanatosis:DM("Physical","High","Melancholic","Kdy: boj dotykem, úkryt, děs. Jak: Stamina nebo Resolve + Thanatosis, Rouse check. Hnijící maso je nápadné.","Stamina / Resolve + Thanatosis","Stamina + Medicine / Fortitude",SRC_GEN),
 Visceratika:DM("Physical","Medium","Melancholic","Kdy: úkryt, průzkum budov, obrana. Jak: většinou Rouse check bez hodu, kamenné splynutí hodem Wits + Visceratika.","Wits / Stamina + Visceratika","Wits + Auspex / Awareness",SRC_GEN),
 Melpominee:DM("Mental","Low","Sanguine","Kdy: sociální scény, rozptýlení, ovlivnění publika. Jak: Charisma + Melpominee (nebo Performance), Rouse check.","Charisma + Melpominee","Composure + Resolve",SRC_GEN),
 Temporis:DM("Mental","Medium","Phlegmatic","Kdy: boj, záchrana, kritické okamžiky. Jak: Resolve nebo Wits + Temporis, většina sil 1–2 Rouse checky.","Resolve / Wits + Temporis","Composure + Resolve",SRC_GEN),
 Daimoinon:DM("Sorcery","High","Choleric","Kdy: rozvracení, kletby, pekelný oheň. Jak: Manipulation nebo Resolve + Daimoinon; vážné činy přinášejí Stains.","Manipulation / Resolve + Daimoinon","Composure + Resolve",SRC_GEN),
 Valeren:DM("Mental","Low","Phlegmatic","Kdy: léčení, ochrana, boj Salubri. Jak: Intelligence nebo Resolve + Valeren, Rouse check.","Intelligence / Resolve + Valeren","Stamina + Resolve",SRC_GEN),
 Serpentis:DM("Physical","High","Sanguine","Kdy: hypnóza, jed, únik, proměny. Jak: Charisma nebo Dexterity + Serpentis, Rouse check.","Charisma / Dexterity + Serpentis","Composure + Wits",SRC_GEN),
 Quietus:DM("Sorcery","Medium","Choleric","Kdy: tiché zabití, jedy, oslabení cíle. Jak: Stamina nebo Wits + Quietus, Rouse check.","Stamina / Wits + Quietus","Stamina + Fortitude",SRC_GEN),
 Necromancy:DM("Sorcery","Medium","Melancholic","Kdy: duchové, mrtví, nekromantické rituály. Jak: Resolve nebo Intelligence + Necromancy, Rouse check.","Resolve / Intelligence + Necromancy","Resolve + Composure (duch)",SRC_GEN),
 Chimerstry:DM("Mental","Low–Medium","Sanguine","Kdy: klam, rozptýlení, past. Jak: Manipulation + Chimerstry, Rouse check. Kdo iluzi prohlédne, hází Wits + Composure.","Manipulation + Chimerstry","Composure + Wits",SRC_GEN),
 Spiritus:DM("Sorcery","Medium","Phlegmatic","Kdy: duchové přírody, živly, průzkum. Jak: Charisma nebo Resolve + Spiritus, Rouse check.","Charisma / Resolve + Spiritus","Resolve + Composure (duch)",SRC_GEN),
 Abombwe:DM("Physical","Medium","Animal","Kdy: zastrašení, boj, ovládnutí Šelmy. Jak: Charisma nebo Composure + Abombwe, Rouse check.","Charisma / Composure + Abombwe","Composure + Resolve",SRC_GEN),
 Ogham:DM("Sorcery","Low–Medium","Phlegmatic","Kdy: ochrana, kletby, věštění, cestování. Jak: Intelligence + Ogham, runy chtějí čas a materiál.","Intelligence + Ogham","Stamina + Occult",SRC_GEN),
 Sanguinus:DM("Physical","High","Choleric","Kdy: skupinová akce bratrů. Jak: Stamina nebo Resolve + Sanguinus, Rouse check každého zúčastněného.","Stamina / Resolve + Sanguinus","—",SRC_GEN),
 Obtenebration:DM("Mental","High","Melancholic","V20 disciplína. Ve V5 ji nahrazuje Oblivion – síly ber odtud nebo si je dopiš.","(V20: Manipulation + Occult)","—",SRC_GEN),
 Thaumaturgy:DM("Sorcery","Low–High","Sanguine","V20 disciplína. Ve V5 ji nahrazuje Blood Sorcery a rituály.","(V20: Willpower)","—",SRC_GEN),
 Obeah:DM("Mental","Low","Phlegmatic","V20 disciplína. Ve V5 použij Valeren (homebrew) nebo Auspex + Fortitude amalgamy.","(V20: Stamina + Empathy)","—",SRC_GEN)};
// [cena, pool, hod proti, trvání] – oficiální síly podle VTM Wiki
const PM=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.split("|")]));
const PMETA={
 Animalism:PM({"Bond Famulus":"3 noci krmení|Charisma + Animal Ken|—|trvale","Sense the Beast":"zdarma|Resolve + Animalism|Composure + Subterfuge|pasivní","Feral Whispers":"1 Rouse za druh|Manipulation / Charisma + Animalism|—|scéna","Animal Succulence":"zdarma|—|—|pasivní","Quell the Beast":"1 Rouse|Charisma + Animalism|Stamina + Resolve|scéna","Unliving Hive":"zdarma|—|—|pasivní","Subsume the Spirit":"1 Rouse|Manipulation + Animalism|—|scéna","Animal Dominion":"2 Rouse|Charisma + Animalism|—|scéna","Drawing Out the Beast":"1 Rouse|Wits + Animalism|Composure + Resolve|trvání zuřivosti"}),
 Auspex:PM({"Heightened Senses":"zdarma|Wits + Resolve|—|dokud nevypneš","Sense the Unseen":"zdarma|Wits / Resolve + Auspex|—|pasivní","Premonition":"zdarma / 1 Rouse|Resolve + Auspex|—|pasivní","Scry the Soul":"1 Rouse|Intelligence + Auspex|Composure + Subterfuge|tah","Share the Senses":"1 Rouse|Resolve + Auspex|—|scéna","Spirit's Touch":"1 Rouse|Intelligence + Auspex|—|tah","Clairvoyance":"1 Rouse|Intelligence + Auspex|—|minuty až noc","Possession":"2 Rouse|Resolve + Auspex|Resolve + Intelligence|dokud neukončíš","Telepathy":"1 Rouse (+1 Willpower proti vůli)|Resolve + Auspex|Wits + Subterfuge|minuta za Rouse"}),
 "Blood Sorcery":PM({"Corrosive Vitae":"1+ Rouse|—|—|okamžitě","A Taste for Blood":"zdarma|Resolve + Blood Sorcery|—|okamžitě","Extinguish Vitae":"1 Rouse|Intelligence + Blood Sorcery|Stamina + Composure|okamžitě","Blood of Potency":"1 Rouse|Resolve + Blood Sorcery|—|scéna nebo noc","Scorpion's Touch":"1+ Rouse|Strength + Blood Sorcery|Stamina + Occult / Fortitude|scéna","Theft of Vitae":"1 Rouse|Wits + Blood Sorcery|Wits + Occult|jedno krmení","Baal's Caress":"1+ Rouse|Strength + Blood Sorcery|Stamina + Occult / Fortitude|scéna","Cauldron of Blood":"1 Rouse + Stains|Resolve + Blood Sorcery|Composure + Occult / Fortitude|tah"}),
 Celerity:PM({"Cat's Grace":"zdarma|—|—|pasivní","Rapid Reflexes":"zdarma|—|—|pasivní","Fleetness":"1 Rouse|—|—|scéna","Blink":"1 Rouse|Dexterity + Athletics|—|tah","Traversal":"1 Rouse|Dexterity + Athletics|—|tah","Draught of Elegance":"1 Rouse|—|—|noc","Unerring Aim":"1 Rouse|—|—|jeden útok","Lightning Strike":"1 Rouse|—|—|jeden útok","Split Second":"1 Rouse|—|—|jedna akce"}),
 Dominate:PM({"Cloud Memory":"zdarma|Charisma + Dominate|Wits + Resolve|trvale","Compel":"zdarma|Charisma + Dominate|Intelligence + Resolve|až scéna","Mesmerize":"1 Rouse|Manipulation + Dominate|Intelligence + Resolve|do splnění / konec scény","Dementation":"1 Rouse na cíl a scénu|Manipulation + Dominate|Composure + Intelligence|scéna","Forgetful Mind":"1 Rouse|Manipulation + Dominate|Intelligence + Resolve|trvale","Submerged Directive":"zdarma|—|—|pasivní (s Mesmerize)","Rationalize":"zdarma|—|—|trvale","Mass Manipulation":"1 Rouse + cena síly|jako zesílená síla|jako zesílená síla|jako zesílená síla","Terminal Decree":"zdarma, ale Stains|—|—|pasivní"}),
 Fortitude:PM({"Resilience":"zdarma|—|—|pasivní","Unswayable Mind":"zdarma|—|—|pasivní","Toughness":"1 Rouse|—|—|scéna","Enduring Beasts":"1 Rouse|Stamina + Animalism|—|scéna","Defy Bane":"1 Rouse|Wits + Survival|—|scéna","Fortify the Inner Facade":"zdarma|—|—|scéna","Draught of Endurance":"1 Rouse|—|—|noc","Flesh of Marble":"2 Rouse|—|—|scéna","Prowess from Pain":"1 Rouse|—|—|scéna"}),
 Obfuscate:PM({"Cloak of Shadows":"zdarma|—|Wits + Auspex / Awareness|scéna","Silence of Death":"zdarma|—|—|scéna","Unseen Passage":"1 Rouse|—|Wits + Auspex / Awareness|scéna nebo do odhalení","Chimerstry":"1 Rouse|Manipulation + Obfuscate|Composure + Wits|tah","Ghost in the Machine":"zdarma|—|—|jako použitá síla","Mask of a Thousand Faces":"1 Rouse|—|Wits + Auspex|scéna","Fata Morgana":"1 Rouse|Manipulation + Obfuscate|—|scéna","Conceal":"1 Rouse|Intelligence + Obfuscate|—|noc + rozdíl","Vanish":"jako zesílená síla|Wits + Obfuscate|Wits + Awareness|jako zesílená síla","Cloak the Gathering":"1 Rouse + cena síly|—|—|jako zesílená síla","Impostor's Guise":"1 Rouse|Wits + Obfuscate|Manipulation + Performance|scéna"}),
 Oblivion:PM({"Shadow Cloak":"zdarma|—|—|pasivní","Oblivion's Sight":"zdarma|—|—|scéna","Arms of Ahriman":"1 Rouse|Wits + Oblivion|—|scéna","Shadow Cast":"1 Rouse|—|—|scéna","Aura of Decay":"1 Rouse|Stamina + Oblivion|Stamina + Medicine / Fortitude|scéna","Passion Feast":"zdarma|Resolve + Oblivion|Resolve + Composure|pasivní","Shadow Perspective":"1 Rouse|—|—|až scéna","Stygian Shroud":"1 Rouse|—|—|scéna","Touch of Oblivion":"1 Rouse|—|—|tah","Shadow Step":"1 Rouse|—|—|tah","Skuld Fulfilled":"2 Rouse|Stamina + Oblivion|Stamina + Stamina / Fortitude|proměnlivé","Tenebrous Avatar":"2 Rouse|—|—|scéna"}),
 Potence:PM({"Lethal Body":"zdarma|—|—|pasivní","Soaring Leap":"zdarma|—|—|pasivní","Prowess":"1 Rouse|—|—|scéna","Brutal Feed":"zdarma|—|—|jedno krmení","Spark of Rage":"1 Rouse|Manipulation + Potence|—|scéna","Uncanny Grip":"1 Rouse|—|—|scéna","Draught of Might":"1 Rouse|—|—|noc","Earthshock":"2 Rouse|—|—|jedno použití","Fist of Caine":"1 Rouse|—|—|scéna"}),
 Presence:PM({"Awe":"zdarma|—|—|scéna","Daunt":"zdarma|—|—|scéna","Lingering Kiss":"zdarma|—|—|noci = Presence","Dread Gaze":"1 Rouse|Charisma + Presence|Composure + Resolve|tah","Entrancement":"1 Rouse|Charisma + Presence|Composure + Wits|hodina + rozdíl","Irresistible Voice":"zdarma|—|—|pasivní","Summon":"1 Rouse|Manipulation + Presence|Composure + Intelligence|noc","Majesty":"2 Rouse|Charisma + Presence|Composure + Resolve|scéna","Star Magnetism":"+1 Rouse|—|—|jako použitá síla"}),
 Protean:PM({"Eyes of the Beast":"zdarma|—|—|libovolně","Weight of the Feather":"zdarma|Wits + Survival|—|libovolně","Feral Weapons":"1 Rouse|—|—|scéna","Vicissitude":"1 Rouse|Resolve + Protean|—|trvale","Earth Meld":"1 Rouse|—|—|den nebo do vyrušení","Shapechange":"1 Rouse|—|—|scéna","Fleshcrafting":"1 Rouse|Resolve + Protean|Stamina + Resolve|trvale","Metamorphosis":"1 Rouse|—|—|scéna","Horrid Form":"1 Rouse|—|—|scéna","Mist Form":"1–3 Rouse|—|—|scéna","The Unfettered Heart":"zdarma|—|—|pasivní","One with the Land":"2 Rouse|—|—|den nebo do vyrušení"}),
 "Thin-Blood Alchemy":PM({"Far Reach":"1 Rouse|Resolve + Alchemy|Strength + Athletics|tah","Haze":"1 Rouse|—|—|scéna","Envelop":"1 Rouse|Wits + Alchemy|Stamina + Survival|scéna","Defractionate":"zdarma|—|—|okamžitě","Profane Hieros Gamos":"1 Rouse|Stamina + Resolve|—|trvale"})};
function applyDiscMeta(d){Object.assign(d,DMETA[d.name]||{});(d.powers||[]).forEach(p=>{const m=(PMETA[d.name]||{})[p.name];if(m){[p.cost,p.pool,p.resist,p.dur]=m;p.gen=false}else if(!p.cost){p.cost="1 Rouse";p.pool=p.pool||d.dpool||"";p.resist=p.resist||d.dresist||"";p.dur=p.dur||"scéna";p.gen=true}})}
// ---- rituály (Blood Sorcery) a ceremonie (Oblivion) podle VTM Wiki ----
const RT=(level,name,desc,src,o={})=>({level,name,desc,src,pre:o.pre||"",pool:o.pool||"",cost:o.cost||"1 Rouse",resist:o.resist||""});
const RIT_BS=[
 RT(1,"Blood Walk","Z krve cíle zjistíš jeho generaci, jméno a stvořitele.","Corebook"),RT(1,"Clinging of the Insect","Lezeš po zdech a stropech jako hmyz.","Corebook"),
 RT(1,"Craft Bloodstone","Vyrobíš kámen, podle kterého vždy najdeš jeho nositele.","Corebook"),RT(1,"Wake with Evening's Freshness","Probudíš se ze denního spánku, když hrozí nebezpečí.","Corebook"),
 RT(1,"Ward Against Ghouls","Ochranný znak na předmětu, který zraní ghúla, jenž se ho dotkne.","Corebook"),RT(1,"Astromancy","Z hvězd vyčteš dovednosti, touhy a přesvědčení cíle.","Blood Sigils"),
 RT(1,"Bind the Accusing Tongue","Cíl o tobě nedokáže mluvit zle.","Blood Sigils"),RT(1,"Douse the Fear","Dočasně potlačíš svůj strach z ohně.","Players Guide"),
 RT(1,"Seal the Brand","Tetování na upírovi vydrží navždy (stojí 1 Superficial).","Players Guide"),RT(1,"Letter Ward","Dopis přečte jen adresát.","Let the Streets Run Red"),
 RT(1,"Bloody Message","Zpráva z krve se ukáže jen určenému typu člověka a po přečtení zmizí.","Let the Streets Run Red"),RT(1,"Revealing the Crimson Trail","Odhalíš stopy prolité krve.","Gehenna War"),
 RT(1,"Preservation","Předmět nestárne a odolá drobným nehodám.","Courts of the Damned"),
 RT(2,"Communicate with Kindred Sire","Telepatické spojení se stvořitelem nebo potomkem na dálku.","Corebook"),RT(2,"Eyes of Babel","Snědením očí a jazyka oběti získáš její jazyky.","Corebook"),
 RT(2,"Illuminate Trail of Prey","Uvidíš zářící stopu člověka, kterého znáš.","Corebook"),RT(2,"Truth of Blood","Poznáš, jestli ti někdo lže.","Corebook",{pool:"Resolve + Blood Sorcery"}),
 RT(2,"Ward Against Spirits","Ochranný znak proti duchům.","Corebook"),RT(2,"Warding Circle Against Ghouls","Kruh, do kterého ghúl nevstoupí bez zranění.","Corebook",{cost:"3 Rouse"}),
 RT(2,"As Fog on Water","Tiše kráčíš po vodní hladině.","Players Guide"),RT(2,"Calix Secretus","Uložíš si krev na později (dva uložené Rouse checky nasytí 1 Hunger).","Players Guide"),
 RT(2,"Soporific Touch","Oslabíš cíl proti ovlivnění mysli.","Players Guide",{resist:"Stamina + Resolve"}),RT(2,"Silentia Mortis","Kolem tebe zavládne ticho jako u Silence of Death.","Blood Sigils"),
 RT(2,"Depths of Nightmare","Prokleješ oběť nočními můrami, které berou Willpower.","Blood Sigils"),
 RT(3,"Dagon's Call","Na dálku roztrhneš oběti cévy (dotkl ses jí dříve).","Corebook",{pool:"Resolve + Blood Sorcery",resist:"Stamina + Fortitude"}),RT(3,"Deflection of Wooden Doom","Kůl v srdci tě neochromí.","Corebook"),
 RT(3,"Essence of Air","Můžeš létat.","Corebook"),RT(3,"Firewalker","Ty a spojenci odoláte ohni.","Corebook"),RT(3,"Ward Against Lupines","Ochranný znak proti vlkodlakům.","Corebook"),
 RT(3,"Warding Circle Against Spirits","Kruh, který duchy nepustí dovnitř.","Corebook",{cost:"3 Rouse"}),RT(3,"Fire in the Blood","Oběť ochromí ohnivá bolest (jednou za noc na cíl).","Players Guide"),
 RT(3,"One with the Blade","Spojíš se se zbraní, ta se nezlomí.","Players Guide"),RT(3,"Sleep of Judas","Omámíš upíra do bezvládnosti.","Let the Streets Run Red"),
 RT(3,"Galvanic Ruination","Vyřadíš elektroniku v okolí.","Sabbat: The Black Hand"),RT(3,"Eyes of the Past","Uvidíš, co se na místě dělo až pět let zpět.","Chicago Folios"),
 RT(4,"Defense of the Sacred Haven","Úkryt zahalí mystická tma – slunce tě v něm nezraní.","Corebook"),RT(4,"Eyes of the Nighthawk","Vidíš očima ptáka.","Corebook"),
 RT(4,"Incorporeal Passage","Na chvíli projdeš zdí jako stín.","Corebook"),RT(4,"Ward Against Cainites","Ochranný znak proti upírům.","Corebook"),
 RT(4,"Warding Circle Against Lupines","Kruh, který vlkodlaky nepustí dovnitř.","Corebook",{cost:"3 Rouse"}),RT(4,"Compel the Inanimate","Předmět za pár minut splní jednoduchý příkaz.","Blood Sigils"),
 RT(5,"Escape to True Sanctuary","Přeneseš se do předem připraveného kruhu.","Corebook"),RT(5,"Heart of Stone","Tvé srdce zkamení: kůl nefunguje, ale ztrácíš city.","Corebook"),
 RT(5,"Shaft of Belated Dissolution","Kůl, který se v těle upíra rozpadne a zničí ho.","Corebook"),RT(5,"Warding Circle Against Cainites","Kruh, který upíry nepustí dovnitř.","Corebook",{cost:"3 Rouse"})];
const RIT_OB=[
 RT(1,"Gift of False Life","Oživíš mrtvolu, aby plnila jednoduché úkoly.","Players Guide",{pre:"Ashes to Ashes"}),RT(1,"Knowing Stone","Najdeš konkrétního ducha, jehož jméno znáš.","Fall of London",{pre:"Ashes to Ashes + Binding Fetter"}),
 RT(1,"Summon Spirit","Přivoláš ducha z Podsvětí.","Players Guide",{pre:"Binding Fetter"}),RT(1,"Traveler's Call","Přivoláš jiného člena kultu Shalim.","Cults of the Blood Gods",{pre:"Oblivion's Sight"}),
 RT(2,"Ashen Relic","Zakonzervuješ tělo upíra.","Book of Nod Apocrypha",{pre:"Ashes to Ashes / Oblivion's Sight"}),RT(2,"Awaken the Homuncular Servant","Z částí těl nebo malých zvířat vytvoříš špeha.","Players Guide",{pre:"Where the Veil Thins"}),
 RT(2,"Blinding the Alloy Eye","Kamery tě nezachytí jasně.","Sabbat: The Black Hand",{pre:"Shadow Cast"}),RT(2,"Compel Spirit","Přinutíš ducha poslechnout.","Players Guide",{pre:"Where the Veil Thins",resist:"Resolve + Composure (duch)"}),
 RT(2,"Maw of Ahriman","Tvá ústa se stanou bránou do Propasti, do úsvitu nemluvíš.","Blood Stained Love"),
 RT(3,"Create Corpse Suit","Ušiješ si z masa oděv, který tě varuje před nebezpečím.","Tattered Façade",{pre:"Shadow Perspective / Touch of Oblivion"}),RT(3,"Create Flesh Golem","Z částí mrtvol postavíš golema.","Tattered Façade",{pre:"Aura of Decay / Necrotic Plague"}),
 RT(3,"Harrowhaunt","Nezvané návštěvníky drží mimo úkryt (může stát Stains).","Sabbat: The Black Hand",{pre:"Aura of Decay"}),RT(3,"Host Spirit","Duch může posednout tvé tělo.","Players Guide",{pre:"Aura of Decay"}),
 RT(3,"Name of the Father","Ochromíš mysl oběti.","Cults of the Blood Gods",{pre:"Shadow Perspective"}),RT(3,"Shallow Slumber","Zkrátíš dobu strávenou v torporu.","Gehenna War",{pre:"Passion Feast / Touch of Oblivion"}),
 RT(3,"Shambling Hordes","Oživíš skupinu agresivních mrtvých (může stát Stains). Kvůli prolité krvi musíš nejdřív odolat hladové Frenzy (obt. 2).","Players Guide",{pre:"Aura of Decay"}),RT(3,"Wisdom of the Dead","Z lebky nebo hlavy získáš informace.","Book of Nod Apocrypha",{pre:"Where the Veil Thins / Oblivion's Sight"}),
 RT(3,"Misfortune's Hand","Přivoláš zkázu na zázemí (Backgrounds) nepřítele.","Courts of the Damned",{pre:"Shadow Servant / Touch of Oblivion"}),
 RT(4,"Befoul Vessel","Krev smrtelníka se stane jedem pro upíry.","Sabbat: The Black Hand",{pre:"Necrotic Plague"}),RT(4,"Bind the Spirit","Připoutáš ducha k místu nebo člověku (může stát Stains).","Players Guide",{pre:"Necrotic Plague"}),
 RT(4,"Bind to Mortal Form","Prodloužíš smrtelníkovi život, aniž by byl ghúlem.","Tattered Façade",{pre:"Necrotic Plague / Skuld Fulfilled"}),RT(4,"Death Rattle","Oběť prožije smrt ducha.","Trails of Ash and Bone",{pre:"Fatal Precognition",resist:"Composure + Resolve"}),
 RT(4,"Split the Veil","Roztrhneš závoj a pustíš duchy do světa (může stát Stains). Kvůli prolité krvi musíš nejdřív odolat hladové Frenzy (obt. 2).","Players Guide",{pre:"Necrotic Plague"}),
 RT(5,"Ex Nihilo","Vstoupíš do Shadowlands.","Cults of the Blood Gods",{pre:"Withering Spirit",cost:"3 Rouse + 1 Willpower"}),RT(5,"Gift of True Life","Prodloužíš život smrtelníka na úkor jiného.","Tattered Façade",{pre:"Necrotic Plague / Passion Feast"}),
 RT(5,"Lazarene Blessing","Oživíš čerstvou mrtvolu (může stát Stains).","Players Guide",{pre:"Skuld Fulfilled"}),RT(5,"Pit of Contemplation","Uvrhneš nepřítele do Zapomnění, smrtelník hned zemře.","Cults of the Blood Gods",{pre:"Tenebrous Avatar"})];
const HBS="Homebrew (Kronika krve)";
RIT_BS.push(RT(1,"Mirror Whisper","Pošleš krátkou zprávu přes zrcadlo osobě, jejíž krev máš u sebe.",HBS),RT(2,"Vessel's Lullaby","Smrtelník usne a na krmení si nevzpomene.",HBS,{resist:"Stamina + Resolve"}),
 RT(3,"Ward of the Threshold","Nikdo nezvaný nepřekročí práh, dokud nepřehodí tvé úspěchy.",HBS,{resist:"Resolve + Occult"}),RT(4,"Blood Lantern","Kapka tvé krve se rozsvítí a odhalí skryté a neviditelné.",HBS,{resist:"Wits + Obfuscate"}),
 RT(5,"Covenant of Vitae","Krvavá smlouva: kdo ji poruší, utrpí těžká zranění rovná tvým úspěchům.",HBS,{cost:"2 Rouse"}));
RIT_OB.push(RT(1,"Grave Chill Candle","Svíčka z tuku mrtvého – duchové v okolí se na scénu zviditelní.",HBS,{pre:"Oblivion's Sight"}),RT(2,"Whisper of the Departed","Přes fetter položíš duchovi jednu otázku, na kterou musí odpovědět.",HBS,{pre:"Binding Fetter",resist:"Resolve + Composure (duch)"}),
 RT(3,"Shroud Cloak","Živí tě na scénu nevnímají jako živého a duchové tě berou za svého.",HBS,{pre:"Shadow Cloak / Where the Veil Thins"}),RT(4,"Hungry Shadows","Stíny v místnosti sají životní sílu všech přítomných.",HBS,{pre:"Arms of Ahriman",pool:"Stamina + Oblivion",resist:"Stamina + Fortitude"}));
const FM=(level,name,desc,src,o={})=>({level,name,desc,src,pre:"",pool:o.pool||"",cost:o.cost||"1 Rouse",resist:o.resist||"",dur:o.dur||""});
const RIT_TB=[
 FM(1,"Body Paint","Vytvoříš tetování s osobním dotekem.","Blood Sigils",{pool:"Dexterity + Craft",dur:"trvale"}),FM(1,"Checkout Time","Upadneš do torporu, ve kterém vypadáš jako mrtvola.","Blood Sigils",{pool:"—",dur:"noci určené při výrobě (max 9)"}),
 FM(1,"Elevate","Opiješ se nebo zfetuješ bez ohledu na Humanity a Blush of Life.","Blood Sigils",{pool:"Stamina + Alchemy",dur:"scéna"}),FM(1,"Food Stain","Označíš člověka, aby si všiml každého, kdo se z něj krmí.","Blood Sigils",{pool:"—",dur:"do vypití"}),
 FM(1,"Gaoler's Bane","+2 kostky k úniku z pout a sevření.","Winter's Teeth",{pool:"—",dur:"scéna"}),FM(1,"Mercurian Tongue","Mluvíš cizím jazykem.","Players Guide",{pool:"—",dur:"noc"}),
 FM(1,"Plug-In","Vyrobíš slabý elektrický proud – napájíš zařízení.","Players Guide",{pool:"Resolve + Alchemy",dur:"scéna"}),FM(1,"Portable Shade","Vydržíš sluneční světlo.","Sabbat: The Black Hand",{pool:"Stamina + Alchemy",dur:"hodiny = výsledek hodu"}),
 FM(1,"Speak From the Heart","Uložíš zprávu do krve pro toho, kdo ji příště vypije.","Blood Sigils",{pool:"—",dur:"do vypití"}),
 FM(2,"Advanced Torpor","Okamžitě způsobíš torpor.","Blood Sigils",{pool:"—"}),FM(2,"Blacklight Surprise","UV světlo, které zraňuje upíry.","Blood Sigils",{pool:"—",dur:"aspoň hodina"}),
 FM(2,"Blood of Mandagloire","Nakazíš krev stáda, které pak spí bez snů.","Second Inquisition",{pool:"—",dur:"3 noci"}),FM(2,"Blue State","Cíl se upne na selhání svého spojence.","Blood Sigils",{pool:"—"}),
 FM(2,"Friends List","Vidíš vazby mezi upíry a smrtelníky.","Players Guide",{pool:"Intelligence + Alchemy",dur:"scéna"}),FM(2,"Mirror of Trust","+3 kostky, když někoho přemlouváš nebo zastrašuješ k upřímnosti.","Second Inquisition",{pool:"—",dur:"hodina"}),
 FM(2,"Red's Flaming Hot Sauce","Nadpřirozený Molotovův koktejl.","Winter's Teeth",{pool:"—",cost:"—"}),FM(2,"Whiff-Its","Vystopuješ upíra s nejvyšší Blood Potency v okolí.","Gehenna War",{pool:"Resolve + Awareness",dur:"do úsvitu"}),
 FM(2,"Counterfeit Discipline","Napodobíš sílu disciplíny (level 2 = síla 1, level 3 = síla 2…).","Corebook",{pool:"jako napodobená síla",cost:"jako napodobená síla"}),
 FM(3,"Bleed Out","Zkapalníš orgány oběti v krev pro řídkokrevné.","Tattered Façade",{pool:"—"}),FM(3,"Concoct Ashe","Z ostatků upíra vyrobíš Ashe.","Cults of the Blood Gods",{pool:"Intelligence + Alchemy",cost:"zdarma"}),
 FM(3,"Diamond Skin","Těžká fyzická zranění se mění na povrchová.","Blood Sigils",{pool:"—"}),FM(3,"Fang-Stinger","Krev smrtelníka zraní upíra, který se z něj napije.","Second Inquisition",{pool:"Resolve + Alchemy",resist:"Stamina + Resolve",dur:"den"}),
 FM(3,"Fireskin","Rozpálíš své tělo.","Blood Sigils",{pool:"—",dur:"scéna"}),FM(3,"Freezer Fluid","Zmrazíš tělo upíra.","Second Inquisition",{pool:"Resolve + Alchemy",resist:"Stamina + Resolve",dur:"scéna"}),
 FM(3,"Hospital Chains","Cíl se nemůže hojit.","Blood Sigils",{pool:"hod destilace",resist:"Stamina",dur:"2 dny za bod rozdílu"}),FM(3,"Mandagloire","Plyn, který ochromí ztuhnutím.","Players Guide",{pool:"Stamina + Alchemy",resist:"Stamina + Resolve",dur:"3 tahy"}),
 FM(3,"Mask Off","Výbuch plynu, který zruší Blush of Life.","Blood Sigils",{pool:"—",resist:"Stamina + Resolve",dur:"scéna"}),FM(3,"Rumor","Přesvědčíš jednoho člověka, že má tvé tvrzení pravdu.","Players Guide",{pool:"Manipulation + Alchemy",resist:"Wits + Awareness",dur:"scéna"}),
 FM(3,"Saraimu","Vytvoříš vnímavý sliz jako famula.","Tattered Façade",{pool:"Resolve + Alchemy",dur:"1–3 týdny"}),FM(3,"Stay the Falling Sand","Zpomalíš čas.","Winter's Teeth",{pool:"Resolve + Alchemy",dur:"kolo"}),
 FM(3,"Tank","První zranění, které dostaneš, se sníží o 5.","Players Guide",{pool:"—"}),FM(3,"TLC","Zvířecí krev tě nasytí jako lidská.","Blood Sigils",{pool:"—",dur:"trvale"}),
 FM(4,"Airborne Momentum","Létáš.","Corebook",{pool:"Strength + Alchemy",resist:"Strength + Athletics (když se brání)",dur:"scéna"}),FM(4,"Copycat","Přibližně převezmeš vzhled jiného člověka.","Blood Sigils",{pool:"—",resist:"Intelligence + Awareness",dur:"asi 20 minut"}),
 FM(4,"Half-Living Conductor","Jsi imunní vůči elektřině a umíš ji přesměrovat.","Blood Sigils",{pool:"Stamina + Alchemy",dur:"scéna"}),FM(4,"Hollow Leg","Otrávíš upíra – nemůže nasytit hlad.","Winter's Teeth",{pool:"Intelligence + Alchemy",resist:"Stamina + Composure",cost:"zdarma",dur:"noc"}),
 FM(4,"Short Circuit","Přetížíš baterie elektroniky.","Players Guide",{pool:"—"}),FM(4,"Toxic Personality","Vylučuješ žíravou žluč.","Players Guide",{pool:"Strength / Dexterity + Alchemy",resist:"Dexterity + Alchemy",dur:"scéna"}),
 FM(5,"Awaken the Sleeper","Probudíš upíra z torporu.","Corebook",{pool:"—"}),FM(5,"Beast Mode","Na scénu získáš jednu sílu Potence, Celerity nebo Fortitude levelu 5.","Gehenna War",{pool:"—",dur:"scéna"}),
 FM(5,"Moment of Clarity","+4 kostky k duševním hodům a disciplínám.","Players Guide",{pool:"—",dur:"scéna"}),FM(5,"Saturn's Flux","Zlomí krvavé pouto (den po požití).","Blood Sigils",{pool:"—"}),
 FM(1,"Night Vision Drops","Kapky do očí – vidíš v úplné tmě.",HBS,{pool:"Stamina + Alchemy",dur:"scéna"}),FM(2,"Bloodhound Salts","Vycítíš Resonanci krve lidí v okolí.",HBS,{pool:"Resolve + Alchemy",dur:"scéna"}),
 FM(3,"Ghost Pepper","Tvá krev pálí každého upíra, který se z tebe napije.",HBS,{pool:"Resolve + Alchemy",resist:"Stamina + Fortitude",dur:"noc"})];

// ---- doplněno z tabulky „V5 Disciplines and another“ (30. 11. 2026) ----
const XT="V5 (doplněno z tabulky)",SPEC="1 Rouse + zvláštní cena (viz pravidla)";
RIT_OB.push(RT(3,"Fortezza Sindonica","Postavíš bariéru, kterou duchové nepřejdou. Hod se dělá, až se o to duch pokusí. Ceremonie spjatá s Hecatou.",XT,{pre:"Where the Veil Thins",cost:"3 Rouse"}),
 RT(3,"Knit the Veil","Zpevníš Závoj na místě – nedá se jím projít. Bez vyrušení vydrží tolik nocí, kolik máš Oblivion.",XT,{pre:"Where the Veil Thins"}));
RIT_BS.push(
 RT(1,"Aapilu Awakening","Přivoláš a spoutáš aapilu (démonického služebníka). Skutečný level určí Vypravěč.",XT),
 RT(1,"Beelzebeatit","Vyženeš z oblasti zvířata. Ovládaná nebo vedená zvířata to nezastaví.",XT),
 RT(1,"Blood Apocrypha","Ukryješ vzkaz do krve smrtelníka. Přečte ho první, kdo se napije – pokud je adresát nebo má A Taste for Blood.",XT),
 RT(1,"Blood to Water","Rozlitou krev proměníš v čistou vodu – zmizí všechny stopy krve.",XT),
 RT(1,"Coax the Garden","Probudíš rostliny, aby překážely nepřátelům – útočí na každého kromě tebe. (Bahari)",XT),
 RT(1,"Enrich the Blood","Krev smrtelníka bude výživnější. Na upíří vitae nefunguje.",XT,{cost:SPEC}),
 RT(1,"Herd Ward (Minor)","Ochráníš jednoho člověka před krmením cizích upírů. Hod se dělá, až se z něj někdo jiný napije.",XT),
 RT(1,"Shared Memory","Ostatní mohou sledovat cizí Memoriam a radit, ale nemůžou do něj zasahovat.",XT),
 RT(2,"Bloody Chrism","Přetvoříš člověka k obrazu archanděla Michaela.",XT),
 RT(2,"Calling the Aura's Remnants","Vyslýcháš vzpomínky mrtvého – jen do chvíle jeho smrti. (Chicago)",XT),
 RT(2,"Craftmaster","Ukradneš někomu dovednosti a specializace (nahradí tvé). Při totálním neúspěchu utrpíš Aggravated zranění.",XT),
 RT(2,"Elemental Grasp","Přikážeš živlu, aby cíl spoutal: Superficial zranění a cíl musí uspět v hodu, aby mohl jednat. +1 kostka, když je živel už aktivní.",XT,{pre:"Koldunic Sorcery"}),
 RT(2,"Enhance Dyscrasia","Ustálíš dyscrasii v krvi, aby se z ní dalo čerpat opakovaně (obvykle po Enrich the Blood). (Penny Dining Club)",XT),
 RT(2,"Le Sang de l'Amour","Milenci vědí, kde ten druhý je (Resolve + Awareness). Při totálním neúspěchu je to zmate.",XT),
 RT(2,"Shroud of Silence","Žádný zvuk neopustí místnost. Potřebuješ krev upíra, který má Obfuscate.",XT),
 RT(2,"Stolen Memory","Získáš přístup ke vzpomínkám svého stvořitele. U vzdálenějších předků obtížnost +2 za každou generaci.",XT),
 RT(2,"Tiamat Glistens","Sladíš se s místem moci a máš bonus k rituálům. Na jednom místě může být sladěný jen jeden sesilatel.",XT),
 RT(2,"Unseen Underground","Pod zemí jsi neviditelný, nejvýš hodinu. Končí výstupem na povrch nebo nepřátelskou akcí.",XT),
 RT(2,"Viscera Garden","Z mrtvol vyrostou rostliny. Upíra nenasytí; smrtelníci, kteří je snědí, jsou náchylnější k disciplínám.",XT),
 RT(2,"Web of Hunger","Kradeš krev všem pod zemí. Se zvláštní dýkou je to level 2, bez ní level 4.",XT,{pre:"zvláštní artefakt (dýka)"}),
 RT(3,"Bladed Hands","Ruce se ti promění v nože: lehká bodná zbraň do Brawl, +2. (Milwaukee)",XT,{cost:"2 Rouse"}),
 RT(3,"Blood Sigil","Uložíš zprávu do těla upíra. Přečte se Resolve + Occult nebo Sense the Unseen; odstraníš ji za Willpower a dotyk.",XT),
 RT(3,"Bloodless Feast","Posvětíš krev a ty, kdo ji pijí. Kdo jí vypije hodně, je zranitelnější vůči diablerii.",XT),
 RT(3,"Communal Vigor","Smečka získá Blood Potency jako kněz; kněz má +3 kostky k Dominate a Presence proti členům smečky. (Sabbat)",XT),
 RT(3,"Elemental Shelter","Splyneš s živlem (jako Earth Meld). Kolduni ohně musí předtím odolat Terror Frenzy.",XT,{pre:"Koldunic Sorcery"}),
 RT(3,"Gentle Mind","Zabráníš jinému upírovi propadnout Frenzy. Musíte sdílet krev; na sebe to nejde. (Chicago)",XT),
 RT(3,"Grim Chrysalis","Uzavřeš se do kukly a léčíš zranění.",XT),
 RT(3,"Haunted House","Lidé budou budovu považovat za strašidelnou – na 10 let. (Milwaukee)",XT,{cost:"3 Rouse"}),
 RT(3,"Herd Ward (Major)","Ochráníš celé stádo (Herd) před krmením cizích upírů.",XT),
 RT(3,"Illusion of Peaceful Death","Zakryješ příčinu smrti – ne vysátí; tělo musí mít aspoň polovinu krve. (Chicago)",XT),
 RT(3,"Illusion of Perfection","Změníš svou podobu podobně jako Mask of a Thousand Faces. (Milwaukee)",XT),
 RT(3,"Nepenthe","Smažeš Stains, ale hrozí závislost: dvě sezení po sobě = jedna Stain zůstane natrvalo.",XT),
 RT(3,"Sanguine Watcher","Vytvoříš zvířecího špeha, který plní přesné pokyny. (Milwaukee)",XT),
 RT(3,"Seeing with the Sky's Eyes","Zjistíš okolí cíle – jedna otázka za každý úspěch, při kritickém úspěchu víc.",XT),
 RT(3,"Seeking Tiamat","Najdeš furcae – uzly „krve země“.",XT),
 RT(3,"Soul of the Hemonculus","Vytvoříš živého služebníka odolného slunci. Nejde z něj nasytit, přeměnit ani spoutat poutem.",XT),
 RT(3,"Stone of the True Form","Hozený kámen ruší iluze a měnění podoby (hod Dexterity + Athletics, cíl odolává Resolve + Occult).",XT,{resist:"Resolve + Occult"}),
 RT(3,"Trespass","Vstoupíš do jakékoli stavby. Kdo tě zaznamená, může na tebe útočit.",XT),
 RT(3,"The Unseen Change","Vlkodlaci, kteří vstoupí do oblasti, jsou nuceni do vlčí podoby (proti jejich Willpower). (Chicago)",XT),
 RT(3,"Viral Haruspex","Z krve nakažených zjistíš fakta; napít se musíš do 24 hodin před rituálem. (Plague Oracle)",XT),
 RT(3,"Ward against Aapilum","Ochrana proti Baali a aapilu (běžná pravidla pro ochrany).",XT),
 RT(4,"Balm of Bathory","Uděláš někoho krásným – za cenu.",XT),
 RT(4,"Egregore Consultation","Půjčíš si dovednosti od nakažených; když je dovednost v oblasti běžná, až +2 kostky. (Plague Oracle)",XT),
 RT(4,"Feast of Ashes","Upír se může krmit jen popelem – Hunger mu klesne nejvýš na 3.",XT,{resist:"Resolve + Willpower"}),
 RT(4,"Guided Memory","Získáš vzpomínky a schopnosti dárce – může odemknout síly disciplín, Merits a jiné dary.",XT),
 RT(4,"Innocence of the Child's Heart","Skryješ diablerii a upírství před Scry the Soul. Jen se svolením Vypravěče (Nicolaiovo tajemství).",XT),
 RT(4,"Innocence's Veil","Skryješ stopy diablerie – nepozná je A Taste for Blood ani Scry the Soul.",XT,{cost:SPEC}),
 RT(4,"Invisible Chains of Binding","Cíl se nehne z místa hodinu za každý úspěch navíc, dokud řetěz nezničí.",XT),
 RT(4,"Land's Sustenance","Krmíš se utrpením oblasti. Jednou za sezení automaticky projdeš tolik Rouse checků, kolik byl rozdíl. Do konce příběhu.",XT),
 RT(4,"Protean Curse","Proměníš někoho v netopýra. Na sebe to nejde. (Chicago)",XT),
 RT(4,"Rending the Sweet Earth","Vytáhneš upíra ukrytého v zemi (Earth Meld) – obvykle se tím probudí. (Chicago)",XT),
 RT(4,"Riding the Earth's Veins","Teleportuješ se, ale nemáš kontrolu nad cílem. Jen jedním směrem, z místa sesílání.",XT),
 RT(4,"Warding Circle against Aapilum","Ochranný kruh proti Baali a aapilu.",XT),
 RT(5,"Antebrachia Ignium","Zapálíš si paže, aniž by tě oheň zranil – odolné jsou jen paže.",XT),
 RT(5,"Atrocity's Release","Zvrátíš účinky diablerie.",XT,{resist:"Resolve + Blood Sorcery"}),
 RT(5,"Dominion","Ve tvé doméně nikdo jiný nepoužije disciplíny; velikost určuje počet Rouse checků.",XT,{cost:"1+ Rouse"}),
 RT(5,"Eden's Bounty","Vysaješ krev v okruhu míle: smrtelníci mají do konce kapitoly −1 k fyzickým hodům a 1 Aggravated. (Bahari)",XT),
 RT(5,"Elemental Attack","Útočíš živlem a způsobuješ Aggravated zranění. +1 kostka, když je živel už aktivní.",XT,{pre:"Koldunic Sorcery"}),
 RT(5,"Fisher King","Zjišťuješ informace o kraji (Wits + Streetwise / Survival), jednu otázku navíc za sezení. Do konce příběhu.",XT),
 RT(5,"Reawakened Vigor","Po torporu obnovíš Blood Potency. Komukoli jinému způsobí Aggravated zranění.",XT,{cost:"5+ Rouse"}),
 RT(5,"Simulacrum Gate","Teleportuješ velký počet upírů. Známá je jediná taková brána.",XT,{cost:SPEC}),
 RT(5,"Transferring the Soul","Diablerizovaný upír převezme vládu nad tělem. Potřebuje upíra s Oblivion ●●●●● (nebo oboje na 5).",XT,{pre:"Oblivion 5"}));
const FMp=(o,pre)=>Object.assign(o,{pre});
RIT_TB.push(
 FMp(FM(3,"Chemically-Induced Flashback","Vložíš do Ashe vzpomínky (vyvinuli Ashfinders).",XT,{pool:"—"}),"Concoct Ashe · metoda Fixatio"),
 FM(3,"Martian Purity","Ohněm vypálíš z krve nemoc. Stojí 2 Aggravated zranění.",XT,{pool:"—"}),
 FM(3,"On-Demand Sunburn","Spálíš jiného upíra slunečním světlem (vyvinula Path of the Sun).",XT,{pool:"—"}),
 FM(3,"Troll the Pious","Věřícím lidem je v tvé blízkosti nepříjemně: −1 kostka; s True Faith −2 a halucinace.",XT,{pool:"—"}),
 FM(3,"Counterfeit Discipline ●●","Napodobíš sílu cizí disciplíny až do levelu 2.",XT,{pool:"jako napodobená síla"}),
 FMp(FM(4,"Discipline Channelling","Vložíš do Ashe disciplíny (vyvinuli Ashfinders).",XT,{pool:"—",cost:"zdarma"}),"Concoct Ashe · metoda Fixatio"),
 FMp(FM(4,"Juice Box","Umožní ostatním upírům užívat formule.",XT,{pool:"—"}),"krev Metuzaléma"),
 FM(4,"Red State","Cíl zapomene na své přečiny – vyprávění o nich mu nedává smysl.",XT,{pool:"—"}),
 FM(4,"Vitae MSG","Krev cíle je pro upíry lákavější (Ventrue s ní platí o 1 Willpower méně).",XT,{pool:"—"}),
 FM(4,"Counterfeit Discipline ●●●","Napodobíš sílu cizí disciplíny až do levelu 3.",XT,{pool:"jako napodobená síla"}),
 FM(5,"Da Bomb","Ze smrtelníka uděláš dálkově odpalitelnou bombu (funguje jen u smrtelníků).",XT,{pool:"—"}),
 FM(5,"Flowering Amaranth","Diablerií získáš disciplínu jako plnokrevný upír (nejde zvyšovat), bez snížení generace a se ztrátou 1 Humanity.",XT,{pool:"Resolve + Alchemy"}),
 FM(5,"Counterfeit Discipline ●●●●","Napodobíš sílu cizí disciplíny až do levelu 4.",XT,{pool:"jako napodobená síla"}));
(function(){const ob=SEED_DISC.find(d=>d.name==="Oblivion"),bs=SEED_DISC.find(d=>d.name==="Blood Sorcery");
  [[1,"Ashes to Ashes","Rozložíš mrtvolu v prach a popel."],[1,"Binding Fetter","Vycítíš předměty, ke kterým jsou připoutaní duchové."],[2,"Where the Veil Thins","Poznáš, kde je hranice mezi světem živých a mrtvých slabá."],[2,"Fatal Precognition","Uvidíš blížící se smrt cíle – a šanci ji odvrátit.","Auspex 2"],[3,"Shadow Servant","Vyšleš svůj stín jako špeha.","Auspex 1"],[4,"Necrotic Plague","Nákaza, která oběť rozkládá zevnitř."],[5,"Withering Spirit","Rozervání duše cíle – těžce poškodí jeho Willpower."]].forEach(([level,name,desc,req])=>ob.powers.push({level,name,desc,pool:"",req:req||""}));
  Object.assign(PMETA.Oblivion,PM({"Ashes to Ashes":"1 Rouse|Stamina + Oblivion|Stamina + Medicine / Fortitude|proměnlivé","Binding Fetter":"zdarma|Wits + Oblivion|—|scéna","Where the Veil Thins":"1 Rouse|Intelligence + Oblivion|—|tah","Fatal Precognition":"1 Rouse|Resolve + Oblivion|—|do naplnění","Shadow Servant":"1 Rouse|—|—|scéna","Necrotic Plague":"1 Rouse|Intelligence + Oblivion|Stamina + Medicine / Fortitude|proměnlivé","Withering Spirit":"2 Rouse + Stains|Resolve + Oblivion|Resolve + Occult / Fortitude|tah"}));
  bs.ritKind="Ritual";bs.ritPool="Intelligence + Blood Sorcery";bs.rituals=RIT_BS;ob.ritKind="Ceremony";ob.ritPool="Resolve + Oblivion";ob.rituals=RIT_OB;
  const tb=SEED_DISC.find(d=>d.name==="Thin-Blood Alchemy");tb.ritKind="Formula";tb.ritPool="—";tb.rituals=RIT_TB})();
SEED_DISC.forEach(applyDiscMeta);
// ---- ceny z tabulky: O = Rouse check, W = Willpower, H = lidská oběť (ne Humanity!), S = Stain, A = Aggravated, D = poškození (význam nejistý),
//      + = může být víc, (X) = jen někdy, " / " = varianty, " - " = rozpětí, – = zdarma
const COST_N={O:"Rouse",W:"Willpower",H:"lidská oběť",S:"Stain",A:"Aggravated",D:"poškození"};
const costWord=(ch,k)=>ch==="H"?`${k} ${k===1?"lidská oběť":k<5?"lidské oběti":"lidských obětí"}`:`${k} ${COST_N[ch]}`;
function xlCost(code){const one=t=>{t=t.trim();if(!t||/^[–-]$/.test(t))return "zdarma";const plus=/\+$/.test(t);t=t.replace(/\+$/,"");
    const opt=(t.match(/\(([^)]*)\)/g)||[]).join("").replace(/[()]/g,""),main=t.replace(/\([^)]*\)/g,"");
    const cnt=s=>{const o=[];for(const ch of s){if(!COST_N[ch])continue;const e=o.find(x=>x[0]===ch);if(e)e[1]++;else o.push([ch,1])}return o};
    const cm=cnt(main);let out=cm.map(([ch,k])=>costWord(ch,k)).join(" + ")||"zdarma";if(plus)out+=" (i víc)";if(cm.some(x=>x[0]==="H"))out+=" – Stains podle zásad kroniky";
    const op=cnt(opt).map(([ch,k])=>"+"+costWord(ch,k)).join(" ");if(op)out+=` (${op} podle situace)`;return out};
  const rg=code.split(/\s+-\s+/);if(rg.length===2&&/^O+$/.test(rg[0].trim())&&/^O+$/.test(rg[1].trim()))return `${rg[0].trim().length}–${rg[1].trim().length} Rouse`;
  return code.split(/\s*\/\s*/).map(one).join(" / ")}
const COST_XL={"Animalism": {"Bond Famulus": "OOO", "Animal Messenger": "O+", "Feral Whispers": "O / –", "Subsume the Spirit": "O / –", "Sway the Flock": "O+", "Animal Dominion": "OO"}, "Auspex": {"Panacea": "O / OW+", "Premonition": "O / –", "Possession": "OO", "Telepathy": "O / OW", "Unburdening the Bestial Soul": "OOS"}, "Celerity": {"Unseen Strike": "OO"}, "Dominate": {"Tabula Rasa": "OOS+"}, "Fortitude": {"Enduring Beasts": "O / –", "Invigorating Vitae": "O+", "Calloused Soul": "SS(S)", "Seal the Beast's Maw": "OO", "Valeren": "O / OD+", "Flesh of Marble": "OO"}, "Obfuscate": {"Mental Maze": "O / OOO"}, "Oblivion": {"Profane the Sanctified": "O(S)", "Umbrous Clutch": "OS", "The Darkness Within": "OO", "Skuld Fulfilled": "OO", "Tenebrous Avatar": "OO", "Withering Spirit": "OO(S)", "Fortezza Sindonica": "OOO", "Harrowhaunt": "OHH+", "Shambling Hordes": "OH", "Befoul Vessel": "OH", "Bind the Spirit": "OH", "Split the Veil": "OH", "Ex Nihilo": "OOOW", "Lazarene Blessing": "OH", "Pit of Contemplation": "OH"}, "Potence": {"Earthshock": "OO"}, "Presence": {"Magnum Opus": "O+", "Majesty": "OO"}, "Protean": {"Squirm": "– / O", "The Heart of Darkness": "AA / OO", "Mist Form": "O - OOO", "One with the Land": "OO", "Swarm": "OO", "The Unfettered Heart": "– / O"}, "Blood Sorcery": {"Corrosive Vitae": "O+", "Koldunic Sorcery": "OA+", "Scorpion's Touch": "O+", "Blood Aegis": "O+", "Fulminating Vitae": "OO", "Baal's Caress": "O+", "Cauldron of Blood": "OS", "Reclamation of Vitae": "S+", "Enrich the Blood": "OS", "Calix Secretus": "O+", "Eyes of Babel": "S", "Warding Circle Against Ghouls": "OOO", "Bladed Hands": "OO", "Dagon's Call": "O - OOO", "Haunted House": "OOO", "One with the Blade": "O+", "Sleep of Judas": "(Unknown)", "Warding Circle Against Spirits": "OOO", "Innocence's Veil": "OH", "Warding Circle Against Lupines": "OOO", "Escape to True Sanctuary": "OOOOOOOOOOOO (12)", "Heart of Stone": "OA", "Reawakened Vigor": "OOOOO+", "Shaft of Belated Dissolution": "OO", "Simulacrum Gate": "OH+", "Warding Circle Against Cainites": "OOO"}, "Thin-Blood Alchemy": {"Toxic Personality": "O / OO"}};
SEED_DISC.forEach(d=>{const m=COST_XL[d.name];if(!m)return;[...(d.powers||[]),...(d.rituals||[])].forEach(x=>{const k=m[x.name];if(k&&/[OWHSAD–]/.test(k.replace(/\([^)]*\)/g,"")))x.cost=xlCost(k)})});


// ---- klany: bane, alternativní bane (Players Guide), compulsion ----
const C=(name,source,disciplines,bane,vbane,comp)=>({name,source,disciplines,bane:{n:bane[0],t:bane[1]},vbane:vbane?{n:vbane[0],t:vbane[1]}:null,comp:comp?{n:comp[0],t:comp[1]}:null,desc:""});
const SEED_CLANS=[
C("Banu Haqim","V5","Blood Sorcery, Celerity, Obfuscate",["Blood Addiction","Když se nakrmí krví jiného upíra, musí odolat hladové zuřivosti, jinak se jí opije – a hrozí diablerie."],["Noxious Blood","Jejich krev je pro smrtelníky jed (těžká zranění); upírům neublíží, dokud ji nepijí opakovaně."],["Judgement","Musí potrestat toho, kdo jedná proti jejich Convictions, jinak −3 kostky."]),
C("Brujah","V5","Celerity, Potence, Presence",["Violent Temper","Snáz propadnou zuřivosti: proti Fury Frenzy hází o Bane Severity kostek méně."],["Violence","Při Messy Critical v nebojovém hodu zraní toho, s kým jednají."],["Rebellion","Musí se postavit autoritě nebo očekávání, jinak −2 kostky."]),
C("Gangrel","V5","Animalism, Fortitude, Protean",["Bestial Features","Po zuřivosti získají zvířecí rysy, které na noc sníží atributy."],["Survival Instincts","Proti strachové zuřivosti hází o Bane Severity kostek méně."],["Feral Impulses","Na scénu regredují ke zvířeti: −3 k Manipulation a Intelligence, mluví jednotlivými slovy."]),
C("Hecata","V5","Auspex, Fortitude, Oblivion",["Painful Kiss","Jejich kousnutí bolí místo slasti – oběti se brání a utíkají."],["Decay","Vezmou si Flaws navíc (Retainers, Haven, Resources) a tato zázemí je stojí víc XP."],["Morbidity","Musí něco posunout ze života do smrti nebo zpět, jinak −2 kostky."]),
C("Lasombra","V5","Dominate, Oblivion, Potence",["Distorted Image","V zrcadlech a na záznamech jsou zkreslení, technika s nimi zlobí."],["Callousness","Hody Remorse mají o Bane Severity kostek méně."],["Ruthlessness","Po neúspěchu mají −2 kostky, dokud tu akci nezvládnou."]),
C("Malkavian","V5","Auspex, Dominate, Obfuscate",["Fractured Perspective","Trpí duševní poruchou; při Bestial Failure nebo Compulsion mají postih podle Bane Severity."],null,["Delusion","Vnímají souvislosti, které nejsou: postih k vnímání a sociálním hodům."]),
C("The Ministry","V5","Obfuscate, Presence, Protean",["Abhors the Light","Na přímém světle mají postih k hodům a slunce je pálí víc."],["Cold-Blooded","Blush of Life zvládnou jen po čerstvém krmení a stojí víc Rouse checks."],["Transgression","Musí svádět sebe či druhé k porušení zásad, jinak −2 kostky."]),
C("Nosferatu","V5","Animalism, Obfuscate, Potence",["Repulsiveness","Musí mít Flaw Repulsive a převleky jim jdou hůř."],["Infestation","Jejich úkryt se hemží havětí, která ruší soustředění i sociální akce."],["Cryptophilia","Musí získat tajemství, jinak −2 kostky."]),
C("Ravnos","V5","Animalism, Obfuscate, Presence",["Doomed","Když přespí na stejném místě dvakrát za týden, hrozí jim těžká zranění."],["Unbirth Name","Kdo zná a použije jejich jméno, lépe odolá jejich mocem."],["Tempting Fate","Musí zvolit nejriskantnější řešení, jinak −2 kostky."]),
C("Salubri","V5","Auspex, Dominate, Fortitude",["Hunted","Jejich krev je pro jiné upíry neodolatelná a třetí oko při disciplínách krvácí."],["Asceticism","Při nízkém Hunger mají postih k disciplínám."],["Affective Empathy","Musí pomoci tomu, s kým soucítí, jinak −2 kostky."]),
C("Toreador","V5","Auspex, Celerity, Presence",["Aesthetic Fixation","V ošklivém prostředí mají postih k disciplínám."],["Agonizing Empathy","Když při krmení těžce zraní smrtelníka, cítí bolest a zraní se taky."],["Obsession","Zahledí se do jedné krásné věci a jinde mají −2 kostky."]),
C("Tremere","V5","Auspex, Blood Sorcery, Dominate",["Deficient Blood","Nemohou spoutat jiné upíry krvavým poutem; smrtelníky jen obtížně."],["Stolen Blood","Blood Surge je stojí víc Rouse checks a hrozí jim Hunger 5."],["Perfectionism","Uspokojí je jen výjimečný výsledek, jinak −2 kostky."]),
C("Tzimisce","V5","Animalism, Dominate, Protean",["Grounded","Musí spát obklopeni svým zvoleným územím či věcí, jinak ztratí Willpower."],["Cursed Courtesy","Vstup do cizího obydlí bez pozvání je stojí Willpower a oslabí je."],["Covetousness","Musí něco ve scéně získat do vlastnictví, jinak −2 kostky."]),
C("Ventrue","V5","Dominate, Fortitude, Presence",["Rarefied Tastes","Pijí jen jeden druh krve, jinou vyzvrací, pokud neutratí Willpower."],["Hierarchy","Proti upírům nižší generace mají postih k disciplínám a těžko je napadnou."],["Arrogance","Musí si vynutit poslušnost, jinak −2 kostky."]),
C("Caitiff","V5","libovolné",["Bez klanu","Nemají klanové prokletí, ale ostatní jimi pohrdají a disciplíny se učí za jinou cenu."],null,null),
C("Thin-blood","V5","Thin-Blood Alchemy",["Řídká krev","Napůl smrtelní; mají vlastní pravidla, Merits a Flaws pro řídkokrevné."],null,null),
C("Kiasyd","V20","Dominate, Mytherceria, Obtenebration",["Cold Iron","Studené železo jim působí těžká zranění."],null,null),
C("Gargoyles","V20","Fortitude, Potence, Visceratika",["Bred for Servitude","Snadno podléhají ovládnutí mysli."],null,null),
C("Samedi","V20","Fortitude, Obfuscate, Thanatosis",["Rotting Flesh","Jejich tělo je viditelně v rozkladu."],null,null),
C("Daughters of Cacophony","V20","Fortitude, Melpominee, Presence",["The Music","Neustále slyší hudbu, což ztěžuje soustředění."],null,null),
C("Baali","V20","Daimoinon, Obfuscate, Presence",["Holy Aversion","Posvátné symboly je odpuzují a pálí."],null,null),
C("True Brujah","V20","Potence, Presence, Temporis",["Emotionless","Necítí emoce jako ostatní: postih k Empatii a Remorse."],null,["Detachment","Ztratí zájem o všechno kromě jednoho cíle."]),
C("Ahrimanes","V20","Animalism, Presence, Spiritus",["Spirit Bound","Duchové je sledují a ruší, v posvátných místech slábnou."],null,null),
C("Lhiannan","V20","Animalism, Ogham, Presence",["Pagan Blood","Vypadají nelidsky a mimo své území těžko loví."],null,null),
C("Blood Brothers","V20","Celerity, Fortitude, Sanguinus",["Shared Body","Bez svých bratrů slábnou a nemohou se rozmnožovat Objetím."],null,null),
C("Nagaraja","V20","Auspex, Dominate, Necromancy",["Flesh Eaters","K nasycení potřebují i lidské maso, nejen krev."],null,null),
C("Akunanse","V20","Abombwe, Animalism, Fortitude",["Bestial Mark","Nesou zvířecí rysy, které nelze skrýt."],null,null)];

// ---- merits / backgrounds / flaws ----
const R=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const MR=(name,cz,kind,group,dots,desc,o={})=>({name,cz,kind,group,dots:Array.isArray(dots)?dots:[dots],desc,lv:o.lv||{},excl:o.excl||[],upg:o.upg||[],req:o.req||"",reqClan:o.reqClan||"",multi:!!o.multi,tb:!!o.tb,source:o.src||"V5"});
const SEED_MERITS=[
// Backgrounds
MR("Allies","Spojenci","background","Allies",R(1,5),"Smrtelníci, kteří ti pomáhají.",{multi:1,lv:{1:"Jeden běžný člověk, pomůže občas.",2:"Schopný člověk nebo malá skupina.",3:"Spolehlivá skupina nebo vlivná osoba.",4:"Silná skupina, která pro tebe hodně riskuje.",5:"Mocní a oddaní spojenci."}}),
MR("Enemy","Nepřítel","flaw","Allies",R(1,5),"Smrtelník nebo skupina, která ti jde po krku.",{multi:1,lv:{1:"Otravný protivník.",2:"Nebezpečný nepřítel.",3:"Vlivný nepřítel se zdroji.",4:"Organizace, která tě aktivně loví.",5:"Mocný nepřítel, který tě chce zničit."}}),
MR("Contacts","Kontakty","background","Contacts",R(1,3),"Lidé, kteří ti dodají informace nebo zboží.",{multi:1,lv:{1:"Jeden kontakt v jednom prostředí.",2:"Několik kontaktů nebo jeden dobře postavený.",3:"Síť kontaktů s dobrým dosahem."}}),
MR("Fame","Sláva","background","Fame",R(1,5),"Veřejná známost mezi smrtelníky nebo upíry.",{excl:[],lv:{1:"Znají tě v jedné subkultuře.",2:"Místní celebrita.",3:"Známý v celé zemi.",4:"Mezinárodní hvězda.",5:"Ikona, kterou zná každý."}}),
MR("Infamy","Neblahá pověst","flaw","Fame",R(1,5),"Lidé o tobě vědí něco hrozného."),
MR("Dark Secret","Temné tajemství","flaw","Fame",[1,2],"Tajemství, které zná pár odhodlaných nepřátel.",{multi:1,lv:{1:"Trapné nebo nebezpečné, ale přežiješ to.",2:"Kdyby se provalilo, hrozí ti vážné následky."}}),
MR("Influencer","Influencer","background","Fame",1,"Jednou za příběh máš Influence rovné Fame − 1 u své fanouškovské skupiny.",{req:"Fame 2"}),
MR("Influence","Vliv","background","Influence",R(1,5),"Vliv na smrtelnou komunitu, úřad nebo oblast.",{multi:1,lv:{1:"Drobný vliv v malé skupině.",2:"Vliv na městskou čtvrť nebo menší instituci.",3:"Vliv na celé město v jedné oblasti.",4:"Silný vliv na velkou instituci.",5:"Ovládáš oblast ve velkém."}}),
MR("Disliked","Neoblíbený","flaw","Influence",1,"−1 kostka k sociálním hodům se skupinami mimo tvé věrné.",{excl:["Despised"]}),
MR("Despised","Opovrhovaný","flaw","Influence",2,"Jedna skupina nebo oblast aktivně maří tvé plány.",{excl:["Disliked"],upg:["Disliked"]}),
MR("Haven","Úkryt","background","Haven",R(1,3),"Bezpečné místo na denní spánek.",{excl:["No Haven"],lv:{1:"Malý byt nebo sklep, základní soukromí.",2:"Dobře zabezpečený byt nebo dům.",3:"Rozlehlé, skryté a dobře chráněné sídlo."}}),
MR("No Haven","Bez úkrytu","flaw","Haven",1,"Nemáš stálý úkryt; každou noc musíš hledat, kde přečkáš den.",{excl:["Haven","Hidden Armory","Cell","Watchmen","Laboratory","Library","Location","Luxury","Postern","Security System","Surgery","Warding"]}),
MR("Creepy","Strašidelný úkryt","flaw","Haven",1,"−2 kostky k sociálním hodům se smrtelníky v úkrytu.",{req:"Haven"}),
MR("Haunted","Straší tam","flaw","Haven",R(1,3),"Ve tvém úkrytu se projevuje něco nadpřirozeného.",{req:"Haven"}),
MR("Compromised","Prozrazený úkryt","flaw","Haven",2,"Úkryt je na seznamu sledovaných, možná už byl prohledán.",{req:"Haven"}),
MR("Shared","Sdílený úkryt","flaw","Haven",[1,2],"Úkryt ti nepatří celý – dělíš se s jiným upírem.",{req:"Haven"}),
MR("Hidden Armory","Skrytá zbrojnice","background","Haven",R(1,5),"Za každou tečku jedna pistole a jedna dlouhá zbraň.",{req:"Haven"}),
MR("Cell","Cela","background","Haven",R(1,3),"Místo pro vězně.",{req:"Haven 2"}),
MR("Watchmen","Strážci","background","Haven",R(1,3),"Za tečku 4 běžní a 1 schopný strážce.",{req:"Haven"}),
MR("Laboratory","Laboratoř","background","Haven",R(1,3),"Kostky navíc k jedné specializaci Science nebo Technology.",{req:"Haven 2"}),
MR("Library","Knihovna","background","Haven",R(1,3),"Kostky navíc k jedné specializaci Academics, Investigation nebo Occult.",{req:"Haven"}),
MR("Location","Poloha","background","Haven",1,"+2 kostky k hodům, kde pomůže poloha úkrytu.",{req:"Haven"}),
MR("Luxury","Luxus","background","Haven",1,"+2 kostky k sociálním hodům se smrtelníky v úkrytu.",{req:"Haven"}),
MR("Postern","Zadní vchod","background","Haven",R(1,3),"+1 kostka za tečku k úniku ze sledování u úkrytu.",{req:"Haven"}),
MR("Security System","Zabezpečení","background","Haven",R(1,3),"+1 kostka za tečku proti nezvaným hostům.",{req:"Haven"}),
MR("Surgery","Ordinace","background","Haven",1,"+2 kostky k lékařským hodům v úkrytu.",{req:"Haven"}),
MR("Warding","Ochranné znaky","background","Haven",R(1,3),"+1 kostka za tečku proti nadpřirozenému sledování.",{req:"Haven"}),
MR("Herd","Stádo","background","Herd",R(1,5),"Ochotní dárci krve. Každý týden nasytíš Hunger rovný tečkám bez hodu.",{excl:["Obvious Predator"],lv:{1:"Pár ochotných dárců.",2:"Malá skupina.",3:"Spolehlivá skupina, často i specifické Resonance.",4:"Velká skupina.",5:"Celý kult nebo komunita."}}),
MR("Obvious Predator","Zjevný predátor","flaw","Herd",2,"−2 kostky k lovu (mimo stopování a zabíjení), lidé se tě bojí. Nemůžeš mít Herd.",{excl:["Herd"]}),
MR("Mask","Krycí identita","background","Mask",[1,2],"Falešná identita s doklady.",{excl:["Known Corpse","Known Blankbody"],lv:{1:"Základní doklady, které obstojí při běžné kontrole.",2:"Kompletní identita se záznamy, prověrka ji nerozbije."}}),
MR("Known Corpse","Známá mrtvola","flaw","Mask",1,"Lidé vědí, že jsi nedávno zemřel.",{excl:["Mask"]}),
MR("Known Blankbody","Známý v databázích","flaw","Mask",2,"Tvé jméno je v databázích agentur, Inkvizice tě pozná.",{excl:["Mask","Known Corpse"],upg:["Known Corpse"]}),
MR("Zeroed","Vymazaný","background","Mask",1,"Tvé staré já zmizelo ze všech záznamů.",{req:"Mask 2"}),
MR("Cobbler","Švec","background","Mask",1,"Umíš vyrobit krycí identitu i pro jiné.",{req:"Mask 2"}),
MR("Mawla","Mentor","background","Mawla",R(1,5),"Starší upír, který ti radí a kryje tě.",{multi:1,lv:{1:"Upír s malým vlivem.",2:"Uznávaný upír.",3:"Vlivný člen sekty.",4:"Významná postava města.",5:"Princ, Baron nebo podobná mocnost."}}),
MR("Adversary","Úhlavní nepřítel","flaw","Mawla",R(1,5),"Upír, který tě chce zničit.",{multi:1}),
MR("Secret Master","Tajný pán","flaw","Mawla",1,"Mentor ti zadává úkoly, které musíš splnit potichu.",{req:"Mawla"}),
MR("Shameful Childe","Zapřený potomek","flaw","Mawla",1,"Přeměnil jsi někoho a opustil ho."),
MR("Resources","Prostředky","background","Resources",R(1,5),"Peníze a majetek.",{excl:["Destitute"],lv:{1:"Skromný příjem, malý byt.",2:"Střední třída, auto, úspory.",3:"Zámožný – velký dům, investice.",4:"Bohatý – několik nemovitostí.",5:"Velmi bohatý."}}),
MR("Destitute","Na mizině","flaw","Resources",1,"Nemáš žádné peníze ani majetek.",{excl:["Resources"]}),
MR("Retainers","Služebníci","background","Retainers",R(1,3),"Věrní pomocníci – smrtelníci nebo ghúlové.",{multi:1,lv:{1:"Jeden běžný pomocník.",2:"Schopný pomocník nebo ghúl.",3:"Velmi schopný ghúl nebo malá skupina."}}),
MR("Stalkers","Pronásledovatelé","flaw","Retainers",1,"Někdo se na tebe nezdravě upnul a nejde se ho zbavit."),
MR("Status","Postavení","background","Status",R(1,5),"Postavení v upíří sektě.",{multi:1,lv:{1:"Známý a přijatý.",2:"Respektovaný.",3:"Vlivný, máš úřad.",4:"Mocný.",5:"Jeden z vládců města."}}),
MR("Suspect","Podezřelý","flaw","Status",1,"Sekta ti nevěří.",{excl:["Shunned"]}),
MR("Shunned","Vyobcovaný","flaw","Status",2,"Sekta tebou pohrdá.",{excl:["Suspect"],upg:["Suspect"]}),
MR("Domain","Doména","background","Status",R(1,5),"Území, kde smíš lovit a které spravuješ.",{lv:{1:"Pár ulic.",2:"Čtvrť.",3:"Velká část města.",4:"Celá městská část.",5:"Polovina města."}}),
// Merits & Flaws
MR("Linguistics","Jazyky","merit","Linguistics",R(1,5),"Každá tečka = jeden jazyk navíc, kterým mluvíš plynně."),
MR("Illiterate","Negramotný","flaw","Linguistics",2,"Neumíš číst ani psát. Science a Academics max 1."),
MR("Beautiful","Krásný","merit","Looks",2,"+1 kostka k sociálním hodům, kde pomůže vzhled.",{excl:["Stunning","Ugly","Repulsive"]}),
MR("Stunning","Oslnivý","merit","Looks",4,"+2 kostky k sociálním hodům, kde pomůže vzhled.",{excl:["Beautiful","Ugly","Repulsive"],upg:["Beautiful"]}),
MR("Ugly","Ošklivý","flaw","Looks",1,"−1 kostka k sociálním hodům, kde vadí vzhled.",{excl:["Beautiful","Stunning","Repulsive"]}),
MR("Repulsive","Odpudivý","flaw","Looks",2,"−2 kostky k sociálním hodům, kde vadí vzhled.",{excl:["Beautiful","Stunning","Ugly"],upg:["Ugly"]}),
MR("Famous Face","Známá tvář","merit","Looks",1,"Vypadáš jako celebrita: +2 kostky, kde to pomůže, −2 když se chceš ztratit v davu."),
MR("Ingénue","Nevinný vzhled","merit","Looks",1,"+2 kostky, když chceš odvrátit podezření."),
MR("Remarkable Feature","Výrazný rys","merit","Looks",1,"+2 kostky při prvním setkání s cizími, −1 k převlekům."),
MR("Up All Night","Čilý","merit","Looks",[2,4],"Pro Blush of Life, jídlo, pití a sex se tvá Humanity počítá výš.",{excl:["Unblinking Visage","Corpse Flesh"],lv:{2:"Humanity +1 pro tyto účely.",4:"Humanity +2 pro tyto účely."}}),
MR("Unblinking Visage","Mrtvá tvář","flaw","Looks",2,"Pro Blush of Life, jídlo a sex se tvá Humanity počítá o 2 níž.",{excl:["Up All Night"]}),
MR("Stench","Zápach","flaw","Looks",1,"−1 ke svádění, −2 k plížení, pokud nejsi po větru."),
MR("Transparent","Průhledný","flaw","Looks",1,"Neumíš lhát: −1 k Subterfuge a nesmíš mít tečky v Subterfuge."),
MR("High Functioning Addict","Funkční závislák","merit","Substance Use",1,"+1 kostka k jedné kategorii hodů, když tvá poslední krev obsahovala tvou drogu.",{excl:["Hopeless Addiction"]}),
MR("Addiction","Závislost","flaw","Substance Use",1,"−1 kostka ke všemu, pokud tvá poslední krev neobsahovala drogu.",{excl:["Hopeless Addiction"]}),
MR("Hopeless Addiction","Beznadějná závislost","flaw","Substance Use",2,"Jako Addiction, ale −2 kostky.",{excl:["Addiction","High Functioning Addict"],upg:["Addiction"]}),
MR("Bond Resistance","Odolnost proti poutu","merit","Bonding",R(1,3),"+1 kostka za tečku k odolání krvavému poutu.",{excl:["Unbondable","Bondslave","Bond Junkie"]}),
MR("Short Bond","Krátké pouto","merit","Bonding",2,"Pouta na tobě slábnou rychleji.",{excl:["Long Bond","Unbondable"]}),
MR("Unbondable","Nespoutatelný","merit","Bonding",5,"Nelze tě spoutat krvavým poutem.",{excl:["Bond Resistance","Short Bond","Bondslave","Bond Junkie","Long Bond"],upg:["Bond Resistance"]}),
MR("Bonds of Fealty","Pouta věrnosti","merit","Bonding",3,"Na spoutané nepotřebuješ k Dominate oční kontakt.",{req:"Dominate"}),
MR("Bond Junkie","Závislý na poutu","flaw","Bonding",1,"−1 kostka, když jednáš proti poutu.",{excl:["Unbondable","Bond Resistance"]}),
MR("Long Bond","Dlouhé pouto","flaw","Bonding",1,"Pouta slábnou jen pomalu.",{excl:["Short Bond","Unbondable"]}),
MR("Bondslave","Otrok pouta","flaw","Bonding",2,"Pouto vznikne už po jednom napití.",{excl:["Unbondable","Bond Resistance"]}),
MR("Bloodhound","Krvavý čich","merit","Feeding",1,"Vycítíš Resonance krve bez ochutnání."),
MR("Iron Gullet","Železný žaludek","merit","Feeding",3,"Můžeš pít zkaženou nebo konzervovanou krev."),
MR("Vessel Recognition","Poznáš dárce","merit","Feeding",1,"Poznáš, že se z člověka nedávno někdo krmil."),
MR("Prey Exclusion","Vyloučená kořist","flaw","Feeding",[1,2],"Nekrmíš se na určité skupině; když ano, dostaneš Stains.",{multi:1,lv:{1:"Úzká skupina (např. bezdomovci, děti, kněží).",2:"Široká skupina (např. všichni smrtelníci)."}}),
MR("Methuselah's Thirst","Žízeň Matuzaléma","flaw","Feeding",1,"Hunger 0 dosáhneš jen nadpřirozenou krví."),
MR("Farmer","Farmář","flaw","Feeding",2,"Krmení na lidech tě stojí 2 Willpower. Ne pro Ventrue.",{excl:["Organovore"]}),
MR("Organovore","Požírač orgánů","flaw","Feeding",2,"Hunger utišíš jen lidským masem a orgány.",{excl:["Farmer"]}),
MR("Vein Tapper","Tajný pijan","flaw","Feeding",1,"Krmíš se raději na nevědomých, omámených či spících."),
MR("Sloppy Feeder","Neopatrný","flaw","Feeding",2,"Tvé krmení zanechává poznatelný vzor."),
MR("Eat Food","Jí jídlo","merit","Mythic",2,"Můžeš jíst (bez živin), před spánkem to musíš vyzvracet."),
MR("Cold Dead Hunger","Chladný hlad","merit","Mythic",3,"+2 kostky k odolání hladové zuřivosti."),
MR("Luck of the Devil","Ďáblovo štěstí","merit","Mythic",4,"Jednou za sezení přesměruješ neštěstí na někoho blízkého."),
MR("Persistent Blush","Trvalý ruměnec","merit","Mythic",3,"Blush of Life ti vydrží týden.",{excl:["Corpse Flesh"]}),
MR("Folkloric Bane","Folklorní slabost","flaw","Mythic",1,"Určitý předmět (česnek, stříbro…) ti působí těžká zranění.",{multi:1}),
MR("Folkloric Block","Folklorní zábrana","flaw","Mythic",1,"Před určitou věcí musíš ustoupit nebo utratit Willpower.",{multi:1}),
MR("Stigmata","Stigmata","flaw","Mythic",1,"Při Hunger 4 krvácíš z rukou, nohou a čela."),
MR("Stake Bait","Kůl je konec","flaw","Mythic",2,"Probodnutí kůlem tě rovnou zabije."),
MR("Starving Decay","Hladový rozklad","flaw","Mythic",2,"Při Hunger 3+ tělo chátrá: −2 k fyzickým hodům a riziko Maškarády."),
MR("Twice Cursed","Dvakrát prokletý","flaw","Mythic",2,"Máš i alternativní Bane svého klanu."),
MR("Corpse Flesh","Mrtvé maso","flaw","Mythic",2,"Nemůžeš použít Blush of Life.",{excl:["Persistent Blush","Up All Night"]}),
MR("Land Locked","Vázaný k zemi","flaw","Mythic",1,"Na loď nebo do letadla nastoupíš jen po hodu na strach."),
MR("Tempered Will","Zocelená vůle","merit","Other",3,"Vycítíš Dominate a Presence a jednou za sezení +2 k odporu. Jen bez Dominate a Presence.",{req:"!Dominate,!Presence"}),
MR("Side Hustler","Kšeftař","merit","Other",2,"Jednou za sezení se chováš, jako bys měl Resources, Contacts nebo Influence 2."),
MR("Check the Trunk","Plný kufr","merit","Other",1,"Máš po ruce zbraně a nástroje do hodnoty Resources 2."),
MR("Untouchable","Nedotknutelný","merit","Other",5,"Jednou za příběh unikneš oficiálnímu trestu."),
MR("Prestation Debts","Dlužník","flaw","Other",1,"Dlužíš laskavosti; věřitel má proti tobě +1 kostku."),
MR("Weak-Willed","Slabá vůle","flaw","Other",2,"Nemůžeš se aktivně bránit ovlivnění."),
MR("Knowledge Hungry","Hlad po vědění","flaw","Other",1,"Když narazíš na své téma, musíš ho studovat."),
MR("Custodian of History","Strážce dějin","merit","Archaic",1,"+1 ke znalostem jednoho období. Jen pro Ancilla a starší."),
MR("Living in the Past","Žije minulostí","flaw","Archaic",1,"Některé tvé Convictions jsou zastaralé."),
MR("Archaic","Archaický","flaw","Archaic",2,"Neumíš s počítači ani mobilem, Technology je vždy 0."),
// Caitiff
MR("Favored Blood","Požehnaná krev","merit","Caitiff",4,"Můžeš se učit libovolné disciplíny bez ochutnání krve.",{reqClan:"Caitiff",excl:["Muddled Blood"]}),
MR("Muddled Blood","Zakalená krev","flaw","Caitiff",1,"Disciplínu se naučíš jen po napití od někoho, kdo ji má.",{reqClan:"Caitiff",excl:["Favored Blood"]}),
MR("Mark of Caine","Kainovo znamení","merit","Caitiff",2,"+2 k zastrašení upírů věřících v Kaina.",{reqClan:"Caitiff"}),
MR("Clan Curse","Klanová kletba","flaw","Caitiff",2,"Máš Bane jednoho klanu na poloviční síle.",{reqClan:"Caitiff"}),
// Thin-blood (počítají se zvlášť, 1:1)
MR("Day Drinker","Denní pijan","merit","Thin-blood",1,"Slunce ti sebere polovinu Health a schopnosti, ale nezabije tě.",{reqClan:"Thin-blood",tb:1}),
MR("Discipline Affinity","Spřízněnost s disciplínou","merit","Thin-blood",1,"Získáš 1 tečku jedné disciplíny.",{reqClan:"Thin-blood",tb:1}),
MR("Lifelike","Jako živý","merit","Thin-blood",1,"Máš tep, můžeš jíst a lékař nic nepozná.",{reqClan:"Thin-blood",tb:1,excl:["Dead Flesh"]}),
MR("Dead Flesh","Mrtvé tělo","flaw","Thin-blood",1,"Lékaři zjistí, že jsi mrtvý; −1 k sociálním hodům se smrtelníky.",{reqClan:"Thin-blood",tb:1,excl:["Lifelike"]}),
MR("Vampiric Resilience","Upíří odolnost","merit","Thin-blood",1,"Zranění snášíš jako plnokrevný upír.",{reqClan:"Thin-blood",tb:1,excl:["Mortal Frailty"]}),
MR("Mortal Frailty","Smrtelná křehkost","flaw","Thin-blood",1,"Hojíš se jako smrtelník.",{reqClan:"Thin-blood",tb:1,excl:["Vampiric Resilience"]}),
MR("Thin-blood Alchemist","Alchymista","merit","Thin-blood",1,"1 tečka Thin-Blood Alchemy a jedna formule.",{reqClan:"Thin-blood",tb:1}),
MR("Baby Teeth","Mléčné zuby","flaw","Thin-blood",1,"Nemáš pořádné tesáky.",{reqClan:"Thin-blood",tb:1}),
MR("Bestial Temper","Zvířecí povaha","flaw","Thin-blood",1,"Propadáš zuřivosti jako plnokrevní upíři.",{reqClan:"Thin-blood",tb:1}),
MR("Vitae Dependency","Závislost na vitae","flaw","Thin-blood",1,"Každý týden musíš pít upíří krev, jinak ztratíš schopnosti.",{reqClan:"Thin-blood",tb:1}),
// Homebrew
MR("Local Legend","Místní legenda","merit","Homebrew",1,"V jedné čtvrti tě znají štamgasti a pomůžou ti: +2 kostky k získání pomoci tam.",{src:"Homebrew"}),
MR("Old Town Memory","Paměť města","merit","Homebrew",[1,2],"Znáš dějiny a skrýše svého města.",{src:"Homebrew",lv:{1:"+1 kostka k orientaci a místní historii.",2:"+2 kostky a jednou za příběh si vzpomeneš na tajný průchod."}}),
MR("Restless Sleeper","Neklidný spánek","flaw","Homebrew",1,"Budíš se později než ostatní; první scénu noci máš −1 kostku.",{src:"Homebrew"}),
MR("Marked by the Prince","Poznamenaný princem","flaw","Homebrew",2,"Princ tě drží v hrsti – dlužíš mu velkou laskavost, kterou může kdykoli vybrat.",{src:"Homebrew"})];

// ---- typy predátorů ----
// disc: názvy nebo [název, "Klan/Klan"]; specs: [klíč dovednosti, text]; gain: sloty – pole možností {n,k,v,note} nebo {split,among:[[n,k],...]}
const g=(n,k,v,note="")=>({n,k,v,note});
const PRD=(name,source,pool,desc,disc,specs,hum,bp,gain,o={})=>({name,source,pool,desc,disc,specs,hum,bp,gain,noClans:o.no||[],maxBP:o.maxBP||0});
const SEED_PRED=[
PRD("Alleycat","V5","Strength + Brawl","Bereš krev násilím – přepadení, rvačky, výhrůžky.",["Celerity","Potence"],[["inti","Stickups"],["bra","Grappling"]],-1,0,[[g("Contacts","background",3,"zločinci")]]),
PRD("Bagger","V5","Intelligence + Streetwise","Krevní konzervy, nemocnice, černý trh.",[["Blood Sorcery","Tremere/Banu Haqim"],["Oblivion","Hecata"],"Obfuscate"],[["lar","Lock Picking"],["str2","Black Market"]],0,0,[[g("Iron Gullet","merit",3)],[g("Enemy","flaw",2)]],{no:["Ventrue"]}),
PRD("Blood Leech","V5","—","Živíš se krví jiných upírů. Nebezpečné a zakázané.",["Celerity","Protean"],[["bra","Kindred"],["ste","Against Kindred"]],-1,1,[[g("Dark Secret","flaw",2,"Diablerist"),g("Shunned","flaw",2)],[g("Prey Exclusion","flaw",2,"smrtelníci")]]),
PRD("Cleaver","V5","Manipulation + Subterfuge","Krmíš se na vlastní smrtelné rodině, která nic netuší.",["Dominate","Animalism"],[["pers","Gaslighting"],["sub","Coverups"]],0,0,[[g("Herd","background",2,"rodina")],[g("Dark Secret","flaw",1,"Cleaver")]]),
PRD("Consensualist","V5","Manipulation + Persuasion","Bereš krev jen se souhlasem dárce.",["Auspex","Fortitude"],[["med","Phlebotomy"],["pers","Vessels"]],1,0,[[g("Dark Secret","flaw",1,"Masquerade Breacher")],[g("Prey Exclusion","flaw",1,"bez souhlasu")]]),
PRD("Farmer","V5","Composure + Animal Ken","Živíš se zvířaty, abys nemusel ubližovat lidem.",["Animalism","Protean"],[["ani","konkrétní zvíře"],["sur","Hunting"]],1,0,[[g("Farmer","flaw",2)]],{no:["Ventrue"],maxBP:2}),
PRD("Osiris","V5","Manipulation + Subterfuge / Intimidation + Fame","Krmíš se na svých fanoušcích nebo kultu.",[["Blood Sorcery","Tremere/Banu Haqim"],"Presence"],[["occ","konkrétní tradice"],["per","konkrétní obor"]],0,0,[{split:3,among:[["Fame","background"],["Herd","background"]]},{split:2,among:[["Enemy","flaw"],["Folkloric Bane","flaw"],["Folkloric Block","flaw"],["Stigmata","flaw"]]}]),
PRD("Sandman","V5","Dexterity + Stealth","Krmíš se na spících – vloupáš se a zmizíš.",["Auspex","Obfuscate"],[["med","Anesthetics"],["ste","Break-in"]],0,0,[[g("Resources","background",1)]]),
PRD("Scene Queen","V5","Manipulation + Persuasion","Loviš ve své subkultuře, kde jsi hvězdou.",["Dominate","Potence"],[["eti","konkrétní scéna"],["lea","konkrétní scéna"],["str2","konkrétní scéna"]],0,0,[[g("Fame","background",1)],[g("Contacts","background",1)],[g("Disliked","flaw",1,"mimo subkulturu"),g("Prey Exclusion","flaw",1,"jiná subkultura")]]),
PRD("Siren","V5","Charisma + Subterfuge","Svádíš své oběti.",["Fortitude","Presence"],[["pers","Seduction"],["sub","Seduction"]],0,0,[[g("Beautiful","merit",2)],[g("Enemy","flaw",1,"odmítnutý milenec")]]),
PRD("Extortionist","Cults of the Blood Gods","Strength / Manipulation + Intimidation","Krev je výpalné za tvou „ochranu“.",["Dominate","Potence"],[["inti","Coercion"],["lar","Security"]],0,0,[{split:3,among:[["Contacts","background"],["Resources","background"]]},[g("Enemy","flaw",2,"policie nebo oběť")]]),
PRD("Graverobber","Cults of the Blood Gods","Resolve + Medicine / Manipulation + Insight","Krmíš se na čerstvých mrtvých a pozůstalých.",["Fortitude","Oblivion"],[["occ","Grave Rituals"],["med","Cadavers"]],0,0,[[g("Iron Gullet","merit",3)],[g("Haven","background",1)],[g("Obvious Predator","flaw",2)]],{no:["Ventrue"]}),
PRD("Grim Reaper","Players Guide","Intelligence + Awareness / Medicine","Krmíš se na umírajících v hospicích a nemocnicích.",["Auspex","Oblivion"],[["awa","Death"],["lar","Forgery"]],1,0,[[g("Allies","background",1,"zdravotnictví"),g("Influence","background",1,"zdravotnictví")],[g("Prey Exclusion","flaw",1,"zdraví smrtelníci")]]),
PRD("Montero","Players Guide","Intelligence + Stealth / Resolve + Stealth","Tvá lovecká družina nahání kořist do pasti.",["Dominate","Obfuscate"],[["lea","Hunting Pack"],["ste","Stakeout"]],-1,0,[[g("Retainers","background",2,"lovecká družina")]]),
PRD("Pursuer","Players Guide","Intelligence + Investigation / Stamina + Stealth","Vyhlédneš si oběť a trpělivě ji stopuješ.",["Animalism","Auspex"],[["inv","Profiling"],["ste","Shadowing"]],-1,0,[[g("Bloodhound","merit",1)],[g("Contacts","background",1,"pochybní místní")]]),
PRD("Roadside Killer","Let the Streets Run Red","Dexterity / Charisma + Drive","Loviš na cestách – stopaři, motely, benzínky.",["Fortitude","Protean"],[["sur","The Road"],["inv","Vampire Cant"]],0,0,[[g("Herd","background",2,"putující")],[g("Prey Exclusion","flaw",1,"místní")]]),
PRD("Trapdoor","Players Guide","Charisma + Stealth / Dexterity + Stealth","Tvůj úkryt je past, do které lákáš kořist.",["Protean","Obfuscate"],[["pers","Marketing"],["ste","Ambushes"]],0,0,[[g("Haven","background",1)],[g("Retainers","background",1),g("Herd","background",1),g("Haven","background",1,"druhá tečka")],[g("Creepy","flaw",1),g("Haunted","flaw",1)]]),
PRD("Tithe Collector","In Memoriam","—","Ostatní upíři ti odvádějí krev jako daň.",["Dominate","Presence"],[["inti","Kindred"],["lea","Kindred"]],0,0,[{split:3,among:[["Domain","background"],["Status","background"]]},[g("Adversary","flaw",2)]]),
PRD("Night Shift","Homebrew","Charisma + Insight","Krmíš se na unavených lidech z noční směny – sestry, taxikáři, skladníci.",["Auspex","Presence"],[["ins","Únava"],["str2","Noční podniky"]],0,0,[[g("Contacts","background",1,"noční směna")],[g("Herd","background",1)],[g("Enemy","flaw",1,"podezíravý vedoucí")]]),
PRD("Streamer","Homebrew","Manipulation + Technology","Zveš fanoušky na „soukromá setkání“.",["Presence","Obfuscate"],[["tec","Sociální sítě"],["per","Livestream"]],0,0,[[g("Fame","background",1)],[g("Herd","background",1,"fanoušci")],[g("Stalkers","flaw",1)]]),
PRD("Tour Guide","Homebrew","Charisma + Etiquette","Provádíš turisty nočním městem a jeden z nich se domů nevrátí.",["Dominate","Auspex"],[["eti","Turisté"],["aca","Historie města"]],0,0,[[g("Contacts","background",1,"průvodci")],[g("Mask","background",1)],[g("Prey Exclusion","flaw",1,"místní")]])];

const IT=(name,cat,dmg,armor,desc)=>({name,cat,dmg,armor,desc});
const SEED_ITEMS=[
 IT("Holé ruce","weapon","+0","","Brawl. Superficial poškození."),IT("Boxer","weapon","+1","","Brawl. Lze ukrýt v kapse."),IT("Obušek","weapon","+1","","Melee. Tupé poškození."),
 IT("Baseballová pálka","weapon","+2","","Melee. Těžké tupé poškození."),IT("Páčidlo","weapon","+2","","Melee. Hodí se i na dveře (+1 Larceny)."),IT("Řetěz","weapon","+1","","Melee. Dá se jím i škrtit a zachytit."),
 IT("Rozbitá láhev","weapon","+1","","Melee. Improvizovaná zbraň."),IT("Nůž","weapon","+2","","Melee. Snadno se schová."),IT("Mačeta","weapon","+3","","Melee. Velká čepel."),IT("Meč","weapon","+3","","Melee. Nápadný na ulici."),
 IT("Sekera","weapon","+3","","Melee. Pomalá, ale ničivá."),IT("Dřevěný kůl","weapon","+1","","Melee. Zásah do srdce (obvykle kritický úspěch nebo obtížnost 4+) upíra paralyzuje."),
 IT("Lehká pistole","weapon","+2","","Firearms. Upírům dává jen Superficial (půlí se)."),IT("Těžká pistole","weapon","+3","","Firearms. Upírům jen Superficial."),IT("Revolver","weapon","+3","","Firearms. 6 nábojů."),
 IT("Samopal","weapon","+2","","Firearms. Dávka: +2 kostky za plošnou palbu."),IT("Brokovnice","weapon","+4","","Firearms. Na blízko ničivá."),IT("Puška","weapon","+4","","Firearms. Na dálku."),IT("Odstřelovací puška","weapon","+5","","Firearms. Puškohled."),
 IT("Kuše","weapon","+2","","Firearms. Tichá; s dřevěnou šipkou lze probodnout srdce."),IT("Paralyzér","weapon","+0","","Firearms/Brawl. Smrtelníka omráčí, na upíry nefunguje."),IT("Molotovův koktejl","weapon","+2","","Athletics. Oheň = Aggravated i upírům, hoří dál."),
 IT("Kožená bunda","armor","","1","Lehká ochrana proti řezným ranám."),IT("Motorkářská kombinéza","armor","","1","Chrání při pádu i v boji."),IT("Neprůstřelná vesta","armor","","2","Skrytá pod oblečením."),IT("Taktická vesta","armor","","4","Nápadná; −1 kostka k Dexterity hodům."),
 IT("Mobil s předplacenkou","gear","","","Nevystopovatelný kontakt."),IT("Lékárnička","gear","","","+1 kostka k Medicine u smrtelníků."),IT("Paklíče","gear","","","+1 kostka k Larceny na zámky."),
 IT("Notebook","gear","","","+1 kostka k Technology."),IT("Baterka","gear","","",""),IT("Dalekohled","gear","","","+1 kostka k Awareness na dálku."),IT("Falešné doklady","gear","","","Projdou běžnou kontrolou."),
 IT("Krevní konzerva","gear","","","Nasytí 1 Hunger (podle Blood Potency jen napůl nebo vůbec)."),IT("Termoska s krví","gear","","","Zásoba na noc; krev rychle ztrácí Resonanci."),IT("Auto","gear","","","Drive. Úkryt na den v nouzi (kufr)."),
 IT("Motorka","gear","","","Drive. Rychlá a nenápadná v provozu."),IT("Kanystr benzínu","gear","","","Na zahlazování stop. Pozor na oheň."),IT("Plynová maska","gear","","",""),IT("Lano","gear","","","+1 kostka k Athletics při šplhání."),
 IT("Fotoaparát","gear","","","Upíři na fotkách vypadají rozmazaně."),IT("Hotovost","gear","","","Úplatky a anonymní nákupy.")];
const ICAT={weapon:"Zbraň",armor:"Zbroj",gear:"Vybavení"};

const XP_COSTS=[["attr","Attribute (new level × 5)",l=>l*5],["skill","Skill (new level × 3)",l=>l*3],["spec","New Specialty (3)",()=>3],["cdisc","In-clan Discipline (new level × 5)",l=>l*5],["odisc","Out-of-clan Discipline (new level × 7)",l=>l*7],["cait","Caitiff Discipline (new level × 6)",l=>l*6],["ritual","Ritual / Ceremony / Formula (level × 3)",l=>l*3],["adv","Advantage (3 per dot)",l=>l*3],["bp","Blood Potency (new level × 10)",l=>l*10]];
const AGES={childe:{en:"Childe",cz:"Mládě",gen:"14th",bp:0,xp:0,adv:0,flaw:0,hum:0,desc:"Přeměněn nedávno, skoro nic neví. Generace 14.–16., Blood Potency 0."},
neonate:{en:"Neonate",cz:"Novorozenec",gen:"13th",bp:1,xp:15,adv:0,flaw:0,hum:0,desc:"Standardní volba. Pár let nemrtvým. Generace 12.–13., Blood Potency 1."},
ancilla:{en:"Ancilla",cz:"Ancilla",gen:"11th",bp:2,xp:35,adv:2,flaw:2,hum:-1,desc:"Desítky let nemrtvým. Generace 10.–11., Blood Potency 2, +2 Advantages, +2 Flaws, Humanity −1."}};
const ATTR_NEED={4:1,3:3,2:4,1:1};
const SKILL_DIST={jack:{en:"Jack-of-all-trades",cz:"Všeuměl",need:{3:1,2:8,1:10},desc:"Umí trochu všechno. 1× ●●●, 8× ●●, 10× ●"},
balanced:{en:"Balanced",cz:"Vyvážený",need:{3:3,2:5,1:7},desc:"Pár silných stránek a široký základ. 3× ●●●, 5× ●●, 7× ●"},
specialist:{en:"Specialist",cz:"Specialista",need:{4:1,3:3,2:3,1:3},desc:"Mistr jednoho oboru, jinde slabší. 1× ●●●●, 3× ●●●, 3× ●●, 3× ●"}};

