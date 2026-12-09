# Project Hub — Michał Kaczyński

Statyczna strona z projektami (PL/EN). Bez instalacji i bez budowania: otwórz `index.html` w przeglądarce albo wgraj pliki na hosting.

## Co wgrać na hosting

Cały katalog **poza**: `docs/`, `tests/`, `package.json`, `.gitignore`.
Czyli: `index.html`, `project.html`, `404.html`, `css/`, `js/`, `assets/`.

Gotową paczkę zawiera plik `project-hub.zip`.

## Jak dodać lub zmienić projekt

Wszystko jest w jednym pliku: `js/projects.js`.

1. Skopiuj istniejący wpis `base({ ... })` i zmień `id` (małe litery, myślniki, np. `nowy-projekt`).
2. Uzupełnij `name`, `short` i `description` po polsku (`pl`) i po angielsku (`en`).
3. Ustaw:
   - `status`: `stable`, `active`, `beta`, `experimental`, `archived` albo `deprecated`
   - `type`: np. `["software"]`, `["industrial"]`, `["ai"]`, `["hardware"]`; od typu zależy kolejność sekcji na stronie projektu
   - `tags`: kategorie do filtrów (`Quality`, `Measurement`, `Software`, `Industrial`, `AI`, `Hardware`, `Data`)
   - `featured: true` i `order`, jeśli projekt ma być wyróżniony na górze; `lab: true` dla sekcji LAB
4. Opcjonalnie: `version`, `createdAt` / `updatedAt` (format `2026-12-03`), `progress` (0–100), `links` (`demo`, `github`, `download`, `docs`).
5. Sekcje (`sections`): `problem`, `solution`, `result`, `features`, `process`, `architecture`, `benefits`, `limitations`, `next`, `model` (`input` / `processing` / `output`), `local: true` dla lokalnego AI. Do tego `roadmap` i `changelog`.

**Zasada:** czego nie wpiszesz (albo wpiszesz `null` / `"TODO"`), tego strona nie pokaże. Nie trzeba niczego wymyślać.

Oś czasu na stronie głównej pojawi się sama, gdy któryś projekt dostanie `createdAt`.

## Zdjęcia i zrzuty ekranu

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
