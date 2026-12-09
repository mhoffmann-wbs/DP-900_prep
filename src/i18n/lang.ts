import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { setLang, useProgress, type Lang } from '../progress/store'
import { UI, type UiKey } from './ui'

export type { Lang }

/** Fills {name} placeholders in a UI string. */
export function format(text: string, values: Record<string, string | number> = {}): string {
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in values ? String(values[name]) : whole))
}

export function translate(lang: Lang, key: UiKey, values?: Record<string, string | number>): string {
  return format(UI[lang][key], values)
}

export function useLang(): Lang {
  return useProgress().lang
}

/** t('key', { name: value }) in the learner's language. */
export function useT() {
  const lang = useLang()
  return (key: UiKey, values?: Record<string, string | number>) => translate(lang, key, values)
}

const isLang = (value: string | null): value is Lang => value === 'en' || value === 'de'

/**
 * Keeps the language in step with the URL and the document: `?lang=de` on any link
 * sets the stored language (so links can be shared), and <html lang> follows it.
 */
export function useLangSync() {
  const lang = useLang()
  const [params] = useSearchParams()
  const fromUrl = params.get('lang')
  useEffect(() => {
    if (isLang(fromUrl)) setLang(fromUrl)
  }, [fromUrl])
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
}
