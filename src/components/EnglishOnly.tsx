import { useT } from '../i18n/lang'

/** Small note on content shown in English while the app is in German. */
export function EnglishOnly() {
  const t = useT()
  return (
    <span className="ml-2 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-xs font-normal normal-case tracking-normal text-slate-700 ring-1 ring-slate-300">
      {t('content.englishOnly')}
    </span>
  )
}
