import { useT } from '../i18n/lang'

/** One line listing the shortcuts a screen supports. Hidden on phones, which have no keyboard. */
export function ShortcutHint({ items }: { items: [keys: string, action: string][] }) {
  const t = useT()
  return (
    <p className="hidden text-xs text-slate-500 sm:block">
      {t('quiz.shortcut.keyboard')}{' '}
      {items.map(([keys, action], i) => (
        <span key={keys}>
          {i > 0 && ' · '}
          <kbd className="rounded border border-slate-300 px-1 font-mono">{keys}</kbd> {action}
        </span>
      ))}
    </p>
  )
}
