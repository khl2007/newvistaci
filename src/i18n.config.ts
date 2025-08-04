export const i18n = {
  defaultLocale: 'en' as const,
  locales: ['en', 'ar', 'de', 'fr', 'es'] as const,
  // Language metadata for better management
  languages: {
    en: { name: 'English', nativeName: 'English', rtl: false },
    ar: { name: 'Arabic', nativeName: 'العربية', rtl: true },
    de: { name: 'German', nativeName: 'Deutsch', rtl: false },
    fr: { name: 'French', nativeName: 'Français', rtl: false },
    es: { name: 'Spanish', nativeName: 'Español', rtl: false }
  }
} as const

export type Locale = (typeof i18n)['locales'][number]
export type LanguageConfig = typeof i18n.languages[Locale]
