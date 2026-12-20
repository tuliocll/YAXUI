import { detectLang, getLang, setLang, LANGUAGES, type Lang } from '../i18n'

export type Theme = 'system' | 'light' | 'dark'
export interface Prefs {
  theme: Theme
  lang: Lang
}

const dark = window.matchMedia('(prefers-color-scheme: dark)')
let theme: Theme = 'system'

function paint() {
  const isDark = theme === 'dark' || (theme === 'system' && dark.matches)
  document.documentElement.classList.toggle('dark', isDark)
}
dark.addEventListener('change', paint)

export const getPrefs = (): Prefs => ({ theme, lang: getLang() })

export function applyPrefs(prefs: Prefs) {
  theme = prefs.theme
  paint()
  setLang(prefs.lang)
}

/** Reads saved prefs (tiny.store survives restarts) and applies them before the first render. */
export async function loadPrefs() {
  const saved = (await tiny.store.get('prefs').catch(() => null)) as Partial<Prefs> | null
  applyPrefs({
    theme: saved?.theme && ['system', 'light', 'dark'].includes(saved.theme) ? saved.theme : 'system',
    lang: saved?.lang && saved.lang in LANGUAGES ? saved.lang : detectLang(),
  })
}

export function savePrefs(prefs: Prefs) {
  applyPrefs(prefs)
  tiny.store.set('prefs', prefs).catch(() => { /* applied for this session anyway */ })
}
