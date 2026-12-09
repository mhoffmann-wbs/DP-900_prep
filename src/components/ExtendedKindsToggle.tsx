import type { UiKey } from '../i18n/ui'
import { useT } from '../i18n/lang'
import { setExtended, useProgress } from '../progress/store'

const COPY = {
  practice: {
    key: 'extendedInPractice',
    label: 'quiz.extended.practice',
  },
  mock: {
    key: 'extendedInMock',
    label: 'quiz.extended.mock',
  },
} as const satisfies Record<string, { key: string; label: UiKey }>

/**
 * The learner's choice to see the extended question kinds. Microsoft lists them
 * among its question types but doesn't say which ones DP-900 uses, so they are
 * on by default.
 */
export function ExtendedKindsToggle({ part }: { part: keyof typeof COPY }) {
  const t = useT()
  const progress = useProgress()
  const { key, label } = COPY[part]
  return (
    <label className="flex items-start gap-2 text-sm">
      <input type="checkbox" checked={progress[key]} onChange={(e) => setExtended(key, e.target.checked)} className="mt-1 accent-brand" />
      <span>
        {t(label)}
        <span className="block text-xs text-slate-500">
          {t('quiz.extended.note')}
        </span>
      </span>
    </label>
  )
}
