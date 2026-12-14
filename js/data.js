(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.HUB_CONFIG = factory();
})(this, function () {
  var STATUSES = {
    stable: { label: { pl: "Stabilny", en: "Stable" }, color: "#34d399" },
    active: { label: { pl: "W rozwoju", en: "Active development" }, color: "#60a5fa" },
    beta: { label: { pl: "Beta", en: "Beta" }, color: "#facc15" },
    experimental: { label: { pl: "Eksperyment", en: "Experimental" }, color: "#fb923c" },
    archived: { label: { pl: "Archiwum", en: "Archived" }, color: "#9ca3af" },
    deprecated: { label: { pl: "Wycofany", en: "Deprecated" }, color: "#f87171" }
  };

  var SOFTWARE = ["problem", "gallery", "features", "architecture", "changelog", "roadmap", "next"];
  var TYPES = {
    industrial: ["problem", "process", "architecture", "gallery", "benefits", "roadmap", "next"],
    software: SOFTWARE,
    ai: ["problem", "model", "limitations", "features", "architecture", "gallery", "roadmap", "next"],
    hardware: ["problem", "architecture", "gallery", "roadmap", "next"],
    "computer-vision": ["problem", "process", "gallery", "model", "limitations", "roadmap"],
    gaming: ["gallery", "features", "roadmap", "changelog"],
    android: SOFTWARE,
    steamdeck: SOFTWARE,
    automation: ["problem", "process", "architecture", "benefits", "roadmap"],
    data: ["problem", "features", "architecture", "gallery", "roadmap"],
    experimental: ["problem", "architecture", "gallery", "next"]
  };
  var ALL_SECTIONS = ["problem", "model", "process", "features", "architecture", "gallery", "benefits", "limitations", "changelog", "roadmap", "next"];

  var FILTERS = ["all", "active", "stable", "experimental", "Quality", "Measurement", "Software", "Industrial", "AI", "Hardware"];

  var UI = {
    pl: {
      nav: { projects: "Projekty", tools: "Narzędzia", lab: "LAB", timeline: "Oś czasu", about: "O mnie", menu: "Menu" },
      heroTags: "Jakość • Metrologia • CMM • Narzędzia dla produkcji",
      name: "Michał Kaczyński",
      title: "Inżynier zarządzania i inżynierii produkcji",
      claim: "Dbam o jakość – w pomiarach i w codziennej pracy. Gdy coś przeszkadza, buduję narzędzie, które to rozwiązuje.",
      lead: "Programuję pomiary CMM, analizuję zdolność procesów i upraszczam to, co na co dzień zabiera czas.",
      cta: "Zobacz projekty",
      stats: { total: "Projekty", active: "W rozwoju", stable: "Stabilne", technologies: "Technologie", categories: "Kategorie" },
      featured: "Wyróżnione projekty",
      toolsH: "Narzędzia online", toolsLead: "Wypróbuj na żywo – liczy się w przeglądarce.", fitCardH: "Kalkulator pasowań ISO 286", fitCardP: "Odchyłki, wymiary graniczne, luz i wcisk dla oznaczeń typu ⌀20 H7/g6.", cpkCardH: "Zdolność procesu Cp / Cpk", cpkCardP: "Wklej pomiary – histogram, Cp, Cpk, Pp, Ppk i szacowane ppm.", tryIt: "Otwórz",
      all: "Wszystkie projekty",
      search: "Szukaj projektu…",
      searchLabel: "Szukaj projektu",
      sortLabel: "Sortuj",
      sort: { newest: "Najnowsze", updated: "Ostatnio aktualizowane", stable: "Stabilne najpierw", active: "W rozwoju najpierw", az: "Alfabetycznie" },
      filters: { all: "Wszystkie", active: "W rozwoju", stable: "Stabilne", experimental: "Eksperymenty", Quality: "Jakość", Measurement: "Pomiary", Software: "Software", Industrial: "Produkcja", AI: "AI", Hardware: "Hardware" },
      empty: "Nie znaleziono projektów",
      emptyHint: "Zmień filtry lub wyszukiwane hasło.",
      lab: "Experimental Lab",
      labLead: "Prototypy i projekty sprzętowe robione po godzinach.",
      timeline: "Oś czasu projektów",
      about: "O mnie",
      aboutText: "Inżynier zarządzania i inżynierii produkcji, skupiony na jakości i metrologii. Programuję pomiary na maszynach współrzędnościowych (CMM), pracuję z tolerancjami geometrycznymi ISO GPS / GD&T, MSA i analizą zdolności Cm/Cmk. Gdy brakuje narzędzia, buduję je sam: od aplikacji do analizy danych, przez przyrządy pomiarowe z druku 3D, po lokalne AI do czytania rysunków.",
      aboutMotto: "Projekty powstają po to, aby rozwiązywać rzeczywiste problemy.",
      open: "Zobacz projekt",
      back: "← Wszystkie projekty",
      version: "Wersja",
      updated: "Aktualizacja",
      technologies: "Technologie",
      links: { demo: "Demo", github: "GitHub", download: "Pobierz", docs: "Dokumentacja" },
      sections: { problem: "Problem i rozwiązanie", problemH: "Problem", solutionH: "Rozwiązanie", resultH: "Rezultat", model: "Model AI", inputH: "Wejście", processingH: "Przetwarzanie", outputH: "Wynik", process: "Jak to działa", features: "Funkcje", architecture: "Architektura", gallery: "Interfejs", benefits: "Korzyści", limitations: "Ograniczenia", changelog: "Historia zmian", roadmap: "Plan rozwoju", next: "Dalszy rozwój" },
      roadmap: { done: "Gotowe", progress: "W trakcie", planned: "Planowane" },
      localAI: "LOCAL AI",
      notFound: "Nie znaleziono projektu",
      notFoundHint: "Ten projekt nie istnieje albo link jest błędny.",
      page404: "Strona nie istnieje",
      home: "Strona główna",
      close: "Zamknij",
      prev: "Poprzedni",
      next: "Następny"
    },
    en: {
      nav: { projects: "Projects", tools: "Tools", lab: "Lab", timeline: "Timeline", about: "About", menu: "Menu" },
      heroTags: "Quality • Metrology • CMM • Production tools",
      name: "Michał Kaczyński",
      title: "Management and Production Engineer",
      claim: "I care about quality – in measurement and in everyday work. When something gets in the way, I build a tool that fixes it.",
      lead: "I program CMM measurements, analyse process capability and simplify what eats up time every day.",
      cta: "View projects",
      stats: { total: "Projects", active: "In development", stable: "Stable", technologies: "Technologies", categories: "Categories" },
      featured: "Featured projects",
      toolsH: "Online tools", toolsLead: "Try them live – everything runs in your browser.", fitCardH: "ISO 286 fit calculator", fitCardP: "Deviations, limit sizes, clearance and interference for designations like ⌀20 H7/g6.", cpkCardH: "Process capability Cp / Cpk", cpkCardP: "Paste measurements – histogram, Cp, Cpk, Pp, Ppk and estimated ppm.", tryIt: "Open",
      all: "All projects",
      search: "Search projects…",
      searchLabel: "Search projects",
      sortLabel: "Sort",
      sort: { newest: "Newest", updated: "Recently updated", stable: "Stable first", active: "In development first", az: "Alphabetical" },
      filters: { all: "All", active: "In development", stable: "Stable", experimental: "Experiments", Quality: "Quality", Measurement: "Measurement", Software: "Software", Industrial: "Production", AI: "AI", Hardware: "Hardware" },
      empty: "No projects found",
      emptyHint: "Try different filters or another search term.",
      lab: "Experimental Lab",
      labLead: "Prototypes and hardware projects built after hours.",
      timeline: "Project timeline",
      about: "About",
      aboutText: "Management and production engineer focused on quality and metrology. I program measurements on coordinate measuring machines (CMM) and work with ISO GPS / GD&T tolerancing, MSA and Cm/Cmk capability analysis. When a tool is missing, I build it myself: from data analysis apps, through 3D-printed measuring fixtures, to local AI that reads technical drawings.",
      aboutMotto: "Projects exist to solve real problems.",
      open: "View project",
      back: "← All projects",
      version: "Version",
      updated: "Updated",
      technologies: "Technologies",
      links: { demo: "Demo", github: "GitHub", download: "Download", docs: "Documentation" },
      sections: { problem: "Problem and solution", problemH: "Problem", solutionH: "Solution", resultH: "Result", model: "AI model", inputH: "Input", processingH: "Processing", outputH: "Output", process: "How it works", features: "Features", architecture: "Architecture", gallery: "Interface", benefits: "Benefits", limitations: "Limitations", changelog: "Changelog", roadmap: "Roadmap", next: "Next steps" },
      roadmap: { done: "Done", progress: "In progress", planned: "Planned" },
      localAI: "LOCAL AI",
      notFound: "Project not found",
      notFoundHint: "This project doesn't exist or the link is wrong.",
      page404: "Page not found",
      home: "Home",
      close: "Close",
      prev: "Previous",
      next: "Next"
    }
  };

  return { STATUSES: STATUSES, TYPES: TYPES, ALL_SECTIONS: ALL_SECTIONS, FILTERS: FILTERS, UI: UI };
});
