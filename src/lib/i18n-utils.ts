import { i18n, type Locale } from '@/i18n.config'
import { getDictionary } from './get-dictionary'

// Pluralization rules for different languages
const pluralRules: Record<string, (count: number) => number> = {
  en: (count) => count === 1 ? 0 : 1,
  ar: (count) => count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count % 100 >= 3 && count % 100 <= 10 ? 3 : 4,
  de: (count) => count === 1 ? 0 : 1,
  fr: (count) => count === 0 || count === 1 ? 0 : 1,
  es: (count) => count === 1 ? 0 : 1
}

// Number formatting options
const numberFormatters: Record<string, Intl.NumberFormat> = {
  en: new Intl.NumberFormat('en-US'),
  ar: new Intl.NumberFormat('ar-SA'),
  de: new Intl.NumberFormat('de-DE'),
  fr: new Intl.NumberFormat('fr-FR'),
  es: new Intl.NumberFormat('es-ES')
}

// Date formatting options
const dateFormatters: Record<string, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat('en-US'),
  ar: new Intl.DateTimeFormat('ar-SA'),
  de: new Intl.DateTimeFormat('de-DE'),
  fr: new Intl.DateTimeFormat('fr-FR'),
  es: new Intl.DateTimeFormat('es-ES')
}

// Currency formatting options
const currencyFormatters: Record<string, Intl.NumberFormat> = {
  en: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }),
  ar: new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR' }),
  de: new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }),
  fr: new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }),
  es: new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
}

export class I18nUtils {
  private locale: Locale
  private dictionary: any

  constructor(locale: Locale, dictionary: any) {
    this.locale = locale
    this.dictionary = dictionary
  }

  // Get translation with fallback
  t(key: string, fallback?: string): string {
    const keys = key.split('.')
    let result = this.dictionary
    
    for (const k of keys) {
      if (result && typeof result === 'object' && k in result) {
        result = result[k]
      } else {
        return fallback || key
      }
    }
    
    return typeof result === 'string' ? result : fallback || key
  }

  // Pluralization support
  tPlural(key: string, count: number, fallback?: string): string {
    const pluralRule = pluralRules[this.locale] || pluralRules.en
    const pluralIndex = pluralRule(count)
    
    const pluralKey = `${key}_${pluralIndex}`
    const result = this.t(pluralKey, fallback)
    
    if (result === pluralKey) {
      // Fallback to base key if plural form doesn't exist
      return this.t(key, fallback)
    }
    
    return result.replace('{count}', count.toString())
  }

  // Number formatting
  formatNumber(value: number): string {
    const formatter = numberFormatters[this.locale] || numberFormatters.en
    return formatter.format(value)
  }

  // Date formatting
  formatDate(date: Date, options?: Intl.DateTimeFormatOptions): string {
    const formatter = dateFormatters[this.locale] || dateFormatters.en
    return formatter.format(date)
  }

  // Currency formatting
  formatCurrency(amount: number, currency?: string): string {
    if (currency) {
      return new Intl.NumberFormat(this.getNumberFormatLocale(), {
        style: 'currency',
        currency
      }).format(amount)
    }
    
    const formatter = currencyFormatters[this.locale] || currencyFormatters.en
    return formatter.format(amount)
  }

  // Get number format locale
  private getNumberFormatLocale(): string {
    const localeMap: Record<Locale, string> = {
      en: 'en-US',
      ar: 'ar-SA',
      de: 'de-DE',
      fr: 'fr-FR',
      es: 'es-ES'
    }
    return localeMap[this.locale] || 'en-US'
  }

  // Interpolation support
  tInterpolate(key: string, params: Record<string, string | number>, fallback?: string): string {
    let translation = this.t(key, fallback)
    
    Object.entries(params).forEach(([param, value]) => {
      translation = translation.replace(new RegExp(`{${param}}`, 'g'), value.toString())
    })
    
    return translation
  }

  // Get language metadata
  getLanguageInfo(): { name: string; nativeName: string; rtl: boolean } {
    return i18n.languages[this.locale as keyof typeof i18n.languages] || {
      name: this.locale,
      nativeName: this.locale,
      rtl: false
    }
  }

  // Check if locale is RTL
  isRTL(): boolean {
    return this.getLanguageInfo().rtl
  }
}

// Factory function to create I18nUtils instance
export async function createI18nUtils(locale: Locale): Promise<I18nUtils> {
  const dictionary = await getDictionary(locale)
  return new I18nUtils(locale, dictionary)
}

// Utility functions for common operations
export function getSupportedLocales(): Locale[] {
  return i18n.locales
}

export function getDefaultLocale(): Locale {
  return i18n.defaultLocale
}

export function isValidLocale(locale: string): locale is Locale {
  return i18n.locales.includes(locale as Locale)
}

// SEO utilities
export function generateAlternateLinks(pathname: string, baseUrl: string): Array<{ lang: string; href: string }> {
  return i18n.locales.map(locale => ({
    lang: locale,
    href: `${baseUrl}/${locale}${pathname}`
  }))
} 