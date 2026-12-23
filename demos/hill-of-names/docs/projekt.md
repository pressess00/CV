# Projekt gry: Hill of Names

## Pomysł

Jest rok 1993, ale nośnik nie ma końca. Procesor dalej jest słaby. Taka maszyna nie policzy tłumu ani fizyki, za to pomieści setki map, wnętrz i imion. Dlatego gra stawia na ilość świata i na pamięć o ludziach.

**Meritum:** każdy żołnierz ma imię. Kto zginie, dostaje krzyż na wzgórzu, i ten krzyż zostaje także po nowej kampanii.

**Haczyk:** gra przeobraża się na oczach gracza. Z lotu ląduje się w dżungli, a po wejściu do bunkra kamera przechyla się i ściana znika. Rany, sprzęt i ludzie przechodzą między widokami.

## Pętla

1. **Obóz.** Wybór misji, wytwarzanie, leczenie, decyzja kto odpoczywa.
2. **Lot.** Gracz omija działka i sam wybiera lądowisko. Rozbicie oznacza powrót pieszo.
3. **Marsz.** Walka, rąbanie drzew, zioła, polowanie, wraki. Po zmroku wróg poluje.
4. **Bunkier.** Drabiny, dziury, kolce, ostrza, strażnicy. Cel jest na najwyższym piętrze.
5. **Powrót.** Łup trafia do magazynu, noc zjada zapasy.
6. **Nocny atak.** Co trzecią noc wróg uderza na obóz. Gra ostrzega dzień wcześniej, więc jest czas na palisadę i miny. Spalony magazyn to połowa zapasów.

Kampania: trzy plany z sabotaży odkrywają kwaterę główną. Jej zdobycie kończy wojnę, na jeden z dwóch sposobów.

## Ludzie

Każdy żołnierz ma jedną cechę (saper, medyk, drwal, zwiadowca i inne), miasto, zawód, marzenie i kogoś, kto czeka. Po śmierci w obozie pojawia się krótki list z tymi szczegółami. Cecha sprawia, że strata boli w grze, a list, że boli poza nią.

Trzech na czterech ma też wadę. Zasada: **wada zabiera coś, co widać, i oddaje coś, co się liczy.** Dlatego nikt nie jest zbędny, a wybór dowódcy to wybór obrazu. Wady są opisane z życzliwością, bez kpiny z choroby.

## Fabuła

**Główna linia: zeszyt.** Pod pryczą leży zeszyt z nazwiskami poległych. Pierwsza kartka jest wyrwana. Kto żyje, ten pisze.

1. Radio milczy, bo ktoś je zagłusza.
2. Listy majora są pisane w naszym języku.
3. Pierwszy krzyż na wzgórzu stoi na pustym grobie.
4. Major to człowiek z tego krzyża: ranny, zostawiony przy moście, uznany za poległego.
5. Wyrwana kartka leży w jaskini. Z nią można w kwaterze przeczytać jego imię zamiast strzelać.
6. Oba zakończenia mówią to samo: wojna skończyła się w dniu, w którym zamilkło radio.

Motywy znane z literatury wojennej (rzeczy po poległym, żołnierz, który nie wie o końcu wojny) są tylko punktem wyjścia. Postacie i zdania są własne.

**Postacie są drugoplanowe.** Role w scenach biorą ci, którzy akurat żyją, więc fabuła nie pęka, gdy ktoś zginie. Jeśli w dawnej kampanii ktoś został w polu, to on zostaje majorem w następnej.

## Decyzje, które wracają

- **Front:** cztery filary, zapowiedziany ruch wroga. Gracz, który myśli, trzyma front w sile około 4 z 12, a grający losowo około 6 do 7 (test `depth.js`).
- **Major:** uczy się stylu gracza i odpowiada rozkazem.
- **Sprawy i spotkania:** dwanaście w obozie i pięć w polu. Żadna odpowiedź nie jest darmowa.
- **Cel w bunkrze:** zabrać łup albo zniszczyć go i mocniej uderzyć w front.

## Świat

- **Misje:** sabotaż, ratunek, zapasy, konwój (najłatwiej z powietrza), kwatera główna.
- **Wrogowie:** strzelec, grenadier, pies, snajper z widocznym celownikiem, gniazdo działek, ciężarówka, oficer.
- **Skradanie:** cień, hałas i snop latarki strażnika, wnęki, cichy chwyt, kamera. Strzelanie dalej działa, ale budzi całe piętro.
- **Bunkry:** pięć układów (schody, wąż, wieże, rusztowania, skarbiec), każdy budynek na mapie ma inny; lasery z ukrytą dźwignią, mapa na ścianie, komputer, ostrza, zapadnie, krata z dźwignią, ciemność z latarką.
- **Pogoda:** zmienia się w trakcie wyprawy według planu z ziarna mapy, osobno dla każdej krainy. Zła pogoda skraca wzrok wroga.
- **Krainy:** dżungla, pustynia, śnieg, a po ulepszeniu broni Bagna i Popielisko z lawą.
- **Pancerz:** własny czołg w dwóch misjach, czołgi wroga patrolują i celują z wyprzedzeniem.
- **Baza:** ulice, hangary do zwiedzania, pas startowy, paliwo i samoloty do wysadzenia. Myśliwiec, który zdąży wystartować, wraca z bombami.
- **Budowa:** kuchnia, szpital, radiostacja, wieża, palisada, miny.

## Styl obrazu

Zasada numer jeden: **nic nie może wyglądać nowocześniej niż Amiga.** Dotyczy to także modeli broni, ludzi i czołgów.

- Zawsze 320×200, bez trybu o większej rozdzielczości.
- Jedna ściana to jeden odcień. Światło skacze po dziewięciu stopniach, bez łagodnych przejść.
- Scena ma paletę 32 barw i ich półcienie, jak w trybie EHB. Kolor spoza palety trafia w najbliższą.
- Ciemny kontur wokół postaci i tam, gdzie jedna część zasłania drugą.
- Niebo i ściany z twardych pasów. Wzór kamuflażu to duże plamy, nie szum.

## Sztuczki z Amigi

- **Dżip, czołg, samouczek, album poległych z portretami.** Końcówka złagodzona: mniej i wolniejsi wrogowie, opatrunek w bunkrze od trzeciego dnia.
- **Duża mapa wyprawy (1920×1280) z mapką w rogu**, dalekimi magazynami i posterunkami po drodze. Obóz przy nocnym ataku zostaje mały.
- **Misje:** sabotaż, ratunek, zapasy, konwój, kwatera oraz most, pilot, eskorta, zwiad i obrona wzgórza.
- **Bryły z małych tekstur:** góra z jaskinią, hangary, samoloty i zbiorniki to jeden model na oba widoki. Z góry rysuje go rzut ukośny, w jeździe perspektywa.
- **Dal:** panorama szerokości pełnego obrotu, a pod nią pięć rzędów lasu, wydm albo świerków blednących ku horyzontowi.
- **Świat bez krawędzi:** ziemia za granicą to lustrzane odbicie tej samej bitmapy, więc nic nie waży, a las rośnie tam własny.
- **Dziesięć widoków jednego świata:** z góry, z boku, lot, zza dżipa, zza śmigłowca, z wieży przez lunetę, spadochron, łódź, jaskinia oczami żołnierza i obóz. Podłoga w perspektywie to stara sztuczka z obracaniem jednej bitmapy, korytarze rysują promienie.
- **Komputer z dwiema grami** jest mrugnięciem do gracza: odbijanie piłki od muru i labirynt z potworami, oba pod własnymi nazwami.
- **Scenki z płaskich wielokątów** (jak w „Another World”): wstęp, start, śmierć żołnierza, finał i klęska.
- **Muzyka jak MOD:** cztery kanały, krótkie 8-bitowe próbki liczone w locie, nuty zapisane tekstem.
- **Mowa syntetyczna:** gra krzyczy imię dowódcy i poległego.
- **Krążące kolory wody, półcień chmur, warstwy chmur w obozie.**

Wszystko powstaje w kodzie, bez plików z obrazem i dźwiękiem, więc budżet dyskietki 8,8 MB pozostaje prawie nietknięty.

## Co skąd

| Z tamtych lat | Z dzisiaj |
|---|---|
| imienny oddział i wzgórze z krzyżami | kampania losowana od nowa, śmierć na stałe |
| marsz z góry, bunkier z boku, lot | płynne przejście kamery między nimi |
| 320×200, pasy koloru na niebie, 50 Hz | wytwarzanie i przetrwanie |
| ciężki krok, chwyt krawędzi, ostrza | zapis po misji, sterowanie dotykiem |

## Decyzje

- **Wytwarzanie tylko w obozie.** W polu tempo ma zostać szybkie.
- **Zapas kul bez limitu, ale magazynek się kończy.** Przeładowanie daje rytm i sens częściom. Ograniczone są granaty, rakiety i opatrunki.
- **Głód rani, ale nie zabija.** Zabija dopiero walka, więc krzyż zawsze ma swoją historię.
- **Najpierw PC, na razie na stronie.** Mysz i klawiatura są głównym sterowaniem, dotyk zostaje bez rozwoju. Wersja `.exe` powstanie po testach.
- **We dwóch: host liczy wrogów, każdy swój oddział.** Własny ruch nie ma opóźnienia, a serwer gry nie jest potrzebny.
- **Własna grafika i dźwięk.** Nic nie pochodzi z dawnych gier.

- **Wada nie może zasłonić gry.** Mapka, paski i napisy zostają czytelne u każdego, a ograniczony ruch w ustawieniach systemu wyłącza falowanie.
- **Trudność z pomiaru.** Bot z testu `balance.js` zbiera około 2 trafień pierwszego dnia i około 10 jedenastego, na 9 punktów życia oddziału bez pancerza. Części do broni wyraźnie zmniejszają tę liczbę. To wciąż bot, nie człowiek.
- **Obraz liczy procesor, na raty.** Płótna leżą w zwykłej pamięci, bo odczyt z karty graficznej wstrzymywał klatkę nawet na sekundę. W obozie ziemia i cienie odświeżają się w jednym obrazie na trzy, ludzie w pozostałych. Słaby komputer odświeża scenę rzadziej, a gra i tak idzie 50 kroków na sekundę.
- **Granat wroga pokazuje, gdzie spadnie.** Trafienie ma być winą gracza, nie niespodzianką.
- **Menu to miejsce, nie lista.** Kamera zjeżdża znad jeziora do ogniska tego samego oddziału. Krzyże na wzgórzu, pogoda i pusta kłoda po poległym biorą się z zapisu, więc każdy ma inny tytuł. Odbicie w wodzie to dawna sztuczka: półcień i osobne przesunięcie każdej linii.
- **Menu nie ma napisów, ma rzeczy.** Kamera stoi na środku obozu i obraca się za kursorem. Komputer to ustawienia, śmigłowiec to wyprawa, mapa na sztaludze to front. Wskazana rzecz świeci i mówi w dymku, czym jest. Tytuł i obóz to jeden krąg, a budynki stoją dopiero, gdy gracz je zbuduje.
- **Krąg działa też bez myszy.** Te same pozycje są w dokumencie jako ukryte przyciski, więc strzałki, pad i czytnik ekranu chodzą po nich jak po zwykłej liście. W pionowym telefonie leżą widoczne pod obrazem.
- **Telefon to ta sama gra.** Obraz zostaje 320 na 200, a przyciski leżą obok niego lub na jego brzegu. O układzie decyduje rodzaj wskaźnika, nie nazwa urządzenia.
- **Większe piksele nie ruszają napisów.** Powiększa się tylko scena. Celownik, amunicja i mapka zostają ostre, bo inaczej nie da się grać.
- **Jeden kanał, jeden instrument.** Utwory są dłuższe dzięki kolejności wzorców, jak w dawnych modułach, a nie dzięki nagraniom.

## Czego świadomie nie ma

Wielkiego drzewka umiejętności (jest tylko wybór jednej z dwóch przy awansie), otwartego świata i mikropłatności.

## Dalej

1. Test z ludźmi: czy przemiana cieszy za dziesiątym razem i czy trudność jest uczciwa.
2. Wejście do budynku przez dach i piwnice.
3. Więcej scenek.
4. We dwóch: wspólny bunkier.
5. Program `.exe`, z połączeniem WebRTC zamiast pokoju strony.
6. Wersja angielska.

## Ryzyko

- **Nazwa.** Dawny tytuł roboczy, „Boot Hill", był zajęty przez automat z 1977 roku. Dwa wyszukiwania w sieci (ostatnie w grudniu 2026) nie pokazały gry „Hill of Names"; najbliżej jest mała gra „Wall of Names" na itch.io. Baz znaków towarowych nikt jeszcze nie sprawdził.
- **Trzy gry w jednej.** Każdy nowy element musi działać w co najmniej dwóch widokach, inaczej praca się potroi.
