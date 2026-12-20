import { useSyncExternalStore } from 'react'
import en from './en'
import ptBR from './pt-BR'
import es from './es'

export type Key = keyof typeof en
export type Translation = Record<Key, string>

// To add a language: copy en.ts, translate the values, and add one line here.
export const LANGUAGES = {
  en: { label: 'English', strings: en },
  'pt-BR': { label: 'Português (Brasil)', strings: ptBR },
  es: { label: 'Español', strings: es },
} satisfies Record<string, { label: string; strings: Translation }>

export type Lang = keyof typeof LANGUAGES

export function detectLang(): Lang {
  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = tag.toLowerCase().split('-')[0]
    if (base === 'pt') return 'pt-BR'
    if (base === 'es') return 'es'
    if (base === 'en') return 'en'
  }
  return 'en'
}

let lang: Lang = detectLang()
const listeners = new Set<() => void>()

export const getLang = () => lang

export function setLang(next: Lang) {
  lang = next
  document.documentElement.lang = next
  listeners.forEach((fn) => fn())
}

/** Plain function for code outside React (native dialogs, the update prompt). */
export function t(key: Key, vars: Record<string, string | number> = {}): string {
  const strings: Translation = LANGUAGES[lang].strings
  const pluralKey = `${key}_one` as Key
  const text = vars.count === 1 && pluralKey in strings ? strings[pluralKey] : strings[key]
  return text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m))
}

/** Re-renders the component when the language changes. */
export function useT() {
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    getLang,
  )
  return t
}
