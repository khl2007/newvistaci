import 'server-only'
import type { Locale } from '@/i18n.config'

const dictionaries = {
  en: () => import('@/dictionaries/en.json').then(module => module.default),
  ar: () => import('@/dictionaries/ar.json').then(module => module.default),
  de: () => import('@/dictionaries/de.json').then(module => module.default),
  fr: () => import('@/dictionaries/fr.json').then(module => module.default),
  es: () => import('@/dictionaries/es.json').then(module => module.default)
}

export const getDictionary = async (locale: Locale) => {
  try {
    return await dictionaries[locale]()
  } catch (error) {
    console.warn(`Failed to load dictionary for locale: ${locale}, falling back to English`)
    // Fallback to English if the requested locale fails to load
    return await dictionaries.en()
  }
}

// Helper function to get nested translation with fallback
export const getNestedTranslation = (obj: any, path: string, fallback?: string): string => {
  const keys = path.split('.')
  let result = obj
  
  for (const key of keys) {
    if (result && typeof result === 'object' && key in result) {
      result = result[key]
    } else {
      return fallback || path
    }
  }
  
  return typeof result === 'string' ? result : fallback || path
}
