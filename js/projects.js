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
      id: "cmm-planner",
      name: "GD&T / CMM Measurement Planner",
      images: [{ src: "assets/img/GD&T/GD&T.png", caption: { pl: "Plan pomiaru CMM i bazy z rysunku technicznego.", en: "CMM measurement plan and datums from a technical drawing." } }],
      type: ["ai", "industrial"],
      tags: ["Quality", "Measurement", "AI", "Industrial", "Software"],
      status: "active",
      featured: true,
      order: 5,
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
      status: "active",
      featured: false,
      order: 2,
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
      status: "active",
      featured: false,
      order: 3,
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
      id: "jigsmith",
      name: "JigSmith",
      images: [{ src: "assets/img/jigsmith/jigsmith.png", caption: { pl: "Generator modułowych przyrządów pomiarowych do druku 3D.", en: "Generator of modular 3D-printable measuring fixtures." } }],
      createdAt: "10.10.2026",
      type: ["industrial", "software"],
      tags: ["Measurement", "Industrial", "Software"],
      status: "active",
      featured: true,
      order: 4,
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
        benefits: [{ pl: "Zastąpienie drogich komercyjnych zestawów tanimi wydrukami", en: "Replacing expensive commercial kits with low-cost prints" }],
        next: [{ pl: "Osobny dodatek do projektowania obudów elektroniki", en: "Separate add-on for designing electronics enclosures" }]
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
      featured: true,
      order: 1,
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
      order: 6,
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
      order: 7,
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
      name: "Mini PC z płyty laptopa",
      images: [{ src: "assets/img/jig-smith-obudowa/jig-smith-obudowa.png", caption: { pl: "Organizer kierownika: checklista, otwarte punkty, personel.", en: "Manager's organizer: checklist, open points, staff." } }],
      type: ["hardware"],
      tags: ["Hardware"],
      status: "experimental",
      lab: true,
      links: { demo: "demos/jig-obudowa/index-2.html", github: null, download: null, docs: null },
      order: 8,
      technologies: ["i5-7300HQ", "GTX 1050 4 GB", "Windows 10"],
      short: { pl: "Komputer z płyty głównej laptopa we własnej obudowie.", en: "A computer built from a laptop motherboard in a custom case." },
      description: {
        pl: "Płyta główna laptopa (i5-7300HQ, GTX 1050 4 GB) przerobiona na mini PC we własnej obudowie, z Windows 10 w stylu konsoli.",
        en: "A laptop motherboard (i5-7300HQ, GTX 1050 4 GB) turned into a mini PC in a custom case, running Windows 10 with a console-like look."
      },
      sections: {
        architecture: [
          { pl: "Zewnętrzny przycisk zasilania", en: "External power button" },
          { pl: "Dodatkowe radiatory na CPU i GPU", en: "Extra heatsinks on CPU and GPU" },
          { pl: "Złącze ekranu laptopa jako drugie wyjście HDMI", en: "Laptop screen connector reused as a second HDMI output" },
          { pl: "Oryginalny układ złączy USB/audio i gniazda zasilania", en: "Original USB/audio and power jack layout kept" }
        ]
      }
    }),

    base({
      id: "rp2040-screen",
      name: "Ekran biurkowy RP2040",
      createdAt: "10.07.2026",
      type: ["hardware"],
      tags: ["Hardware"],
      status: "experimental",
      lab: true,
      order: 9,
      links: { demo: "demos/preses/index-1.html", github: null, download: null, docs: null },
      technologies: ["RP2040-Zero"],
      short: { pl: "Mały ekran obok monitora z animowanymi postaciami.", en: "A small screen next to the monitor with animated characters." },
      description: {
        pl: "Gadżet na biurko oparty o mikrokontroler RP2040-Zero, z ekranem 3,5\" i kartą pamięci, wyświetlający animowane postacie.",
        en: "A desk gadget built on an RP2040-Zero microcontroller with a 3.5\" screen and a memory card, showing animated characters."
      },
      sections: {
        architecture: [
          { pl: "Mikrokontroler RP2040-Zero", en: "RP2040-Zero microcontroller" },
          { pl: "Ekran 3,5\"", en: "3.5\" screen" },
          { pl: "Karta pamięci na animacje", en: "Memory card for animations" }
        ]
      }
    })
  ];
});
