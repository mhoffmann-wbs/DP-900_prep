import { Fragment, createElement, useEffect, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { setLang, useProgress, type Lang } from '../progress/store'
import { UI, type UiKey } from './ui'

export type { Lang }

/** Fills {name} placeholders in a UI string. */
export function format(text: string, values: Record<string, string | number> = {}): string {
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in values ? String(values[name]) : whole))
}

/** Numbers in prose: 1,000 in English, 1.000 in German. Database values are never passed through this. */
export function formatNumber(lang: Lang, value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-US', options).format(value)
}

export function translate(lang: Lang, key: UiKey, values?: Record<string, string | number>): string {
  return format(UI[lang][key], values)
}

/**
 * Like format(), but values may be React nodes, so a link can sit inside a translated sentence:
 * interpolate(t('learn.intro'), { glossary: <Link to="/glossary">{t('nav.glossary')}</Link> }).
 * Keeps the whole sentence in one string, so German can move the link to where it belongs.
 */
export function interpolate(text: string, values: Record<string, ReactNode>): ReactNode {
  const parts = text.split(/\{(\w+)\}/)
  return parts.map((part, i) => (i % 2 === 0 ? part : createElement(Fragment, { key: i }, part in values ? values[part] : `{${part}}`)))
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
