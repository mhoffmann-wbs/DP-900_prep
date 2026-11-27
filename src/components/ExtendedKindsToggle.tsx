import { setExtended, useProgress } from '../progress/store'

const COPY = {
  practice: {
    key: 'extendedInPractice',
    label: 'Include drag-and-drop, build-list and case-study questions in practice',
  },
  mock: {
    key: 'extendedInMock',
    label: 'Include drag-and-drop, build-list and case-study questions in the mock exam',
  },
} as const

/**
 * The learner's choice to see the extended question kinds. Microsoft lists them
 * among its question types but doesn't say which ones DP-900 uses, so they are
 * on by default.
 */
export function ExtendedKindsToggle({ part }: { part: keyof typeof COPY }) {
  const progress = useProgress()
  const { key, label } = COPY[part]
  return (
    <label className="flex items-start gap-2 text-sm">
      <input type="checkbox" checked={progress[key]} onChange={(e) => setExtended(key, e.target.checked)} className="mt-1 accent-brand" />
      <span>
        {label}
        <span className="block text-xs text-slate-500">
          Microsoft lists these among its question types but doesn't say which ones DP-900 uses. Drag and drop earns a point per
          correct match, a build list is all or nothing, and each case-study question counts separately.
        </span>
      </span>
    </label>
  )
}
