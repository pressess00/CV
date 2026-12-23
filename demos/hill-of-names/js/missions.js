// Nazwy operacji i meldunki: składane z kawałków, więc każda wyprawa brzmi trochę inaczej.
const OPA=['Żelazny','Cichy','Czerwony','Zimny','Ślepy','Stary','Czarny','Złoty','Nocny','Ostatni'],OPB=['Borsuk','Kruk','Lis','Dzięcioł','Jeleń','Sum','Żubr','Puchacz','Ryś','Bocian'];
const WHY={sabotage:['Ich radio kieruje ogniem. Uciszcie je.','W bunkrze leżą plany. Potem w powietrze.','Nadajnik milknie dziś albo nigdy.'],
 rescue:['Trzymają naszego. Bez niego nie wracać.','Jeniec zna drogę do kwatery.','Ktoś puka w rurę. Alfabetem Morse\'a.'],
 supply:['W magazynie jest jedzenie na tydzień.','Zima idzie. Bierzcie skrzynię.','Ich zaopatrzenie będzie nasze.'],
 convoy:['Trzy ciężarówki. Żadna nie dojedzie.','Wiozą amunicję na nasz obóz.','Droga jest jedna. Zamknijcie ją.'],
 hq:['To oni kazali strzelać. Koniec z tym.']};
const opName=o=>{const r=rng(o.seed+3);return pick(OPA,r)+' '+pick(OPB,r)};
const briefing=o=>pick(WHY[o.goal],rng(o.seed+9));
