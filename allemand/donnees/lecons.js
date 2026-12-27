// 36 leçons (A1 → B2). Une leçon : g = grammaire, v = mots [article, mot, pluriel, français, image],
// src = Easy German (y = vidéo YouTube, p = épisode du podcast, a–b = extrait en secondes),
// lq = questions d’écoute, gap = textes à trou (« | » = autre réponse acceptée), ph = phrases. Dans lq et quiz, la 1re option est la bonne.
window.LECONS = [
{
 "id":"k1",
 "t":"Hallo und guten Tag",
 "fr":"Saluer et se présenter",
 "lvl":"A1",
 "img":"1f44b",
 "g":{
  "t":"Le verbe toujours en 2e position",
  "intro":"En allemand, la phrase a une règle d’or : <b>le verbe conjugué est la 2e info</b>. Pas le 2e mot : la 2e « case ». Imagine un train : la locomotive (le verbe) est toujours le 2e wagon.",
  "blocks":[
   {"h":"Les pronoms et le verbe sein (être)","tbl":[["ich","bin","je suis"],["du","bist","tu es"],["er / sie / es","ist","il / elle est"],["wir","sind","nous sommes"],["ihr","seid","vous êtes (entre amis)"],["sie / Sie","sind","ils / vous (poli)"]],"th":false},
   {"h":"Les verbes réguliers : radical + terminaison","p":"On enlève <b>-en</b> de l’infinitif (komm<b>en</b> → komm) et on ajoute : <b>-e, -st, -t, -en, -t, -en</b>. Astuce : « e-st-t, en-t-en » se chante comme une comptine.","tbl":[["ich","komm<b>e</b>","wohn<b>e</b>"],["du","komm<b>st</b>","wohn<b>st</b>"],["er/sie","komm<b>t</b>","wohn<b>t</b>"],["wir","komm<b>en</b>","wohn<b>en</b>"],["ihr","komm<b>t</b>","wohn<b>t</b>"],["sie/Sie","komm<b>en</b>","wohn<b>en</b>"]],"th":false},
   {"h":"Le verbe en 2e position","ex":[["Ich komme aus Frankreich.","Je viens de France."],["Heute komme ich spät.","Aujourd’hui, je viens tard. (le sujet passe après le verbe !)"],["Woher kommst du?","D’où viens-tu ?"],["Kommst du aus Bern?","Tu viens de Berne ? (question oui/non : verbe en 1er)"]]}
  ],
  "astuce":"<b>du</b> = un ami, un enfant, un collègue qui te tutoie. <b>Sie</b> (avec majuscule) = le médecin, la commune, un client. En Suisse alémanique on se tutoie vite au travail.",
  "piege":"« Ich bin 30 Jahre alt » : on utilise <b>sein</b> pour l’âge, pas avoir.",
  "quiz":[
   ["Woher ___ du?",["kommst","komme","kommt"],"du → terminaison -st."],
   ["Heute ___ ich in Bern.",["wohne","ich wohne","wohnen"],"Le verbe reste en 2e position, le sujet passe derrière."],
   ["Wir ___ aus der Schweiz.",["sind","seid","ist"],"wir → sind."],
   ["Comment dire « vous » au médecin ?",["Sie","du","ihr"],"Sie avec majuscule = vouvoiement."]
  ]
 },
 "v":[
  ["","Hallo","","Salut","1f44b"],
  ["","Guten Morgen","","Bonjour (matin)","1f305"],
  ["","Gute Nacht","","Bonne nuit","1f319"],
  ["","Tschüss","","Salut (au revoir)","1f64b"],
  ["der","Name","die Namen","le nom","1f4db"],
  ["das","Land","die Länder","le pays","1f5fa-fe0f"],
  ["die","Stadt","die Städte","la ville","1f3d9-fe0f"],
  ["die","Sprache","die Sprachen","la langue","1f5e3-fe0f"],
  ["das","Hobby","die Hobbys","le loisir","1f3a8"],
  ["die","Musik","—","la musique","1f3b5"],
  ["das","Buch","die Bücher","le livre","1f4d6"],
  ["der","Sport","—","le sport","26bd"],
  ["die","Schweiz","—","la Suisse","1f1e8-1f1ed"],
  ["das","Telefon","die Telefone","le téléphone","260e-fe0f"]
 ],
 "mission":"Présente-toi à voix haute : nom, pays, ville, métier.",
 "vid":[["BXMWnIes7a8","AllemandCompris","La position du verbe dans une phrase simple","5:42"],["Vy7oXTyNSwY","AllemandCompris","Dire merci, bonjour… L’essentiel pour débutants","5:53"]],
 "src":{"y":"huwi-cjPPXU","t":"Introduce Yourself in Slow German (for Absolute Beginners)","d":"15:07"},
 "lq":[
  ["« Woher kommst du? » : que demande-t-on ?",["Le pays ou la ville d’origine","L’âge","L’adresse"],"woher = d’où."],
  ["Sorusch vient de Teheran. C’est la capitale de…",["l’Iran","la Turquie","la Grèce"],"Il explique que Teheran est la capitale de l’Iran."],
  ["« Ich bin Einzelkind » signifie…",["Je suis enfant unique","Je suis célibataire","Je suis jeune"],"einzel = unique."],
  ["Où habitent la plupart des personnes interviewées ?",["à Berlin","à Vienne","à Hambourg"],"Presque toutes vivent à Berlin."]
 ],
 "gap":[
  ["Ich ___ aus Italien. (kommen)","komme"],
  ["Wie alt ___ du? (sein)","bist"],
  ["Wo ___ ihr? (wohnen)","wohnt"]
 ],
 "ph":[
  ["Ich wohne in Berlin.","J’habite à Berlin."],
  ["Woher kommst du?","D’où viens-tu ?"],
  ["Ich bin dreißig Jahre alt.","J’ai trente ans."],
  ["Heute lerne ich Deutsch.","Aujourd’hui, j’apprends l’allemand."]
 ]
},
{
 "id":"k2",
 "t":"Beruf und Familie",
 "fr":"Métier et famille",
 "lvl":"A1",
 "img":"1f468-200d-1f469-200d-1f467",
 "g":{
  "t":"haben, les possessifs et le pluriel",
  "intro":"Pour parler de ta famille, il te faut 3 outils : <b>haben</b> (avoir), <b>mein / dein</b> (mon / ton) et le <b>pluriel</b>.",
  "blocks":[
   {"h":"haben (avoir) : irrégulier au du / er","tbl":[["ich","habe"],["du","<b>hast</b>"],["er / sie / es","<b>hat</b>"],["wir","haben"],["ihr","habt"],["sie / Sie","haben"]],"th":false},
   {"h":"mein / dein : comme ein","p":"Le possessif prend la même fin que <b>ein</b> : rien au masculin et au neutre, <b>-e</b> au féminin et au pluriel.","tbl":[["","der Sohn","die Tochter","das Kind","die Kinder (pl.)"],["mon","mein Sohn","mein<b>e</b> Tochter","mein Kind","mein<b>e</b> Kinder"],["ton","dein Sohn","dein<b>e</b> Tochter","dein Kind","dein<b>e</b> Kinder"]],"th":true},
   {"h":"Le pluriel : 5 familles","p":"Il n’y a pas une seule règle, alors on apprend <b>toujours le nom avec son pluriel</b>. Mais il y a des tendances :","tbl":[["-e","der Tag → die Tag<b>e</b>","souvent masculin"],["-(e)n","die Frau → die Frau<b>en</b>","presque tous les féminins"],["-er / ¨-er","das Kind → die Kind<b>er</b>","neutres courts"],["-s","das Auto → die Auto<b>s</b>","mots étrangers"],["rien / ¨","der Lehrer → die Lehrer","-er, -el, -en"]],"th":false}
  ],
  "astuce":"Au pluriel, l’article est <b>toujours die</b>. C’est le cadeau de la grammaire allemande !",
  "piege":"Métier : pas d’article ! « Ich bin <b>Koch</b> » (pas « ein Koch »). Au féminin on ajoute souvent <b>-in</b> : die Lehrer<b>in</b>.",
  "quiz":[
   ["Hast du Kinder? — Ja, ich ___ eine Tochter.",["habe","hast","hat"],"ich → habe."],
   ["Das ist ___ Frau.",["meine","mein","meinen"],"die Frau → féminin → meine."],
   ["Le pluriel de « das Kind » ?",["die Kinder","die Kinds","die Kinde"],"Neutre court → -er."],
   ["« Il est boulanger. »",["Er ist Bäcker.","Er ist ein Bäcker.","Er hat Bäcker."],"Pas d’article devant le métier."]
  ]
 },
 "v":[
  ["die","Familie","die Familien","la famille","1f468-200d-1f469-200d-1f467"],
  ["der","Vater","die Väter","le père","1f468"],
  ["die","Mutter","die Mütter","la mère","1f469"],
  ["das","Baby","die Babys","le bébé","1f476"],
  ["der","Sohn","die Söhne","le fils","1f466"],
  ["die","Tochter","die Töchter","la fille","1f467"],
  ["der","Bruder","die Brüder","le frère","1f9d1"],
  ["die","Schwester","die Schwestern","la sœur","1f469-200d-1f9b0"],
  ["die","Großeltern","(pl.)","les grands-parents","1f474"],
  ["der","Beruf","die Berufe","le métier","1f4bc"],
  ["die","Arbeit","die Arbeiten","le travail","1f3ed"],
  ["der","Freund","die Freunde","l’ami","1f91d"],
  ["die","Katze","die Katzen","le chat","1f408"],
  ["der","Hund","die Hunde","le chien","1f415"],
  ["der","Kinderwagen","die Kinderwagen","la poussette","1f476"]
 ],
 "mission":"Décris ta famille en 5 phrases : « Ich habe einen Bruder. Er heißt… Meine Mutter ist… »",
 "vid":[["SvdnKTRA_dk","AllemandCompris","sein et haben","5:08"],["HHSSPkG9vHE","AllemandCompris","mein, dein, sein : les possessifs","4:34"]],
 "src":{"y":"o-Zu-bUlPb4","t":"Possessive Pronouns in German","d":"10:21"},
 "lq":[
  ["die Uhr → « ma montre » se dit…",["meine Uhr","mein Uhr","meinen Uhr"],"die → meine, avec un -e."],
  ["À quoi sert un possessif ?",["À montrer un lien ou une possession","À poser une question","À parler du passé"],"C’est l’explication donnée au début."],
  ["der Tee → « mon thé » se dit…",["mein Tee","meine Tee","meiner Tee"],"der et das → mein, sans terminaison."],
  ["Qui est Janusz pour Cari ?",["son mari","son frère","son chef"],"Janusz ist Caris Mann."]
 ],
 "gap":[
  ["Er ___ zwei Kinder. (haben)","hat"],
  ["Das ist ___ Schwester. (ma)","meine"],
  ["Ich habe zwei ___. (der Bruder)","Brüder"]
 ],
 "ph":[
  ["Ich habe einen Bruder.","J’ai un frère."],
  ["Das ist meine Mutter.","C’est ma mère."],
  ["Hast du Kinder?","As-tu des enfants ?"],
  ["Mein Vater ist Lehrer.","Mon père est professeur."]
 ]
},
{
 "id":"k3",
 "t":"In der Stadt",
 "fr":"En ville",
 "lvl":"A1",
 "img":"1f3d9-fe0f",
 "g":{
  "t":"der / die / das, ein / kein et la négation",
  "intro":"Chaque nom a un genre. <b>Le / la</b> français ne t’aide pas : <i>le</i> soleil = <b>die</b> Sonne. On apprend donc le mot <b>avec</b> son article et sa couleur.",
  "blocks":[
   {"h":"Défini et indéfini","tbl":[["","masculin","féminin","neutre","pluriel"],["le, la","der","die","das","die"],["un, une","ein","eine","ein","—"],["pas de","kein","keine","kein","keine"]],"th":true},
   {"h":"nicht ou kein ?","p":"<b>kein</b> remplace <b>ein</b> ou « rien » devant un nom : « Ich habe <b>kein</b> Auto. » Partout ailleurs, c’est <b>nicht</b> : « Das ist <b>nicht</b> weit. » « Ich komme <b>nicht</b>. »","ex":[["Gibt es hier eine Apotheke? — Nein, hier gibt es keine Apotheke.","Il y a une pharmacie ici ? — Non, pas de pharmacie."],["Der Bahnhof ist nicht weit.","La gare n’est pas loin."],["Ich habe keine Zeit.","Je n’ai pas le temps."]]},
   {"h":"Demander son chemin","ex":[["Entschuldigung, wo ist der Bahnhof?","Pardon, où est la gare ?"],["Gehen Sie geradeaus und dann links.","Allez tout droit puis à gauche."],["Ist das weit? — Nein, nur fünf Minuten.","C’est loin ? — Non, 5 minutes."]]}
  ],
  "astuce":"Code couleur partout dans l’app : <b class='der'>der</b> bleu, <b class='die'>die</b> rouge, <b class='das'>das</b> vert. Visualise l’objet peint de sa couleur : une gare bleue, une pharmacie rouge.",
  "piege":"« kein » se décline comme « ein » : <b>keine</b> Kinder, <b>keine</b> Zeit (féminin / pluriel).",
  "quiz":[
   ["Ich habe ___ Auto.",["kein","nicht","keine"],"Devant un nom sans article → kein (das Auto → kein)."],
   ["Das Museum ist ___ weit.",["nicht","kein","keine"],"Devant un adjectif → nicht."],
   ["___ Apotheke ist dort.",["Die","Der","Das"],"die Apotheke (féminin)."],
   ["Es gibt hier ___ Bank.",["keine","kein","nicht"],"die Bank → keine."]
  ]
 },
 "v":[
  ["der","Bahnhof","die Bahnhöfe","la gare","1f689"],
  ["die","Apotheke","die Apotheken","la pharmacie","1f48a"],
  ["die","Bank","die Banken","la banque","1f3e6"],
  ["die","Post","—","la poste","1f4ee"],
  ["das","Rathaus","die Rathäuser","la mairie","1f3db-fe0f"],
  ["die","Kirche","die Kirchen","l’église","26ea"],
  ["das","Krankenhaus","die Krankenhäuser","l’hôpital","1f3e5"],
  ["der","Supermarkt","die Supermärkte","le supermarché","1f6d2"],
  ["die","Straße","die Straßen","la rue","1f6e3-fe0f"],
  ["die","Brücke","die Brücken","le pont","1f309"],
  ["der","Park","die Parks","le parc","1f3de-fe0f"],
  ["das","Kino","die Kinos","le cinéma","1f3ac"],
  ["das","Restaurant","die Restaurants","le restaurant","1f37d-fe0f"],
  ["die","Schule","die Schulen","l’école","1f3eb"],
  ["der","Platz","die Plätze","la place","26f2"]
 ],
 "mission":"En ville, nomme 10 choses que tu vois avec leur article : « der Bahnhof, die Brücke… »",
 "vid":[["_h_gOAzOF98","AllemandCompris","La négation avec kein et nicht","4:33"],["JFaXvFAhAWE","Apprendre natur’allemand","DER, DIE, DAS : comment choisir quand on débute ?","13:58"]],
 "src":{"y":"4ebH7pms42c","t":"Asking for Directions in Slow German","d":""},
 "lq":[
  ["Dans quelle ville l’équipe demande-t-elle son chemin ?",["Berlin","Munich","Zurich"],"Le tournage se passe à Berlin."],
  ["« Kennst du dich hier aus? » signifie…",["Tu connais le quartier ?","Tu habites seul ?","Tu me reconnais ?"],"sich auskennen = s’y connaître."],
  ["« Wo fährt die Tram ab? » : on cherche…",["d’où part le tram","le prix du billet","l’heure du tram"],"abfahren = partir, wo = où."],
  ["die Haltestelle, c’est…",["l’arrêt","la gare","le plan"],"« Ich suche die Haltestelle » = je cherche l’arrêt."]
 ],
 "gap":[
  ["Ich habe ___ Zeit. (pas de)","keine"],
  ["Das Hotel ist ___ weit. (pas)","nicht"],
  ["Wo ist ___ Bahnhof? (article)","der"]
 ],
 "ph":[
  ["Entschuldigung, wo ist der Bahnhof?","Pardon, où est la gare ?"],
  ["Gehen Sie hier geradeaus.","Allez tout droit ici."],
  ["Der Park ist nicht weit.","Le parc n’est pas loin."],
  ["Hier gibt es keine Apotheke.","Il n’y a pas de pharmacie ici."]
 ]
},
{
 "id":"k4",
 "t":"Von morgens bis abends",
 "fr":"Ma journée",
 "lvl":"A1",
 "img":"23f0",
 "g":{
  "t":"L’heure et les verbes séparables",
  "intro":"Deux nouveautés : dire l’heure (piège : <b>halb</b>) et les <b>verbes séparables</b>, qui se coupent en deux comme une baguette.",
  "blocks":[
   {"h":"Dire l’heure","tbl":[["7:00","sieben Uhr"],["7:15","Viertel nach sieben"],["7:30","<b>halb acht</b> (= la moitié VERS 8)"],["7:45","Viertel vor acht"],["7:10","zehn nach sieben"],["7:50","zehn vor acht"]],"th":false},
   {"h":"Verbes séparables : le préfixe part à la fin","p":"aufstehen, einkaufen, anrufen, fernsehen… Le préfixe (auf, ein, an, fern) saute <b>à la fin de la phrase</b>. Le verbe, lui, reste en 2e position.","ex":[["Ich <b>stehe</b> um 6 Uhr <b>auf</b>.","Je me lève à 6 h. (aufstehen)"],["Wann <b>kaufst</b> du <b>ein</b>?","Quand fais-tu les courses ? (einkaufen)"],["Ich <b>rufe</b> dich morgen <b>an</b>.","Je t’appelle demain. (anrufen)"],["Am Abend <b>sehe</b> ich <b>fern</b>.","Le soir je regarde la télé. (fernsehen)"]]},
   {"h":"Les moments de la journée","p":"<b>am</b> Morgen, <b>am</b> Mittag, <b>am</b> Abend, mais <b>in der</b> Nacht. Jours : <b>am</b> Montag. Heure : <b>um</b> 8 Uhr."}
  ],
  "astuce":"« halb acht » : pense à un verre <b>à moitié plein vers 8</b>. Les Allemands regardent toujours l’heure qui arrive.",
  "piege":"Préfixes non séparables : be-, ver-, er-, ge- (besuchen, verstehen). « Ich <b>verstehe</b> das. » reste entier.",
  "quiz":[
   ["« Il est 9 h 30. »",["Es ist halb zehn.","Es ist halb neun.","Es ist neun halb."],"halb + l’heure qui vient."],
   ["Ich ___ um sechs Uhr ___.",["stehe … auf","aufstehe … —","auf … stehe"],"Le préfixe part à la fin."],
   ["___ Montag arbeite ich.",["Am","Um","Im"],"Jour → am."],
   ["Ich komme ___ 8 Uhr.",["um","am","in"],"Heure → um."]
  ]
 },
 "v":[
  ["der","Morgen","die Morgen","le matin","1f305"],
  ["der","Mittag","die Mittage","le midi","1f31e"],
  ["der","Abend","die Abende","le soir","1f306"],
  ["die","Nacht","die Nächte","la nuit","1f319"],
  ["die","Uhr","die Uhren","l’heure, la montre","231a"],
  ["der","Wecker","die Wecker","le réveil","23f0"],
  ["das","Frühstück","die Frühstücke","le petit-déjeuner","1f950"],
  ["die","Dusche","die Duschen","la douche","1f6bf"],
  ["","aufstehen","","se lever","1f6cf-fe0f"],
  ["","einkaufen","","faire les courses","1f6cd-fe0f"],
  ["","anrufen","","téléphoner","1f4de"],
  ["","fernsehen","","regarder la télé","1f4fa"],
  ["der","Montag","die Montage","le lundi","1f4c5"],
  ["das","Wochenende","die Wochenenden","le week-end","1f389"]
 ],
 "mission":"Raconte ta journée type en 6 phrases avec 3 verbes séparables : aufstehen, einkaufen, fernsehen.",
 "vid":[["ldvuJyzIr_E","AllemandCompris","Dire l’heure (A1)","6:29"],["qxe5YEFa_j0","AllemandCompris","Les préverbes séparables","3:59"]],
 "src":{"y":"NsqA8_SmdVI","t":"How to Tell the Time in German","d":"9:55"},
 "lq":[
  ["Dans la gare, on dit plutôt…",["15 Uhr","drei Uhr","halb drei"],"Gares et télé utilisent le format 24 heures."],
  ["Que regarde-t-on à 20 Uhr ?",["la Tagesschau, le journal télévisé","un match de foot","la météo du matin"],"La Tagesschau est une émission d’infos très connue."],
  ["« Mittag » en allemand, c’est…",["un moment, vers 12, 13 ou 14 h","12 h 00 précises","le matin"],"Ce n’est pas une heure exacte."],
  ["À l’oral, pour 13 heures, on dit souvent…",["ein Uhr","dreizehn Mittag","halb eins"],"Le format court est plus courant à l’oral."]
 ],
 "gap":[
  ["Der Zug ___ um 15 Uhr ab. (abfahren)","fährt"],
  ["Ich stehe um sechs Uhr ___. (aufstehen)","auf"],
  ["Es ist halb ___. (8 h 30)","neun"]
 ],
 "ph":[
  ["Ich stehe um sieben Uhr auf.","Je me lève à sept heures."],
  ["Der Film fängt um acht an.","Le film commence à huit heures."],
  ["Am Montag arbeite ich nicht.","Lundi, je ne travaille pas."],
  ["Wann rufst du mich an?","Quand m’appelles-tu ?"]
 ]
},
{
 "id":"k5",
 "t":"Essen und Trinken",
 "fr":"Manger et boire",
 "lvl":"A1",
 "img":"1f37d-fe0f",
 "g":{
  "t":"L’accusatif : quand le masculin se transforme",
  "intro":"L’<b>accusatif</b> = le COD, la chose qu’on veut, qu’on achète, qu’on mange. Bonne nouvelle : <b>seul le masculin change</b> (der → den, ein → einen).",
  "blocks":[
   {"h":"Nominatif → accusatif","tbl":[["","m.","f.","n.","pl."],["nominatif","der / ein","die / eine","das / ein","die"],["accusatif","<b>den / einen</b>","die / eine","das / ein","die"]],"th":true},
   {"h":"Commander poliment : möchten","tbl":[["ich","möchte"],["du","möchtest"],["er / sie","möchte"],["wir / sie / Sie","möchten"]],"ex":[["Ich möchte <b>einen</b> Kaffee, bitte.","Je voudrais un café."],["Ich nehme <b>den</b> Salat.","Je prends la salade."],["Wir möchten zahlen.","Nous voudrions payer."]],"th":false},
   {"h":"Verbes forts : la voyelle change au du / er","tbl":[["essen","du <b>isst</b>","er <b>isst</b>"],["nehmen","du <b>nimmst</b>","er <b>nimmt</b>"],["sprechen","du <b>sprichst</b>","er <b>spricht</b>"],["fahren","du <b>fährst</b>","er <b>fährt</b>"]],"th":false}
  ],
  "astuce":"Mnémo : « le masculin met un <b>N</b> quand on l’achète ». den, einen, keinen, meinen.",
  "piege":"« Ich habe Hunger » (j’ai faim) : pas d’article ! Et « Ich esse gern Käse » = j’aime manger du fromage.",
  "quiz":[
   ["Ich möchte ___ Apfel.",["einen","ein","eine"],"der Apfel → accusatif → einen."],
   ["Er ___ ein Brot.",["isst","esst","essen"],"essen → er isst."],
   ["Ich nehme ___ Suppe.",["die","den","der"],"Le féminin ne change pas."],
   ["Was ___ du?",["nimmst","nehmst","nimmt"],"nehmen → du nimmst."]
  ]
 },
 "v":[
  ["das","Brot","die Brote","le pain","1f35e"],
  ["der","Käse","die Käse","le fromage","1f9c0"],
  ["der","Apfel","die Äpfel","la pomme","1f34e"],
  ["die","Milch","—","le lait","1f95b"],
  ["der","Kaffee","die Kaffees","le café","2615"],
  ["das","Wasser","—","l’eau","1f4a7"],
  ["das","Bier","die Biere","la bière","1f37a"],
  ["der","Wein","die Weine","le vin","1f377"],
  ["die","Kartoffel","die Kartoffeln","la pomme de terre","1f954"],
  ["das","Fleisch","—","la viande","1f969"],
  ["der","Fisch","die Fische","le poisson","1f41f"],
  ["die","Suppe","die Suppen","la soupe","1f372"],
  ["der","Kuchen","die Kuchen","le gâteau","1f370"],
  ["die","Tomate","die Tomaten","la tomate","1f345"],
  ["die","Rechnung","die Rechnungen","l’addition","1f9fe"],
  ["das","Ei","die Eier","l’œuf","1f373"]
 ],
 "mission":"Écris ta liste de courses en allemand, avec les articles : « einen Käse, ein Brot, eine Milch ».",
 "vid":[["dbNw6vcRueM","AllemandCompris","Comprendre l’accusatif une bonne fois pour toutes","5:32"],["gh-bKSqaHNQ","AllemandCompris","Les verbes forts","7:34"]],
 "src":{"y":"bc3UYGFE8DI","t":"How to order something in a German bakery?","d":"4:27"},
 "lq":[
  ["Où se passe la scène ?",["dans une boulangerie","dans un restaurant","au marché"],"On commande dans eine Bäckerei."],
  ["« zwei normale Brötchen » : que commande-t-on ?",["deux petits pains simples","deux gâteaux","deux cafés"],"das Brötchen = le petit pain."],
  ["« ein halbes Roggenbrot, geschnitten » : le pain est…",["coupé en tranches","entier","grillé"],"schneiden → geschnitten = coupé."],
  ["Pour commander poliment, on dit…",["Ich hätte gern …","Ich will …","Gib mir …"],"« Ich hätte gern » = j’aimerais."]
 ],
 "gap":[
  ["Ich möchte ___ Kaffee. (un)","einen"],
  ["Er ___ einen Apfel. (essen)","isst"],
  ["Wir ___ zahlen. (möchten)","möchten"]
 ],
 "ph":[
  ["Ich möchte einen Kaffee, bitte.","Je voudrais un café, s’il vous plaît."],
  ["Ich nehme die Suppe.","Je prends la soupe."],
  ["Isst du gern Käse?","Aimes-tu le fromage ?"],
  ["Wir haben keinen Hunger.","Nous n’avons pas faim."]
 ]
},
{
 "id":"k6",
 "t":"Gestern und heute",
 "fr":"Raconter le passé",
 "lvl":"A1",
 "img":"1f4f8",
 "g":{
  "t":"Le Perfekt : haben ou sein + participe",
  "intro":"Pour raconter hier, l’allemand parlé utilise le <b>Perfekt</b> : <b>haben / sein</b> en 2e position + <b>participe à la fin</b>. Comme un sandwich : le pain (auxiliaire) devant, la garniture au milieu, l’autre pain (participe) à la fin.",
  "blocks":[
   {"h":"Fabriquer le participe","tbl":[["réguliers","<b>ge</b>…<b>t</b>","machen → <b>ge</b>mach<b>t</b>, arbeiten → <b>ge</b>arbeit<b>et</b>"],["irréguliers","<b>ge</b>…<b>en</b>","fahren → <b>ge</b>fahr<b>en</b>, essen → <b>ge</b>gess<b>en</b>"],["séparables","ge au milieu","einkaufen → ein<b>ge</b>kauft"],["-ieren / be- / ver-","pas de ge","telefonieren → telefoniert, besuchen → besucht"]],"th":false},
   {"h":"haben ou sein ?","p":"<b>sein</b> pour les verbes de <b>déplacement</b> (gehen, fahren, fliegen, kommen) et de <b>changement d’état</b> (aufstehen, einschlafen) + bleiben, passieren. <b>haben</b> pour tout le reste (90 %).","ex":[["Ich <b>bin</b> nach Bern <b>gefahren</b>.","Je suis allé à Berne."],["Ich <b>habe</b> Pizza <b>gegessen</b>.","J’ai mangé une pizza."],["Wir <b>sind</b> spazieren <b>gegangen</b>.","Nous sommes allés nous promener."],["Was <b>hast</b> du am Wochenende <b>gemacht</b>?","Qu’as-tu fait ce week-end ?"]]},
   {"h":"sein et haben au passé : war / hatte","p":"Pour ces deux-là, on préfère le prétérit : ich <b>war</b> (j’étais), ich <b>hatte</b> (j’avais).","tbl":[["ich","war","hatte"],["du","warst","hattest"],["er / sie","war","hatte"],["wir / sie","waren","hatten"]],"th":false}
  ],
  "astuce":"Test du mouvement : si tu peux le dessiner avec une flèche de A vers B (fahren, gehen, fliegen) → <b>sein</b>. Sinon → haben.",
  "piege":"Le participe va <b>tout à la fin</b>, même si la phrase est longue : « Ich bin gestern mit dem Hund im Wald <b>spazieren gegangen</b>. »",
  "quiz":[
   ["Ich ___ nach Bern gefahren.",["bin","habe","war"],"Déplacement → sein."],
   ["Wir haben Kuchen ___.",["gegessen","geesst","essen"],"essen → gegessen."],
   ["Gestern habe ich Brot ___. (einkaufen)",["eingekauft","geeinkauft","einkaufte"],"Verbe séparable : ge se glisse entre le préfixe et le verbe → ein-ge-kauft."],
   ["Gestern ___ ich krank.",["war","bin","habe"],"sein au passé → war."],
   ["Ich habe meine Mutter ___.",["besucht","gebesucht","besuchen"],"be- → pas de ge."]
  ]
 },
 "v":[
  ["","gestern","","hier","23ea"],
  ["","heute","","aujourd’hui","1f4cd"],
  ["","letzte Woche","","la semaine dernière","1f4c6"],
  ["der","Urlaub","die Urlaube","les vacances","1f3d6-fe0f"],
  ["die","Reise","die Reisen","le voyage","1f9f3"],
  ["das","Foto","die Fotos","la photo","1f4f8"],
  ["der","Ausflug","die Ausflüge","l’excursion","1f97e"],
  ["der","Wald","die Wälder","la forêt","1f332"],
  ["der","See","die Seen","le lac","1f3de-fe0f"],
  ["der","Berg","die Berge","la montagne","26f0-fe0f"],
  ["das","Wetter","—","le temps (météo)","1f326-fe0f"],
  ["der","Geburtstag","die Geburtstage","l’anniversaire","1f382"],
  ["das","Fest","die Feste","la fête","1f38a"],
  ["","spazieren gehen","","se promener","1f6b6"]
 ],
 "mission":"Chaque soir cette semaine, dis 3 phrases au Perfekt sur ta journée : « Heute bin ich… gefahren, habe… gegessen ».",
 "vid":[["Q_m3l9oktxU","AllemandCompris","Le parfait (Perfekt) : formation et emploi","6:32"],["rsGphSvq7ZM","AllemandCompris","Parfait et prétérit : pourquoi deux passés ?","4:49"]],
 "src":{"y":"u8M5d4XyNYQ","t":"Our Weekend in Slow German","d":""},
 "lq":[
  ["De quoi parle la vidéo ?",["d’un week-end en colocation","d’un voyage en avion","d’une journée au bureau"],"Un week-end typique dans une Wohngemeinschaft."],
  ["die Wohngemeinschaft (WG), c’est…",["une colocation","une maison de vacances","un hôtel"],"Plusieurs personnes partagent un logement."],
  ["« ausschlafen » signifie…",["dormir autant qu’on veut","s’endormir au travail","dormir dehors"],"Le plaisir du week-end."],
  ["die Gartenarbeit, c’est…",["le jardinage","le ménage","la cuisine"],"der Garten + die Arbeit."]
 ],
 "gap":[
  ["Ich ___ nach Bern gefahren. (haben ou sein)","bin"],
  ["Wir haben Pizza ___. (essen)","gegessen"],
  ["Gestern ___ ich keine Zeit. (haben, au passé)","hatte"]
 ],
 "ph":[
  ["Gestern war ich im Kino.","Hier, j’étais au cinéma."],
  ["Wir haben im Garten gearbeitet.","Nous avons travaillé dans le jardin."],
  ["Ich bin spazieren gegangen.","Je suis allé me promener."],
  ["Was hast du am Wochenende gemacht?","Qu’as-tu fait ce week-end ?"]
 ]
},
{
 "id":"k7",
 "t":"Unterwegs",
 "fr":"En route",
 "lvl":"A1",
 "img":"1f686",
 "g":{
  "t":"Le datif et les prépositions de trajet",
  "intro":"Le <b>datif</b> répond à « à qui ? » et suit certaines prépositions. Les plus utiles en voyage : <b>mit, nach, zu, von, aus, bei</b> → toujours datif.",
  "blocks":[
   {"h":"Les articles au datif","tbl":[["","m.","f.","n.","pl."],["nominatif","der","die","das","die"],["datif","<b>dem</b>","<b>der</b>","<b>dem</b>","<b>den</b> …-n"],["indéfini","einem","einer","einem","—"]],"th":true},
   {"h":"Les prépositions + datif","p":"Retiens la chanson : « <b>aus, bei, mit, nach, seit, von, zu</b> » (sur l’air de « Frère Jacques »).","ex":[["Ich fahre <b>mit dem</b> Zug.","Je vais en train."],["Ich fahre <b>zum</b> Bahnhof (zu + dem).","Je vais à la gare."],["Ich fahre <b>zur</b> Arbeit (zu + der).","Je vais au travail."],["Ich fahre <b>nach</b> Zürich / <b>nach</b> Hause.","Je vais à Zurich / à la maison."],["Ich komme <b>vom</b> Arzt.","Je reviens du médecin."]]},
   {"h":"nach ou zu ?","p":"<b>nach</b> + ville / pays sans article / Hause. <b>zu</b> + personne, magasin, lieu précis : zu Anna, zum Supermarkt, zur Post."}
  ],
  "astuce":"Contractions à connaître : <b>zum</b> = zu dem, <b>zur</b> = zu der, <b>vom</b> = von dem, <b>beim</b> = bei dem.",
  "piege":"Au datif pluriel, le nom prend aussi un <b>-n</b> : mit den Kinder<b>n</b>.",
  "quiz":[
   ["Ich fahre mit ___ Bus.",["dem","den","der"],"der Bus → datif → dem."],
   ["Ich gehe ___ Post.",["zur","zum","nach"],"die Post → zu der → zur."],
   ["Wir fahren ___ Deutschland.",["nach","zu","in"],"Pays sans article → nach."],
   ["Ich komme ___ Arbeit.",["von der","von die","vom"],"die Arbeit → datif → der."]
  ]
 },
 "v":[
  ["der","Zug","die Züge","le train","1f686"],
  ["der","Bus","die Busse","le bus","1f68c"],
  ["das","Auto","die Autos","la voiture","1f697"],
  ["das","Fahrrad","die Fahrräder","le vélo","1f6b2"],
  ["das","Flugzeug","die Flugzeuge","l’avion","2708-fe0f"],
  ["die","Fahrkarte","die Fahrkarten","le billet","1f3ab"],
  ["der","Fahrplan","die Fahrpläne","l’horaire","1f5d3-fe0f"],
  ["das","Gleis","die Gleise","la voie, le quai","1f6e4-fe0f"],
  ["die","Haltestelle","die Haltestellen","l’arrêt","1f68f"],
  ["die","Verspätung","die Verspätungen","le retard","23f1-fe0f"],
  ["der","Koffer","die Koffer","la valise","1f9f3"],
  ["die","Tankstelle","die Tankstellen","la station-service","26fd"],
  ["der","Stau","die Staus","l’embouteillage","1f6a6"],
  ["","umsteigen","","changer (de train)","1f501"]
 ],
 "mission":"Dis ton prochain trajet à voix haute : « Ich fahre mit dem Zug von Basel nach Bern. »",
 "vid":[["Jv2MDMXNf0M","AllemandCompris","Le datif enfin expliqué clairement","6:37"],["M2Sv9UEaPO4","AllemandCompris","Les prépositions in, an, vor, auf + datif","4:12"]],
 "src":{"y":"CDgG2K7Kbbs","t":"German Prepositions With Dative","d":"4:32"},
 "lq":[
  ["das Auto → « devant la voiture » se dit…",["vor dem Auto","vor das Auto","vor der Auto"],"Lieu → datif : das → dem."],
  ["die Bank → « sur le banc » se dit…",["auf der Bank","auf die Bank","auf dem Bank"],"Datif : die → der."],
  ["« neben dem Baum » : où est Janusz ?",["à côté de l’arbre","dans l’arbre","derrière l’arbre"],"neben = à côté de."],
  ["Pourquoi Janusz ne prend-il pas de bière ?",["Il est au régime","Il n’aime pas ça","Il conduit"],"« auf Diät » = au régime."]
 ],
 "gap":[
  ["Ich fahre mit ___ Zug. (der)","dem"],
  ["Wir gehen ___ Post. (zu + der)","zur"],
  ["Sie fährt ___ Italien. (vers)","nach"]
 ],
 "ph":[
  ["Ich fahre mit dem Bus.","Je prends le bus."],
  ["Wir fahren morgen nach Zürich.","Demain, nous allons à Zurich."],
  ["Der Zug hat Verspätung.","Le train a du retard."],
  ["Ich komme gerade vom Arzt.","Je reviens du médecin."]
 ]
},
{
 "id":"k8",
 "t":"Was man so braucht",
 "fr":"Vêtements et achats",
 "lvl":"A1",
 "img":"1f6cd-fe0f",
 "g":{
  "t":"Les pronoms au datif : mir, dir… et gefallen",
  "intro":"« Ça <b>me</b> plaît » se dit avec un pronom au <b>datif</b> : « Das gefällt <b>mir</b>. » Même logique avec passen (aller), gehören (appartenir), helfen (aider).",
  "blocks":[
   {"h":"Les pronoms personnels","tbl":[["nominatif","accusatif","datif"],["ich","mich","<b>mir</b>"],["du","dich","<b>dir</b>"],["er / sie / es","ihn / sie / es","<b>ihm / ihr / ihm</b>"],["wir","uns","uns"],["ihr","euch","euch"],["sie / Sie","sie / Sie","<b>ihnen / Ihnen</b>"]],"th":true},
   {"h":"Verbes qui veulent le datif","ex":[["Die Jacke gefällt <b>mir</b>.","La veste me plaît."],["Passt <b>Ihnen</b> die Hose?","Le pantalon vous va ?"],["Kannst du <b>mir</b> helfen?","Peux-tu m’aider ?"],["Das Handy gehört <b>ihm</b>.","Le portable est à lui."]]},
   {"h":"Les couleurs","p":"rot, blau, grün, gelb, schwarz, weiß, grau, braun. « Die Jacke ist <b>blau</b>. » (après sein, l’adjectif ne change pas)."}
  ],
  "astuce":"mir / dir = « à moi / à toi ». Si en français tu peux dire « à quelqu’un » (plaire à, aider quelqu’un… ), pense datif.",
  "piege":"« Ich mag die Jacke » (accusatif, j’aime) mais « Die Jacke gefällt mir » (datif, elle me plaît) : la veste devient le sujet !",
  "quiz":[
   ["Die Schuhe gefallen ___.",["mir","mich","ich"],"gefallen + datif."],
   ["Kannst du ___ helfen?",["mir","mich","ich"],"helfen + datif."],
   ["Passt ___ die Größe M? (vous, poli)",["Ihnen","Sie","Ihr"],"Datif de Sie → Ihnen."],
   ["Das Buch gehört ___ (à elle).",["ihr","sie","ihm"],"sie → datif ihr."]
  ]
 },
 "v":[
  ["die","Hose","die Hosen","le pantalon","1f456"],
  ["das","Hemd","die Hemden","la chemise","1f454"],
  ["die","Jacke","die Jacken","la veste","1f9e5"],
  ["der","Schuh","die Schuhe","la chaussure","1f45f"],
  ["das","Kleid","die Kleider","la robe","1f457"],
  ["der","Pullover","die Pullover","le pull","1f9f6"],
  ["die","Mütze","die Mützen","le bonnet","1f9e2"],
  ["der","Schal","die Schals","l’écharpe","1f9e3"],
  ["die","Größe","die Größen","la taille","1f4cf"],
  ["das","Geld","—","l’argent","1f4b0"],
  ["die","Tasche","die Taschen","le sac","1f45c"],
  ["die","Brille","die Brillen","les lunettes","1f453"],
  ["","rot","","rouge","1f534"],
  ["","blau","","bleu","1f535"],
  ["","grün","","vert","1f7e2"]
 ],
 "mission":"Dans ton armoire, dis pour 5 vêtements : « Die Jacke ist blau. Sie gefällt mir. »",
 "vid":[["IiYJ4Dc8GIg","AllemandCompris","Les pronoms personnels à l’accusatif et au datif","5:52"],["pNZvm3JNZ20","AllemandCompris","Die Farben : les couleurs","4:21"]],
 "src":{"y":"jUOvnHOsvXM","t":"How to order Coffee in Germany? (German Dialogues for Beginners)","d":"4:56"},
 "lq":[
  ["Où sommes-nous ?",["dans un café à Berlin","dans une boulangerie à Vienne","chez Cari"],"La scène se passe dans un café berlinois."],
  ["Quelle phrase est la plus polie ?",["Könnte ich bitte einen Kaffee haben?","Ich will einen Kaffee.","Kaffee!"],"könnte + bitte = très poli."],
  ["Qu’est-ce qui rend une commande impolie ?",["oublier « bitte »","dire « gern »","parler lentement"],"« bitte » est attendu."],
  ["der Früchtetee, c’est…",["le thé aux fruits","le jus de fruits","la tarte aux fruits"],"die Früchte + der Tee."]
 ],
 "gap":[
  ["Die Jacke gefällt ___. (à moi)","mir"],
  ["Kannst du ___ helfen? (à lui)","ihm"],
  ["Passt ___ der Pullover? (à toi)","dir"]
 ],
 "ph":[
  ["Die Jacke gefällt mir sehr.","La veste me plaît beaucoup."],
  ["Kannst du mir bitte helfen?","Peux-tu m’aider, s’il te plaît ?"],
  ["Die Schuhe sind zu klein.","Les chaussures sont trop petites."],
  ["Ich suche einen roten Pullover.","Je cherche un pull rouge."]
 ]
},
{
 "id":"k9",
 "t":"Arbeit, Probleme und Termine",
 "fr":"Travail et rendez-vous",
 "lvl":"A1",
 "img":"1f6e0-fe0f",
 "g":{
  "t":"Les verbes de modalité et l’impératif",
  "intro":"Les verbes de modalité (pouvoir, devoir, vouloir…) fonctionnent comme un <b>duo</b> : le modal en 2e position, <b>l’infinitif à la fin</b>.",
  "blocks":[
   {"h":"Les 6 modaux","tbl":[["","können","müssen","wollen","dürfen","sollen","möchten"],["ich","kann","muss","will","darf","soll","möchte"],["du","kannst","musst","willst","darfst","sollst","möchtest"],["er/sie","kann","muss","will","darf","soll","möchte"],["wir/sie","können","müssen","wollen","dürfen","sollen","möchten"]],"th":true},
   {"h":"Le sens de chacun","tbl":[["können","pouvoir / savoir faire","Ich kann gut kochen."],["müssen","devoir (obligation)","Ich muss heute arbeiten."],["wollen","vouloir (fort)","Ich will Deutsch lernen."],["dürfen","avoir le droit","Hier darf man nicht rauchen."],["sollen","devoir (quelqu’un le dit)","Der Arzt sagt, ich soll mehr schlafen."]],"th":false},
   {"h":"L’impératif : donner une consigne","ex":[["Komm her! (du)","Viens ici !"],["Kommen Sie bitte! (Sie)","Venez s’il vous plaît !"],["Mach die Tür zu!","Ferme la porte !"],["Sitz! Platz! Bleib!","Assis ! Couché ! Reste ! (à un chien)"]]}
  ],
  "astuce":"Modal + infinitif = une pince : <b>Ich muss</b> heute im Büro die Rechnung <b>kontrollieren</b>. Tout ce qui est au milieu est pincé.",
  "piege":"Au ich et er, les modaux n’ont <b>pas de -t</b> : ich kann, er kann (pas « er kannt »).",
  "quiz":[
   ["Ich ___ heute nicht kommen.",["kann","kannst","können"],"ich → kann."],
   ["Er muss heute lange ___.",["arbeiten","arbeitet","gearbeitet"],"Infinitif à la fin."],
   ["Hier ___ man nicht parken (interdit).",["darf","muss","will"],"Permission/interdiction → dürfen."],
   ["Impératif « du » de kommen ?",["Komm!","Kommst!","Kommen!"],"On enlève -st : du kommst → Komm!"]
  ]
 },
 "v":[
  ["der","Termin","die Termine","le rendez-vous","1f4c5"],
  ["die","Besprechung","die Besprechungen","la réunion","1f465"],
  ["der","Kollege","die Kollegen","le collègue","1f9d1-200d-1f527"],
  ["der","Chef","die Chefs","le chef","1f468-200d-1f4bc"],
  ["die","Maschine","die Maschinen","la machine","2699-fe0f"],
  ["der","Fehler","die Fehler","l’erreur, la panne","26a0-fe0f"],
  ["das","Problem","die Probleme","le problème","2757"],
  ["der","Schreibtisch","die Schreibtische","le bureau (meuble)","1f5a5-fe0f"],
  ["die","Temperatur","die Temperaturen","la température","1f321-fe0f"],
  ["der","Computer","die Computer","l’ordinateur","1f4bb"],
  ["die","E-Mail","die E-Mails","l’e-mail","1f4e7"],
  ["","reparieren","","réparer","1f527"],
  ["","kontrollieren","","contrôler","2705"],
  ["die","Pause","die Pausen","la pause","2615"]
 ],
 "mission":"Au travail, dis en allemand 3 choses que tu dois faire (müssen) et 1 chose que tu ne peux pas faire (nicht können).",
 "vid":[["iukxaQMYOag","AllemandCompris","Les verbes modaux en allemand","5:37"],["6f0SVwHHFr8","AllemandCompris","Donner un ordre : l’impératif","5:04"]],
 "src":{"y":"QBBlMrj0lTw","t":"Learn all German Modal Verbs in 8 Minutes","d":""},
 "lq":[
  ["Quel verbe de modalité arrive en premier ?",["können","müssen","wollen"],"L’ordre : können, sollen, müssen, wollen, dürfen, mögen."],
  ["« Du ___ schlafen. » Quelle forme est juste ?",["musst","muss","müsst"],"C’est la correction donnée sous la vidéo : du musst."],
  ["« Er will Gras essen » signifie…",["Il veut manger de l’herbe","Il doit manger de l’herbe","Il peut manger de l’herbe"],"wollen = vouloir."],
  ["Combien de verbes de modalité la vidéo présente-t-elle ?",["six","quatre","dix"],"können, sollen, müssen, wollen, dürfen, mögen."]
 ],
 "gap":[
  ["Ich ___ heute arbeiten. (müssen)","muss"],
  ["Hier ___ man nicht rauchen. (dürfen)","darf"],
  ["___ du mir helfen? (können)","Kannst"]
 ],
 "ph":[
  ["Ich muss heute lange arbeiten.","Je dois travailler longtemps aujourd’hui."],
  ["Kannst du das reparieren?","Peux-tu réparer ça ?"],
  ["Mach bitte die Tür zu.","Ferme la porte, s’il te plaît."],
  ["Hier darf man nicht parken.","Ici, on n’a pas le droit de se garer."]
 ]
},
{
 "id":"k10",
 "t":"Freizeit und Gesundheit",
 "fr":"Loisirs et santé",
 "lvl":"A1",
 "img":"1fa7a",
 "g":{
  "t":"Le corps, wehtun et tous les possessifs",
  "intro":"Pour dire où tu as mal : « <b>Mir</b> tut <b>der Rücken</b> weh. » (littéralement : à moi fait le dos mal). Et on complète les possessifs.",
  "blocks":[
   {"h":"Tous les possessifs","tbl":[["ich","mein"],["du","dein"],["er / es","<b>sein</b>"],["sie (elle)","<b>ihr</b>"],["wir","unser"],["ihr","euer"],["sie / Sie","ihr / Ihr"]],"p":"Ils prennent tous les terminaisons de <b>ein</b> : sein<b>e</b> Frau, unser<b>en</b> Hund (accusatif masculin).","th":false},
   {"h":"Chez le médecin","ex":[["Mir tut der Kopf weh.","J’ai mal à la tête."],["Mir tun die Füße weh.","J’ai mal aux pieds. (pluriel → tun)"],["Ich habe Fieber / Husten / Schnupfen.","J’ai de la fièvre / de la toux / un rhume."],["Gute Besserung!","Bon rétablissement !"]]},
   {"h":"Loisirs : gern, lieber, am liebsten","ex":[["Ich spiele gern Fußball.","J’aime jouer au foot."],["Ich schwimme lieber.","Je préfère nager."],["Am liebsten wandere ich.","Ce que je préfère, c’est randonner."]]}
  ],
  "astuce":"« sein » = à lui, « ihr » = à elle. Le possessif dépend du <b>propriétaire</b>, pas de l’objet comme en français (son vélo à elle = <b>ihr</b> Fahrrad).",
  "piege":"« Ich habe Kopfschmerzen » (j’ai mal à la tête) est aussi juste et très courant.",
  "quiz":[
   ["Mir ___ der Rücken weh.",["tut","tun","tust"],"der Rücken = singulier → tut."],
   ["Anna und ___ Mann (son mari à elle).",["ihr","sein","seine"],"Propriétaire féminin → ihr."],
   ["Paul und ___ Hund.",["sein","ihr","seine"],"Propriétaire masculin, der Hund → sein."],
   ["Ich spiele ___ Tennis (j’aime).",["gern","lieber","liebe"],"gern = avec plaisir."]
  ]
 },
 "v":[
  ["der","Kopf","die Köpfe","la tête","1f5e3-fe0f"],
  ["der","Bauch","die Bäuche","le ventre","1f930"],
  ["der","Rücken","die Rücken","le dos","1f9cd"],
  ["das","Bein","die Beine","la jambe","1f9b5"],
  ["der","Fuß","die Füße","le pied","1f9b6"],
  ["die","Hand","die Hände","la main","270b"],
  ["der","Zahn","die Zähne","la dent","1f9b7"],
  ["das","Auge","die Augen","l’œil","1f441-fe0f"],
  ["der","Arzt","die Ärzte","le médecin","1fa7a"],
  ["das","Fieber","—","la fièvre","1f912"],
  ["die","Tablette","die Tabletten","le comprimé","1f48a"],
  ["das","Schwimmbad","die Schwimmbäder","la piscine","1f3ca"],
  ["","Fahrrad fahren","","faire du vélo","1f6b4"],
  ["","wandern","","randonner","1f97e"]
 ],
 "mission":"Après ta séance de sport, dis où tu as mal : « Mir tun die Beine weh! »",
 "vid":[["oItOR_Bqrrc","AllemandCompris","Au cabinet médical : dialogue et vocabulaire","3:51"],["2XAlhjG0Efs","AllemandCompris","unser, euer, ihr : les possessifs","4:22"]],
 "src":{"y":"CtxKpeYfKvw","t":"At the Pharmacy in Slow German","d":"14:22"},
 "lq":[
  ["Le grand A rouge sur une façade signale…",["une pharmacie","un hôpital","un arrêt de bus"],"C’est le signe des Apotheken en Allemagne."],
  ["der Notdienst, c’est…",["le service de garde","la caisse","la réduction"],"Une pharmacie ouverte la nuit ou le dimanche."],
  ["das Wärmepflaster sert contre…",["le mal de dos","la toux","le soleil"],"Un patch chauffant pour le dos."],
  ["Pour la toux, on peut prendre…",["un bonbon à la sauge","de la crème solaire","une pommade"],"das Salbeibonbon : der Salbei = la sauge."]
 ],
 "gap":[
  ["Mir ___ der Kopf weh. (tun)","tut"],
  ["Anna sucht ___ Brille. (sa, à elle)","ihre"],
  ["Ich spiele ___ Fußball. (j’aime)","gern|gerne"]
 ],
 "ph":[
  ["Mir tut der Rücken weh.","J’ai mal au dos."],
  ["Ich habe seit gestern Fieber.","J’ai de la fièvre depuis hier."],
  ["Haben Sie etwas gegen Husten?","Avez-vous quelque chose contre la toux ?"],
  ["Am Wochenende gehe ich gern wandern.","Le week-end, j’aime aller randonner."]
 ]
},
{
 "id":"k11",
 "t":"Wohnen",
 "fr":"Le logement",
 "lvl":"A1",
 "img":"1f3e0",
 "g":{
  "t":"Wo? ou Wohin? Les prépositions à deux cas",
  "intro":"9 prépositions changent de cas selon la question : <b>Wo?</b> (où on est, immobile) → <b>datif</b>. <b>Wohin?</b> (où on va, mouvement) → <b>accusatif</b>.",
  "blocks":[
   {"h":"Les 9 prépositions","tbl":[["in","dans"],["an","contre, au bord"],["auf","sur (posé)"],["über","au-dessus"],["unter","sous"],["vor","devant"],["hinter","derrière"],["neben","à côté"],["zwischen","entre"]],"th":false},
   {"h":"Immobile ou en mouvement ?","ex":[["Das Buch <b>liegt</b> auf <b>dem</b> Tisch. (Wo? → datif)","Le livre est sur la table."],["Ich <b>lege</b> das Buch auf <b>den</b> Tisch. (Wohin? → accusatif)","Je pose le livre sur la table."],["Ich bin <b>im</b> Keller.","Je suis à la cave."],["Ich gehe <b>in den</b> Keller.","Je descends à la cave."]]},
   {"h":"Les verbes couples","tbl":[["immobile (datif)","mouvement (acc.)"],["liegen (être couché)","legen (poser à plat)"],["stehen (être debout)","stellen (poser debout)"],["hängen (être accroché)","hängen (accrocher)"],["sein / sitzen","gehen / setzen"]],"th":true}
  ],
  "astuce":"Le datif ne bouge pas : <b>D</b>atif = <b>D</b>odo. L’accusatif est une flèche → : <b>A</b>ccusatif = <b>A</b>ction.",
  "piege":"Contractions : <b>im</b> = in dem, <b>ins</b> = in das, <b>am</b> = an dem.",
  "quiz":[
   ["Die Katze schläft unter ___ Bett.",["dem","das","den"],"Immobile (Wo?) → datif, das Bett → dem."],
   ["Ich stelle die Flasche in ___ Kühlschrank.",["den","dem","der"],"Mouvement → accusatif, der Kühlschrank → den."],
   ["Ich gehe ___ Kino.",["ins","im","in"],"Mouvement + das Kino → ins."],
   ["Das Bild ___ an der Wand.",["hängt","hängst","legt"],"Être accroché → hängen."]
  ]
 },
 "v":[
  ["die","Wohnung","die Wohnungen","l’appartement","1f3e2"],
  ["das","Haus","die Häuser","la maison","1f3e0"],
  ["die","Küche","die Küchen","la cuisine","1f373"],
  ["das","Wohnzimmer","die Wohnzimmer","le salon","1f6cb-fe0f"],
  ["das","Schlafzimmer","die Schlafzimmer","la chambre","1f6cf-fe0f"],
  ["das","Bad","die Bäder","la salle de bain","1f6c1"],
  ["der","Keller","die Keller","la cave","1fa9c"],
  ["der","Garten","die Gärten","le jardin","1f337"],
  ["der","Tisch","die Tische","la table","1fa91"],
  ["der","Stuhl","die Stühle","la chaise","1fa91"],
  ["das","Bett","die Betten","le lit","1f6cc"],
  ["der","Schrank","die Schränke","l’armoire","1f6aa"],
  ["der","Kühlschrank","die Kühlschränke","le frigo","1f9ca"],
  ["die","Lampe","die Lampen","la lampe","1f4a1"],
  ["der","Rasenmäher","die Rasenmäher","la tondeuse","1f331"]
 ],
 "mission":"En rangeant, commente : « Ich lege das Spielzeug in die Kiste. Es liegt jetzt in der Kiste. »",
 "vid":[["-TPWu4hct1M","AllemandCompris","Locatif ou directif ? Prépositions + acc. ou datif","5:53"],["M2Sv9UEaPO4","AllemandCompris","in, an, vor, auf + datif","4:12"]],
 "src":{"y":"McbEFTuRlZo","t":"Showing our house","d":"5:16"},
 "lq":[
  ["Où se trouve la maison ?",["à la campagne","au centre de Berlin","à la mer"],"auf dem Land = à la campagne."],
  ["Que fait Dimitris ?",["la vaisselle","la cuisine","la sieste"],"Internet ne marche pas, alors il fait la vaisselle."],
  ["Où est Justyna au début ?",["sous la couverture","dans le jardin","à la cuisine"],"unter der Decke : lieu → datif."],
  ["À Berlin, l’appartement donne sur…",["une grande rue bruyante","un grand jardin","une forêt"],"Pas de jardin, eine laute Hauptstraße."]
 ],
 "gap":[
  ["Das Buch liegt auf ___ Tisch. (der)","dem"],
  ["Ich gehe in ___ Küche. (die)","die"],
  ["Wir sind ___ Garten. (in + dem)","im"]
 ],
 "ph":[
  ["Das Handy liegt auf dem Tisch.","Le portable est sur la table."],
  ["Ich stelle die Lampe ins Schlafzimmer.","Je mets la lampe dans la chambre."],
  ["Unsere Wohnung hat drei Zimmer.","Notre appartement a trois pièces."],
  ["Die Katze schläft unter dem Bett.","Le chat dort sous le lit."]
 ]
},
{
 "id":"k12",
 "t":"Ein Wochenende in Berlin",
 "fr":"Week-end et visites",
 "lvl":"A1",
 "img":"1f3db-fe0f",
 "g":{
  "t":"Comparer et parler des projets",
  "intro":"Fin du A1 : on compare (plus grand, le plus beau) et on parle de ses projets avec le présent + un mot de temps.",
  "blocks":[
   {"h":"Comparatif et superlatif","tbl":[["groß","größ<b>er</b> als","am größ<b>ten</b>"],["schön","schön<b>er</b> als","am schön<b>sten</b>"],["alt","ält<b>er</b> als","am ält<b>esten</b>"],["gut","<b>besser</b> als","am <b>besten</b>"],["gern","<b>lieber</b>","am <b>liebsten</b>"],["viel","<b>mehr</b>","am <b>meisten</b>"]],"th":false},
   {"h":"als ou wie ?","ex":[["Berlin ist größer <b>als</b> Bern.","Berlin est plus grand que Berne. (différent → als)"],["Bern ist so schön <b>wie</b> Luzern.","Berne est aussi belle que Lucerne. (égal → wie)"]]},
   {"h":"Le futur proche = présent","ex":[["Morgen fahre ich nach Berlin.","Demain je vais à Berlin."],["Nächstes Wochenende besuchen wir das Museum.","Le week-end prochain on visite le musée."]]}
  ],
  "astuce":"« als » = différent, « wie » = pareil. Pense « <b>w</b>ie = <b>w</b>ie pareil ».",
  "piege":"Les adjectifs courts prennent souvent un Umlaut : alt → <b>ä</b>lter, jung → j<b>ü</b>nger, groß → gr<b>ö</b>ßer.",
  "quiz":[
   ["Zürich ist größer ___ Basel.",["als","wie","dann"],"Différence → als."],
   ["Comparatif de gut ?",["besser","guter","güter"],"Irrégulier : gut, besser, am besten."],
   ["Ich trinke ___ Tee als Kaffee (préférer).",["lieber","gerner","mehr gern"],"gern → lieber."],
   ["Mein Bruder ist so alt ___ ich.",["wie","als","wenn"],"Égalité → so … wie."]
  ]
 },
 "v":[
  ["das","Hotel","die Hotels","l’hôtel","1f3e8"],
  ["das","Zimmer","die Zimmer","la chambre","1f6cf-fe0f"],
  ["das","Museum","die Museen","le musée","1f3db-fe0f"],
  ["die","Sehenswürdigkeit","die Sehenswürdigkeiten","le monument à voir","1f5fd"],
  ["der","Stadtplan","die Stadtpläne","le plan de la ville","1f5fa-fe0f"],
  ["das","Konzert","die Konzerte","le concert","1f3a4"],
  ["das","Theater","die Theater","le théâtre","1f3ad"],
  ["der","Turm","die Türme","la tour","1f5fc"],
  ["die","Mauer","die Mauern","le mur","1f9f1"],
  ["das","Schiff","die Schiffe","le bateau","1f6a2"],
  ["die","Kamera","die Kameras","l’appareil photo","1f4f7"],
  ["das","Souvenir","die Souvenirs","le souvenir","1f381"]
 ],
 "mission":"Prépare un mini-guide de ta ville pour un touriste allemand : 3 lieux, 3 comparaisons.",
 "vid":[["STXG2r26auw","AllemandCompris","Comparer à l’aide d’un adjectif","4:52"],["WyMmdN0KiMg","AllemandCompris","Ne plus confondre wie et als","3:17"]],
 "src":{"y":"8QTb4is_fKw","t":"Hoch, höher am höchsten!","d":"4:04"},
 "lq":[
  ["Où la vidéo est-elle tournée ?",["à Singapour","à Berlin","à Varsovie"],"Le tournage a lieu en voyage."],
  ["gern, lieber, …",["am liebsten","am gernsten","am besten"],"Irrégulier : gern, lieber, am liebsten."],
  ["viel, mehr, …",["am meisten","am vielsten","am mehrsten"],"Irrégulier : viel, mehr, am meisten."],
  ["hoch, höher, …",["am höchsten","am hochsten","am höhersten"],"Le ch disparaît dans höher, puis revient."]
 ],
 "gap":[
  ["Zürich ist ___ als Bern. (groß)","größer"],
  ["Dieser Kaffee ist am ___. (gut)","besten"],
  ["Ich trinke ___ Tee als Kaffee. (gern)","lieber"]
 ],
 "ph":[
  ["Berlin ist größer als Hamburg.","Berlin est plus grande que Hambourg."],
  ["Morgen besuchen wir das Museum.","Demain, nous visitons le musée."],
  ["Der Turm ist sehr hoch.","La tour est très haute."],
  ["Ich reise am liebsten im Sommer.","Je préfère voyager en été."]
 ]
},
{
 "id":"a2-1",
 "t":"Weil, dass, wenn",
 "fr":"Relier ses idées",
 "lvl":"A2",
 "img":"1f517",
 "g":{
  "t":"La subordonnée : le verbe file à la fin",
  "intro":"Avec <b>weil</b> (parce que), <b>dass</b> (que), <b>wenn</b> (si, quand), <b>ob</b> (si = est-ce que), le verbe conjugué <b>saute à la fin</b> de la subordonnée. C’est le « kick » du verbe.",
  "blocks":[
   {"h":"Principale + subordonnée","ex":[["Ich bleibe zu Hause, <b>weil</b> ich krank <b>bin</b>.","Je reste à la maison parce que je suis malade."],["Ich glaube, <b>dass</b> er heute <b>kommt</b>.","Je crois qu’il vient aujourd’hui."],["<b>Wenn</b> es regnet, <b>bleibe</b> ich hier.","S’il pleut, je reste ici. (verbe-virgule-verbe)"],["Weißt du, <b>ob</b> der Zug Verspätung <b>hat</b>?","Sais-tu si le train a du retard ?"]]},
   {"h":"weil ou denn ?","p":"Même sens (parce que), mais <b>denn</b> ne change pas l’ordre : « Ich bleibe zu Hause, <b>denn</b> ich <b>bin</b> krank. » C’est une bonne roue de secours à l’oral."},
   {"h":"Le Perfekt et les modaux dans la subordonnée","ex":[["…, weil ich gestern lange gearbeitet <b>habe</b>.","…parce que j’ai longtemps travaillé hier."],["…, dass ich morgen arbeiten <b>muss</b>.","…que je dois travailler demain."]]}
  ],
  "astuce":"Quand la subordonnée commence la phrase, on a <b>verbe, virgule, verbe</b> : « Wenn ich Zeit <b>habe</b>, <b>lerne</b> ich Deutsch. »",
  "piege":"Ne confonds pas <b>das</b> (article / pronom) et <b>dass</b> (conjonction « que »). Si tu peux remplacer par « dies », c’est das.",
  "quiz":[
   ["Ich lerne Deutsch, weil ich in der Schweiz ___.",["wohne","wohnen","ich wohne"],"Verbe conjugué à la fin."],
   ["Er sagt, ___ er keine Zeit hat.",["dass","das","ob"],"« que » → dass."],
   ["Wenn es schneit, ___ wir Ski.",["fahren","wir fahren","fahren wir nicht"],"Verbe, virgule, verbe."],
   ["Ich weiß nicht, ___ er kommt.",["ob","wenn","dass"],"« si » de question indirecte → ob."]
  ]
 },
 "v":[
  ["","weil","","parce que","1f517"],
  ["","dass","","que","1f4ac"],
  ["","wenn","","si, quand","2753"],
  ["","ob","","si (est-ce que)","1f914"],
  ["","obwohl","","bien que","2696-fe0f"],
  ["die","Meinung","die Meinungen","l’opinion","1f4ad"],
  ["der","Grund","die Gründe","la raison","1f3af"],
  ["","glauben","","croire","1f64f"],
  ["","hoffen","","espérer","1f91e"],
  ["","wissen","","savoir","1f9e0"]
 ],
 "mission":"Explique en 3 phrases avec weil pourquoi tu apprends l’allemand.",
 "vid":[["8a6aJSgew2U","AllemandCompris","La subordonnée avec weil","4:59"],["Wzeg0ozdnnY","Apprendre natur’allemand","WEIL, DENN, DA : traduire « parce que »","12:58"]],
 "src":{"y":"8Vmwekr6WN4","t":"Weil vs. Denn vs. Da","d":"6:51"},
 "lq":[
  ["weil, denn et da signifient tous…",["parce que","mais","donc"],"Trois mots pour donner une raison."],
  ["Après « denn », le verbe est…",["à sa place normale","à la fin","supprimé"],"denn relie deux phrases principales."],
  ["« Ich kann nicht arbeiten, weil ich Kopfschmerzen ___. »",["habe","haben","hat"],"weil → le verbe conjugué à la fin."],
  ["Que demande-t-on à Janusz ?",["de sortir les poubelles","de faire la cuisine","d’aller au travail"],"den Müll rausbringen = sortir les poubelles."]
 ],
 "gap":[
  ["Ich bleibe hier, ___ ich müde bin. (parce que)","weil|da"],
  ["Er sagt, ___ er später kommt. (que)","dass"],
  ["Weißt du, ___ sie kommt? (si)","ob"]
 ],
 "ph":[
  ["Ich lerne Deutsch, weil es Spaß macht.","J’apprends l’allemand parce que c’est amusant."],
  ["Ich glaube, dass er krank ist.","Je crois qu’il est malade."],
  ["Wenn es regnet, bleiben wir hier.","S’il pleut, nous restons ici."],
  ["Ich weiß nicht, ob er kommt.","Je ne sais pas s’il vient."]
 ]
},
{
 "id":"a2-2",
 "t":"Reflexive Verben",
 "fr":"Les verbes pronominaux",
 "lvl":"A2",
 "img":"1fa9e",
 "g":{
  "t":"sich freuen, sich waschen… : le « se » allemand",
  "intro":"Comme en français (se laver), certains verbes ont un pronom réfléchi : <b>mich, dich, sich, uns, euch, sich</b>.",
  "blocks":[
   {"h":"sich freuen (se réjouir)","tbl":[["ich","freue <b>mich</b>"],["du","freust <b>dich</b>"],["er / sie","freut <b>sich</b>"],["wir","freuen <b>uns</b>"],["ihr","freut <b>euch</b>"],["sie / Sie","freuen <b>sich</b>"]],"th":false},
   {"h":"Les plus fréquents","ex":[["Ich ziehe mich an.","Je m’habille."],["Ich dusche mich.","Je me douche."],["Ich interessiere mich für Sport.","Je m’intéresse au sport."],["Ich freue mich auf das Wochenende.","Je me réjouis du week-end (à venir)."],["Ich ärgere mich über den Stau.","Je m’énerve à cause du bouchon."]]},
   {"h":"Avec une partie du corps → datif","p":"« Ich wasche <b>mir</b> die Hände. » (je me lave les mains) : quand il y a déjà un COD, le réfléchi passe au datif (mir, dir)."}
  ],
  "astuce":"sich freuen <b>auf</b> = futur (j’ai hâte), sich freuen <b>über</b> = présent/passé (je suis content de).",
  "piege":"Des verbes pronominaux en français ne le sont pas en allemand : se promener = spazieren gehen, se souvenir = sich erinnern (lui l’est !).",
  "quiz":[
   ["Ich freue ___ auf die Ferien.",["mich","mir","sich"],"ich → mich."],
   ["Wir treffen ___ um 8.",["uns","euch","sich"],"wir → uns."],
   ["Er interessiert sich ___ Musik.",["für","auf","an"],"sich interessieren für."],
   ["Ich putze ___ die Zähne.",["mir","mich","sich"],"Partie du corps → datif mir."]
  ]
 },
 "v":[
  ["","sich freuen","","se réjouir","1f60a"],
  ["","sich anziehen","","s’habiller","1f455"],
  ["","sich ausruhen","","se reposer","1f60c"],
  ["","sich beeilen","","se dépêcher","1f3c3"],
  ["","sich erinnern","","se souvenir","1f4ad"],
  ["","sich treffen","","se retrouver","1f91d"],
  ["","sich ärgern","","s’énerver","1f624"],
  ["","sich interessieren","","s’intéresser","1f9d0"],
  ["die","Zahnbürste","die Zahnbürsten","la brosse à dents","1faa5"],
  ["der","Spiegel","die Spiegel","le miroir","1fa9e"]
 ],
 "mission":"Raconte ta routine du matin avec 4 verbes pronominaux.",
 "vid":[["MgR5yXYHdXM","AllemandCompris","Reflexive Verben : les verbes pronominaux","6:07"],["Q_icC-91bJ4","AllemandCompris","IL FAUT connaître ces verbes allemands !","11:09"]],
 "src":{"y":"LQiHX6OY_BI","t":"Our Morning Routine in Slow German","d":"8:14"},
 "lq":[
  ["À quelle heure Janusz se lève-t-il ?",["à 10 heures","à 8 heures","à 9 heures"],"Le réveil sonne à 8 h, puis à 9 h. Il se lève à 10 h."],
  ["Qu’écoute-t-il sous la douche ?",["du hip-hop","les infos","un podcast"],"Il allume son enceinte Bluetooth."],
  ["À qui est la grande armoire ?",["à Cari","à Janusz","à Manuel"],"Janusz a surtout trop de t-shirts."],
  ["Comment est le café ?",["noir, sans lait","avec du lait","très sucré"],"schwarz, ohne Milch."]
 ],
 "gap":[
  ["Ich freue ___ auf den Urlaub. (pronom)","mich"],
  ["Er wäscht ___ jeden Morgen. (pronom)","sich"],
  ["Ich putze ___ die Zähne. (pronom)","mir"]
 ],
 "ph":[
  ["Ich ziehe mich schnell an.","Je m’habille vite."],
  ["Wir treffen uns um acht Uhr.","Nous nous retrouvons à huit heures."],
  ["Er interessiert sich für Musik.","Il s’intéresse à la musique."],
  ["Freust du dich auf das Wochenende?","Te réjouis-tu du week-end ?"]
 ]
},
{
 "id":"a2-3",
 "t":"Die vier Fälle",
 "fr":"Les 4 cas et l’adjectif",
 "lvl":"A2",
 "img":"1f9e9",
 "g":{
  "t":"Les cas en un coup d’œil + l’adjectif devant le nom",
  "intro":"Le <b>cas</b> dit le <b>rôle</b> du mot dans la phrase : qui fait (nominatif), quoi (accusatif), à qui (datif), de qui (génitif). L’article change, et l’adjectif s’adapte derrière lui.",
  "blocks":[
   {"h":"Le tableau magique des articles","tbl":[["","m.","f.","n.","pl."],["Nom. (qui ?)","der","die","das","die"],["Acc. (quoi ?)","den","die","das","die"],["Dat. (à qui ?)","dem","der","dem","den"],["Gén. (de qui ?)","des","der","des","der"]],"th":true},
   {"h":"L’adjectif après der / die / das","p":"Règle simple : <b>-e</b> dans les 5 cas « faciles » (nominatif sg. + accusatif f./n.), <b>-en</b> partout ailleurs.","ex":[["der rot<b>e</b> Zug","le train rouge"],["Ich nehme den rot<b>en</b> Zug.","Je prends le train rouge."],["mit dem rot<b>en</b> Zug","avec le train rouge"]]},
   {"h":"L’adjectif après ein (sans info de genre)","p":"Si l’article ne montre pas le genre, c’est l’adjectif qui le montre : ein gut<b>er</b> Wein (der), ein gut<b>es</b> Bier (das), eine gut<b>e</b> Suppe."}
  ],
  "astuce":"L’adjectif est un « relais » : si l’article a déjà dit le genre (der, das), l’adjectif se repose (-e/-en). Sinon, il prend le relais (-er, -es).",
  "piege":"Au pluriel sans article : « Ich esse frisch<b>e</b> Äpfel. »",
  "quiz":[
   ["Ich kaufe ___ Tisch.",["den","der","dem"],"Accusatif masculin → den."],
   ["Mit ___ Kindern.",["den","dem","der"],"Datif pluriel → den."],
   ["Das ist ein gut___ Wein.",["er","es","en"],"ein + masculin nominatif → -er."],
   ["Ich trinke das kalt___ Wasser.",["e","en","es"],"Après das, accusatif neutre → -e."]
  ]
 },
 "v":[
  ["","groß","","grand","1f418"],
  ["","klein","","petit","1f42d"],
  ["","neu","","neuf, nouveau","2728"],
  ["","alt","","vieux","1f3da-fe0f"],
  ["","warm","","chaud","1f525"],
  ["","kalt","","froid","2744-fe0f"],
  ["","schnell","","rapide","26a1"],
  ["","langsam","","lent","1f422"],
  ["","teuer","","cher","1f48e"],
  ["","billig","","bon marché","1f3f7-fe0f"]
 ],
 "mission":"Décris 5 objets de ta cuisine avec un adjectif : « der große Kühlschrank, die alte Lampe ».",
 "vid":[["itGipUsxPYk","AllemandCompris","Comprendre les 4 cas facilement","4:48"],["9VLAIlNttqU","SCOL’AVENIR","Comprendre les déclinaisons (nominatif, accusatif, datif)","17:35"]],
 "src":{"y":"gxJ2ghkTBCs","t":"German Prepositions with Dative and Accusative (Wo ist Justyna?)","d":"7:42"},
 "lq":[
  ["Avec le datif, on répond à la question…",["Wo?","Wohin?","Wann?"],"wo = lieu sans mouvement."],
  ["Avec l’accusatif, on répond à la question…",["Wohin?","Wo?","Wer?"],"wohin = direction."],
  ["« Justyna geht durch das Geschäft. » Elle…",["traverse le magasin","sort du magasin","attend devant"],"durch + accusatif = à travers."],
  ["Justyna travaille aujourd’hui pour…",["Easy Polish","une agence de voyage","la Tagesschau"],"Elle était venue adolescente, en échange."]
 ],
 "gap":[
  ["Ich nehme den rot___ Zug. (terminaison)","en"],
  ["Das ist ein gut___ Wein. (terminaison)","er"],
  ["Er hilft ___ Kind. (das)","dem"]
 ],
 "ph":[
  ["Ich kaufe den alten Tisch.","J’achète la vieille table."],
  ["Sie wohnt in einem kleinen Haus.","Elle habite dans une petite maison."],
  ["Der neue Kollege kommt heute.","Le nouveau collègue vient aujourd’hui."],
  ["Wir fahren mit dem schnellen Zug.","Nous prenons le train rapide."]
 ]
},
{
 "id":"a2-4",
 "t":"Präteritum",
 "fr":"Le passé écrit (prétérit)",
 "lvl":"A2",
 "img":"1f4dc",
 "g":{
  "t":"Le prétérit : le passé des histoires",
  "intro":"Le <b>Präteritum</b> est le passé des livres et des contes (« Es <b>war</b> einmal… »). À l’oral, on l’utilise surtout pour <b>sein, haben</b> et les modaux.",
  "blocks":[
   {"h":"Verbes réguliers : -te","tbl":[["ich","mach<b>te</b>"],["du","mach<b>test</b>"],["er / sie","mach<b>te</b>"],["wir","mach<b>ten</b>"],["sie / Sie","mach<b>ten</b>"]],"th":false},
   {"h":"Les modaux au prétérit (sans Umlaut)","tbl":[["können","ich konnte"],["müssen","ich musste"],["wollen","ich wollte"],["dürfen","ich durfte"]],"th":false},
   {"h":"Irréguliers fréquents","tbl":[["gehen","ging"],["kommen","kam"],["fahren","fuhr"],["sehen","sah"],["geben","gab"],["finden","fand"]],"th":false}
  ],
  "astuce":"Au prétérit, ich et er sont <b>identiques</b> : ich war, er war. ich konnte, er konnte.",
  "piege":"Wenn / als : pour une seule fois dans le passé → <b>als</b> : « Als ich 10 war, … »",
  "quiz":[
   ["Gestern ___ ich keine Zeit.",["hatte","habte","hat"],"haben → hatte."],
   ["Als Kind ___ ich in Paris.",["wohnte","wohne","gewohnt"],"Régulier → -te."],
   ["Er ___ nicht kommen.",["konnte","könnte","kannte"],"können → konnte."],
   ["Prétérit de gehen (ich) ?",["ging","gehte","gang"],"Irrégulier : ging."]
  ]
 },
 "v":[
  ["","war","","étais (sein)","1f570-fe0f"],
  ["","hatte","","avais (haben)","1f4e6"],
  ["","ging","","allais (gehen)","1f6b6"],
  ["","kam","","venais (kommen)","1f6aa"],
  ["","fuhr","","roulais (fahren)","1f697"],
  ["","sah","","voyais (sehen)","1f440"],
  ["das","Märchen","die Märchen","le conte","1f9da"],
  ["die","Kindheit","—","l’enfance","1f9f8"]
 ],
 "mission":"Raconte un souvenir d’enfance en 4 phrases : « Als ich klein war, … »",
 "vid":[["rsGphSvq7ZM","AllemandCompris","Parfait et prétérit : pourquoi deux temps du passé ?","4:49"],["olmbTkV_uoo","Apprendre natur’allemand","WENN ou ALS : comment savoir ?","7:06"]],
 "src":{"y":"fB12-T5jC30","t":"These Verbs Always Use The Simple Past","d":"10:02"},
 "lq":[
  ["À l’oral, le passé le plus courant est…",["le Perfekt","le Präteritum","le futur"],"Le Präteritum sonne plus écrit."],
  ["Quels verbes restent au Präteritum, même à l’oral ?",["sein, haben et les modaux","tous les verbes","les verbes séparables"],"war, hatte, konnte, wollte…"],
  ["« Manuel wollte schon immer einen Podcast haben » :",["il en rêvait depuis toujours","il a arrêté son podcast","il n’en veut pas"],"wollte = voulait."],
  ["« Dani ist neu in Berlin » signifie que Dani…",["vient d’arriver à Berlin","quitte Berlin","travaille à Berlin depuis longtemps"],"neu in = nouveau dans une ville."]
 ],
 "gap":[
  ["Als Kind ___ ich in Paris. (wohnen)","wohnte"],
  ["Ich ___ gestern nicht kommen. (können)","konnte"],
  ["Es ___ einmal ein König. (sein)","war"]
 ],
 "ph":[
  ["Gestern konnte ich nicht schlafen.","Hier, je n’arrivais pas à dormir."],
  ["Als Kind hatte ich einen Hund.","Enfant, j’avais un chien."],
  ["Er ging allein nach Hause.","Il est rentré seul à la maison."],
  ["Wir mussten lange warten.","Nous avons dû attendre longtemps."]
 ]
},
{
 "id":"a2-5",
 "t":"Futur mit werden",
 "fr":"Le futur et les prévisions",
 "lvl":"A2",
 "img":"1f52e",
 "g":{
  "t":"werden + infinitif",
  "intro":"Le futur se forme avec <b>werden</b> en 2e position et l’infinitif à la fin. On l’utilise pour les promesses, les prévisions et les suppositions.",
  "blocks":[
   {"h":"werden","tbl":[["ich","werde"],["du","<b>wirst</b>"],["er / sie","<b>wird</b>"],["wir","werden"],["ihr","werdet"],["sie / Sie","werden"]],"th":false},
   {"h":"Exemples","ex":[["Morgen <b>wird</b> es regnen.","Demain il pleuvra."],["Ich <b>werde</b> dich anrufen.","Je t’appellerai."],["Er <b>wird</b> wohl krank sein.","Il doit être malade (supposition)."]]},
   {"h":"werden seul = devenir","ex":[["Ich werde 40.","Je vais avoir 40 ans."],["Es wird kalt.","Il commence à faire froid."]]}
  ],
  "astuce":"Pour un projet sûr avec une date, le présent suffit (« Morgen fahre ich »). werden ajoute une promesse ou un doute.",
  "piege":"« Ich will » = je veux (vouloir), pas « je vais » ! Futur = <b>ich werde</b>.",
  "quiz":[
   ["Morgen ___ es schneien.",["wird","will","werdet"],"es → wird."],
   ["Du ___ das schaffen!",["wirst","wirdst","werdest"],"du → wirst."],
   ["« Je vais devenir professeur. »",["Ich werde Lehrer.","Ich will Lehrer.","Ich bin Lehrer werden."],"werden = devenir."]
  ]
 },
 "v":[
  ["die","Zukunft","—","l’avenir","1f52e"],
  ["der","Plan","die Pläne","le plan, projet","1f5d2-fe0f"],
  ["das","Ziel","die Ziele","le but","1f3af"],
  ["die","Wettervorhersage","die Wettervorhersagen","la météo (prévision)","26c5"],
  ["","morgen","","demain","27a1-fe0f"],
  ["","übermorgen","","après-demain","23ed-fe0f"],
  ["","bald","","bientôt","23f3"],
  ["","wahrscheinlich","","probablement","1f3b2"]
 ],
 "mission":"Fais 3 prévisions pour l’année prochaine avec werden (travail, famille, allemand).",
 "vid":[["J_qnQNkfc9A","AllemandCompris","Das deutsche Futur : le futur allemand","2:53"]],
 "src":{"p":83,"t":"Hallo Cari in der Zukunft","d":"22:06","a":16,"b":165},
 "lq":[
  ["Où est Cari pendant l’enregistrement ?",["dans sa chambre","dans l’ancien appartement","à la gare"],"Pour l’instant : un petit studio est prévu."],
  ["D’après Cari, le déménagement était en vrai…",["plus chaotique que dans l’émission","très calme","annulé"],"Le montage de Manuel l’a rendu plus calme."],
  ["Où était Manuel pendant le déménagement ?",["dans le nouvel appartement","dans l’ancien appartement","en vacances"],"Il a donc raté les scènes les plus chaotiques."],
  ["Tous les combien de temps Cari déménage-t-elle ?",["environ tous les cinq ans","chaque année","jamais"],"« im Schnitt … alle fünf Jahre »."]
 ],
 "gap":[
  ["Morgen ___ es regnen. (werden)","wird"],
  ["Ich ___ dich anrufen. (werden)","werde"],
  ["___ ihr umziehen? (werden)","Werdet"]
 ],
 "ph":[
  ["Morgen wird es kalt.","Demain, il va faire froid."],
  ["Ich werde dich bald besuchen.","Je te rendrai bientôt visite."],
  ["Wir werden nächstes Jahr umziehen.","Nous déménagerons l’année prochaine."],
  ["Er wird wahrscheinlich später kommen.","Il viendra probablement plus tard."]
 ]
},
{
 "id":"a2-6",
 "t":"Höflich sein",
 "fr":"Être poli : Konjunktiv II",
 "lvl":"A2",
 "img":"1f64f",
 "g":{
  "t":"könnte, würde, hätte : la politesse et les souhaits",
  "intro":"Le <b>Konjunktiv II</b> = notre conditionnel. Il sert d’abord à être <b>poli</b> et à exprimer des <b>souhaits</b>.",
  "blocks":[
   {"h":"Les formes à connaître","tbl":[["können","ich <b>könnte</b>","je pourrais"],["haben","ich <b>hätte</b>","j’aurais"],["sein","ich <b>wäre</b>","je serais"],["werden","ich <b>würde</b> + inf.","je ferais (tous les autres verbes)"]],"th":false},
   {"h":"Être poli","ex":[["<b>Könnten</b> Sie mir helfen?","Pourriez-vous m’aider ?"],["Ich <b>hätte</b> gern einen Kaffee.","J’aimerais un café."],["<b>Würden</b> Sie bitte das Fenster schließen?","Pourriez-vous fermer la fenêtre ?"]]},
   {"h":"Les rêves","ex":[["Ich <b>wäre</b> gern am Meer.","J’aimerais être à la mer."],["Wenn ich Zeit <b>hätte</b>, <b>würde</b> ich mehr lesen.","Si j’avais le temps, je lirais plus."]]}
  ],
  "astuce":"Formule magique du conditionnel : <b>würde + infinitif</b> marche pour presque tous les verbes.",
  "piege":"Les Umlauts font la différence : hatte (avais) / <b>hätte</b> (aurais), konnte / <b>könnte</b>, war / <b>wäre</b>.",
  "quiz":[
   ["___ Sie mir bitte helfen?",["Könnten","Konnten","Können ihr"],"Politesse → könnten."],
   ["Ich ___ gern ein Bier.",["hätte","hatte","habe gern"],"Commander poliment → hätte gern."],
   ["Wenn ich reich wäre, ___ ich ein Haus kaufen.",["würde","werde","wurde"],"Irréel → würde + inf."]
  ]
 },
 "v":[
  ["","Könnten Sie…?","","Pourriez-vous… ?","1f64b"],
  ["","Ich hätte gern…","","J’aimerais avoir…","2615"],
  ["","Würden Sie…?","","Voudriez-vous… ?","1f932"],
  ["","Das wäre toll!","","Ce serait génial !","1f929"],
  ["der","Wunsch","die Wünsche","le souhait","1f320"],
  ["der","Traum","die Träume","le rêve","1f4a4"],
  ["die","Bitte","die Bitten","la demande","1f64f"]
 ],
 "mission":"Au restaurant ou au guichet de la gare, utilise une phrase avec « Ich hätte gern » ou « Könnten Sie ».",
 "vid":[["sECAyCbrsn8","Le Petit Polyglotte","Konjunktiv II : les bases","4:03"],["lt8c9WEBhYc","Lingster Academy","Explication simple du subjonctif II","18:12"]],
 "src":{"p":244,"t":"Ultrahöflich Kaffee bestellen","d":"38:31","a":15,"b":125},
 "lq":[
  ["Qu’a apporté Cari ?",["des bonbons gélifiés","du café","un gâteau"],"Gummibärchen = oursons gélifiés."],
  ["Qui est Erik ?",["le nouveau professeur de l’équipe","le frère de Cari","un auditeur"],"L’équipe cherchait un Deutschlehrer."],
  ["Depuis quand Erik est-il dans l’équipe ?",["depuis juillet","depuis hier","depuis dix ans"],"« Seit Juli bist du schon dabei »."],
  ["Erik est dans le podcast…",["pour la première fois","chaque semaine","pour la dernière fois"],"zum ersten Mal = pour la première fois."]
 ],
 "gap":[
  ["Ich ___ gern einen Tee. (haben, poli)","hätte"],
  ["___ Sie mir bitte helfen? (können, poli)","Könnten"],
  ["Ich ___ jetzt gern am Meer. (sein, souhait)","wäre"]
 ],
 "ph":[
  ["Ich hätte gern einen Kaffee.","J’aimerais un café."],
  ["Könnten Sie mir bitte helfen?","Pourriez-vous m’aider, s’il vous plaît ?"],
  ["Das wäre wirklich sehr nett.","Ce serait vraiment très gentil."],
  ["Würden Sie bitte langsamer sprechen?","Pourriez-vous parler plus lentement ?"]
 ]
},
{
 "id":"a2-7",
 "t":"Verben mit Präpositionen",
 "fr":"Verbes à préposition",
 "lvl":"A2",
 "img":"1f3af",
 "g":{
  "t":"warten auf, denken an… et les mots en da- / wo-",
  "intro":"Beaucoup de verbes viennent avec <b>leur préposition fixe</b>. On les apprend en bloc, comme un nom avec son article.",
  "blocks":[
   {"h":"Les 10 indispensables","tbl":[["warten auf + A","attendre"],["denken an + A","penser à"],["sich freuen auf + A","avoir hâte de"],["sich interessieren für + A","s’intéresser à"],["sprechen über + A","parler de"],["Angst haben vor + D","avoir peur de"],["teilnehmen an + D","participer à"],["fragen nach + D","demander (qqch)"],["träumen von + D","rêver de"],["sich kümmern um + A","s’occuper de"]],"th":false},
   {"h":"Chose → da- / wo- ; personne → préposition + pronom","ex":[["Worauf wartest du? — Auf den Bus. Ich warte darauf.","Tu attends quoi ? — Le bus. Je l’attends."],["Auf wen wartest du? — Auf Anna. Ich warte auf sie.","Qui attends-tu ? — Anna."],["Ich denke oft daran.","J’y pense souvent."]]}
  ],
  "astuce":"Si la préposition commence par une voyelle, on ajoute un <b>r</b> : da<b>r</b>auf, wo<b>r</b>an, da<b>r</b>über.",
  "piege":"« Ich warte auf dich » (je t’attends) : pas de COD direct comme en français.",
  "quiz":[
   ["Ich warte ___ den Zug.",["auf","für","an"],"warten auf."],
   ["Ich denke oft ___ meine Kindheit.",["an","über","von"],"denken an."],
   ["___ interessierst du dich? — Für Fußball.",["Wofür","Für was","Wovon"],"Chose → wo(r) + préposition."],
   ["Er hat Angst ___ Hunden.",["vor","von","für"],"Angst haben vor + datif."]
  ]
 },
 "v":[
  ["","warten auf","","attendre","23f3"],
  ["","denken an","","penser à","1f4ad"],
  ["","sich kümmern um","","s’occuper de","1f931"],
  ["","teilnehmen an","","participer à","1f64b"],
  ["","sprechen über","","parler de","1f5e3-fe0f"],
  ["","träumen von","","rêver de","1f4a4"],
  ["die","Angst","die Ängste","la peur","1f628"],
  ["die","Sorge","die Sorgen","le souci","1f61f"]
 ],
 "mission":"Dis à qui ou à quoi tu penses en ce moment : « Ich denke an… Ich freue mich auf… »",
 "vid":[["OfExAPSoe4E","La Polyglotte","Quel pronom choisir : was, woran, worauf… (3 min)","3:54"]],
 "src":{"p":437,"t":"Tapetenwechsel","d":"29:49","a":15,"b":130},
 "lq":[
  ["D’où revient Erik ?",["de vacances","de l’hôpital","du bureau"],"« Frisch zurück aus deinem Urlaub »."],
  ["À quoi Cari fait-elle attention quand elle écrit à Erik ?",["aux virgules","à la politesse","aux couleurs"],"Sie achtet auf die Kommasetzung."],
  ["Pourquoi ?",["Elle a peur de ses corrections","Elle aime la grammaire","Il le lui a demandé"],"« Angst vor deinem Feedback »."],
  ["435 en allemand, c’est mot à mot…",["quatre cent cinq et trente","quatre cent trente-cinq","quatre trois cinq"],"vierhundertfünfunddreißig : le 5 vient avant le 30."]
 ],
 "gap":[
  ["Ich warte ___ den Bus. (préposition)","auf"],
  ["Er denkt oft ___ dich. (préposition)","an"],
  ["___ wartest du? (sur quoi)","Worauf"]
 ],
 "ph":[
  ["Ich warte seit zehn Minuten auf dich.","Je t’attends depuis dix minutes."],
  ["Worauf freust du dich?","De quoi te réjouis-tu ?"],
  ["Sie hat Angst vor Hunden.","Elle a peur des chiens."],
  ["Wir sprechen oft über die Arbeit.","Nous parlons souvent du travail."]
 ]
},
{
 "id":"a2-8",
 "t":"Wiederholung A2",
 "fr":"Révision et conversation",
 "lvl":"A2",
 "img":"1f5e3-fe0f",
 "g":{
  "t":"Construire des phrases longues sans paniquer",
  "intro":"Récap de l’ordre des mots en 3 cases : <b>Vorfeld</b> (case 1) — <b>verbe</b> (case 2) — <b>Mittelfeld</b> — <b>fin</b> (participe, infinitif, préfixe).",
  "blocks":[
   {"h":"L’ordre au milieu : TeKaMoLo","p":"Dans le milieu de phrase, l’ordre naturel est <b>Te</b>mps – <b>Ka</b>use – <b>Mo</b>dalité – <b>Lo</b>calisation.","ex":[["Ich fahre <b>morgen</b> <b>wegen der Arbeit</b> <b>mit dem Zug</b> <b>nach Bern</b>.","Demain, je vais à Berne en train pour le travail."]]},
   {"h":"Les 4 places de fin","tbl":[["Perfekt","Ich habe heute viel <b>gearbeitet</b>."],["Modal","Ich muss heute viel <b>arbeiten</b>."],["Séparable","Ich rufe dich heute <b>an</b>."],["Subordonnée","…, weil ich heute viel <b>arbeite</b>."]],"th":false}
  ],
  "astuce":"Commence ta phrase par le temps (« Heute », « Am Montag ») : tu gagnes une seconde pour réfléchir, et le verbe suit naturellement.",
  "piege":"Le sujet passe après le verbe quand une autre info occupe la case 1 : « Heute <b>arbeite ich</b>. »",
  "quiz":[
   ["Morgen ___ nach Bern.",["fahre ich","ich fahre","fahre"],"Case 1 occupée → verbe puis sujet."],
   ["Ich habe gestern Fußball ___.",["gespielt","spielen","spielte"],"Participe à la fin."],
   ["Quel ordre est naturel ?",["heute mit dem Bus zur Arbeit","zur Arbeit heute mit dem Bus","mit dem Bus zur Arbeit heute"],"TeKaMoLo : temps, manière, lieu."]
  ]
 },
 "v":[
  ["","zuerst","","d’abord","31-fe0f-20e3"],
  ["","dann","","ensuite","32-fe0f-20e3"],
  ["","danach","","après ça","33-fe0f-20e3"],
  ["","zum Schluss","","pour finir","1f3c1"],
  ["","trotzdem","","quand même","1f4aa"],
  ["","deshalb","","c’est pourquoi","27a1-fe0f"]
 ],
 "mission":"Enregistre-toi 1 minute en racontant ton week-end avec zuerst, dann, danach, zum Schluss.",
 "vid":[["jad78ks4Ur0","AllemandCompris","Comment faire une phrase ? Guide ultra simple","5:55"]],
 "src":{"p":541,"t":"Ich wringe den Wischmopp aus, spüle ihn im Geschirrspüler und lege ihn ins Gefrierfach.","d":"35:12","a":14,"b":70},
 "lq":[
  ["Qu’est-ce que Cari n’aime pas ?",["enregistrer le matin","parler allemand","l’hiver"],"Et pourtant elle salue Manuel avec enthousiasme."],
  ["Selon Cari, faire semblant d’être de bonne humeur…",["met de bonne humeur","fatigue","ne sert à rien"],"Gute Laune simulieren hilft."],
  ["Quelle est son astuce ?",["sourire dans le miroir","boire de l’eau froide","chanter"],"Une ou deux minutes devant le miroir."]
 ],
 "gap":[
  ["Heute ___ ich mit dem Bus. (fahren)","fahre"],
  ["Ich habe gestern viel ___. (arbeiten)","gearbeitet"],
  ["Er ruft seine Mutter ___. (anrufen)","an"]
 ],
 "ph":[
  ["Zuerst trinke ich einen Kaffee.","D’abord, je bois un café."],
  ["Danach fahre ich zur Arbeit.","Ensuite, je vais au travail."],
  ["Am Abend rufe ich dich an.","Le soir, je t’appelle."],
  ["Zum Schluss haben wir Musik gehört.","Pour finir, nous avons écouté de la musique."]
 ]
},
{
 "id":"b1-1",
 "t":"Relativsätze",
 "fr":"Les propositions relatives",
 "lvl":"B1",
 "img":"1faa2",
 "g":{
  "t":"der, die, das… comme « qui, que, dont »",
  "intro":"Le pronom relatif reprend le <b>genre</b> du nom qu’il remplace et prend le <b>cas</b> de son rôle dans la relative. Et le verbe ? À la fin, comme dans toute subordonnée.",
  "blocks":[
   {"h":"Les pronoms relatifs","tbl":[["","m.","f.","n.","pl."],["Nom.","der","die","das","die"],["Acc.","den","die","das","die"],["Dat.","dem","der","dem","<b>denen</b>"],["Gén.","<b>dessen</b>","<b>deren</b>","<b>dessen</b>","<b>deren</b>"]],"th":true},
   {"h":"En 2 questions","p":"1) Quel est le genre du nom ? 2) Quel est son rôle <b>dans la relative</b> ?","ex":[["Der Mann, <b>der</b> dort steht, ist mein Chef.","L’homme qui est là… (sujet → nominatif)"],["Der Mann, <b>den</b> ich kenne, …","L’homme que je connais… (COD → accusatif)"],["Der Mann, <b>dem</b> ich helfe, …","L’homme que j’aide… (helfen + datif)"],["Die Kollegin, mit <b>der</b> ich arbeite, …","La collègue avec qui je travaille…"]]}
  ],
  "astuce":"Le relatif ressemble à l’article défini, sauf 5 formes : dessen, deren, denen (+ deren pl.).",
  "piege":"Toujours une <b>virgule</b> avant la relative en allemand.",
  "quiz":[
   ["Das ist die Frau, ___ ich gestern gesehen habe.",["die","der","den"],"die Frau, COD → die."],
   ["Der Hund, ___ dort bellt, heißt Bello.",["der","den","dem"],"Sujet masculin → der."],
   ["Die Kinder, mit ___ ich spiele, …",["denen","den","die"],"Datif pluriel → denen."]
  ]
 },
 "v":[
  ["","der/die/das","","qui, que","1f517"],
  ["","dessen","","dont (m./n.)","1faa2"],
  ["","deren","","dont (f./pl.)","1faa2"],
  ["der","Nachbar","die Nachbarn","le voisin","1f3d8-fe0f"],
  ["die","Gemeinde","die Gemeinden","la commune","1f3db-fe0f"]
 ],
 "mission":"Décris 3 personnes de ton entourage avec une relative : « Das ist mein Kollege, der… »",
 "vid":[["edb8WxETolE","AllemandCompris","La subordonnée relative en allemand","8:13"],["RT3yaM9Qvbk","Les Bons Profs","Les relatives","5:49"]],
 "src":{"p":351,"t":"Freunde finden","d":"29:02","a":15,"b":100},
 "lq":[
  ["Où sont Cari et Manuel ?",["sur un toit-terrasse au Mexique","dans un studio à Berlin","dans un train"],"« auf unserer Dachterrasse », au Mexique."],
  ["Qu’est-il arrivé à Cari ce matin ?",["Elle a oublié l’heure et dormi","Elle a raté l’avion","Elle est tombée"],"verpennt = pas réveillée à temps."],
  ["Que prépare-t-elle ?",["un voyage en train aux États-Unis","un déménagement","un livre"],"Avec Janusz, en février."],
  ["Elle compare l’organisation du voyage à…",["un travail à plein temps","un jeu d’enfant","un examen"],"ein Vollzeitjob."]
 ],
 "gap":[
  ["Das ist der Mann, ___ ich kenne. (que)","den"],
  ["Die Frau, ___ dort steht, ist Ärztin. (qui)","die"],
  ["Das Kind, ___ ich helfe, heißt Leo. (à qui)","dem"]
 ],
 "ph":[
  ["Das ist der Film, den ich mag.","C’est le film que j’aime."],
  ["Der Mann, der dort steht, ist nett.","L’homme qui est là-bas est sympa."],
  ["Ich suche eine Wohnung, die hell ist.","Je cherche un appartement qui est clair."],
  ["Das ist die Kollegin, mit der ich arbeite.","C’est la collègue avec qui je travaille."]
 ]
},
{
 "id":"b1-2",
 "t":"Genitiv",
 "fr":"Le génitif",
 "lvl":"B1",
 "img":"1f3f7-fe0f",
 "g":{
  "t":"des Mannes, der Frau : le complément du nom",
  "intro":"Le génitif répond à « <b>de qui ? à qui appartient ?</b> ». À l’oral on dit souvent « von + datif », mais à l’écrit et avec certaines prépositions, le génitif est indispensable.",
  "blocks":[
   {"h":"Formes","tbl":[["m.","des Mann<b>es</b> / des Vater<b>s</b>"],["f.","der Frau"],["n.","des Kind<b>es</b> / des Auto<b>s</b>"],["pl.","der Kinder"]],"th":false},
   {"h":"Prépositions + génitif","ex":[["<b>wegen</b> des Wetters","à cause du temps"],["<b>trotz</b> des Regens","malgré la pluie"],["<b>während</b> der Arbeit","pendant le travail"],["<b>statt</b> eines Autos","au lieu d’une voiture"]]},
   {"h":"Le génitif des prénoms","ex":[["Annas Auto","la voiture d’Anna (pas d’apostrophe !)"],["Peters Fahrrad","le vélo de Peter"]]}
  ],
  "astuce":"Masculin et neutre : <b>-s</b> à l’article ET au nom (des Hund<b>es</b>). Le féminin, lui, ne touche pas au nom.",
  "piege":"« Das Auto von meinem Vater » est correct à l’oral ; « das Auto meines Vaters » à l’écrit.",
  "quiz":[
   ["Trotz ___ Regens gehen wir raus.",["des","dem","den"],"trotz + génitif, der Regen → des Regens."],
   ["Das Haus meiner ___ (sœur).",["Schwester","Schwesters","Schwestern"],"Féminin : pas de -s au nom."],
   ["Wegen ___ Staus komme ich spät.",["des","dem","der"],"der Stau → des Staus."]
  ]
 },
 "v":[
  ["","wegen","","à cause de","26a0-fe0f"],
  ["","trotz","","malgré","1f4aa"],
  ["","während","","pendant","23f3"],
  ["","statt","","au lieu de","1f504"],
  ["der","Regen","—","la pluie","1f327-fe0f"],
  ["der","Schnee","—","la neige","2744-fe0f"]
 ],
 "mission":"Trouve 3 excuses au génitif : « Wegen des Wetters… Trotz der Müdigkeit… »",
 "vid":[["tBCsOUCHUQw","AllemandCompris","Maîtrisez le génitif une bonne fois pour toutes","5:16"]],
 "src":{"p":480,"t":"Wegen mir","d":"29:36","a":14,"b":60},
 "lq":[
  ["Comment sonne la voix de Cari ?",["Elle semble malade","Elle chante","Elle est fâchée"],"Elle se sent pourtant en forme."],
  ["D’où arrive-t-elle ?",["directement de la gare","de l’aéroport","de chez elle"],"Vom Bahnhof direkt ins Studio."],
  ["Où a-t-elle commandé à manger ?",["depuis le train","au restaurant","à la gare"],"Elle a fait livrer le repas au bureau."]
 ],
 "gap":[
  ["Trotz ___ Regens gehen wir raus. (der)","des"],
  ["Das ist das Auto meiner ___. (die Mutter)","Mutter"],
  ["___ des Wetters bleiben wir hier. (à cause de)","Wegen|Aufgrund"]
 ],
 "ph":[
  ["Wegen des Wetters bleiben wir hier.","À cause du temps, nous restons ici."],
  ["Das ist das Haus meiner Eltern.","C’est la maison de mes parents."],
  ["Während der Arbeit höre ich Musik.","Pendant le travail, j’écoute de la musique."],
  ["Trotz der Kälte geht sie schwimmen.","Malgré le froid, elle va nager."]
 ]
},
{
 "id":"b1-3",
 "t":"Passiv",
 "fr":"La voix passive",
 "lvl":"B1",
 "img":"1f3d7-fe0f",
 "g":{
  "t":"werden + participe : ce qui est fait",
  "intro":"Au passif, ce qui compte c’est l’<b>action</b>, pas qui la fait. Parfait pour décrire une recette ou une consigne.",
  "blocks":[
   {"h":"Formation","tbl":[["présent","Die Pakete <b>werden</b> kontrolliert.","Les colis sont contrôlés."],["prétérit","Das Haus <b>wurde</b> 1990 gebaut.","La maison a été construite en 1990."],["Perfekt","Die Maschine <b>ist</b> repariert <b>worden</b>.","La machine a été réparée."],["modal","Die Tür <b>muss</b> geschlossen <b>werden</b>.","La porte doit être fermée."]],"th":false},
   {"h":"Qui fait l’action ? von + datif","ex":[["Die Pakete werden <b>vom</b> Team kontrolliert.","Les colis sont contrôlés par l’équipe."]]}
  ],
  "astuce":"Procédure de travail = passif : « Zuerst wird die Adresse geprüft, dann wird das Paket geliefert. »",
  "piege":"Au Perfekt passif, on écrit <b>worden</b> (pas « geworden »).",
  "quiz":[
   ["Die Pakete ___ jeden Tag kontrolliert.",["werden","wird","sind"],"Pluriel présent → werden."],
   ["Das Haus ___ 1990 gebaut.",["wurde","wird worden","hat"],"Prétérit passif → wurde."],
   ["Die Maschine ist repariert ___.",["worden","geworden","werden"],"Perfekt passif → worden."]
  ]
 },
 "v":[
  ["","prüfen","","vérifier","1f50d"],
  ["","liefern","","livrer","1f69a"],
  ["","reinigen","","nettoyer","1f9fd"],
  ["das","Paket","die Pakete","le colis","1f4e6"],
  ["die","Vorschrift","die Vorschriften","la règle, consigne","1f4cb"],
  ["die","Sicherheit","—","la sécurité","1f9ba"]
 ],
 "mission":"Décris une recette en 4 phrases au passif : « Zuerst wird … geschnitten ».",
 "vid":[],
 "src":{"p":277,"t":"Viermal täglich lüften","d":"32:10","a":15,"b":80},
 "lq":[
  ["Le titre « Viermal täglich lüften » conseille…",["d’aérer quatre fois par jour","de manger quatre fois par jour","de sortir le chien"],"lüften = aérer."],
  ["Stoßlüften, c’est…",["ouvrir grand la fenêtre un court moment","chauffer fort","fermer les volets"],"Une vraie habitude allemande."],
  ["Comment s’écrit le nom de Cari ?",["Schmid avec d","Schmidt avec dt","Schmitt avec tt"],"« Schmid mit d », dès le début."],
  ["Où trouve-t-on souvent la règle d’aération ?",["dans le bail","sur la porte","dans le journal"],"der Mietvertrag = le bail."]
 ],
 "gap":[
  ["Das Haus ___ 1990 gebaut. (werden, prétérit)","wurde"],
  ["Die Tür muss geschlossen ___. (passif)","werden"],
  ["Die Maschine ist repariert ___. (Perfekt)","worden"]
 ],
 "ph":[
  ["Das Fenster wird jeden Tag geöffnet.","La fenêtre est ouverte chaque jour."],
  ["Das Haus wurde letztes Jahr verkauft.","La maison a été vendue l’an dernier."],
  ["Die Rechnung muss heute bezahlt werden.","La facture doit être payée aujourd’hui."],
  ["Hier wird Deutsch gesprochen.","Ici, on parle allemand."]
 ]
},
{
 "id":"b1-4",
 "t":"Konjunktiv II (irreal)",
 "fr":"Hypothèses et regrets",
 "lvl":"B1",
 "img":"1f4ad",
 "g":{
  "t":"Si j’avais su… : l’irréel du passé",
  "intro":"Pour imaginer une autre réalité (présent) ou un regret (passé).",
  "blocks":[
   {"h":"Irréel du présent","ex":[["Wenn ich mehr Zeit <b>hätte</b>, <b>würde</b> ich öfter wandern.","Si j’avais plus de temps, je randonnerais plus."],["Wenn ich du <b>wäre</b>, …","Si j’étais toi…"]]},
   {"h":"Irréel du passé : hätte / wäre + participe","ex":[["Wenn ich das <b>gewusst hätte</b>, <b>wäre</b> ich <b>gekommen</b>.","Si j’avais su, je serais venu."],["Ich <b>hätte</b> früher Deutsch lernen <b>sollen</b>.","J’aurais dû apprendre l’allemand plus tôt."]]},
   {"h":"als ob","ex":[["Er tut so, <b>als ob</b> er nichts wüsste.","Il fait comme s’il ne savait rien."]]}
  ],
  "astuce":"hätte/wäre = le Perfekt habillé en conditionnel : même choix entre haben et sein.",
  "piege":"Pas de würde dans la partie « wenn » avec sein/haben : « Wenn ich reich <b>wäre</b> » (pas « würde sein »).",
  "quiz":[
   ["Wenn ich Zeit ___, würde ich kommen.",["hätte","hatte","würde haben"],"Irréel présent → hätte."],
   ["Wenn er früher gegangen ___, hätte er den Zug bekommen.",["wäre","hätte","würde"],"gehen → sein → wäre."],
   ["Er tut so, als ob er krank ___.",["wäre","ist","war"],"als ob + Konjunktiv II."]
  ]
 },
 "v":[
  ["","hätte","","aurais","1f4ad"],
  ["","wäre","","serais","2601-fe0f"],
  ["","würde","","ferais (-ais)","1f52e"],
  ["","als ob","","comme si","1f3ad"],
  ["die","Möglichkeit","die Möglichkeiten","la possibilité","1f6aa"]
 ],
 "mission":"Dis 3 regrets ou rêves : « Wenn ich… hätte/wäre, würde ich… »",
 "vid":[["rVbXBBuqVIk","Le Petit Polyglotte","Konjunktiv 2 : phrases avec WENN","4:03"]],
 "src":{"p":30,"t":"Hätte, hätte, Fahrradkette","d":"01:22:22","a":9,"b":125},
 "lq":[
  ["Qui est l’invitée, Isi ?",["la sœur de Cari","une collègue de Manuel","une voisine"],"Elles ont presque la même voix."],
  ["Que fait Cari tout au début ?",["Elle chante","Elle tousse","Elle rit"],"L’épisode commence en chanson."],
  ["« Hätte, hätte, Fahrradkette » se dit quand…",["quelqu’un regrette trop tard","on répare un vélo","on félicite quelqu’un"],"Avec des « si »… : hätte exprime le regret."]
 ],
 "gap":[
  ["Wenn ich Zeit ___, würde ich kommen. (haben)","hätte"],
  ["Wenn ich du ___, würde ich gehen. (sein)","wäre"],
  ["Ich ___ gern mehr reisen. (würde ou wäre)","würde"]
 ],
 "ph":[
  ["Wenn ich reich wäre, würde ich reisen.","Si j’étais riche, je voyagerais."],
  ["An deiner Stelle würde ich warten.","À ta place, j’attendrais."],
  ["Ich wäre gern mitgekommen.","J’aurais aimé venir avec vous."],
  ["Er tut so, als ob er krank wäre.","Il fait comme s’il était malade."]
 ]
},
{
 "id":"b1-5",
 "t":"Konnektoren",
 "fr":"Argumenter",
 "lvl":"B1",
 "img":"2696-fe0f",
 "g":{
  "t":"obwohl, trotzdem, deshalb, damit : donner son avis",
  "intro":"Pour argumenter au B1 il faut lier les idées. Attention à la place du verbe : ça dépend du type de connecteur.",
  "blocks":[
   {"h":"3 familles de connecteurs","tbl":[["case 0 (ne compte pas)","und, aber, oder, denn, sondern","…, aber ich <b>habe</b> keine Zeit."],["case 1 (verbe juste après)","deshalb, trotzdem, dann, außerdem","…, deshalb <b>bleibe</b> ich hier."],["subordonnée (verbe à la fin)","weil, obwohl, damit, bevor, nachdem","…, obwohl es <b>regnet</b>."]],"th":false},
   {"h":"Donner son avis","ex":[["Meiner Meinung nach ist das richtig.","À mon avis, c’est juste."],["Einerseits…, andererseits…","D’un côté…, de l’autre…"],["Ich bin dafür / dagegen.","Je suis pour / contre."]]}
  ],
  "astuce":"Retiens « <b>ADUSO</b> » : aber, denn, und, sondern, oder → case 0, rien ne bouge.",
  "piege":"obwohl (bien que) ≠ trotzdem (quand même) : même idée, ordre différent ! « Obwohl es regnet, gehe ich raus. » / « Es regnet. Trotzdem gehe ich raus. »",
  "quiz":[
   ["Es regnet, trotzdem ___ wir spazieren.",["gehen","wir gehen","gehen wir nicht"],"trotzdem occupe la case 1 → verbe ensuite."],
   ["Ich lerne, ___ ich die Prüfung bestehe.",["damit","deshalb","denn"],"But → damit + verbe à la fin."],
   ["___ ich müde bin, gehe ich joggen.",["Obwohl","Trotzdem","Aber"],"Subordonnée en tête."]
  ]
 },
 "v":[
  ["","obwohl","","bien que","2696-fe0f"],
  ["","trotzdem","","quand même","1f4aa"],
  ["","deshalb","","c’est pourquoi","27a1-fe0f"],
  ["","damit","","pour que","1f3af"],
  ["","außerdem","","en plus","2795"],
  ["die","Meinung","die Meinungen","l’avis","1f4ac"],
  ["der","Vorteil","die Vorteile","l’avantage","1f44d"],
  ["der","Nachteil","die Nachteile","l’inconvénient","1f44e"]
 ],
 "mission":"Donne ton avis sur le télétravail en 5 phrases avec einerseits / andererseits.",
 "vid":[["N8iMbqzXkD0","College Bilingue Simo","Les connecteurs denn, weil et dass","9:29"]],
 "src":{"p":388,"t":"Berlin vs. Rest von Deutschland","d":"30:48","a":16,"b":125},
 "lq":[
  ["Où est Cari ?",["à Münster","à Berlin","à Hambourg"],"Elle y est pour une semaine."],
  ["Qu’est-ce qui lui manque ?",["Berlin","la mer","son travail"],"Berlin lui manque."],
  ["Depuis combien de temps vit-elle à Berlin ?",["neuf ans","deux ans","vingt ans"],"« vor neun Jahren »."],
  ["Quelle idée de vidéo a-t-elle ?",["Berlin contre le reste de l’Allemagne","Münster à vélo","Les plus belles gares"],"Comme le titre de l’épisode."]
 ],
 "gap":[
  ["___ es regnet, gehe ich raus. (bien que)","Obwohl"],
  ["Es regnet, ___ gehe ich raus. (quand même)","trotzdem"],
  ["Ich bin müde, ___ gehe ich schlafen. (donc)","deshalb|deswegen|daher|darum|also"]
 ],
 "ph":[
  ["Obwohl es teuer ist, kaufe ich es.","Bien que ce soit cher, je l’achète."],
  ["Ich bin krank, deshalb bleibe ich hier.","Je suis malade, donc je reste ici."],
  ["Meiner Meinung nach ist das falsch.","À mon avis, c’est faux."],
  ["Es war spät, trotzdem kam er noch.","Il était tard, il est quand même venu."]
 ]
},
{
 "id":"b1-6",
 "t":"Start Deutsch & B1",
 "fr":"Préparer un examen",
 "lvl":"B1",
 "img":"1f393",
 "g":{
  "t":"Réussir l’oral : se présenter, demander, réagir",
  "intro":"Aux examens (Goethe, telc, fide en Suisse), on évalue surtout ta capacité à <b>communiquer</b> : se présenter, poser des questions, réagir, planifier quelque chose ensemble.",
  "blocks":[
   {"h":"Phrases de survie à l’oral","ex":[["Können Sie das bitte wiederholen?","Pouvez-vous répéter ?"],["Was bedeutet …?","Que signifie… ?"],["Wie sagt man … auf Deutsch?","Comment dit-on… en allemand ?"],["Das ist eine gute Idee, aber…","C’est une bonne idée, mais…"],["Wollen wir uns um 10 Uhr treffen?","On se retrouve à 10 h ?"]]},
   {"h":"En Suisse : le test fide","p":"Pour la naturalisation et certains permis, la Suisse utilise le <b>test fide</b> (oral + écrit, scénarios du quotidien suisse). Le niveau souvent demandé : <b>A2 écrit, B1 oral</b> — vérifie les exigences actuelles de ton canton."}
  ],
  "astuce":"Si tu bloques : reformule avec un mot simple, ou demande. Communiquer > perfection.",
  "piege":"Ne récite pas un texte appris par cœur : les examinateurs posent des questions pour vérifier.",
  "quiz":[
   ["« Pouvez-vous répéter ? »",["Können Sie das bitte wiederholen?","Kannst du wiederholen das?","Sie können wiederholen?"],"Forme polie Sie + modal + infinitif à la fin."],
   ["Proposer un rendez-vous :",["Wollen wir uns um 10 Uhr treffen?","Wir treffen uns wollen um 10?","Treffen wollen wir?"],"Modal + … + infinitif à la fin."]
  ]
 },
 "v":[
  ["die","Prüfung","die Prüfungen","l’examen","1f4dd"],
  ["das","Zertifikat","die Zertifikate","le certificat","1f4dc"],
  ["die","Aufgabe","die Aufgaben","l’exercice","270f-fe0f"],
  ["","bestehen","","réussir (un examen)","1f3c6"],
  ["","wiederholen","","répéter","1f501"]
 ],
 "mission":"Joue un dialogue : prendre rendez-vous chez le médecin.",
 "vid":[],
 "src":{"p":187,"t":"Schriftdeutsch vs. Alltagsdeutsch","d":"30:07","a":15,"b":115},
 "lq":[
  ["Où travaille l’invité, Julian ?",["au magazine Deutsch perfekt","à la Tagesschau","dans une école"],"Il est Redakteur, donc rédacteur."],
  ["Julian est dans le podcast…",["pour la première fois","comme chaque semaine","pour la dernière fois"],"Il remplace Cari, absente ce jour-là."],
  ["Le thème « Schriftdeutsch vs. Alltagsdeutsch » oppose…",["l’allemand écrit et l’allemand de tous les jours","l’allemand et l’anglais","deux dialectes"],"die Schrift = l’écrit, der Alltag = le quotidien."]
 ],
 "gap":[
  ["Können Sie das bitte ___? (répéter)","wiederholen"],
  ["Was ___ dieses Wort? (bedeuten)","bedeutet"],
  ["Wollen wir ___ morgen treffen? (nous)","uns"]
 ],
 "ph":[
  ["Können Sie das bitte wiederholen?","Pouvez-vous répéter, s’il vous plaît ?"],
  ["Wie sagt man das auf Deutsch?","Comment dit-on ça en allemand ?"],
  ["Das ist eine gute Idee.","C’est une bonne idée."],
  ["Ich habe die Frage nicht verstanden.","Je n’ai pas compris la question."]
 ]
},
{
 "id":"b1-7",
 "t":"Infinitiv mit zu",
 "fr":"Dire un but, une envie",
 "lvl":"B1",
 "img":"1f3af",
 "g":{
  "t":"zu, um … zu et damit",
  "intro":"En français on dit « essayer <b>de</b> lire ». L’allemand fait pareil avec <b>zu</b>, mais le groupe entier part <b>à la fin</b>.",
  "blocks":[
   {"h":"Quand faut-il zu ?","p":"Après beaucoup de verbes (versuchen, vergessen, anfangen, hoffen) et après des expressions comme « Es ist wichtig » ou « Ich habe Lust ».","ex":[["Ich versuche, jeden Tag zu lesen.","J’essaie de lire chaque jour."],["Es ist wichtig, genug zu schlafen.","C’est important de dormir assez."],["Ich habe keine Zeit, lange zu kochen.","Je n’ai pas le temps de cuisiner longtemps."]]},
   {"h":"Verbes séparables : zu au milieu","p":"Le <b>zu</b> se glisse entre le préfixe et le verbe, en un seul mot.","tbl":[["anrufen","an<b>zu</b>rufen"],["aufstehen","auf<b>zu</b>stehen"],["mitkommen","mit<b>zu</b>kommen"]],"ex":[["Ich habe vergessen, dich anzurufen.","J’ai oublié de t’appeler."]]},
   {"h":"Pour dire « pour » : um … zu ou damit","p":"Même sujet dans les deux parties : <b>um … zu</b>. Deux sujets différents : <b>damit</b>, avec le verbe à la fin.","ex":[["Ich lerne Deutsch, um besser zu arbeiten.","J’apprends l’allemand pour mieux travailler."],["Ich spreche langsam, damit du mich verstehst.","Je parle lentement pour que tu me comprennes."]]},
   {"h":"ohne … zu et statt … zu","ex":[["Er geht, ohne etwas zu sagen.","Il part sans rien dire."],["Statt zu arbeiten, schläft sie.","Au lieu de travailler, elle dort."]]}
  ],
  "astuce":"Pas de <b>zu</b> après les modaux, ni après gehen, sehen, hören et lassen : « Ich muss arbeiten », « Ich gehe einkaufen ».",
  "piege":"« Pour » + infinitif se dit <b>um … zu</b>, jamais « für … zu ».",
  "quiz":[
   ["Ich habe keine Lust, heute ___.",["zu kochen","kochen","um kochen"],"Lust haben demande zu + infinitif."],
   ["Sie hat vergessen, die Tür ___.",["zuzumachen","zu zumachen","machen zu"],"zumachen est séparable : zu se glisse au milieu."],
   ["Ich spare Geld, ___ ein Auto zu kaufen.",["um","für","damit"],"Même sujet, avec zu + infinitif : um."],
   ["Ich erkläre es noch einmal, ___ du es verstehst.",["damit","um","dass"],"Deux sujets (ich, du) : damit."],
   ["Ich muss jetzt ___.",["gehen","zu gehen","um zu gehen"],"Après un verbe de modalité, pas de zu."]
  ]
 },
 "v":[
  ["","versuchen","","essayer","1f9d7"],
  ["","vergessen","","oublier","1f4ad"],
  ["","anfangen","","commencer","1f6a9"],
  ["","aufhören","","arrêter","1f6d1"],
  ["die","Lust","—","l’envie","1f60b"],
  ["die","Zeit","die Zeiten","le temps","23f3"],
  ["die","Hilfe","die Hilfen","l’aide","1f198"],
  ["das","Angebot","die Angebote","l’offre","1f3f7-fe0f"],
  ["","sparen","","économiser","1f437"]
 ],
 "mission":"Dis trois buts à voix haute : « Ich …, um … zu … ».",
 "vid":[],
 "src":{"p":181,"t":"Die Angst überwinden, Deutsch zu sprechen","d":"31:39","a":15,"b":125},
 "lq":[
  ["Qui remplace Manuel dans cet épisode ?",["Iván, d’Easy Spanish","Erik","Janusz"],"Un échange entre les deux podcasts."],
  ["D’où vient Iván ?",["de Barcelone","de Madrid","de Mexico"],"Il vit maintenant à Cologne."],
  ["« Die Angst überwinden, Deutsch zu sprechen » :",["vaincre la peur de parler allemand","arrêter de parler allemand","apprendre à écrire"],"überwinden = surmonter, puis zu + infinitif."]
 ],
 "gap":[
  ["Ich versuche, dich ___. (anrufen)","anzurufen"],
  ["Sie lernt, ___ die Prüfung zu bestehen. (pour)","um"],
  ["Er spricht laut, ___ alle ihn hören. (pour que)","damit"]
 ],
 "ph":[
  ["Ich habe keine Lust zu kochen.","Je n’ai pas envie de cuisiner."],
  ["Vergiss nicht, mich anzurufen.","N’oublie pas de m’appeler."],
  ["Es ist schwer, früh aufzustehen.","C’est dur de se lever tôt."],
  ["Sie spart, um ein Auto zu kaufen.","Elle économise pour acheter une voiture."]
 ]
},
{
 "id":"b1-8",
 "t":"Als, wenn, nachdem",
 "fr":"Raconter dans l’ordre",
 "lvl":"B1",
 "img":"1f570-fe0f",
 "g":{
  "t":"Les mots du temps et le plus-que-parfait",
  "intro":"Pour raconter une histoire, il faut dire ce qui se passe <b>avant</b>, <b>pendant</b> et <b>après</b>. Tous ces mots envoient le verbe à la fin.",
  "blocks":[
   {"h":"als ou wenn ?","p":"<b>als</b> : une seule fois dans le passé. <b>wenn</b> : chaque fois, ou bien au présent et au futur.","ex":[["Als ich klein war, hatte ich einen Hund.","Quand j’étais petit, j’avais un chien."],["Wenn ich müde bin, trinke ich Kaffee.","Quand je suis fatigué, je bois du café."]]},
   {"h":"Avant, pendant, après","tbl":[["bevor","avant que","Bevor ich gehe, esse ich etwas."],["während","pendant que","Während ich koche, höre ich Radio."],["nachdem","après que","Nachdem ich gegessen habe, gehe ich."],["seitdem","depuis que","Seitdem ich hier wohne, schlafe ich gut."],["bis","jusqu’à ce que","Ich warte, bis du kommst."]]},
   {"h":"Le plus-que-parfait : le passé du passé","p":"<b>hatte</b> ou <b>war</b> + participe à la fin. On l’utilise surtout avec nachdem dans un récit au passé.","ex":[["Nachdem ich gegessen hatte, ging ich spazieren.","Après avoir mangé, je suis allé me promener."],["Der Zug war schon abgefahren.","Le train était déjà parti."]]}
  ],
  "astuce":"Avec nachdem, garde toujours un temps d’écart : <b>Perfekt + présent</b> ou <b>plus-que-parfait + prétérit</b>.",
  "piege":"<b>nach</b> va avec un nom (nach dem Essen), <b>nachdem</b> avec une phrase, <b>danach</b> tout seul (Danach gehe ich).",
  "quiz":[
   ["___ ich zehn war, sind wir umgezogen.",["Als","Wenn","Wann"],"Une seule fois dans le passé : als."],
   ["Immer ___ es regnet, bleibt er zu Hause.",["wenn","als","ob"],"Chaque fois : wenn."],
   ["Nachdem sie gegessen ___, ging sie schlafen.",["hatte","hat","war"],"Récit au passé : plus-que-parfait, essen avec haben."],
   ["___ ich koche, deckt sie den Tisch.",["Während","Nach","Bis"],"Deux actions en même temps : während."],
   ["Als wir ankamen, ___ der Bus schon abgefahren.",["war","hatte","ist"],"abfahren prend sein : war abgefahren."]
  ]
 },
 "v":[
  ["","bevor","","avant que","23ee-fe0f"],
  ["","nachdem","","après que","23ed-fe0f"],
  ["","seitdem","","depuis que","1f4c6"],
  ["","damals","","à l’époque","1f4fb"],
  ["","plötzlich","","soudain","26a1"],
  ["die","Geschichte","die Geschichten","l’histoire","1f4d6"],
  ["die","Erinnerung","die Erinnerungen","le souvenir","1f5bc-fe0f"],
  ["","umziehen","","déménager","1f69a"]
 ],
 "mission":"Raconte ta matinée en quatre phrases avec bevor, während, nachdem et danach.",
 "vid":[],
 "src":{"p":64,"t":"Wie Janusz nach Deutschland kam","d":"33:20","a":15,"b":120},
 "lq":[
  ["Pourquoi Janusz a-t-il la voix enrouée ?",["Il vient de se réveiller","Il est malade","Il a trop chanté"],"Il s’est réveillé dix minutes plus tôt."],
  ["Quelle heure est-il environ ?",["11 h 15","8 h 15","15 h 30"],"Viertel nach elf."],
  ["Que raconte l’épisode ?",["l’arrivée de Janusz en Allemagne","un voyage au Mexique","son premier travail"],"« Wie Janusz nach Deutschland kam »."],
  ["De quel pays Janusz est-il parti ?",["de Pologne","de Russie","d’Espagne"],"Il est arrivé à la deuxième tentative."]
 ],
 "gap":[
  ["___ ich klein war, wohnten wir hier. (quand)","Als"],
  ["Nachdem er gegessen ___, ging er. (haben)","hatte"],
  ["Immer ___ ich ihn sehe, lacht er. (quand)","wenn"]
 ],
 "ph":[
  ["Als ich jung war, spielte ich Fußball.","Quand j’étais jeune, je jouais au foot."],
  ["Bevor ich schlafe, lese ich ein Buch.","Avant de dormir, je lis un livre."],
  ["Der Zug war schon abgefahren.","Le train était déjà parti."],
  ["Während ich koche, hört sie Radio.","Pendant que je cuisine, elle écoute la radio."]
 ]
},
{
 "id":"b2-1",
 "t":"Partizipien als Adjektive",
 "fr":"Décrire en un seul mot",
 "lvl":"B2",
 "img":"1f6f9",
 "g":{
  "t":"Le participe devient adjectif",
  "intro":"Au lieu d’une phrase relative, l’allemand écrit souvent un participe <b>devant le nom</b>. Très fréquent dans la presse.",
  "blocks":[
   {"h":"Partizip I : l’action en cours","p":"Infinitif + <b>d</b> + terminaison d’adjectif. Sens actif : qui fait l’action.","ex":[["das schlafende Kind","l’enfant qui dort"],["die steigenden Preise","les prix qui montent"],["ein lachender Mann","un homme qui rit"]]},
   {"h":"Partizip II : l’action finie","p":"Le participe du Perfekt + terminaison. Souvent un sens passif : ce qui a été fait.","ex":[["das geschlossene Fenster","la fenêtre fermée"],["die verkauften Karten","les billets vendus"],["ein gebrauchtes Auto","une voiture d’occasion"]]},
   {"h":"Le groupe allongé","p":"On peut glisser des infos entre l’article et le participe. Lis d’abord l’article, puis saute au nom, puis reviens.","ex":[["der in Berlin wohnende Programmierer","le programmeur qui habite à Berlin"],["die gestern verkauften Karten","les billets vendus hier"]]}
  ],
  "astuce":"Demande-toi : le nom <b>fait</b> l’action ? Partizip I. Il la <b>subit</b> ou c’est fini ? Partizip II.",
  "piege":"N’oublie pas la terminaison : c’est un adjectif comme un autre (ein schlafend<b>es</b> Kind, das schlafend<b>e</b> Kind).",
  "quiz":[
   ["Das ___ Baby ist süß. (qui dort)",["schlafende","geschlafene","schlafend"],"Action en cours : Partizip I + -e."],
   ["Ich kaufe ein ___ Fahrrad. (d’occasion)",["gebrauchtes","brauchendes","gebrauchte"],"Partizip II, neutre après ein : -es."],
   ["die ___ Preise (qui montent)",["steigenden","gestiegen","steigend"],"Les prix montent : Partizip I + -en au pluriel."],
   ["« der in Bern wohnende Arzt » signifie…",["le médecin qui habite à Berne","le médecin né à Berne","l’appartement du médecin à Berne"],"wohnend = qui habite."]
  ]
 },
 "v":[
  ["","steigen","","monter, augmenter","1f4c8"],
  ["","sinken","","baisser","1f4c9"],
  ["der","Preis","die Preise","le prix","1f4b6"],
  ["","gebraucht","","d’occasion","267b-fe0f"],
  ["","spannend","","captivant","1f3ac"],
  ["","überraschend","","surprenant","1f381"],
  ["die","Wildnis","—","la nature sauvage","1f3d5-fe0f"],
  ["","anstrengend","","fatigant","1f613"]
 ],
 "mission":"Lis un titre de journal en allemand et cherche un participe placé devant un nom.",
 "vid":[],
 "src":{"p":59,"t":"Ein Skateboard fahrender, Salsa tanzender, Cocktail mixender Programmierer, der in der Wildnis überleben kann und jeden Morgen in Eis badet","d":"31:02","a":15,"b":135},
 "lq":[
  ["« Ein Salsa tanzender Programmierer » est un programmeur qui…",["danse la salsa","vend de la salsa","déteste la salsa"],"tanzend = qui danse."],
  ["Que dit un auditeur dans son e-mail ?",["Vous êtes toujours bien préparés","Vous parlez trop vite","L’épisode est trop long"],"Ironie : ce jour-là, ils n’ont presque rien préparé."],
  ["Combien d’épisodes par semaine à cette époque ?",["trois","un","sept"],"Drei Episoden pro Woche."],
  ["Que font beaucoup d’émissions télé allemandes de juin à septembre ?",["une pause d’été","des directs","des concerts"],"die Sommerpause."]
 ],
 "gap":[
  ["das ___ Kind (schlafen, qui dort)","schlafende"],
  ["die ___ Tür (schließen, fermée)","geschlossene"],
  ["ein ___ Auto (brauchen, d’occasion)","gebrauchtes"]
 ],
 "ph":[
  ["Das schlafende Kind liegt im Bett.","L’enfant qui dort est dans son lit."],
  ["Ich kaufe ein gebrauchtes Fahrrad.","J’achète un vélo d’occasion."],
  ["Die steigenden Preise sind ein Problem.","La hausse des prix est un problème."],
  ["Das ist ein spannendes Buch.","C’est un livre captivant."]
 ]
},
{
 "id":"b2-2",
 "t":"Indirekte Rede",
 "fr":"Rapporter des paroles",
 "lvl":"B2",
 "img":"1f4f0",
 "g":{
  "t":"Le Konjunktiv I : « il dit que… »",
  "intro":"Dans les journaux et à la télé, le <b>Konjunktiv I</b> montre que ce sont les paroles de quelqu’un d’autre. Le journaliste ne dit pas si c’est vrai.",
  "blocks":[
   {"h":"Les formes utiles","p":"On les voit surtout à la 3e personne du singulier : radical de l’infinitif + <b>-e</b>. Seul sein est irrégulier.","tbl":[["sein","er <b>sei</b>","sie <b>seien</b>"],["haben","er <b>habe</b>","sie hätten"],["können","er <b>könne</b>","sie könnten"],["werden","er <b>werde</b>","sie würden"],["kommen","er <b>komme</b>","sie kämen"]]},
   {"h":"Au présent","ex":[["Er sagt, er habe keine Zeit.","Il dit qu’il n’a pas le temps."],["Sie sagt, sie sei krank.","Elle dit qu’elle est malade."],["Die Ministerin sagt, das Gesetz sei gut.","La ministre dit que la loi est bonne."]]},
   {"h":"Au passé","p":"<b>habe</b> ou <b>sei</b> + participe. Une seule forme pour tous les passés.","ex":[["Er sagt, er habe nichts gewusst.","Il dit qu’il ne savait rien."],["Sie sagt, sie sei zu Hause gewesen.","Elle dit qu’elle était à la maison."]]},
   {"h":"Questions et ordres","ex":[["Er fragt, ob das stimme.","Il demande si c’est vrai."],["Sie sagt, ich solle warten.","Elle dit que je dois attendre."]]}
  ],
  "astuce":"Si la forme ressemble au présent normal (sie haben), prends le <b>Konjunktiv II</b> : « Sie sagen, sie <b>hätten</b> keine Zeit ».",
  "piege":"À l’oral, on dit simplement « Er sagt, er hat keine Zeit ». Garde le Konjunktiv I pour lire et écrire.",
  "quiz":[
   ["Der Chef sagt, er ___ keine Zeit.",["habe","hat habe","haben"],"Konjunktiv I de haben : er habe."],
   ["Sie sagt, sie ___ krank.",["sei","seie","ist sei"],"sein est irrégulier : sie sei."],
   ["Die Nachbarn sagen, sie ___ nichts gehört.",["hätten","habe","hat"],"« sie haben » = présent, donc on prend hätten."],
   ["Er sagt, er ___ gestern in Köln gewesen.",["sei","habe","wäre worden"],"gewesen prend sein : er sei gewesen."],
   ["Pourquoi un journal écrit-il « er sei krank » ?",["Pour rapporter ses paroles sans prendre position","Parce que c’est un ordre","Parce que c’est au futur"],"C’est le rôle du Konjunktiv I."]
  ]
 },
 "v":[
  ["die","Nachricht","die Nachrichten","la nouvelle, l’info","1f4f0"],
  ["","behaupten","","affirmer","1f5e3-fe0f"],
  ["","berichten","","rapporter","1f4dd"],
  ["die","Quelle","die Quellen","la source","1f50e"],
  ["","angeblich","","soi-disant","1f928"],
  ["","laut","","selon","1f4e2"],
  ["","fälschen","","falsifier","1f3ad"],
  ["die","Regierung","die Regierungen","le gouvernement","1f3db-fe0f"]
 ],
 "mission":"Écoute une info du jour et redis-la : « Er sagt, er sei… / er habe… ».",
 "vid":[],
 "src":{"p":463,"t":"Manipulierte Tagesthemen","d":"32:09","a":15,"b":100},
 "lq":[
  ["Où est Cari ?",["à Varsovie","à Berlin","à Prague"],"Sa deuxième semaine y commence."],
  ["Qu’a fait Janusz ?",["Il a visité plusieurs centres commerciaux","Il a pris des cours","Il est rentré à Berlin"],"das Einkaufszentrum = le centre commercial."],
  ["Que dit-on des centres commerciaux en Allemagne ?",["Ils comptent moins qu’en Pologne","Ils sont plus beaux","Ils sont interdits le samedi"],"Et partout, on trouve les mêmes magasins."],
  ["« Manipulierte Tagesthemen » : il s’agit…",["d’une vidéo d’infos truquée","d’un jeu télé","d’une recette"],"Les Tagesthemen sont un journal télévisé."]
 ],
 "gap":[
  ["Er sagt, er ___ krank. (sein, Konj. I)","sei"],
  ["Sie sagt, sie ___ keine Zeit. (haben, Konj. I)","habe"],
  ["Er sagt, er ___ morgen kommen. (können, Konj. I)","könne"]
 ],
 "ph":[
  ["Er sagt, er habe keine Zeit.","Il dit qu’il n’a pas le temps."],
  ["Sie sagt, das Video sei falsch.","Elle dit que la vidéo est fausse."],
  ["Laut Polizei gab es keinen Unfall.","Selon la police, il n’y a pas eu d’accident."],
  ["Er fragt, ob das stimme.","Il demande si c’est vrai."]
 ]
},
{
 "id":"b2-3",
 "t":"Passiversatz",
 "fr":"Éviter le passif",
 "lvl":"B2",
 "img":"1f511",
 "g":{
  "t":"Quatre façons de dire « on peut » et « il faut »",
  "intro":"Le passif est lourd. L’allemand a des formes plus courtes, partout dans les contrats, les annonces et les modes d’emploi.",
  "blocks":[
   {"h":"Les remplaçants","tbl":[["man + verbe","Man kann das lösen.","On peut résoudre ça."],["sich lassen + infinitif","Das lässt sich lösen.","Ça peut se résoudre."],["adjectif en -bar","Das ist lösbar.","C’est résoluble."],["sein + zu + infinitif","Das ist zu lösen.","C’est à résoudre."]]},
   {"h":"sich lassen : c’est possible","ex":[["Das Fenster lässt sich nicht öffnen.","La fenêtre ne s’ouvre pas."],["Das lässt sich leicht erklären.","Ça s’explique facilement."]]},
   {"h":"sein + zu : il faut ou on peut","p":"Le contexte décide. Dans un contrat, c’est presque toujours une obligation.","ex":[["Die Miete ist im Voraus zu zahlen.","Le loyer est à payer d’avance."],["Der Schlüssel ist beim Nachbarn abzuholen.","La clé est à retirer chez le voisin."]]},
   {"h":"-bar : comme -able en français","ex":[["Das Wasser ist trinkbar.","L’eau est potable."],["Die Wohnung ist bezahlbar.","L’appartement est abordable."]]}
  ],
  "astuce":"-bar = -able : machbar, essbar, lesbar, bezahlbar. Un radical de verbe suffit.",
  "piege":"« Das ist zu machen » (c’est à faire) n’est pas « Das ist zu viel » (c’est trop) : regarde ce qui suit <b>zu</b>.",
  "quiz":[
   ["Das Problem ___ sich lösen.",["lässt","ist","wird"],"sich lassen + infinitif."],
   ["Die Rechnung ist bis Montag ___.",["zu zahlen","zahlen","gezahlt zu"],"sein + zu + infinitif."],
   ["« On peut le lire » : Der Text ist ___.",["lesbar","lesend","gelesen"],"-bar = -able."],
   ["« Die Tür lässt sich nicht schließen » signifie…",["On ne peut pas fermer la porte","On ne doit pas fermer la porte","La porte est fermée"],"sich lassen = possibilité."]
  ]
 },
 "v":[
  ["die","Miete","die Mieten","le loyer","1f3e0"],
  ["der","Mietvertrag","die Mietverträge","le bail","1f4dd"],
  ["die","Kaution","die Kautionen","la caution","1f4b6"],
  ["der","Schlüssel","die Schlüssel","la clé","1f511"],
  ["der","Vermieter","die Vermieter","le propriétaire","1f468-200d-1f4bc"],
  ["der","Umzug","die Umzüge","le déménagement","1f4e6"],
  ["","bezahlbar","","abordable","1f4b0"],
  ["","machbar","","faisable","1f44c"],
  ["die","Geduld","—","la patience","1f9d8"]
 ],
 "mission":"Trouve trois choses chez toi : « Das lässt sich öffnen / waschen / reparieren ».",
 "vid":[],
 "src":{"p":443,"t":"Man muss Geduld haben - Wohnen in Deutschland (Teil 2)","d":"29:54","a":15,"b":115},
 "lq":[
  ["Qui est l’invité ?",["l’oncle de Manuel","le voisin de Cari","un agent immobilier"],"Mathias Salmann."],
  ["Quelle est la blague sur l’adresse e-mail ?",["Mathias a pris « m.salmann » en premier","Manuel a oublié son mot de passe","L’adresse n’existe plus"],"Les deux ont la même initiale."],
  ["Quel est le sujet du jour ?",["comment trouver un logement","comment vendre sa maison","comment décorer"],"Wie man eine Wohnung finden kann."],
  ["die Kaution, c’est…",["la caution","la clé","le loyer"],"De l’argent versé au début du bail."]
 ],
 "gap":[
  ["Das ___ sich leicht erklären. (lassen)","lässt"],
  ["Die Miete ist am Ersten ___ zahlen. (à)","zu"],
  ["Man kann es machen. Es ist ___. (-bar)","machbar"]
 ],
 "ph":[
  ["Das Fenster lässt sich nicht öffnen.","La fenêtre ne s’ouvre pas."],
  ["Die Miete ist im Voraus zu zahlen.","Le loyer est à payer d’avance."],
  ["Diese Wohnung ist leider nicht bezahlbar.","Cet appartement n’est malheureusement pas abordable."],
  ["Das lässt sich schnell reparieren.","Ça se répare vite."]
 ]
},
{
 "id":"b2-4",
 "t":"Modalpartikeln",
 "fr":"Parler comme un natif",
 "lvl":"B2",
 "img":"1f9c2",
 "g":{
  "t":"ja, doch, mal, halt, denn : le sel de la phrase",
  "intro":"Ces petits mots ne se traduisent pas. Ils donnent le <b>ton</b> : surprise, douceur, impatience, évidence. Sans eux, l’allemand sonne sec.",
  "blocks":[
   {"h":"Les six à connaître","tbl":[["mal","adoucit une demande","Komm mal her."],["doch","insiste ou contredit","Das weißt du doch."],["ja","rappelle ou s’étonne","Das ist ja toll."],["halt / eben","c’est comme ça","Das ist halt so."],["denn","rend une question vivante","Was machst du denn da?"],["wohl","suppose","Er ist wohl krank."]]},
   {"h":"La même phrase, quatre tons","ex":[["Komm her.","Viens ici. (sec)"],["Komm mal her.","Viens voir. (gentil)"],["Komm doch her.","Mais viens donc. (invitation)"],["Komm doch mal vorbei.","Passe donc un de ces jours. (très naturel)"]]},
   {"h":"Leur place","p":"Au milieu de la phrase, après le verbe et les pronoms. Jamais en première position, jamais accentués.","ex":[["Das habe ich dir ja gesagt.","Je te l’avais bien dit."],["Was ist denn passiert?","Mais qu’est-ce qui s’est passé ?"]]}
  ],
  "astuce":"Commence par un seul mot : ajoute <b>mal</b> à tes demandes. « Kannst du mal kommen? » sonne tout de suite plus naturel.",
  "piege":"<b>doch</b> répond aussi « si » à une question négative : « Kommst du nicht? » « Doch! »",
  "quiz":[
   ["« C’est comme ça, on n’y peut rien. » Das ist ___ so.",["halt","denn","mal"],"halt (ou eben) = résignation."],
   ["Kannst du mir ___ helfen? (demande douce)",["mal","ja","halt"],"mal adoucit la demande."],
   ["Was machst du ___ hier? (curiosité)",["denn","halt","ja"],"denn s’utilise dans les questions."],
   ["« Hast du keine Zeit? » « ___, ich habe Zeit. »",["Doch","Ja","Nein"],"Réponse positive à une question négative : doch."]
  ]
 },
 "v":[
  ["das","Gefühl","die Gefühle","le sentiment","1f60a"],
  ["der","Ton","die Töne","le ton","1f3b5"],
  ["","höflich","","poli","1f64f"],
  ["","überrascht","","surpris","1f632"],
  ["","ungeduldig","","impatient","23f1-fe0f"],
  ["","typisch","","typique","1f968"],
  ["die","Umgangssprache","—","la langue courante","1f4ac"]
 ],
 "mission":"Écoute deux minutes d’Easy German et compte les « halt », « ja » et « mal ».",
 "vid":[],
 "src":{"p":459,"t":"Das ist halt so","d":"31:52","a":15,"b":90},
 "lq":[
  ["Qui remplace Manuel ?",["Janusz","Erik","Isi"],"Manuel ist verhindert = il a un empêchement."],
  ["Combien de minutes de retard ?",["53","5","30"],"Et Janusz affirme être ponctuel."],
  ["« Das ist halt so » exprime…",["la résignation","la joie","la colère"],"C’est comme ça, voilà tout."]
 ],
 "gap":[
  ["Komm ___ her! (adoucit)","mal"],
  ["Was machst du ___ da? (question vivante)","denn"],
  ["Hast du keinen Hunger? ___, ich habe Hunger! (si)","Doch"]
 ],
 "ph":[
  ["Das ist halt so.","C’est comme ça."],
  ["Kannst du mir mal helfen?","Tu peux m’aider une minute ?"],
  ["Was ist denn hier passiert?","Mais qu’est-ce qui s’est passé ici ?"],
  ["Komm doch morgen mal vorbei.","Passe donc demain."]
 ]
},
{
 "id":"b2-5",
 "t":"Nominalstil",
 "fr":"Lire le style officiel",
 "lvl":"B2",
 "img":"1f5c2-fe0f",
 "g":{
  "t":"Transformer un verbe en nom",
  "intro":"Les lettres officielles adorent les noms. Une phrase entière devient un groupe : « weil es regnet » devient « wegen des Regens ». Savoir faire l’aller-retour aide à tout comprendre.",
  "blocks":[
   {"h":"La conjonction devient préposition","tbl":[["weil","wegen, aufgrund + G","aufgrund des Wetters"],["obwohl","trotz + G","trotz der Kosten"],["während","während + G","während der Arbeit"],["nachdem","nach + D","nach dem Umzug"],["bevor","vor + D","vor der Prüfung"],["wenn","bei + D","bei Regen"],["um … zu","zu + D","zur Verbesserung"]]},
   {"h":"Le verbe devient un nom","tbl":[["-ung (die)","bearbeiten → die Bearbeitung"],["infinitif (das)","warten → das Warten"],["radical (der)","beginnen → der Beginn"]]},
   {"h":"Avant et après","ex":[["Wir bearbeiten den Antrag.","Nous traitons la demande."],["Die Bearbeitung des Antrags dauert drei Wochen.","Le traitement de la demande dure trois semaines."],["Bei Fragen rufen Sie uns bitte an.","Pour toute question, appelez-nous."]]}
  ],
  "astuce":"Phrase trop lourde ? Cherche le nom en <b>-ung</b>, remets le verbe et demande « qui fait quoi ? ».",
  "piege":"Le COD du verbe devient un <b>génitif</b> : den Antrag bearbeiten → die Bearbeitung <b>des Antrags</b>.",
  "quiz":[
   ["weil es regnet → ___ des Regens",["wegen","trotz","nach"],"weil → wegen + génitif."],
   ["obwohl es teuer ist → ___ des hohen Preises",["trotz","wegen","bei"],"obwohl → trotz + génitif."],
   ["Nom de « bearbeiten » ?",["die Bearbeitung","der Bearbeiter","das Bearbeit"],"-ung donne l’action, toujours die."],
   ["wenn man Probleme hat → ___ Problemen",["bei","vor","zu"],"wenn → bei + datif."],
   ["nachdem wir umgezogen sind → nach ___ Umzug",["dem","des","den"],"nach + datif."]
  ]
 },
 "v":[
  ["der","Antrag","die Anträge","la demande officielle","1f4c4"],
  ["die","Behörde","die Behörden","l’administration","1f3db-fe0f"],
  ["das","Formular","die Formulare","le formulaire","1f4cb"],
  ["die","Frist","die Fristen","le délai","23f3"],
  ["die","Unterschrift","die Unterschriften","la signature","270d-fe0f"],
  ["die","Baustelle","die Baustellen","le chantier","1f6a7"],
  ["","beantragen","","demander (officiel)","1f4e8"],
  ["","kostenlos","","gratuit","1f193"]
 ],
 "mission":"Prends une lettre officielle en allemand et transforme un nom en -ung en phrase simple.",
 "vid":[],
 "src":{"p":481,"t":"Warum ist die deutsche Bürokratie so ineffizient? (mit Ulf Buermeyer)","d":"31:11","a":15,"b":85},
 "lq":[
  ["Quel est le métier d’Ulf Buermeyer ?",["juriste","médecin","architecte"],"Jurist aus Berlin."],
  ["De quoi parle son propre podcast ?",["de politique, une fois par semaine","de cuisine","de sport"],"Anderthalb Stunden Politik, einmal die Woche."],
  ["Qu’ont-ils fait avant l’enregistrement ?",["pris le petit-déjeuner ensemble","visité un chantier","joué aux cartes"],"« zusammen gefrühstückt »."],
  ["Au sens figuré, die Baustelle signifie…",["un gros problème à résoudre","une bonne nouvelle","un voyage"],"Mot à mot : le chantier."]
 ],
 "gap":[
  ["weil es regnet = ___ des Regens","wegen|aufgrund"],
  ["bearbeiten → die ___","Bearbeitung"],
  ["___ Fragen rufen Sie uns an. (en cas de)","Bei"]
 ],
 "ph":[
  ["Die Bearbeitung dauert drei Wochen.","Le traitement dure trois semaines."],
  ["Bei Fragen rufen Sie uns an.","Pour toute question, appelez-nous."],
  ["Der Antrag wurde gestern abgelehnt.","La demande a été refusée hier."],
  ["Wegen einer Baustelle ist die Straße gesperrt.","La rue est fermée à cause d’un chantier."]
 ]
},
{
 "id":"b2-6",
 "t":"Zweiteilige Konnektoren",
 "fr":"Peser le pour et le contre",
 "lvl":"B2",
 "img":"2696-fe0f",
 "g":{
  "t":"Les mots qui vont par deux",
  "intro":"Comme « soit… soit » ou « plus… plus » en français. Le premier annonce le second : une fois le couple appris, la phrase se construit seule.",
  "blocks":[
   {"h":"Les couples","tbl":[["nicht nur … sondern auch","non seulement … mais aussi"],["sowohl … als auch","aussi bien … que"],["entweder … oder","soit … soit"],["weder … noch","ni … ni"],["zwar … aber","certes … mais"],["je … desto","plus … plus"]]},
   {"h":"En contexte","ex":[["Sie spricht sowohl Deutsch als auch Spanisch.","Elle parle aussi bien allemand qu’espagnol."],["Ich trinke weder Bier noch Wein.","Je ne bois ni bière ni vin."],["Die Wohnung ist zwar klein, aber schön.","L’appartement est certes petit, mais joli."],["Entweder wir gehen jetzt, oder wir bleiben hier.","Soit on part maintenant, soit on reste ici."]]},
   {"h":"je … desto : attention au verbe","p":"Après <b>je</b> + comparatif, le verbe va à la fin. Après <b>desto</b> + comparatif, il vient tout de suite.","ex":[["Je mehr ich lese, desto besser verstehe ich.","Plus je lis, mieux je comprends."],["Je größer die Auswahl ist, desto schwerer wird die Entscheidung.","Plus le choix est grand, plus la décision est dure."]]}
  ],
  "astuce":"<b>weder … noch</b> contient déjà la négation : n’ajoute ni kein ni nicht.",
  "piege":"Après « nicht nur », c’est <b>sondern</b>, jamais aber.",
  "quiz":[
   ["Ich mag ___ Kaffee noch Tee.",["weder","entweder","sowohl"],"noch va avec weder."],
   ["Er ist nicht nur nett, ___ auch lustig.",["sondern","aber","oder"],"nicht nur … sondern auch."],
   ["Je länger ich warte, ___ müder werde ich.",["desto","als","dann"],"je … desto."],
   ["Das Hotel ist ___ teuer, aber sehr gut.",["zwar","weder","sowohl"],"zwar … aber."],
   ["Je mehr man übt, desto ___.",["besser spricht man","man spricht besser","besser man spricht"],"Après desto + comparatif, le verbe vient tout de suite."]
  ]
 },
 "v":[
  ["die","Wahl","die Wahlen","le choix, l’élection","1f5f3-fe0f"],
  ["die","Qual","die Qualen","le tourment","1f616"],
  ["die","Entscheidung","die Entscheidungen","la décision","1f914"],
  ["die","Auswahl","—","le choix, l’assortiment","1f6d2"],
  ["der","Handschuh","die Handschuhe","le gant","1f9e4"],
  ["","sich entscheiden","","se décider","1f500"],
  ["","vergleichen","","comparer","1f50d"],
  ["der","Unterschied","die Unterschiede","la différence","1f9e9"]
 ],
 "mission":"Compare deux achats possibles avec zwar … aber et je … desto.",
 "vid":[],
 "src":{"p":131,"t":"Die Qual der Wahl","d":"32:14","a":16,"b":125},
 "lq":[
  ["Que boivent Cari et Manuel ?",["elle de l’eau, lui du thé","tous les deux du café","elle du thé, lui de l’eau"],"ein Glas Wasser, eine Tasse Tee."],
  ["Pourquoi Cari avait-elle si mal aux mains ?",["Elle a filmé dehors dans le froid","Elle est tombée","Elle a trop écrit"],"Puis elle les a mises sous l’eau chaude."],
  ["Que fait Manuel chaque matin ?",["une douche glacée de deux minutes","un footing","une sieste"],"Avec des exercices de respiration."],
  ["Et Cari, que préfère-t-elle ?",["une douche chaude","une douche froide","un bain"],"eine warme Dusche."]
 ],
 "gap":[
  ["Ich mag weder Tee ___ Kaffee.","noch"],
  ["Je länger ich warte, ___ müder werde ich.","desto|umso"],
  ["Er ist nicht nur nett, ___ auch klug.","sondern"]
 ],
 "ph":[
  ["Die Wohnung ist zwar klein, aber schön.","L’appartement est certes petit, mais joli."],
  ["Ich trinke weder Bier noch Wein.","Je ne bois ni bière ni vin."],
  ["Sie spricht sowohl Deutsch als auch Spanisch.","Elle parle aussi bien allemand qu’espagnol."],
  ["Je mehr ich übe, desto besser spreche ich.","Plus je m’exerce, mieux je parle."]
 ]
},
{
 "id":"b2-7",
 "t":"Hätte, müsste, dürfte",
 "fr":"Regretter et supposer",
 "lvl":"B2",
 "img":"1f52e",
 "g":{
  "t":"Les modaux qui disent ce que tu penses",
  "intro":"« Er muss krank sein » n’est pas un ordre : c’est une <b>supposition</b>. Les modaux servent aussi à dire à quel point tu es sûr.",
  "blocks":[
   {"h":"À quel point es-tu sûr ?","tbl":[["muss","presque certain","Er muss krank sein."],["müsste","très probable","Er müsste bald da sein."],["dürfte","probable","Das dürfte stimmen."],["könnte","possible","Sie könnte recht haben."]]},
   {"h":"Paroles des autres","p":"<b>soll</b> : on raconte que. <b>will</b> : il prétend que.","ex":[["Das Restaurant soll sehr gut sein.","Il paraît que ce restaurant est très bon."],["Er will nichts gewusst haben.","Il prétend qu’il ne savait rien."]]},
   {"h":"Supposer sur le passé","p":"Modal + participe + <b>haben</b> ou <b>sein</b>.","ex":[["Sie muss den Zug verpasst haben.","Elle a dû rater le train."]]},
   {"h":"Regretter : hätte + deux infinitifs","ex":[["Ich hätte dich anrufen sollen.","J’aurais dû t’appeler."],["Das hättest du mir sagen können.","Tu aurais pu me le dire."],["Wir hätten früher gehen müssen.","On aurait dû partir plus tôt."]]}
  ],
  "astuce":"Regret = <b>hätte</b> + infinitif + <b>sollen</b>. Apprends une phrase par cœur et change juste le verbe du milieu.",
  "piege":"« Er soll kommen » (il doit venir) ou « Er soll reich sein » (il paraît qu’il est riche) : c’est le contexte qui tranche.",
  "quiz":[
   ["« J’aurais dû dormir. » Ich hätte ___.",["schlafen sollen","sollen schlafen","geschlafen gesollt"],"hätte + infinitif + sollen, à la fin."],
   ["Il paraît que le film est bon : Der Film ___ gut sein.",["soll","will","muss"],"soll = on raconte que."],
   ["Das Licht ist an. Er ___ zu Hause sein. (presque sûr)",["muss","könnte","darf"],"muss = presque certain."],
   ["Quelle phrase est la moins sûre ?",["Das könnte stimmen.","Das muss stimmen.","Das dürfte stimmen."],"könnte = seulement possible."],
   ["Sie muss den Bus ___.",["verpasst haben","verpassen haben","haben verpasst"],"Passé : participe + haben."]
  ]
 },
 "v":[
  ["die","Heizung","die Heizungen","le chauffage","2668-fe0f"],
  ["die","Decke","die Decken","la couverture","1f6cc"],
  ["","vermuten","","supposer","1f914"],
  ["","verpassen","","rater (un train)","1f683"],
  ["der","Zweifel","die Zweifel","le doute","2753"],
  ["","sicher","","sûr","1f512"],
  ["","vielleicht","","peut-être","1f3b2"],
  ["die","Technik","die Techniken","la technique","1f39b-fe0f"]
 ],
 "mission":"Dis deux regrets de la semaine : « Ich hätte … sollen ».",
 "vid":[],
 "src":{"p":447,"t":"Bürokratie wegmachen!","d":"32:53","a":14,"b":95},
 "lq":[
  ["Pourquoi enregistrent-ils sans sauvegarde ?",["L’ordinateur de Manuel est en panne","Ils sont pressés","Le micro est neuf"],"« Mein Computer streikt »."],
  ["Que porte Cari ?",["une couverture et une écharpe","un manteau et des gants","un bonnet rouge"],"eine Decke und ein Schal."],
  ["Quel temps fait-il à Berlin ?",["très froid, environ moins dix la nuit","doux et pluvieux","caniculaire"],"« minus zehn Grad »."],
  ["« Es dürfte bald wärmer werden » :",["c’est probable","c’est certain","c’est interdit"],"dürfte = probabilité."]
 ],
 "gap":[
  ["Ich hätte dich anrufen ___. (devoir)","sollen|müssen"],
  ["Der Film ___ sehr gut sein. (il paraît)","soll"],
  ["Sie muss den Zug verpasst ___. (passé)","haben"]
 ],
 "ph":[
  ["Ich hätte dich anrufen sollen.","J’aurais dû t’appeler."],
  ["Er müsste bald hier sein.","Il devrait bientôt être là."],
  ["Das könnte ein Fehler sein.","Ça pourrait être une erreur."],
  ["Sie muss den Bus verpasst haben.","Elle a dû rater le bus."]
 ]
},
{
 "id":"b2-8",
 "t":"Eine Meinung vertreten",
 "fr":"Débattre et convaincre",
 "lvl":"B2",
 "img":"1f3a4",
 "g":{
  "t":"Expressions nom + verbe et plan d’un avis",
  "intro":"Au B2, on attend un avis <b>construit</b>. Il te faut des expressions toutes faites et un plan simple en quatre temps.",
  "blocks":[
   {"h":"Nom + verbe : à apprendre en bloc","tbl":[["eine Entscheidung treffen","prendre une décision"],["eine Frage stellen","poser une question"],["eine Rolle spielen","jouer un rôle"],["Rücksicht nehmen auf + A","tenir compte de"],["zur Verfügung stehen","être à disposition"],["in Frage kommen","être envisageable"],["Kritik üben an + D","critiquer"]]},
   {"h":"Le plan en quatre temps","tbl":[["1. Mon avis","Ich bin der Ansicht, dass …"],["2. Pour","Dafür spricht, dass …"],["3. Contre","Dagegen spricht, dass …"],["4. Bilan","Zusammenfassend lässt sich sagen, dass …"]]},
   {"h":"Réagir poliment","ex":[["Da bin ich anderer Meinung.","Je ne suis pas de cet avis."],["Das sehe ich genauso.","Je vois ça exactement pareil."],["Da hast du recht, aber es gibt ein Problem.","Tu as raison, mais il y a un problème."]]}
  ],
  "astuce":"Prépare deux phrases d’ouverture par cœur. Une fois lancé, le reste vient plus facilement.",
  "piege":"On dit eine Entscheidung <b>treffen</b> et eine Frage <b>stellen</b>, pas « machen » ni « fragen ».",
  "quiz":[
   ["Wir müssen eine Entscheidung ___.",["treffen","stellen","spielen"],"eine Entscheidung treffen."],
   ["Darf ich eine Frage ___?",["stellen","fragen","machen"],"eine Frage stellen."],
   ["Das Geld spielt eine große ___.",["Rolle","Frage","Kritik"],"eine Rolle spielen."],
   ["Pour donner un argument contre :",["Dagegen spricht, dass …","Dafür spricht, dass …","Das sehe ich genauso."],"dagegen = contre."],
   ["« Je ne suis pas de cet avis. »",["Da bin ich anderer Meinung.","Das sehe ich genauso.","Ich habe keine Frage."],"anderer Meinung sein = avoir un autre avis."]
  ]
 },
 "v":[
  ["die","Politik","—","la politique","1f5f3-fe0f"],
  ["die","Ansicht","die Ansichten","l’avis","1f441-fe0f"],
  ["das","Argument","die Argumente","l’argument","1f4a1"],
  ["der","Streit","—","la dispute","1f4a2"],
  ["die","Lösung","die Lösungen","la solution","1f9e9"],
  ["die","Gesellschaft","die Gesellschaften","la société","1f465"],
  ["","überzeugen","","convaincre","1f91d"],
  ["","ablehnen","","refuser","1f645"]
 ],
 "mission":"Donne ton avis en quatre phrases : faut-il parler de politique à table ?",
 "vid":[],
 "src":{"p":147,"t":"Darf man über Politik sprechen?","d":"33:03","a":15,"b":135},
 "lq":[
  ["Quel temps annonce-t-on pour dimanche ?",["douze degrés","moins douze degrés","de la neige"],"De moins douze à plus douze."],
  ["Que propose Cari pour plaisanter ?",["un barbecue","un voyage","une promenade"],"ein Grillfest organisieren."],
  ["Qu’a-t-elle fait la veille ?",["regardé des films et des documentaires","travaillé au studio","fait du ski"],"Toute la journée sur le canapé."],
  ["De quoi parlera l’émission en direct ?",["des fêtes en Allemagne","de politique","du climat"],"Feiern und Feiertage."]
 ],
 "gap":[
  ["Wir müssen eine Entscheidung ___.","treffen"],
  ["Darf ich dir eine Frage ___?","stellen"],
  ["Geld spielt keine ___.","Rolle"]
 ],
 "ph":[
  ["Ich bin der Ansicht, dass das stimmt.","Je suis d’avis que c’est vrai."],
  ["Da bin ich anderer Meinung.","Je ne suis pas de cet avis."],
  ["Dagegen spricht der hohe Preis.","Le prix élevé est un argument contre."],
  ["Wir müssen jetzt eine Entscheidung treffen.","Nous devons prendre une décision maintenant."]
 ]
}
];
