# Hill of Names

Gra o oddziale imiennych żołnierzy, w stylu Amigi. Lot, marsz i bunkier to jeden świat, a kamera płynnie zmienia widok.

## Uruchomienie

Otwórz `index.html` w przeglądarce. Nie ma budowania ani zależności.

| Sterowanie | Działanie |
|---|---|
| Lewy przycisk myszy | prowadzi oddział i śmigłowiec, w bunkrze strzela |
| Prawy przycisk myszy | strzela w celownik |
| Środkowy przycisk lub G | granat |
| Mysz w jaskini i na wieży | klik ją chwyta i celownik idzie z ręką, Esc puszcza, - i + zmieniają szybkość |
| WASD lub strzałki | ruch, w bunkrze skok, drabina i kucanie |
| Spacja | ogień w najbliższego wroga |
| E, B, Q | akcja (wystarczy stuknąć), opatrunek, zmiana dowódcy; w locie Q to skok ze spadochronem |
| 1, 2, 3 | broń główna, pistolet, wyrzutnia |
| M, V | mapa (gdy już ją znacie), widok z góry lub zza pleców |
| F, P | pełny ekran, pauza |
| Menu i obóz | kursor przy krawędzi obrazu obraca kamerę, klik wybiera wskazaną rzecz |
| Strzałki, Enter, Esc | to samo z klawiatury: strzałka idzie do następnej rzeczy, Esc cofa |

Telefon i tablet gra rozpoznaje sama. Pierwsze dotknięcie włącza pełny ekran, a pad i przyciski leżą na obrazie: Akcja, Granat, Opatrz, Zmień, Broń, Ładuj, Ogień oraz Pauza, Mapa, Widok i Dźwięk. W obozie palec przeciąga kamerę, a w jaskini nim się rozglądasz. Najwygodniej grać poziomo. iPhone nie pozwala stronom na pełny ekran, więc tam gra wypełnia okno przeglądarki. Działa też gamepad. Zapis kampanii powstaje w przeglądarce po każdej misji.

## Kod

| Plik | Rola |
|---|---|
| `js/data.js` | krainy, przepisy, trudność (`HARD`): tu stroi się balans |
| `js/world.js`, `js/interior.js` | generatory map i wnętrz |
| `js/sky.js` | dal i pogoda: panorama na pełny obrót, plan pogody z ziarna mapy |
| `js/solid.js` | małe bryły z teksturami: góra z tunelem, samoloty, zbiorniki, wieża |
| `js/base.js` | baza wojskowa: ulice, płyta, hangary, pas startowy, start myśliwca |
| `js/rim.js` | teren za granicą, słupy, samoczynny zwrot śmigłowca |
| `js/view.js` | kamera łącząca trzy widoki |
| `js/fly.js`, `js/top.js`, `js/side.js`, `js/camp.js` | lot, marsz, bunkier, obóz |
| `js/net.js` | gra we dwóch: klucz, stan, zdarzenia |
| `js/cine.js` | scenki z wielokątów (Spacja lub klik pomija) |
| `js/mod.js` | muzyka w stylu MOD: wzorce i ich kolejność, arpeggio; mowa syntetyczna |
| `js/path.js` | droga po kliknięciu: omija budynki, drzewa i lawę, szuka mostu |
| `js/gfx.js`, `js/missions.js` | woda, chmury, zmierzch, ciała; nazwy i meldunki misji |
| `js/extra.js` | dżip, czołg, samouczek, portrety |
| `js/quests.js` | most, pilot, eskorta, zwiad, obrona wzgórza |
| `js/coop.js` | misje wymagające drugiego gracza |
| `js/persp.js` | ta sama mapa w perspektywie: zza dżipa i śmigłowca, z wieży, dojście do łodzi i jaskini |
| `js/stealth.js` | światło, hałas, wzrok straży, wnęki, kamera, chwyt |
| `js/jump.js`, `js/boat.js`, `js/cave.js` | skok ze spadochronem, spływ rzeką, jaskinia oczami żołnierza |
| `js/ray.js` | rysowanie korytarzy promieniami, dla jaskini i gry „Zguba" |
| `js/pc.js` | mapa na ścianie, komputer, gry „Mur" i „Zguba" |
| `js/wounded.js` | ranni i opatrywanie |
| `js/mesh.js` | bryły w pikselach: bufor głębi, płaskie ściany, paleta 32 barw z półcieniami, ciemny kontur |
| `js/army.js`, `js/figure.js`, `js/muster.js` | 24 armie z mundurami i bronią, postać żołnierza, apel z wyborem armii |
| `js/guns.js`, `js/rifles.js`, `js/heavy.js` | modele broni z częściami |
| `js/arms.js`, `js/smith.js`, `js/hands.js` | statystyki, części, plecaki i pora dnia; stół w zbrojowni; broń w rękach |
| `js/tanks.js`, `js/armor.js` | modele czołgów; jazda, wieża i walka pancerna |
| `js/fire.js` | zbliżenie na ognisko i rozmowy |
| `js/yard.js` | obóz jako scena 3D dookoła kamery: śmigłowiec, wieża, komputer, mapa na sztaludze, radiostacja, lampy |
| `js/ring.js` | menu-krąg: obrót kursorem i palcem, dymki, obrys wskazanej rzeczy, klawisze i pad |
| `js/lens.js` | ustawienia obrazu: większe piksele i wygładzanie |
| `js/phone.js` | telefon: wykrycie dotyku, pełny ekran, przyciski na obrazie, rozglądanie palcem |
| `js/menu.js` | tytuł: jezioro, wzgórze na tle księżyca, oddział przy ogniu; ustawienia i sterowanie |
| `js/front.js`, `js/major.js` | front na czterech filarach, mapa sztabowa; wrogi major i jego rozkazy |
| `js/vets.js`, `js/quirk.js` | awanse, blizny, przyjaźń i żałoba; wady żołnierzy i obraz ich oczami |
| `js/story.js` | zeszyt: główna fabuła, rodziny poległych, dwa zakończenia |
| `js/meet.js` | sprawy w obozie, spotkania w polu, dni w bunkrach, pies Azor |
| `js/state.js` | kampania, zapis, głód, nocny atak na obóz |
| `js/art.js`, `js/audio.js` | grafika i dźwięk tworzone kodem |

## Armia

Nowa kampania zaczyna się od wyboru jednej z 24 armii. Od niej zależą kamuflaż, pięć rodzajów broni, czołg oraz imiona żołnierzy.

## Front

Wróg stoi na czterech filarach o sile od 0 do 3. Każda misja osłabia jeden, a nocą wróg odbudowuje inny: ten, który widać dzień wcześniej. Uderzenie w to miejsce przerywa odbudowę.

| Filar | Co daje wrogowi |
|---|---|
| Łączność | posiłki po alarmie, kamery, rozkazy majora |
| Zaopatrzenie | granatniki, kamizelki, siłę nocnego ataku, odbudowę do pełna |
| Obrona nieba | działa przeciwlotnicze |
| Załoga | liczbę ludzi i posterunków |

**Major** patrzy, jak walczycie, i wydaje rozkazy przeciw waszemu nawykowi. Kto ciągle rzuca granaty, spotka piechotę, która przed nimi ucieka. Zmiana stylu cofa rozkaz.

## Żołnierze

Każdy ma jeden talent, a trzech na czterech ma też wadę, która coś daje. Kto prowadzi, jego oczami patrzysz: zmiana dowódcy (Q) zmienia obraz.

| Wada | Zabiera | Daje |
|---|---|---|
| Daltonista | kolory | zaznacza wrogów w pobliżu |
| Krótkowidz | dal w klockach | mocniejsze strzały z bliska |
| Dalekowidz | mgła pod nogami | dalszy zasięg |
| Widzi jak przez rurę | brzegi ekranu | celność |
| Kurza ślepota | widok po zmroku | celność za dnia |
| Zapominalski | mapka i zegar | dodatkowe znaleziska |
| Zawroty głowy | obraz faluje w locie i na wieży | rzadziej obrywa |

Pozostałe: nostalgik, zwidy, brak czucia bólu, wielkolud, mikrus, wiercipięta, klnący jak szewc, hipochondryk, pacyfista, lunatyk.

Awans to wybór jednej z dwóch umiejętności. Ciężka rana może zostawić bliznę. Trzy wspólne wyprawy robią z dwóch ludzi przyjaciół, a po stracie przyjaciela przychodzi żałoba. Życiorys pisze się sam i trafia do zeszytu.

**Rodzina.** Po poległym może przyjść brat, siostra albo kuzyn, czasem z tym samym talentem lub wadą. Nowa kampania dzieje się 21 lat później, więc przychodzą dzieci i wnuki.

## Fabuła

Prowadzi ją zeszyt spod pryczy. Rozdziały otwierają się przy ognisku po planach, stratach i spotkaniach z majorem. Są dwa zakończenia.

W obozie i w terenie trafiają się sprawy z dwiema odpowiedziami. Skutek przychodzi po kilku dniach.

## Zbrojownia

Broń leży na stole jako model, który można obracać. Celownik, wylot, lufę, chwyt, magazynek, kolbę i malowanie widać na modelu od razu, a kreski pokazują zmianę statystyk. Tę samą broń żołnierz trzyma w jaskini i na wieży.

Każde ulepszenie podnosi poziom zbrojowni. Cztery otwierają Bagna, dziewięć Popielisko: łup jest tam dwa i trzy razy większy, ale wróg nosi kamizelki.

Oddział udźwignie tyle, ile ma plecaków. Reszta zostaje w worku na ziemi. O zmroku wróg rusza na was, więc trzeba zdążyć do domu.

## Ognisko

Zbliżenie na ludzi przy ogniu. Każdy siedzi inaczej, mówi o ranach, stracie i planach. Stąd się go opatruje, daje mu wolne albo dowodzenie. Po poległym zostaje puste miejsce.

## Dżip i czołg

Do dżipa wsiada się klawiszem E, ma własny karabin i chroni przed kulami, dopóki wytrzyma. W misjach „Pancerny szpic” i „Kwatera główna” zamiast niego czeka czołg waszej armii: wieża obraca się osobno, działo ładuje się dwie sekundy, a drzewa padają pod gąsienicami. Czołg wroga celuje czerwoną linią i strzela z wyprzedzeniem, więc zmiana kierunku ratuje pancerz. We dwóch każdy oddział ma własnego dżipa.

## Baza

Przy głównym budynku stoi baza: aleja z bramą, ulice, płyta i dwa lub trzy hangary. Najczęściej ma pas startowy, a czasem plac z kontenerami. Po asfalcie dżip jedzie szybciej.

- **Hangary** mają drzwi, straż i wnętrze. Na górze leżą części: +1 do kadłuba śmigłowca i złom.
- **Paliwo i samoloty** wybuchają od granatu albo dłuższej serii. Zbiorniki podpalają się nawzajem, więc nie stój blisko.
- **Myśliwiec** po około minucie startuje z pasa. Od trzeciego dnia wraca z bombami, chyba że zniszczycie go na ziemi.

## Pogoda

Zmienia się w trakcie wyprawy i zależy od krainy. Bagna mają mgłę i ulewę, Popielisko deszcz popiołu i żar. Dżungla ma deszcz, burzę, mgłę i tęczę, pustynia upał, wiatr z wirami piachu i burzę piaskową, a śnieżna kraina śnieżycę, zamieć i zorzę nocą. Im gorsza pogoda, tym krócej widzi wróg. We dwóch macie tę samą pogodę.

## Granica

Teren ciągnie się poza mapę, a granicę znaczą słupy i zaorany pas. Śmigłowiec może ją przelecieć: dostaje ostrzeżenie, a gdy nie zawróci, pilot sam zatacza łuk i wraca. Piechota i dżip zostają po swojej stronie.

## W budynkach

- **Skradanie:** S razem z A lub D idzie cicho. Strażnik widzi tylko przed siebie: w świetle lamp daleko, w cieniu blisko. Słyszy bieg, strzały i gwizd (Q). Oko w lewym górnym rogu pokazuje, czy was widać.
- **Cichy chwyt:** E za plecami strażnika, z ciemnej wnęki albo wisząc na krawędzi. Schwytany coś szepnie, na przykład początek hasła. Misja bez alarmu daje premię.
- **Lampy i kamera:** pod lampą E ją gasi. Kamerę wyłącza ta sama dźwignia co lasery.
- **Lasery** ranią i odrzucają. Można je przeskoczyć albo wyłączyć dźwignią ukrytą za beczkami lub na piętrze.
- **Mapa na ścianie** wisi przy drzwiach. Klik lub E pokazuje całą planszę, potem otwiera ją klawisz M.
- **Komputer** stoi w części budynków. Można w nim szukać: mapy sztabu, kartoteki z zaginionym żołnierzem, poczty i rozkazów (fałszywy rozkaz opóźnia nocny atak). Sejf otwiera hasło, a gry dają nagrody.

## Ranni

Trafiony żołnierz pada i przez 26 sekund czeka na opatrunek. Podejdź i stuknij E. Kolega też może go uratować.

## Nowe misje

Most, pilot, eskorta, zwiad, wzgórze, snajper, pościg, rzeka i jaskinia działają też we dwóch: cele są wspólne, ciężarówkę i fale liczy host. Obóz proponuje sabotaż i trzy misje losowane z pozostałych (cztery z radiostacją). Test: `node tests/quests.js`.

## Gra we dwóch

Host klika w obozie „Generuj klucz", kolega wpisuje go i dołącza. Host wybiera misję i liczy wrogów na swoim komputerze. Każdy steruje własnym oddziałem i prowadzi własną kampanię.

- Działa tylko na stronie na claude.ai, bo korzysta z jej pokoju sieciowego. Kopia otwarta z dysku gra solo.
- Do bunkra wchodzi jeden oddział naraz, drugi pilnuje wejścia.
- Gdy obóz jednego gracza czeka nocny atak, obaj bronią go razem. Palisady i miny się sumują. Kto nie chce czekać, klika „Broń obozu sam".
- Gdy host wyjdzie, kolega kończy misję sam.

### Misje tylko we dwóch

Pojawiają się u hosta po połączeniu:

- **Brama:** brama stoi otwarta, póki ktoś stoi na płycie; drugi oddział zabiera teczkę.
- **Przekaźniki:** dwa ładunki na dwóch końcach mapy, w ciągu 8 sekund.
- **Syrena:** wyjąca syrena ściąga straże i otwiera zamek składu.

## Testy

Wszystkie wymagają Playwright. `node tests/net.js` łączy dwie przeglądarki przez udawany pokój z opóźnieniem 80 ms. Sześć części można puścić obok siebie, numer podaje drugi argument.

`node tests/views.js`: każdy widok, budynek, komputer i obie gry. `node tests/base.js`: baza, pogoda i dojścia na stu mapach. `node tests/stealth.js`: skradanie. `node tests/keys.js`: krótkie stuknięcia w klawisze i mysz.

`node tests/camp.js`: wybór armii, zbrojownia, ognisko, krainy, czołg, wyrzutnia, plecaki. Sprawdza też, że obraz ma 320×200 punktów i najwyżej 80 barw.

`node tests/menu.js`: tytuł, obrót kamery kursorem, dymek i klik na każdej rzeczy, klawisze, pad, ustawienia, powroty. Trzy części można puścić obok siebie, numer podaje drugi argument.

`node tests/phone.js`: trzy rozmiary telefonu, pełny ekran, każdy przycisk pod palcem, pad i ogień naraz, obrót palcem.

`node tests/speed.js`: płynność. Żadne płótno nie leży na karcie graficznej, obóz liczy się na raty i wygląda tak samo, las idzie na ekran jedną warstwą, a lej zmienia tylko swój kawałek mapy.

`node tests/depth.js`: front, major, awanse, wady, sprawy, rodziny i cała fabuła. Sprawdza, że każdy wybór zmienia liczby albo obraz. Drugi argument to filtr nazwy, na przykład `node tests/depth.js - wady`.

`node tests/rooms.js`: bot przechodzi 120 budynków we wszystkich pięciu układach i sprawdza, że z każdego miejsca da się dojść do celu i do drzwi. `node tests/aim.js`: celowanie myszą w jaskini, z chwyconą myszą i bez.

`node tests/path.js`: jedno kliknięcie prowadzi oddział pod każde drzwi na 40 mapach. `node tests/sound.js`: głośność i długość utworów, szczyt w walce.

`node tests/balance.js`: trudność w liczbach. Bot o zwykłych odruchach przechodzi misje z dni od 1 do 11, a test liczy trafienia w marszu i w bunkrze. Z dopiskiem `up` idzie z ulepszonym karabinem.

`node tests/bot.js`: Bot przechodzi 36 misji, 4 konwoje i 4 nocne ataki i sprawdza, czy każdy da się ukończyć. Ma dużo zdrowia, więc test nie mierzy trudności. Trzeci argument `los` włącza losowe wady i pytania.

Projekt gry: [docs/projekt.md](docs/projekt.md).
