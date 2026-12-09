// Home, lessons, guides, Explore hub, walkthroughs, error page.
// Keys start with "learn.". English is the source and must not change wording; German uses "du"
// and the glossary terms (src/content/i18n/de/glossary.json).

export const en = {
  // Home
  'learn.home.intro':
    'A free self-study course for the exam: {minutes} minutes, typically {min}–{max} questions, scored {scaleMin}–{scaleMax}, {pass} to pass. No database experience and no Azure account needed.',
  'learn.home.pillar.learn.title': 'Learn',
  'learn.home.pillar.learn.text':
    'One plain-language lesson per objective group, built around Brightspoke, a city e-bike sharing service, plus a cheat sheet and an exam-day guide.',
  'learn.home.pillar.check.title': 'Check',
  'learn.home.pillar.check.text': 'Practice questions in Microsoft’s formats with full explanations, flashcards, and a timed {items}-question mock exam.',
  'learn.home.pillar.explore.title': 'Explore',
  'learn.home.pillar.explore.text':
    'A real SQL database in your browser with graded exercises, concept simulators, “which service?” drills and optional Azure and Fabric walkthroughs.',
  'learn.home.skills': 'The skills measured',
  'learn.home.weights': 'Weights are Microsoft’s ranges; question counts are this app’s {items}-question mock exam.',
  'learn.home.studyGuide': 'Official study guide (skills measured as of July 21, 2026)',
  'learn.home.domain': 'Domain {id}: {title}',
  'learn.home.domainWeight': '{min}–{max}% · {count} questions',

  // Learn index and lesson
  'learn.index.title': 'Learn',
  'learn.index.intro':
    'One lesson per exam objective: the big idea in plain words, the key concepts, how Brightspoke uses them, the Azure services involved, and the traps the exam likes to set. {read} of {total} marked as read.',
  'learn.index.domain': 'Domain {id}: {title}',
  'learn.index.weight': '({min}–{max}%)',
  'learn.index.read': 'read',
  'learn.index.comingSoon': '(coming soon)',
  'learn.lesson.notFound': 'No such objective.',
  'learn.lesson.backToLearn': 'Back to Learn',
  'learn.lesson.crumbLearn': 'Learn',
  'learn.lesson.crumbDomain': '/ Domain {id}: {title}',
  'learn.lesson.checked': 'Facts checked against Microsoft Learn on {date}',
  'learn.lesson.inShort': 'In short:',
  'learn.lesson.comingSoon': 'The lesson for this objective is coming soon.',
  'learn.lesson.studyGuide': 'What the study guide lists',
  'learn.lesson.modules': 'Microsoft Learn modules',
  'learn.lesson.sources': 'Sources and further reading',
  'learn.lesson.exercises': 'SQL exercises for this objective',
  'learn.lesson.markedRead': '✓ Marked as read',
  'learn.lesson.markRead': 'Mark as read',
  'learn.lesson.practise': 'Practise this objective ({count})',
  'learn.lesson.browse': 'Browse its questions',
  'learn.lesson.flashcards': 'Flashcards for this objective ({count})',
  'learn.lesson.simulator': 'Simulator: {title}',
  'learn.lesson.drill': 'Drill: {title}',
  'learn.lesson.walkthrough': 'Walkthrough: {title}',
  'learn.lesson.navLabel': 'Lesson navigation',
  'learn.lesson.prev': '← Previous objective',
  'learn.lesson.next': 'Next objective →',

  // Guides
  'learn.guide.notFound': 'No such guide.',
  'learn.guide.backHome': 'Back to the start page',
  'learn.guide.checked': 'Checked against the study guide and Microsoft pages on {date}',
  'learn.guide.print': 'Print',
  'learn.guide.sources': 'Sources',

  // Explore hub
  'learn.explore.title': 'Explore',
  'learn.explore.intro':
    'The exam has no labs, so instead you get tools that make the concepts stick: a real database to try SQL on, simulators to play with and fast drills for choosing the right service. Only the optional walkthroughs need an Azure or Fabric account.',
  'learn.explore.sql.title': 'SQL playground',
  'learn.explore.sql.text':
    "A real PostgreSQL database in your browser with Brightspoke's rides, riders, stations and payments. Query it, change it, reset it.",
  'learn.explore.exercises.title': 'SQL exercises',
  'learn.explore.exercises.text':
    'Tasks on the same database, checked automatically: query it, change it, create tables and views, and summarize the star schema.',
  'learn.explore.sims.title': 'Concept simulators',
  'learn.explore.sims.text':
    'Sort data shapes, normalize a spreadsheet, pick the right Azure SQL option or Cosmos DB API, build a pipeline and watch streaming windows fill up.',
  'learn.explore.drills.title': 'Service drills',
  'learn.explore.drills.text':
    'Quick rounds that match Brightspoke requirements to Azure services, and sorters for data shapes, workloads, roles, SQL statements and more.',
  'learn.explore.walkthroughs.title': 'Azure and Fabric walkthroughs',
  'learn.explore.walkthroughs.text':
    'Optional checklists for trying the real services in your own Azure subscription or Fabric account, each with its cost and a teardown.',

  // Walkthroughs
  'learn.walk.notFound': 'No walkthrough called “{id}”',
  'learn.walk.optionalLabel': 'Optional.',
  'learn.walk.optionalText':
    'Walkthroughs run in your own Azure subscription or Microsoft Fabric account, and some can cost real money, even if only cents. Nothing here is needed for the exam, and they never count toward readiness. Always do the teardown.',
  'learn.walk.title': 'Azure and Fabric walkthroughs',
  'learn.walk.intro':
    'Step-by-step checklists for trying the services the exam talks about, in the Azure portal, Microsoft Fabric and Power BI. Each one says what you need, what it costs, how to keep it cheap and how to delete everything afterwards.',
  'learn.walk.cardMeta': 'Objective {groups} · about {minutes} min',
  'learn.walk.needs': 'Needs:',
  'learn.walk.cost': 'Cost:',
  'learn.walk.stepsDone': '{done} of {total} steps done',
  'learn.walk.back': '← Walkthroughs',
  'learn.walk.checked': 'About {minutes} minutes · steps, offers and prices checked on {date}. The portal changes often, so labels may differ slightly.',
  'learn.walk.youNeed': 'You need',
  'learn.walk.estimatedCost': 'Estimated cost',
  'learn.walk.stayCheap': 'Stay cheap',
  'learn.walk.checklist': 'Checklist',
  'learn.walk.checklistCount': '({done} of {total})',
  'learn.walk.clear': 'Clear the checklist',
  'learn.walk.sources': 'Sources',
  'learn.walk.lessons': 'Lessons',
  'learn.walk.lesson': 'Lesson {id}',

  // Error page
  'learn.error.title': 'Something went wrong',
  'learn.error.modified1':
    'The page was changed by your browser, most likely by automatic page translation or an extension, and the app could not continue.',
  'learn.error.modified2':
    'Turn off translation for this site (in Chrome: the Translate icon in the address bar, then "Never translate this site"), or pause the extension, and reload.',
  'learn.error.stale': 'A new version of the app was published while this page was open. Reload to get it.',
  'learn.error.other': 'An unexpected error stopped this page. Reloading usually helps. Your progress is saved in this browser and is not lost.',
  'learn.error.reload': 'Reload page',
  'learn.error.home': 'Go to the home page',
  'learn.error.details': 'Technical details',
} as const

export const de = {
  'learn.home.intro':
    'Ein kostenloser Selbstlernkurs für die Prüfung: {minutes} Minuten, in der Regel {min}–{max} Fragen, bewertet mit {scaleMin}–{scaleMax} Punkten, bestanden ab {pass}. Du brauchst keine Datenbankerfahrung und kein Azure-Konto.',
  'learn.home.pillar.learn.title': 'Lernen',
  'learn.home.pillar.learn.text':
    'Eine Lektion in einfacher Sprache pro Ziel, aufgebaut um Brightspoke, einen städtischen E-Bike-Verleih, dazu ein Spickzettel und ein Leitfaden für den Prüfungstag.',
  'learn.home.pillar.check.title': 'Prüfen',
  'learn.home.pillar.check.text':
    'Übungsfragen in den Formaten von Microsoft mit ausführlichen Erklärungen, Karteikarten und eine Probeprüfung mit {items} Fragen und Zeitlimit.',
  'learn.home.pillar.explore.title': 'Entdecken',
  'learn.home.pillar.explore.text':
    'Eine echte SQL-Datenbank in deinem Browser mit automatisch bewerteten Übungen, Konzept-Simulatoren, Drills „Welcher Dienst?“ und optionalen Anleitungen für Azure und Fabric.',
  'learn.home.skills': 'Die gemessenen Fähigkeiten',
  'learn.home.weights': 'Die Gewichtungen sind die Bereiche von Microsoft; die Fragenzahlen stammen aus der Probeprüfung dieser App mit {items} Fragen.',
  'learn.home.studyGuide': 'Offizieller Studienleitfaden (gemessene Fähigkeiten, Stand 21. Juli 2026)',
  'learn.home.domain': 'Funktionale Gruppe {id}: {title}',
  'learn.home.domainWeight': '{min}–{max} % · {count} Fragen',

  'learn.index.title': 'Lernen',
  'learn.index.intro':
    'Eine Lektion pro Prüfungsziel: die Kernidee in einfachen Worten, die wichtigsten Konzepte, wie Brightspoke sie nutzt, die beteiligten Azure-Dienste und die Fallen, die die Prüfung gern stellt. {read} von {total} als gelesen markiert.',
  'learn.index.domain': 'Funktionale Gruppe {id}: {title}',
  'learn.index.weight': '({min}–{max} %)',
  'learn.index.read': 'gelesen',
  'learn.index.comingSoon': '(kommt bald)',
  'learn.lesson.notFound': 'Dieses Ziel gibt es nicht.',
  'learn.lesson.backToLearn': 'Zurück zu Lernen',
  'learn.lesson.crumbLearn': 'Lernen',
  'learn.lesson.crumbDomain': '/ Funktionale Gruppe {id}: {title}',
  'learn.lesson.checked': 'Fakten am {date} mit Microsoft Learn abgeglichen',
  'learn.lesson.inShort': 'Kurz gesagt:',
  'learn.lesson.comingSoon': 'Die Lektion für dieses Ziel kommt bald.',
  'learn.lesson.studyGuide': 'Das steht im Studienleitfaden',
  'learn.lesson.modules': 'Microsoft-Learn-Module',
  'learn.lesson.sources': 'Quellen und weiterführende Links',
  'learn.lesson.exercises': 'SQL-Übungen zu diesem Ziel',
  'learn.lesson.markedRead': '✓ Als gelesen markiert',
  'learn.lesson.markRead': 'Als gelesen markieren',
  'learn.lesson.practise': 'Dieses Ziel üben ({count})',
  'learn.lesson.browse': 'Fragen dazu durchsuchen',
  'learn.lesson.flashcards': 'Karteikarten zu diesem Ziel ({count})',
  'learn.lesson.simulator': 'Simulator: {title}',
  'learn.lesson.drill': 'Drill: {title}',
  'learn.lesson.walkthrough': 'Anleitung: {title}',
  'learn.lesson.navLabel': 'Lektionsnavigation',
  'learn.lesson.prev': '← Voriges Ziel',
  'learn.lesson.next': 'Nächstes Ziel →',

  'learn.guide.notFound': 'Diesen Leitfaden gibt es nicht.',
  'learn.guide.backHome': 'Zurück zur Startseite',
  'learn.guide.checked': 'Am {date} mit dem Studienleitfaden und den Microsoft-Seiten abgeglichen',
  'learn.guide.print': 'Drucken',
  'learn.guide.sources': 'Quellen',

  'learn.explore.title': 'Entdecken',
  'learn.explore.intro':
    'Die Prüfung hat keine Praxisaufgaben, deshalb bekommst du Werkzeuge, mit denen die Konzepte hängen bleiben: eine echte Datenbank zum Ausprobieren von SQL, Simulatoren zum Spielen und schnelle Drills, um den richtigen Dienst zu wählen. Nur die optionalen Anleitungen brauchen ein Azure- oder Fabric-Konto.',
  'learn.explore.sql.title': 'SQL-Spielwiese',
  'learn.explore.sql.text':
    'Eine echte PostgreSQL-Datenbank in deinem Browser mit den Fahrten, der Kundschaft, den Stationen und den Zahlungen von Brightspoke. Abfragen, ändern, zurücksetzen.',
  'learn.explore.exercises.title': 'SQL-Übungen',
  'learn.explore.exercises.text':
    'Aufgaben auf derselben Datenbank, automatisch geprüft: abfragen, ändern, Tabellen und Ansichten anlegen und das Sternschema zusammenfassen.',
  'learn.explore.sims.title': 'Konzept-Simulatoren',
  'learn.explore.sims.text':
    'Datenformen sortieren, eine Tabelle normalisieren, die passende Azure-SQL-Option oder Cosmos-DB-API wählen, eine Pipeline bauen und Streaming-Fenster sich füllen sehen.',
  'learn.explore.drills.title': 'Dienst-Drills',
  'learn.explore.drills.text':
    'Schnelle Runden, die Anforderungen von Brightspoke Azure-Diensten zuordnen, und Sortierer für Datenformen, Workloads, Rollen, SQL-Anweisungen und mehr.',
  'learn.explore.walkthroughs.title': 'Anleitungen für Azure und Fabric',
  'learn.explore.walkthroughs.text':
    'Optionale Checklisten, um die echten Dienste in deinem eigenen Azure-Abonnement oder Fabric-Konto auszuprobieren, jeweils mit Kosten und Aufräumen.',

  'learn.walk.notFound': 'Es gibt keine Anleitung namens „{id}“',
  'learn.walk.optionalLabel': 'Optional.',
  'learn.walk.optionalText':
    'Die Anleitungen laufen in deinem eigenen Azure-Abonnement oder Microsoft-Fabric-Konto, und manche können echtes Geld kosten, auch wenn es nur Cent sind. Für die Prüfung brauchst du nichts davon, und sie zählen nie für die Prüfungsreife. Räume am Ende immer auf.',
  'learn.walk.title': 'Anleitungen für Azure und Fabric',
  'learn.walk.intro':
    'Checklisten Schritt für Schritt, um die Dienste auszuprobieren, von denen die Prüfung spricht, im Azure-Portal, in Microsoft Fabric und in Power BI. Jede sagt dir, was du brauchst, was es kostet, wie du es günstig hältst und wie du danach alles löschst.',
  'learn.walk.cardMeta': 'Ziel {groups} · etwa {minutes} Min.',
  'learn.walk.needs': 'Du brauchst:',
  'learn.walk.cost': 'Kosten:',
  'learn.walk.stepsDone': '{done} von {total} Schritten erledigt',
  'learn.walk.back': '← Anleitungen',
  'learn.walk.checked':
    'Etwa {minutes} Minuten · Schritte, Angebote und Preise am {date} geprüft. Das Portal ändert sich oft, deshalb können Bezeichnungen leicht abweichen.',
  'learn.walk.youNeed': 'Du brauchst',
  'learn.walk.estimatedCost': 'Geschätzte Kosten',
  'learn.walk.stayCheap': 'Günstig bleiben',
  'learn.walk.checklist': 'Checkliste',
  'learn.walk.checklistCount': '({done} von {total})',
  'learn.walk.clear': 'Checkliste zurücksetzen',
  'learn.walk.sources': 'Quellen',
  'learn.walk.lessons': 'Lektionen',
  'learn.walk.lesson': 'Lektion {id}',

  'learn.error.title': 'Etwas ist schiefgelaufen',
  'learn.error.modified1':
    'Die Seite wurde von deinem Browser verändert, wahrscheinlich durch automatische Seitenübersetzung oder eine Erweiterung, und die App konnte nicht weiterlaufen.',
  'learn.error.modified2':
    'Schalte die Übersetzung für diese Website aus (in Chrome: das Übersetzen-Symbol in der Adressleiste, dann „Diese Website nie übersetzen“) oder pausiere die Erweiterung, und lade die Seite neu.',
  'learn.error.stale': 'Während diese Seite offen war, wurde eine neue Version der App veröffentlicht. Lade die Seite neu, um sie zu bekommen.',
  'learn.error.other':
    'Ein unerwarteter Fehler hat diese Seite angehalten. Meist hilft ein Neuladen. Dein Fortschritt ist in diesem Browser gespeichert und geht nicht verloren.',
  'learn.error.reload': 'Seite neu laden',
  'learn.error.home': 'Zur Startseite',
  'learn.error.details': 'Technische Details',
} as const satisfies Record<keyof typeof en, string>
