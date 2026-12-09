// Fixed German for the boilerplate in question stems. Where an English text contains
// the English phrase, its German version must contain the German one, so every item
// asks the same way. The glossary's exam-phrase entries are the source for those it has;
// the rest are decided here (translation/de/decisions.jsonl, phrases-1).
// Runs in plain Node too, so it has no imports.

export const EXAM_PHRASES: { en: string; de: string }[] = [
  { en: 'Each correct answer presents part of the solution.', de: 'Jede richtige Antwort ist ein Teil der Lösung.' },
  { en: 'Each correct answer presents a part of the solution.', de: 'Jede richtige Antwort ist ein Teil der Lösung.' },
  { en: 'Each correct answer presents a complete solution.', de: 'Jede richtige Antwort ist eine vollständige Lösung.' },
  { en: '(Select TWO.)', de: '(Wähle ZWEI aus.)' },
  { en: '(Select THREE.)', de: '(Wähle DREI aus.)' },
  {
    en: 'For each of the following statements, select Yes if the statement is true. Otherwise, select No.',
    de: 'Wähle für jede der folgenden Aussagen „Ja“, wenn die Aussage zutrifft. Wähle andernfalls „Nein“.',
  },
  { en: 'Complete the sentence.', de: 'Vervollständige den Satz.' },
  { en: 'Complete the query.', de: 'Vervollständige die Abfrage.' },
  { en: 'Complete the T-SQL statements.', de: 'Vervollständige die T-SQL-Anweisungen.' },
  { en: 'Match each term to its meaning.', de: 'Ordne jedem Begriff seine Bedeutung zu.' },
  { en: 'Match each term to its description.', de: 'Ordne jedem Begriff seine Beschreibung zu.' },
  { en: 'Match each term to its definition.', de: 'Ordne jedem Begriff seine Definition zu.' },
]

/** Phrases an English text uses whose German is missing from `de`. */
export function missingPhrases(en: string, de: string): string[] {
  return EXAM_PHRASES.filter((p) => en.includes(p.en) && !de.includes(p.de)).map((p) => p.de)
}
