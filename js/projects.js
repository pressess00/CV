/*
  Baza projektów. Nowy projekt = skopiuj wpis, zmień id i treść.
  Puste / null / "TODO" = element ukryty na stronie. Nie wpisuj danych, których nie masz.
*/
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.PROJECTS = factory();
})(this, function () {
  function base(o) {
    var d = { tags: [], technologies: [], featured: false, lab: false, order: 99, version: null, progress: null, createdAt: null, updatedAt: null, links: { demo: null, github: null, download: null, docs: null }, images: [], sections: {}, roadmap: [], changelog: [] };
    for (var k in o) d[k] = o[k];
    return d;
  }

  return [
    base({
      id: "cpk-tool",
      name: "Cp / Cpk – analiza i generator próbek",
      images: [{ src: "assets/img/cpk/cpk.webp", alt: { pl: "Histogram i karta I-MR z narzędzia Cp/Cpk", en: "Histogram and I-MR chart from the Cp/Cpk tool" }, caption: { pl: "Histogram z krzywą normalną i karta wartości indywidualnych.", en: "Histogram with normal curve and individuals chart." } }],
      type: ["software"],
      tags: ["Quality", "Measurement", "Data", "Software"],
      status: "stable",
      featured: true,
      order: 1,
      technologies: ["JavaScript", "SPC", "Anderson-Darling", "I-MR"],
      links: { demo: "tools.html#cpk", github: null, download: null, docs: null },
      short: { pl: "Zdolność procesu Cp, Cpk, Pp, Ppk z oceną normalności i stabilności.", en: "Process capability Cp, Cpk, Pp, Ppk with normality and stability checks." },
      description: {
        pl: "Narzędzie do oceny zdolności procesu: wklejasz pomiary i od razu widzisz Cp, Cpk, Pp, Ppk, histogram, kartę I-MR, test normalności i ocenę względem celu. Generator tworzy dane testowe pod zadane Cpk, żeby sprawdzić, czy inny program liczy poprawnie.",
        en: "A process capability tool: paste measurements and immediately see Cp, Cpk, Pp, Ppk, a histogram, an I-MR chart, a normality test and a verdict against the target. The generator creates test data for a given Cpk to check whether another program calculates correctly."
      },
      sections: {
        problem: { pl: "Ocena zdolności procesu wymaga wielu kroków i łatwo pomylić sigmę krótkoterminową z całkowitą.", en: "Assessing process capability takes many steps and it's easy to mix up short-term and overall sigma." },
        solution: { pl: "Jedno narzędzie w przeglądarce: analiza pomiarów, raport PDF, import i eksport CSV oraz generator danych testowych z pięcioma metodami sigmy.", en: "One browser tool: measurement analysis, PDF report, CSV import and export, and a test-data generator with five sigma methods." },
        features: [
          { pl: "Tolerancja dwustronna i jednostronna, do 500 pomiarów", en: "Bilateral and one-sided tolerance, up to 500 values" },
          { pl: "Normalność Anderson-Darling, stabilność wg reguł karty I-MR", en: "Anderson-Darling normality, I-MR stability rules" },
          { pl: "Generator 125 próbek pod zadane Cpk i Ppk", en: "Generator of 125 samples for a target Cpk and Ppk" },
          { pl: "Eksport CSV i raport PDF", en: "CSV export and PDF report" }
        ]
      }
    }),

    base({
      id: "cad-background",
      name: "Tło CAD i edytor szkiców",
      type: ["software"],
      tags: ["Software"],
      status: "beta",
      lab: true,
      order: 20,
      technologies: ["JavaScript", "Canvas 2D", "STL / OBJ"],
      links: { demo: "index.html#cad", github: null, download: null, docs: null },
      short: { pl: "Animowane bryły i szkice w tle strony, mały edytor CAD 2D i podgląd STL.", en: "Animated solids and sketches behind the site, a small 2D CAD editor and an STL viewer." },
      description: {
        pl: "Tło tej strony: bryły i szkice z wymiarami rysowane na żywo. Można narysować własny szkic w edytorze z łapaniem punktów, osią symetrii, wymiarami i zamianą na bryłę albo wczytać model STL / OBJ i obejrzeć go w podglądzie.",
        en: "The background of this site: solids and dimensioned sketches drawn live. You can draw your own sketch in an editor with point snapping, a symmetry axis, dimensions and extrusion to a solid, or load an STL / OBJ model and view it."
      },
      sections: {
        features: [
          { pl: "20 kształtów: bryły, profile, szkice z wymiarami, ramka tolerancji", en: "20 shapes: solids, profiles, dimensioned sketches, tolerance frame" },
          { pl: "Edytor szkiców: linia, łuk, okrąg, wielokąt, wymiar, oś symetrii", en: "Sketch editor: line, arc, circle, polygon, dimension, symmetry axis" },
          { pl: "Wczytywanie STL / OBJ z obracanym podglądem", en: "STL / OBJ import with a rotating preview" }
        ]
      }
    }),

    base({
      id: "cmm-planner",
      name: "GD&T / CMM Measurement Planner",
      images: [{ src: "assets/img/GD&T/GD&T.png", caption: { pl: "Plan pomiaru CMM i bazy z rysunku technicznego.", en: "CMM measurement plan and datums from a technical drawing." } }],
      type: ["ai", "industrial"],
      tags: ["Quality", "Measurement", "AI", "Industrial", "Software"],
      status: "beta",
      featured: false,
      order: 7,
      technologies: ["eDOCr2", "Ollama", "Local AI", "Docker", "ISO GPS / GD&T"],
      short: { pl: "Plan pomiaru CMM i bazy z rysunku technicznego.", en: "CMM measurement plan and datums from a technical drawing." },
      description: {
        pl: "Narzędzie offline, które czyta rysunki techniczne 2D w konwencji ISO (także starsze oznaczenia) i buduje z nich czytelny plan pomiaru na maszynę współrzędnościową: bazy, układy współrzędnych i listę elementów do zmierzenia.",
        en: "An offline tool that reads 2D technical drawings in ISO convention (including legacy notations) and turns them into a clear measurement plan for a coordinate measuring machine: datums, coordinate systems and a list of features to measure."
      },
      sections: {
        problem: {
          pl: "Nowi pracownicy mają trudność z czytaniem rysunków. Najczęstszy i najdroższy błąd to źle zbudowany układ współrzędnych z baz rysunkowych.",
          en: "New colleagues struggle to read drawings. The most common and costly mistake is a coordinate system built incorrectly from the drawing datums."
        },
        solution: {
          pl: "Program odczytuje wymiary i tolerancje, ustala poprawną kolejność baz i proponuje strategię pomiaru z podglądem symulacji. Wykrywa też błędy rysunku wynikające z braków wiedzy konstruktora.",
          en: "The program reads dimensions and tolerances, determines the correct datum sequence and proposes a measurement strategy with a simulation preview. It also flags drawing errors caused by gaps in the designer's knowledge."
        },
        result: {
          pl: "Prosty, uporządkowany plan, który pozwala osobie bez doświadczenia poprawnie zbudować program pomiarowy. Lista elementów chroni przed pominięciami.",
          en: "A simple, structured plan that lets an inexperienced person build the measurement program correctly. The feature list guards against omissions."
        },
        model: {
          input: { pl: "Rysunek w PDF albo sam model CAD.", en: "A PDF drawing or a CAD model alone." },
          processing: { pl: "Dwa modele odczytu: własne reguły ISO oraz eDOCr2, który uczy się na zweryfikowanych rysunkach. Lokalne AI (Ollama) bez dostępu do sieci.", en: "Two reading models: built-in ISO rules and eDOCr2, which learns from verified drawings. Local AI (Ollama) with no network access." },
          output: { pl: "Plan pomiaru z bazami i układami współrzędnych, lista elementów, ostrzeżenia o błędach rysunku. Tolerancje pokazane jako wartości min/max.", en: "A measurement plan with datums and coordinate systems, a feature list and drawing-error warnings. Tolerances shown as min/max limits." }
        },
        local: true,
        features: [
          { pl: "Tryb prosty i zaawansowany wybierany przy starcie", en: "Simple and advanced mode chosen at start" },
          { pl: "Odznaczanie zbędnych elementów przed generowaniem planu", en: "Deselect unneeded features before generating the plan" },
          { pl: "Sam model CAD: automatyczne wymiarowanie najważniejszych elementów i trzy rzuty", en: "CAD model only: automatic dimensioning of key features and three orthographic views" },
          { pl: "Wersja przenośna uruchamiana z pendrive'a bez instalacji", en: "Portable version that runs from a USB drive without installation" }
        ],
        limitations: {
          pl: "Na słabszych komputerach wersja przenośna działa wolno. Chropowatość nie jest analizowana.",
          en: "The portable version runs slowly on weaker computers. Surface roughness is not analysed."
        }
      }
    }),

    base({
      id: "cmcmk-studio",
      createdAt: "12.08.2026",
      name: "CMCMK Studio",
      images: [{ src: "assets/img/cmcmk/cmcmk.png", caption: { pl: "Analiza zdolności maszyny Cm/Cmk na dużych zbiorach danych.", en: "Machine capability (Cm/Cmk) analysis on large datasets." } }],
      type: ["software"],
      tags: ["Quality", "Measurement", "Data", "Software"],
      status: "beta",
      featured: false,
      order: 6,
      short: { pl: "Analiza zdolności maszyny Cm/Cmk na dużych zbiorach danych.", en: "Machine capability (Cm/Cmk) analysis on large datasets." },
      description: {
        pl: "Moduł do analizy zdolności maszyny (Cm/Cmk) na danych z produkcji. Działa jako dodatek do aplikacji Control Suite.",
        en: "A module for machine capability (Cm/Cmk) analysis on production data. Runs as an add-on to the Control Suite app."
      },
      sections: {
        problem: {
          pl: "Maszyna produkuje do 3000 części dziennie, a plik CSV z jednego dnia potrafi mieć 60 MB. Ręczna analiza takich danych jest niewykonalna.",
          en: "The machine produces up to 3,000 parts a day and a single day's CSV can reach 60 MB. Analysing that by hand is not feasible."
        },
        solution: {
          pl: "Narzędzie wczytuje surowe dane pomiarowe i liczy wskaźniki Cm/Cmk.",
          en: "The tool loads raw measurement data and computes Cm/Cmk indices."
        },
        architecture: [{ pl: "Dodatek do platformy Control Suite", en: "Add-on to the Control Suite platform" }]
      }
    }),

    base({
      id: "measurement-control",
      name: "Measurement Control",
      images: [{ src: "", caption: { pl: "", en: "" } }],
      createdAt: "12.05.2026",
      type: ["software"],
      tags: ["Quality", "Measurement", "Software"],
      status: "stable",
      featured: true,
      order: 4,
      technologies: ["HTML", "JavaScript"],
      short: { pl: "Ewidencja przyrządów pomiarowych, wzorcowań i MSA.", en: "Measuring equipment, calibration and MSA records." },
      description: {
        pl: "Aplikacja webowa dla działu jakości do zarządzania przyrządami pomiarowymi i ich wzorcowaniem. Przeznaczona do działania na wewnętrznym serwerze firmy.",
        en: "A web app for the quality department to manage measuring equipment and its calibration. Designed to run on the company's internal server."
      },
      sections: {
        features: [
          { pl: "Ewidencja przyrządów pomiarowych", en: "Measuring equipment register" },
          { pl: "Wzorcowania i laboratoria zewnętrzne", en: "Calibrations and external labs" },
          { pl: "Analizy MSA", en: "MSA studies" },
          { pl: "Blokowanie przyrządów NOK", en: "Blocking NOK equipment" },
          { pl: "Pełna historia zmian (audit trail)", en: "Full audit trail" },
          { pl: "Logowanie służbowym e-mailem, edycja tylko dla wybranych osób", en: "Login with work e-mail, editing restricted to selected users" }
        ],
        architecture: [
          { pl: "Frontend: HTML + JavaScript", en: "Frontend: HTML + JavaScript" },
          { pl: "Serwer wewnętrzny w sieci firmowej, osobna baza danych", en: "Internal company server, separate database" }
        ]
      }
    }),

    base({
      id: "pomiarownik",
      name: "Pomiarownik",
      images: [{ src: "assets/img/pomiarownik/pomiarownik.webp", alt: { pl: "Pomiarownik – lista zleceń do zmierzenia z osią terminów", en: "Pomiarownik – list of measurement orders with a due-date timeline" }, caption: { pl: "Lista zleceń: zaległe, ten tydzień, później. Dane przykładowe.", en: "Order list: overdue, this week, later. Sample data." } }],
      type: ["software"],
      tags: ["Quality", "Measurement", "Software"],
      status: "stable",
      featured: false,
      order: 9,
      technologies: ["HTML", "JavaScript"],
      short: { pl: "Zlecenia pomiarów, raporty, rysunki i modele 3D w jednym miejscu.", en: "Measurement orders, reports, drawings and 3D models in one place." },
      description: {
        pl: "Organizer dla osoby wykonującej pomiary: kto zlecił, co zmierzyć i na kiedy. Po pomiarze raport i notatka trafiają do folderu projektu, a rysunki i modele 3D są trzymane przy projekcie razem z archiwum starszych wersji. Dane zostają w zwykłych folderach na dysku, bez serwera.",
        en: "An organizer for the person doing the measurements: who ordered it, what to measure and by when. After measuring, the report and a note go into the project folder, and drawings and 3D models are kept with the project together with an archive of older versions. Data stays in ordinary folders on disk, no server."
      },
      sections: {
        features: [
          { pl: "Lista zleceń z terminami: zaległe, ten tydzień, później, oś czasu", en: "Order list with due dates: overdue, this week, later, timeline" },
          { pl: "Ukończenie pomiaru: raport i notatka zapisane w folderze projektu", en: "Completing a measurement: report and note saved in the project folder" },
          { pl: "Rysunki 2D i modele 3D przy projekcie, starsze wersje w archiwum", en: "2D drawings and 3D models per project, older versions archived" },
          { pl: "Historia zleceń, pomiarów i nowych wersji plików", en: "History of orders, measurements and new file versions" },
          { pl: "Przypomnienie o terminie do kalendarza", en: "Due-date reminder for the calendar" },
          { pl: "Wczytywanie starych raportów, kopia zapasowa i kosz", en: "Importing old reports, backup and recycle bin" }
        ],
        architecture: [
          { pl: "HTML i JavaScript bez bibliotek, działa w przeglądarce", en: "HTML and JavaScript without libraries, runs in the browser" },
          { pl: "Dane w folderze na dysku, pliki zostają na miejscu", en: "Data in a folder on disk, files stay where they are" }
        ]
      }
    }),

    base({
      id: "training-app",
      name: "Aplikacja szkoleniowa",
      images: [{ src: "assets/img/szkolenia/szkolenia.webp", alt: { pl: "Aplikacja szkoleniowa – karta operacyjna z wyborem języka i listą podpisów", en: "Training app – operation card with language switch and signature list" }, caption: { pl: "Szkolenie z karty operacyjnej, język zmieniany na tej samej stronie. Karta przykładowa.", en: "Training from an operation card, language switched on the same page. Sample card." } }],
      type: ["software"],
      tags: ["Industrial", "Software"],
      status: "active",
      featured: false,
      order: 10,
      technologies: ["HTML", "JavaScript", "APK"],
      short: { pl: "Szkolenia stanowiskowe na tablecie: karta operacyjna w kilku językach i podpis rysikiem.", en: "Workstation training on a tablet: operation card in several languages and a stylus signature." },
      description: {
        pl: "Aplikacja na tablet do szybkiego szkolenia pracowników produkcji. Szkolący pokazuje kartę operacyjną w języku pracownika, a przeszkoleni podpisują się rysikiem. Działa bez internetu. W trakcie dopasowywania do wymagań firmy.",
        en: "A tablet app for quick training of production workers. The trainer shows the operation card in the worker's language and trainees sign with a stylus. Works offline. Being adapted to company requirements."
      },
      sections: {
        features: [
          { pl: "Karty operacyjne z PDF lub zdjęć, osobno dla każdego języka", en: "Operation cards from PDF or photos, separate for each language" },
          { pl: "Zmiana języka na tej samej stronie karty", en: "Language switch on the same card page" },
          { pl: "Lista szkolonych i podpis rysikiem", en: "Trainee list and stylus signature" },
          { pl: "Protokół PDF z podpisami i rejestr szkoleń do arkusza", en: "PDF record with signatures and a training register for spreadsheets" },
          { pl: "Zapis w tablecie i na karcie SD, opcjonalnie na dysku sieciowym", en: "Saved on the tablet and SD card, optionally on a network drive" }
        ],
        limitations: {
          pl: "Wersja robocza. Zakres i wygląd są jeszcze dopasowywane do wymagań firmy.",
          en: "Work in progress. Scope and look are still being adapted to company requirements."
        }
      },
      roadmap: [
        { label: { pl: "Karty, szkolenia, podpisy i zapis na tablecie", en: "Cards, training sessions, signatures and saving on the tablet" }, state: "done" },
        { label: { pl: "Dopasowanie do wymagań firmy", en: "Adapting to company requirements" }, state: "progress" }
      ]
    }),

    base({
      id: "jigsmith",
      name: "JigSmith",
      images: [{ src: "assets/img/jigsmith/jigsmith.png", caption: { pl: "Generator modułowych przyrządów pomiarowych do druku 3D.", en: "Generator of modular 3D-printable measuring fixtures." } }],
      createdAt: "10.10.2026",
      type: ["industrial", "software"],
      tags: ["Measurement", "Industrial", "Software"],
      status: "stable",
      featured: true,
      order: 2,
      links: { demo: "demos/jigsmith/index-4.html", github: null, download: null, docs: null },
      technologies: ["3D", "Druk 3D / 3D printing"],
      short: { pl: "Generator modułowych przyrządów pomiarowych do druku 3D.", en: "Generator of modular 3D-printable measuring fixtures." },
      description: {
        pl: "Aplikacja do projektowania modułowych elementów przyrządów pomiarowych drukowanych w 3D, z własnym silnikiem do podglądu i obracania modeli 3D.",
        en: "An app for designing modular, 3D-printed measuring fixture elements, with its own engine for viewing and rotating 3D models."
      },
      sections: {
        problem: {
          pl: "Komercyjne zestawy modułowych przyrządów pomiarowych są bardzo drogie.",
          en: "Commercial modular measuring fixture kits are very expensive."
        },
        solution: {
          pl: "Własne odpowiedniki elementów przyrządów, generowane w aplikacji i drukowane w 3D.",
          en: "In-house equivalents of fixture elements, generated in the app and 3D-printed."
        },
        process: [
          { pl: "Wydruk próbki tolerancji z kilkoma wariantami otworów", en: "Print a tolerance sample with several hole variants" },
          { pl: "Wybór wariantu dla żywicy: otwór 6,6 mm, gniazdo nakrętki 10,4 mm", en: "Pick the resin variant: 6.6 mm hole, 10.4 mm nut pocket" },
          { pl: "Generowanie elementów w aplikacji i druk", en: "Generate elements in the app and print" }
        ],
        benefits: [{ pl: "Zastąpienie drogich komercyjnych zestawów tanimi wydrukami", en: "Replacing expensive commercial kits with low-cost prints" }]
      }
    }),

    base({
      id: "control-suite",
      name: "Control Suite",
      images: [{ src: "assets/img/control-suite/controlsuite.png", caption: { pl: "Pulpit z aplikacjami jakościowymi", en: "A dashboard with high-quality applications" } }],
      createdAt: "12.06.2026",
      type: ["software"],
      tags: ["Quality", "Software"],
      status: "stable",
      featured: false,
      order: 5,
      technologies: ["Go"],
      short: { pl: "Platforma z dodatkami dla jakości i produkcji.", en: "A platform with add-ons for quality and production." },
      description: {
        pl: "CONTROL SUITE to modułowa aplikacja desktopowa napisana w języku Go, umożliwiająca rozszerzanie funkcjonalności poprzez dodatki HTML, automatycznie wykrywane i wyświetlane jako kafelki w menu głównym.System pracuje w dwóch trybach: Operatora, który umożliwia wprowadzanie i edycję danych, oraz Viewer, zapewniającego wyłącznie podgląd wyników, analizę pomiarów i generowanie raportów. Dane przechowywane są na serwerze w postaci dziennych baz SQLite. Wszelkie zmiany, również administracyjne, mogą być wykonywane wyłącznie na komputerze operatora.",
        en: "CONTROL SUITE is a modular desktop application written in Go that allows users to extend its functionality through HTML add-ons, which are automatically detected and displayed as tiles in the main menu.The system operates in two modes: Operator mode, which allows for data entry and editing, and Viewer mode, which provides only a preview of results, measurement analysis, and report generation. Data is stored on the server in the form of daily SQLite databases. All changes, including administrative ones, can be made only on the operator’s computer."
      },
      sections: {
        architecture: [
          { pl: "Aplikacja główna w Go", en: "Core app in Go" },
          { pl: "Dodatki instalowane osobno", en: "Separately installed add-ons" }
        ]
      }
    }),

    base({
      id: "ops-manager",
      name: "Shift Ops Manager",
      images: [{ src: "assets/img/Ontrack/Ontrack.png", caption: { pl: "Organizer kierownika: checklista, otwarte punkty, personel.", en: "Manager's organizer: checklist, open points, staff." } }],
      createdAt: "12.12.2026",
      type: ["software"],
      tags: ["Industrial", "Software"],
      status: "stable",
      featured: true,
      order: 3,
      links: { demo: "demos/ops-manager/index-5.html", github: null, download: null, docs: null },

      short: { pl: "Organizer kierownika: checklista, otwarte punkty, personel.", en: "Manager's organizer: checklist, open points, staff." },
      description: {
        pl: "Aplikacja webowa dla kierownika w zakładzie produkcyjnym: checklista, lista otwartych punktów i sprawy personalne w jednym miejscu.",
        en: "A web app for a manager at a production plant: checklist, open points list and staff matters in one place."
      },
      sections: {
        features: [
          { pl: "Kierownik zakłada konta użytkowników", en: "The manager creates user accounts" },
          { pl: "Widoczność zadań: tylko dla mnie, dla wszystkich lub dla wybranych osób", en: "Task visibility: only me, everyone or selected people" }
        ],
        architecture: [
          { pl: "Serwer wewnętrzny dostępny tylko w sieci lokalnej", en: "Internal server, reachable on the local network only" },
          { pl: "Logowanie kontem służbowym", en: "Sign-in with a work account" }
        ]
      },
      roadmap: [
        { label: { pl: "Wersja z bazą w arkuszu i dostępem na PIN", en: "Version with a spreadsheet database and PIN access" }, state: "done" },
        { label: { pl: "Przeniesienie na serwer firmowy z logowaniem kontem służbowym", en: "Move to the company server with work-account sign-in" }, state: "progress" }
      ]
    }),

    base({
      id: "stopernaut",
      name: "StoperNaut",
      images: [{ src: "assets/img/stoper/stoper.png", caption: { pl: "Organizer kierownika: checklista, otwarte punkty, personel.", en: "Manager's organizer: checklist, open points, staff." } }],
      createdAt: "02.12.2026",
      type: ["industrial", "software"],
      tags: ["Industrial", "Data", "Software"],
      status: "stable",
      featured: false,
      order: 8,
      links: { demo: "demos/stopernaut/index-7.html", github: null, download: null, docs: null },
      technologies: ["HTML", "JavaScript"],
      short: { pl: "Stoper na telefon do pomiaru czasów procesów na linii.", en: "Phone stopwatch for timing processes on a production line." },
      description: {
        pl: "Aplikacja na telefon do mierzenia czasów procesów na linii produkcyjnej, z eksportem wyników do Excela.",
        en: "A phone app for timing processes on a production line, with export of results to Excel."
      },
      sections: {
        process: [
          { pl: "Pomiar czasów kolejnych operacji na linii", en: "Time each operation on the line" },
          { pl: "Zapis pomiarów do arkusza online", en: "Save measurements to an online spreadsheet" },
          { pl: "Eksport do Excela w gotowym układzie arkusza czasów", en: "Export to Excel in the ready-made time-sheet layout" }
        ],
        result: { pl: "Używany na linii produkcyjnej.", en: "In use on the production line." }
      }
    }),

    base({
      id: "Jig-Obudowa",
      createdAt: "11.11.2026",
      name: "JigSmith Obudowa",
      images: [{ src: "assets/img/jig-smith-obudowa/jig-smith-obudowa.png", alt: { pl: "JigSmith Obudowa – projekt obudowy mini PC w widoku rozłożonym", en: "JigSmith Obudowa – mini PC enclosure design, exploded view" }, caption: { pl: "Obudowa mini PC z płyty laptopa: widok rozłożony, części podzielone pod stół drukarki.", en: "Mini PC enclosure from a laptop motherboard: exploded view, parts split to fit the printer bed." } }],
      type: ["software"],
      tags: ["Software", "Hardware"],
      status: "stable",
      lab: true,
      links: { demo: "demos/jig-obudowa/index-2.html", github: null, download: null, docs: null },
      order: 8,
      technologies: ["HTML", "JavaScript", "3D", "STL"],
      short: { pl: "Dodatek do JigSmith: projektowanie obudów elektroniki do druku 3D.", en: "JigSmith add-on: designing electronics enclosures for 3D printing." },
      description: {
        pl: "Dodatek do JigSmith do projektowania obudów elektroniki drukowanych w 3D: wymiary wnętrza, ścianki, pokrywa, otwory, przyciski i wentylatory. Pierwszy projekt to obudowa mini PC z płyty głównej laptopa.",
        en: "A JigSmith add-on for designing 3D-printed electronics enclosures: inner dimensions, walls, lid, holes, buttons and fans. The first project is an enclosure for a mini PC built from a laptop motherboard."
      },
      sections: {
        features: [
          { pl: "Wymiary wnętrza, grubość ścianek, podłogi i pokrywy", en: "Inner dimensions, wall, floor and lid thickness" },
          { pl: "Otwory, przyciski i otwory na wentylatory na ściankach i pokrywie", en: "Holes, buttons and fan openings on walls and lid" },
          { pl: "Gniazda na wtopki M3 i kołnierz centrujący pokrywę", en: "M3 heat-set insert holes and a lid centring collar" },
          { pl: "Widoki: złożona, bez pokrywy, rozłożona, do druku", en: "Views: assembled, without lid, exploded, print layout" },
          { pl: "Podział na części pod stół drukarki, eksport STL, szacunek masy i czasu druku", en: "Splitting into parts for the printer bed, STL export, print weight and time estimate" },
          { pl: "Zapis i import projektów", en: "Saving and importing projects" }
        ],
        result: {
          pl: "Obudowa mini PC z płyty laptopa (i5-7300HQ, GTX 1050 4 GB): zewnętrzny przycisk zasilania, dodatkowe radiatory na CPU i GPU, złącze ekranu laptopa jako drugie wyjście HDMI, oryginalny układ złączy USB/audio i gniazda zasilania.",
          en: "Enclosure for a mini PC built from a laptop motherboard (i5-7300HQ, GTX 1050 4 GB): external power button, extra heatsinks on CPU and GPU, laptop screen connector reused as a second HDMI output, original USB/audio and power jack layout kept."
        }
      }
    }),

    base({
      id: "rp2040-screen",
      createdAt: "10.07.2026",
      name: "Ekran biurkowy RP2040",
      images: [
        { src: "assets/img/rp2040/ekrany.webp", alt: { pl: "Ekran biurkowy – motywy i przyciski", en: "Desk screen – themes and buttons" }, caption: { pl: "Motywy, przyciski i wykres temperatury.", en: "Themes, buttons and a temperature graph." } },
        { src: "assets/img/rp2040/muzyka.webp", alt: { pl: "Ekran biurkowy – sześć grafik do muzyki", en: "Desk screen – six music visuals" }, caption: { pl: "Sześć grafik do muzyki w rytmie i kolorach okładki.", en: "Six music visuals following the beat and cover colours." } },
        { src: "assets/img/rp2040/motywy.webp", alt: { pl: "Ekran biurkowy RP2040 – cztery motywy", en: "RP2040 desk screen – four themes" }, caption: { pl: "Cztery z ośmiu motywów. Obraz z podglądu, nie zdjęcie ekranu.", en: "Four of the eight themes. Rendered preview, not a photo of the screen." } }
      ],
      type: ["hardware"],
      tags: ["Hardware", "Software"],
      status: "experimental",
      lab: true,
      order: 9,
      links: { demo: "demos/preses/index-1.html", github: "https://github.com/pressess00/ClipToPixel-app", download: null, docs: null },
      technologies: ["RP2040-Zero", "C", "C#", "Python"],
      short: { pl: "Dotykowy ekran obok monitora: temperatury, przyciski, muzyka i zegar.", en: "A touch screen next to the monitor: temperatures, buttons, music and a clock." },
      description: {
        pl: "Gadżet na biurko z mikrokontrolerem RP2040-Zero i dotykowym ekranem 3,5\". Program sam rozpoznaje system komputera, do którego podłączono ekran: na Windows i SteamOS instaluje aplikację na pulpit, a na Debianie wersję serwerową (osobny projekt „Ekran serwera”). Pokazuje temperatury i obciążenie, uruchomioną grę albo program, muzykę i zegar. Własne motywy powstają w ClipToPixel.",
        en: "A desk gadget with an RP2040-Zero microcontroller and a 3.5\" touch screen. The program detects the system of the computer the screen is plugged into: on Windows and SteamOS it installs a desktop app, on Debian the server version (separate project “Server screen”). It shows temperatures and load, the running game or program, music and a clock. Custom themes are made in ClipToPixel."
      },
      sections: {
        features: [
          { pl: "Temperatura, obciążenie procesora, karty graficznej i pamięci, bateria", en: "Temperature, CPU, GPU and memory load, battery" },
          { pl: "Przyciski do programów, gier, stron i głośności; każdą zmianę można cofnąć", en: "Buttons for programs, games, websites and volume; every change can be undone" },
          { pl: "Ikona i nazwa uruchomionej gry albo programu, temperatura obok", en: "Icon and name of the running game or program, temperature beside it" },
          { pl: "Muzyka: 6 grafik w rytmie i kolorach okładki; gestami pauza, następny utwór i głośność", en: "Music: 6 visuals following the beat and cover colours; gestures for pause, next track and volume" },
          { pl: "Licznik klatek w grach i postęp pobierania gier", en: "Frame counter in games and game download progress" },
          { pl: "Rozmowa głosowa: kto mówi i mikrofon wyciszany dotykiem", en: "Voice chat: who is speaking and a microphone muted by touch" },
          { pl: "Zegar cyfrowy albo analogowy, gdy duży ekran zgaśnie; przytrzymanie budzi komputer", en: "Digital or analog clock when the main display turns off; a long press wakes the computer" },
          { pl: "8 motywów i własne; przytrzymanie 1 s – następny motyw, 4 s – obrót o 180°", en: "8 themes plus your own; hold 1 s for the next theme, 4 s to rotate 180°" },
          { pl: "Nowe wersje programu i płytki znajduje sam, instaluje po kliknięciu", en: "Finds new versions of the program and the board itself, installs them on click" }
        ],
        process: [
          { pl: "Podłącz ekran do komputera – pokaże się dysk CLIPTOPIXEL", en: "Plug the screen into the computer – a CLIPTOPIXEL drive appears" },
          { pl: "Program sam rozpoznaje system komputera", en: "The program detects the computer's system" },
          { pl: "Windows: na tym dysku kliknij „KLIKNIJ MNIE - Windows” – aplikacja na pulpit zainstaluje się i poprowadzi dalej", en: "Windows: on that drive click “KLIKNIJ MNIE - Windows” – the desktop app installs and guides you on" },
          { pl: "SteamOS: w trybie pulpitu jedna linia w terminalu, raz hasło do portu USB", en: "SteamOS: one line in the terminal in desktop mode, a password once for the USB port" },
          { pl: "Debian: instaluje się wersja serwerowa – patrz „Ekran serwera”", en: "Debian: the server version is installed – see “Server screen”" }
        ],
        architecture: [
          { pl: "RP2040-Zero i ekran dotykowy 3,5\" połączone po SPI", en: "RP2040-Zero and a 3.5\" touch screen connected over SPI" },
          { pl: "Program płytki w C: motywy, pion i poziom, kalibracja dotyku", en: "Board firmware in C: themes, portrait and landscape, touch calibration" },
          { pl: "Aplikacja na Windows (C#) i usługa na SteamOS (Python) wysyłają dane przez USB", en: "A Windows app (C#) and a SteamOS service (Python) send data over USB" },
          { pl: "Nowa płytka: program sam proponuje wgranie oprogramowania", en: "New board: the program offers to flash the firmware" }
        ]
      }
    }),

    base({
      id: "screen-server",
      createdAt: "29.12.2026",
      name: "Ekran serwera (Debian)",
      images: [{ src: "assets/img/ekran-serwer/serwer-ukryte.webp", alt: { pl: "Ekran serwera – tablica, przyciski i konsola", en: "Server screen – dashboard, buttons and console" }, caption: { pl: "Tablica serwera, przyciski i konsola na małym ekranie.", en: "Server dashboard, buttons and console on the small screen." } }],
      type: ["software"],
      tags: ["Software", "Hardware"],
      status: "experimental",
      lab: true,
      order: 10,
      links: { demo: null, github: "https://github.com/pressess00/ClipToPixel-app", download: null, docs: null },
      technologies: ["Debian", "Python", "RP2040-Zero"],
      short: { pl: "Ten sam ekran 3,5\" na serwerze z Debianem: dyski, kopie, chmura, konsola i dom.", en: "The same 3.5\" screen on a Debian server: disks, backups, cloud, console and home." },
      description: {
        pl: "Osobna wersja programu ekranu na domowy serwer z Debianem. Program sam rozpoznaje system komputera, do którego podłączono ekran: na Debianie zamiast aplikacji na pulpit instaluje nakładkę serwerową, a na Windows i SteamOS zwykłą aplikację (projekt „Ekran biurkowy RP2040”). Mały ekran pokazuje stan serwera i pozwala go obsługiwać bez monitora.",
        en: "A separate version of the screen program for a home Debian server. The program detects the system of the computer the screen is plugged into: on Debian it installs a server overlay instead of the desktop app, on Windows and SteamOS the regular app (project “RP2040 desk screen”). The small screen shows the server's state and lets you run it without a monitor."
      },
      sections: {
        features: [
          { pl: "Tablica: zajętość dysków, data ostatniej kopii, stan własnej chmury, adres IP, temperatura", en: "Dashboard: disk usage, date of the last backup, own cloud status, IP address, temperature" },
          { pl: "Przyciski: start i stop chmury, kopia, konsola, obrót ekranu", en: "Buttons: cloud start and stop, backup, console, screen rotation" },
          { pl: "Adresy IP serwera, porty usług i gier oraz urządzenia z sieci VPN", en: "Server IP addresses, service and game ports, devices on the VPN" },
          { pl: "Dom: stany i przyciski urządzeń inteligentnego domu z tego serwera; zamków i alarmu nie da się przełączyć", en: "Home: states and buttons of smart-home devices on this server; locks and the alarm cannot be switched" },
          { pl: "Układanie kafelków z telefonu z podglądem na żywo; ekran sam pobiera zmiany", en: "Arranging tiles from a phone with a live preview; the screen pulls changes by itself" },
          { pl: "Konsola z klawiatury USB na małym ekranie: 60×20 znaków w poziomie, 40×30 w pionie", en: "Console from a USB keyboard on the small screen: 60×20 characters landscape, 40×30 portrait" },
          { pl: "Serwery gier: instalacja jedną komendą, przycisk na ekranie, liczba graczy, kopia światów co pół godziny", en: "Game servers: installed with one command, a button on the screen, player count, worlds backed up every half hour" }
        ],
        process: [
          { pl: "Zaloguj się na serwer", en: "Log in to the server" },
          { pl: "Wpisz jedną komendę: wget -qO- https://raw.githubusercontent.com/pressess00/ClipToPixel-app/main/linux.sh | bash", en: "Type one command: wget -qO- https://raw.githubusercontent.com/pressess00/ClipToPixel-app/main/linux.sh | bash" },
          { pl: "Skrypt sam rozpoznaje system: na Debianie instaluje nakładkę na serwer, na SteamOS zwykłą aplikację", en: "The script detects the system: on Debian it installs the server overlay, on SteamOS the regular app" },
          { pl: "Podłącz ekran – płytka ze starszym programem sama dostanie nowy", en: "Plug in the screen – a board with older firmware gets the new one automatically" },
          { pl: "Układ ekranu: strona serwera w przeglądarce w sieci domowej i kod pokazany na ekranie", en: "Screen layout: the server page in a browser on the home network and the code shown on the screen" }
        ],
        limitations: {
          pl: "Monitor jest potrzebny raz: do ustawień BIOS i instalacji Debiana.",
          en: "A monitor is needed once: for BIOS settings and installing Debian."
        }
      }
    }),

    base({
      id: "hill-of-names",
      name: "Hill of Names",
      images: [{ src: "assets/img/hill-of-names/hill-of-names.webp", alt: { pl: "Hill of Names – ekran gry", en: "Hill of Names – game screen" }, caption: { pl: "Pikselowa grafika retro, widok z góry i z boku.", en: "Retro pixel graphics, top-down and side view." } }],
      createdAt: "10.07.2026",
      type: ["game"],
      tags: ["Game"],
      status: "experimental",
      lab: true,
      order: 10,
      links: { demo: "demos/hill-of-names/index.html", github: null, download: null, docs: null },
      technologies: ["HTML", "JavaScript", "Canvas"],
      short: { pl: "Gra nawiązująca do retro: przetrwanie z oddziałem imiennych żołnierzy.", en: "A retro-inspired game: survival with a squad of named soldiers." },
      description: {
        pl: "Kampania przetrwania z oddziałem imiennych żołnierzy. Lot helikopterem, dżungla z góry, bunkry z boku, obóz z wytwarzaniem sprzętu i nocnymi atakami. Polegli dostają krzyże na wzgórzu. Dwóch graczy może grać razem.",
        en: "A survival campaign with a squad of named soldiers. Helicopter flights, jungle seen from above, bunkers from the side, a camp with crafting and night attacks. The fallen get crosses on the hill. Two players can play together."
      }
    }),

    base({
      id: "cliptopixel",
      name: "ClipToPixel",
      images: [{ src: "assets/img/cliptopixel/cliptopixel.webp", alt: { pl: "ClipToPixel – podgląd panelu LED i cięcie filmu", en: "ClipToPixel – LED panel preview and video trimming" }, caption: { pl: "Podgląd na panelu LED, cięcie filmu i wybór kadru.", en: "LED panel preview, video trimming and framing." } },
        { src: "assets/img/cliptopixel/ekran-3-5.webp", alt: { pl: "ClipToPixel – generator motywów na ekran 3,5 cala", en: "ClipToPixel – theme maker for a 3.5-inch screen" }, caption: { pl: "Generator motywów na ekran 3,5\" z podglądem na żywo.", en: "Theme maker for a 3.5\" screen with a live preview." } }],
      createdAt: "25.12.2026",
      type: ["experimental"],
      tags: ["Software"],
      status: "experimental",
      lab: true,
      order: 11,
      links: { demo: "demos/cliptopixel/index.html", github: null, download: null, docs: null },
      technologies: ["HTML", "JavaScript", "Canvas", "C", "WebAssembly"],
      short: { pl: "Zamienia film w pikselowy GIF na panele LED i tworzy motywy na ekran 3,5\".", en: "Turns a video into a pixel GIF for LED panels and makes themes for a 3.5\" screen." },
      description: {
        pl: "Narzędzie w przeglądarce: ucina fragment filmu, dopasowuje kadr i kolory, a potem zapisuje zapętlony GIF na panel LED. Dłuższy film dzieli na maksymalnie 20 GIF-ów i pakuje w ZIP. Druga karta to generator motywów na ekran biurkowy 3,5\": tło, kolory, czcionki i wskaźniki albo własny obraz lub film. Film nie opuszcza urządzenia.",
        en: "A browser tool that trims a clip, adjusts framing and colours, and saves a looping GIF for an LED panel. Longer videos are split into up to 20 GIFs in one ZIP. A second tab makes themes for a 3.5\" desk screen: background, colours, fonts and gauges, or your own image or video. The video never leaves the device. The interface is in Polish."
      },
      sections: {
        architecture: [
          { pl: "Odczyt klatek z filmu lub GIF-a w przeglądarce", en: "Frames read from a video or GIF in the browser" },
          { pl: "Zmniejszanie obrazu z uśrednianiem światła", en: "Downscaling with light averaging" },
          { pl: "Dobór palety do 256 kolorów", en: "Palette selection, up to 256 colours" },
          { pl: "Własny koder GIF, do 100 klatek", en: "Custom GIF encoder, up to 100 frames" },
          { pl: "Limit rozmiaru pliku: paleta zmniejsza się sama", en: "File size limit: the palette shrinks automatically" },
          { pl: "Podział filmu na równe części i eksport do ZIP", en: "Splitting a video into equal parts with ZIP export" },
          { pl: "Podgląd motywu liczy ten sam kod C co mikrokontroler", en: "Theme preview runs the same C code as the microcontroller" }
        ]
      }
    }),

    base({
      id: "console-screen",
      createdAt: "01.01.2027",
      name: "Ekran z konsoli retro",
      images: [
        { src: "assets/img/ekran-konsola/konsola.webp", alt: { pl: "Ekran z konsoli retro – działający podgląd z zegarem", en: "Retro console screen – live preview with a clock" }, caption: { pl: "Podgląd w przeglądarce: ten sam program, działające przyciski.", en: "Browser preview: the same program, working buttons." } },
        { src: "assets/img/ekran-konsola/generator.webp", alt: { pl: "Ekran z konsoli retro – generator motywów z GIF-a", en: "Retro console screen – theme maker from a GIF" }, caption: { pl: "Generator motywów: godzinę i datę przesuwa się po obrazie.", en: "Theme maker: the time and date are dragged over the picture." } },
        { src: "assets/img/ekran-konsola/tarcze.webp", alt: { pl: "Ekran z konsoli retro – pięć tarcz zegara", en: "Retro console screen – five clock faces" }, caption: { pl: "Pięć wbudowanych tarcz. Obraz z podglądu, nie zdjęcie ekranu.", en: "Five built-in clock faces. Rendered preview, not a photo of the screen." } }
      ],
      type: ["hardware"],
      tags: ["Hardware", "Software"],
      status: "experimental",
      lab: true,
      order: 12,
      links: { demo: "demos/ekran-konsola/index.html", github: null, download: null, docs: null },
      technologies: ["C", "MIPS", "WebAssembly", "JavaScript"],
      short: { pl: "Kieszonkowa konsola jako zegar na półkę, z motywami robionymi z GIF-ów.", en: "A handheld console turned into a shelf clock, with themes made from GIFs." },
      description: {
        pl: "Program, który zamienia kieszonkową konsolę SF2000 w ekran dekoracyjny: zegar, motywy i filmy, start po podaniu prądu, przyciski do nawigacji. Generator w przeglądarce robi motyw z GIF-a, zdjęcia albo filmu, pozwala ustawić na nim godzinę i składa paczkę na kartę pamięci. Pliki nie opuszczają urządzenia.",
        en: "A program that turns the SF2000 handheld console into a decorative screen: a clock, themes and videos, starting when power is applied, with the buttons for navigation. A browser tool makes a theme from a GIF, photo or video, lets you place the time on it and builds a package for the memory card. Files never leave the device. The interface is in Polish."
      },
      sections: {
        features: [
          { pl: "Pięć tarcz zegara z animacją i datą", en: "Five animated clock faces with the date" },
          { pl: "Motywy z GIF-a, zdjęcia albo filmu: miejsce, czcionka, kolor i obrys godziny", en: "Themes from a GIF, photo or video: position, font, colour and outline of the time" },
          { pl: "Zegar i motyw na zmianę, jasność, przyciemnianie w nocy", en: "Clock and theme taking turns, brightness, night dimming" },
          { pl: "Działający podgląd konsoli w przeglądarce", en: "A working preview of the console in the browser" }
        ],
        architecture: [
          { pl: "Program w C bez biblioteki standardowej i liczb zmiennoprzecinkowych, pod procesor MIPS", en: "A C program with no standard library or floating point, for a MIPS processor" },
          { pl: "Własny dekoder JPEG i czytnik GIF", en: "Custom JPEG decoder and GIF reader" },
          { pl: "Ten sam kod C działa w konsoli i w podglądzie (WebAssembly)", en: "The same C code runs on the console and in the preview (WebAssembly)" },
          { pl: "Mała łatka autostartu w kodzie maszynowym", en: "A small machine-code patch for starting on power-up" }
        ],
        limitations: {
          pl: "Sprawdzony w emulatorze procesora, jeszcze nie na prawdziwej konsoli. Konsola nie ma zegara na baterii, więc po zaniku prądu godzinę ustawia się od nowa.",
          en: "Tested in a processor emulator, not yet on a real console. The console has no battery-backed clock, so the time has to be set again after a power cut."
        }
      }
    })
  ];
});
