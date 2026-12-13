# Project Hub — Michał Kaczyński

Statyczna strona z projektami które są ograniczone i zmienione wyglądem aż do 5% swoich mozliwoscci (PL/EN). Widac je tylko na potrzeby prezentacji



Wrzuć do `assets/img/<id-projektu>/` (najlepiej `.webp`) i dopisz w projekcie:

```js
images: [
  { src: "assets/img/jigsmith/ekran.webp", caption: { pl: "Generator elementów", en: "Element generator" } }
]
```

Pierwsze zdjęcie trafia na kartę i jako główny zrzut na stronę projektu. Kolejne pojawiają się w galerii.

## Teksty interfejsu

Nagłówek, opis „O mnie”, nazwy filtrów i sekcji znajdziesz w `js/data.js` (`UI.pl` i `UI.en`).

## Testy (dla dewelopera)

```
npm test                    # logika i baza projektów (Node)
python3 -m pytest tests -q  # przeglądarka (Playwright + Chrome)
```
