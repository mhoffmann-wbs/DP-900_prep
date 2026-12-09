import { EnglishOnly } from '../components/EnglishOnly'
import { Inline } from '../components/Inline'
import { CARDS } from '../content/flashcards'
import { useEnglishOnly, useLocalize } from '../i18n/content'
import { useT } from '../i18n/lang'
import type { StudyCard } from './decks'

/** Text with `backtick` code spans; blank lines separate paragraphs. */
export function CardText({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/\n\s*\n/)
        .filter((p) => p.trim())
        .map((p, i) => (
          <p key={i} className="whitespace-pre-line">
            <Inline text={p.trim()} />
          </p>
        ))}
    </>
  )
}

const BUILT_IN = new Map(CARDS.map((c) => [c.id, c]))

/** The question side, plus the answer once `revealed`. */
export function CardFace({ card: study, revealed }: { card: StudyCard; revealed: boolean }) {
  const t = useT()
  // Built-in cards can have a German overlay; own cards are the learner's text and stay as written.
  const loc = useLocalize('flashcards')
  const raw = BUILT_IN.get(study.id)
  const card = raw ? loc(raw) : study
  const englishOnly = useEnglishOnly(card) && raw !== undefined
  const front = study.serviceName ? t('cards.serviceFront', { name: study.serviceName }) : card.front
  return (
    <div className="space-y-4" lang={englishOnly ? 'en' : undefined}>
      {englishOnly && (
        <p lang="de">
          <EnglishOnly />
        </p>
      )}
      <div className="space-y-2 text-lg">
        <CardText text={front} />
      </div>
      {revealed && (
        <section aria-label={t('cards.answer')} className="space-y-2 border-t border-slate-200 pt-4">
          <CardText text={card.back} />
        </section>
      )}
    </div>
  )
}
