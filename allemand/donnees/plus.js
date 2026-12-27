// Genres, astuces et pistes audio du livre Spektrum Deutsch A1+ (liens officiels Schubert-Verlag)
window.GENRES = {
 "der": {
  "t": "der · masculin",
  "c": "der",
  "items": [
   [
    "Personnes et métiers masculins",
    "der Mann, der Vater, der Bäcker"
   ],
   [
    "-er (personnes, outils)",
    "der Lehrer, der Wecker, der Computer"
   ],
   [
    "-ling, -ismus, -ist, -or, -ant, -ig",
    "der Frühling, der Tourist, der Motor, der Honig"
   ],
   [
    "Jours, mois, saisons, moments",
    "der Montag, der Mai, der Winter, der Abend"
   ],
   [
    "Météo et points cardinaux",
    "der Regen, der Schnee, der Norden"
   ],
   [
    "Boissons alcoolisées (sauf das Bier)",
    "der Wein, der Schnaps"
   ],
   [
    "Marques de voitures",
    "der BMW, der Fiat"
   ]
  ]
 },
 "die": {
  "t": "die · féminin",
  "c": "die",
  "items": [
   [
    "-ung, -heit, -keit, -schaft (100 %)",
    "die Zeitung, die Freiheit, die Freundschaft"
   ],
   [
    "-ion, -tät, -ik, -ur, -ei, -ie, -enz, -anz",
    "die Nation, die Universität, die Musik, die Natur"
   ],
   [
    "La plupart des noms en -e (≈ 90 %)",
    "die Lampe, die Straße, die Tasche"
   ],
   [
    "Arbres et fleurs",
    "die Eiche, die Rose, die Tulpe"
   ],
   [
    "Les chiffres",
    "die Eins, die Zehn"
   ],
   [
    "Personnes féminines + -in",
    "die Frau, die Lehrerin"
   ],
   [
    "TOUS les pluriels",
    "die Kinder, die Männer, die Häuser"
   ]
  ]
 },
 "das": {
  "t": "das · neutre",
  "c": "das",
  "items": [
   [
    "Diminutifs -chen, -lein (100 %)",
    "das Mädchen, das Brötchen, das Fräulein"
   ],
   [
    "-um, -ment",
    "das Museum, das Dokument"
   ],
   [
    "Infinitifs devenus noms",
    "das Essen, das Schwimmen, das Leben"
   ],
   [
    "Ge- au début (souvent)",
    "das Gemüse, das Gebäude, das Getränk"
   ],
   [
    "Mots étrangers en -o",
    "das Auto, das Kino, das Büro"
   ],
   [
    "Couleurs et langues",
    "das Rot, das Deutsch"
   ],
   [
    "Métaux, hôtels, cafés",
    "das Gold, das Hotel, das Café"
   ],
   [
    "Les petits (personnes et animaux)",
    "das Kind, das Baby, das Kalb"
   ]
  ]
 }
};
window.REGLES = [
 ["(chen|lein)$","das","Les diminutifs en -chen / -lein sont toujours neutres (das Mädchen !)."],
 ["(ung|heit|keit|schaft)$","die","-ung, -heit, -keit, -schaft → toujours die."],
 ["(ion|tät|ik|ur|ei|ie|enz|anz)$","die","-ion, -tät, -ik, -ur, -ei, -ie, -enz, -anz → die."],
 ["(um|ment)$","das","-um et -ment → das (das Museum, das Dokument)."],
 ["(ling|ismus|ist|or|ant|ig)$","der","-ling, -ismus, -ist, -or, -ant, -ig → der."],
 ["zeug$","das","-zeug → das (das Flugzeug, das Werkzeug)."],
 ["nis$","das","-nis → souvent das (das Ergebnis), parfois die (die Erlaubnis)."],
 ["^Ge","das","Les noms en Ge- sont souvent neutres (das Gemüse, das Gebäude)."],
 ["(o|i)$","das","Les mots étrangers en -o / -i sont souvent neutres (das Auto, das Kino)."],
 ["(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|frühling|sommer|herbst|winter|morgen|mittag|abend)$","der","Jours, mois, saisons et moments de la journée → der (sauf die Nacht)."],
 ["(regen|schnee|wind|nebel|sturm)$","der","La météo → der (der Regen, der Schnee, der Wind)."],
 ["e$","die","Environ 90 % des noms en -e sont féminins (die Lampe, die Straße)."],
 ["er$","der","Les personnes et objets en -er sont souvent masculins (der Lehrer, der Wecker)."]
];
window.COMPOSE = "Mot composé : c’est toujours le <b>dernier mot</b> qui décide. die Kinder + <b>der</b> Wagen = <b>der</b> Kinderwagen. das Haus + <b>die</b> Tür = <b>die</b> Haustür.";
window.CONSEILS = [
 ["Le mot avec son article","Dis toujours « der Tisch », jamais « Tisch » seul. Et imagine l’objet en bleu, rouge ou vert."],
 ["Cinq minutes chaque jour","Cinq minutes tous les jours valent mieux qu’une heure le dimanche. Colle-les à une habitude : café, trajet, vaisselle."],
 ["Écoute deux fois","Une fois pour l’idée générale, une fois pour attraper trois mots. Pas besoin de tout comprendre."],
 ["Répète juste derrière","Mets la lecture en pause et redis la phrase avec la même mélodie. Ta bouche apprend aussi."],
 ["Le verbe d’abord","Pour comprendre une longue phrase, cherche le verbe en 2e place, puis regarde la fin."],
 ["Coupe les mots longs","Krankenhausbett = krank + Haus + Bett. Le dernier morceau dit ce que c’est."],
 ["Parle tout seul","Commente ce que tu fais : « Ich mache Kaffee. » Personne n’écoute, tu gagnes en vitesse."],
 ["Garde tes erreurs","Une erreur revue trois fois disparaît. L’onglet Réviser les ressort au bon moment."],
 ["Devine avant de chercher","Beaucoup de mots ressemblent au français ou à l’anglais : die Musik, das Museum, trinken."],
 ["Apprends la phrase entière","« Ich warte auf den Bus » te donne le verbe, la préposition et le cas en une fois."]
];
window.LIVRE = [
 {"n":1,"t":"Hallo und guten Tag","tr":[["Aufgabe 1","02_spektrum_a1-1.mp3"],["Aufgabe 2a","03_spektrum_a1-1.mp3"],["Aufgabe 2b","04_spektrum_a1-1.mp3"],["Aufgabe 4a","05_spektrum_a1-1.mp3"],["Aufgabe 6","06_spektrum_a1-1.mp3"],["Aufgabe 7","07_spektrum_a1-1.mp3"],["Aufgabe 8","08_spektrum_a1-1.mp3"],["Aufgabe 10a","09_spektrum_a1-1.mp3"],["Aufgabe 11","10_spektrum_a1-1.mp3"],["Aufgabe 16a","11_spektrum_a1-1.mp3"],["Aufgabe 17a","12_spektrum_a1-1.mp3"],["Aufgabe 17b","13_spektrum_a1-1.mp3"],["Aufgabe 18a","14_spektrum_a1-1.mp3"]]},
 {"n":2,"t":"Beruf und Familie","tr":[["Aufgabe 1","15_spektrum_a1-1.mp3"],["Aufgabe 4a","16_spektrum_a1-1.mp3"],["Aufgabe 6","17_spektrum_a1-1.mp3"],["Aufgabe 7","18_spektrum_a1-1.mp3"],["Aufgabe 8b","19_spektrum_a1-1.mp3"],["Aufgabe 10b","20_spektrum_a1-1.mp3"],["Aufgabe 11a","21_spektrum_a1-1.mp3"],["Aufgabe 13a","22_spektrum_a1-1.mp3"],["Aufgabe 13b","23_spektrum_a1-1.mp3"],["Aufgabe 14a","24_spektrum_a1-1.mp3"],["Aufgabe 14b","25_spektrum_a1-1.mp3"],["Aufgabe 14c","26_spektrum_a1-1.mp3"],["Aufgabe 15a","27_spektrum_a1-1.mp3"],["Aufgabe 18a","28_spektrum_a1-1.mp3"],["Aufgabe 19a","29_spektrum_a1-1.mp3"],["Übung 10","30_spektrum_a1-1.mp3"]]},
 {"n":3,"t":"In der Stadt","tr":[["Aufgabe 1","31_spektrum_a1-1.mp3"],["Aufgabe 2a","32_spektrum_a1-1.mp3"],["Aufgabe 9a","33_spektrum_a1-1.mp3"],["Aufgabe 9d","34_spektrum_a1-1.mp3"],["Aufgabe 14a","35_spektrum_a1-1.mp3"],["Aufgabe 15a","36_spektrum_a1-1.mp3"],["Aufgabe 18a","37_spektrum_a1-1.mp3"],["Aufgabe 18b","38_spektrum_a1-1.mp3"],["Aufgabe 18c","39_spektrum_a1-1.mp3"],["Aufgabe 20a","40_spektrum_a1-1.mp3"]]},
 {"n":4,"t":"Von morgens bis abends","tr":[["Aufgabe 1a","41_spektrum_a1-1.mp3"],["Aufgabe 2a","42_spektrum_a1-1.mp3"],["Aufgabe 2c","43_spektrum_a1-1.mp3"],["Aufgabe 5","44_spektrum_a1-1.mp3"],["Aufgabe 6","45_spektrum_a1-1.mp3"],["Aufgabe 8","46_spektrum_a1-1.mp3"],["Aufgabe 9a","47_spektrum_a1-1.mp3"],["Aufgabe 9b","48_spektrum_a1-1.mp3"],["Aufgabe 10a","49_spektrum_a1-1.mp3"],["Aufgabe 14a","50_spektrum_a1-1.mp3"],["Aufgabe 17a","51_spektrum_a1-1.mp3"],["Aufgabe 17b","52_spektrum_a1-1.mp3"],["Aufgabe 21a","53_spektrum_a1-1.mp3"],["Aufgabe 22a","54_spektrum_a1-1.mp3"],["Übung 2","55_spektrum_a1-1.mp3"],["Test 1","56_spektrum_a1-1.mp3"]]},
 {"n":5,"t":"Essen und Trinken","tr":[["Aufgabe 1","57_spektrum_a1-1.mp3"],["Aufgabe 3","58_spektrum_a1-1.mp3"],["Aufgabe 8","59_spektrum_a1-1.mp3"],["Aufgabe 9","60_spektrum_a1-1.mp3"],["Aufgabe 13a","61_spektrum_a1-1.mp3"],["Aufgabe 14a","62_spektrum_a1-1.mp3"],["Aufgabe 20","63_spektrum_a1-1.mp3"],["Aufgabe 22a","64_spektrum_a1-1.mp3"]]},
 {"n":6,"t":"Gestern und heute","tr":[["Aufgabe 1","65_spektrum_a1-1.mp3"],["Aufgabe 4a","66_spektrum_a1-1.mp3"],["Aufgabe 11a","67_spektrum_a1-1.mp3"],["Aufgabe 15b","68_spektrum_a1-1.mp3"],["Aufgabe 17a","69_spektrum_a1-1.mp3"],["Aufgabe 17b","70_spektrum_a1-1.mp3"]]},
 {"n":7,"t":"Unterwegs","tr":[["Aufgabe 1a","02_spektrum_a1-2.mp3"],["Aufgabe 2a","03_spektrum_a1-2.mp3"],["Aufgabe 7a","04_spektrum_a1-2.mp3"],["Aufgabe 8","05_spektrum_a1-2.mp3"],["Aufgabe 11a","06_spektrum_a1-2.mp3"],["Aufgabe 11b","07_spektrum_a1-2.mp3"],["Aufgabe 11c","08_spektrum_a1-2.mp3"],["Aufgabe 12a","09_spektrum_a1-2.mp3"],["Aufgabe 14a","10_spektrum_a1-2.mp3"],["Aufgabe 16","11_spektrum_a1-2.mp3"],["Aufgabe 18a","12_spektrum_a1-2.mp3"]]},
 {"n":8,"t":"Was man so braucht","tr":[["Aufgabe 1a","13_spektrum_a1-2.mp3"],["Aufgabe 2a","14_spektrum_a1-2.mp3"],["Aufgabe 2b","15_spektrum_a1-2.mp3"],["Aufgabe 5a","16_spektrum_a1-2.mp3"],["Aufgabe 7a","17_spektrum_a1-2.mp3"],["Aufgabe 7b","18_spektrum_a1-2.mp3"],["Aufgabe 8a","19_spektrum_a1-2.mp3"],["Aufgabe 10a","20_spektrum_a1-2.mp3"],["Aufgabe 12a","21_spektrum_a1-2.mp3"],["Übung 9","22_spektrum_a1-2.mp3"]]},
 {"n":9,"t":"Arbeit, Probleme und Termine","tr":[["Aufgabe 1a","23_spektrum_a1-2.mp3"],["Aufgabe 3","24_spektrum_a1-2.mp3"],["Aufgabe 6","25_spektrum_a1-2.mp3"],["Aufgabe 7a","26_spektrum_a1-2.mp3"],["Aufgabe 8a","27_spektrum_a1-2.mp3"],["Aufgabe 8b","28_spektrum_a1-2.mp3"],["Aufgabe 13","29_spektrum_a1-2.mp3"]]},
 {"n":10,"t":"Freizeit und Gesundheit","tr":[["Aufgabe 1a","30_spektrum_a1-2.mp3"],["Aufgabe 3a","31_spektrum_a1-2.mp3"],["Aufgabe 4a","32_spektrum_a1-2.mp3"],["Aufgabe 6a","33_spektrum_a1-2.mp3"],["Aufgabe 8","34_spektrum_a1-2.mp3"],["Aufgabe 10a","35_spektrum_a1-2.mp3"],["Aufgabe 11a","36_spektrum_a1-2.mp3"],["Aufgabe 15a","37_spektrum_a1-2.mp3"]]},
 {"n":11,"t":"Wohnen","tr":[["Aufgabe 1","38_spektrum_a1-2.mp3"],["Aufgabe 7","39_spektrum_a1-2.mp3"],["Aufgabe 9","40_spektrum_a1-2.mp3"],["Aufgabe 13a","41_spektrum_a1-2.mp3"],["Aufgabe 13b","42_spektrum_a1-2.mp3"],["Aufgabe 15a","43_spektrum_a1-2.mp3"],["Aufgabe 16a","44_spektrum_a1-2.mp3"],["Aufgabe 19","45_spektrum_a1-2.mp3"],["Aufgabe 21a","46_spektrum_a1-2.mp3"],["Aufgabe 21b","47_spektrum_a1-2.mp3"]]},
 {"n":12,"t":"Ein Wochenende in Berlin","tr":[["Aufgabe 1","48_spektrum_a1-2.mp3"],["Aufgabe 6","49_spektrum_a1-2.mp3"],["Aufgabe 8","50_spektrum_a1-2.mp3"],["Aufgabe 9a","51_spektrum_a1-2.mp3"],["Aufgabe 9b","52_spektrum_a1-2.mp3"],["Aufgabe 16a","53_spektrum_a1-2.mp3"],["Aufgabe 18","54_spektrum_a1-2.mp3"],["Aufgabe 19","55_spektrum_a1-2.mp3"],["Übung 2a","56_spektrum_a1-2.mp3"],["Übung 4a","57_spektrum_a1-2.mp3"]]}
];
