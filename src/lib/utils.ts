import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { getLang } from '../i18n'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatSize(bytes: number | null): string {
  if (bytes == null) return '—'
  const gb = new Intl.NumberFormat(getLang(), { maximumFractionDigits: 1, minimumFractionDigits: 1 })
  return `${gb.format(bytes / 1024 ** 3)}\u00a0GB`
}
