import { useState } from 'react'
import { useT } from '../i18n/lang'
import { ITEMS } from '../content/bank'
import { useLang } from '../i18n/lang'
import { useLocalize } from '../i18n/content'
import type { Item } from '../content/schema'
import { recordAnswer } from '../progress/store'
import { freshResponse } from '../quiz/answer'
import { grade, isAnswered } from '../quiz/grade'
import { ItemView } from '../quiz/ItemView'

/** "Now you try": bank items under a simulator, each checked and recorded like a practice answer. */
export function TryItems({ itemIds }: { itemIds: readonly string[] }) {
  const t = useT()
  const lang = useLang()
  const loc = useLocalize('questions')
  const items = itemIds.map((id) => ITEMS.find((i) => i.id === id)).filter((i): i is Item => i !== undefined).map((i) => loc(i))
  return (
    <section className="space-y-6">
      <h2 className="text-xl font-semibold">{t('sql.try.title')}</h2>
      <ol className="space-y-8">
        {items.map((item, n) => (
          <li key={`${item.id}|${lang}`} aria-label={t('sql.try.question', { n: n + 1, total: items.length })} className="rounded-lg border border-slate-200 bg-white p-4">
            <TryItem item={item} />
          </li>
        ))}
      </ol>
    </section>
  )
}

function TryItem({ item }: { item: Item }) {
  const t = useT()
  const [response, setResponse] = useState(() => freshResponse(item))
  const [revealed, setRevealed] = useState(false)
  const correct = revealed && grade(item, response)

  function check() {
    recordAnswer(item.id, grade(item, response))
    setRevealed(true)
  }

  return (
    <div className="space-y-4">
      <ItemView item={item} response={response} onChange={setResponse} revealed={revealed} />
      {revealed ? (
        <p role="status" className={`font-semibold ${correct ? 'text-green-600' : 'text-red-700'}`}>
          {correct ? t('sql.try.correct') : t('sql.try.wrong')}
        </p>
      ) : (
        <button onClick={check} disabled={!isAnswered(item, response)} className="rounded bg-brand px-4 py-2 font-medium text-chalk disabled:opacity-40">
          {t('sql.try.check')}
        </button>
      )}
    </div>
  )
}
