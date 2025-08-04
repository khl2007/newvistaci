import { db } from '@/lib/db'
import { settingsTable } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import type { Locale } from '@/i18n.config'

export interface TranslationKey {
  key: string
  value: Record<Locale, string>
  description?: string
  category?: string
}

export interface TranslationCategory {
  name: string
  keys: TranslationKey[]
}

export class TranslationManager {
  private static instance: TranslationManager
  private cache: Map<string, any> = new Map()

  static getInstance(): TranslationManager {
    if (!TranslationManager.instance) {
      TranslationManager.instance = new TranslationManager()
    }
    return TranslationManager.instance
  }

  // Get all translations for a specific locale
  async getTranslations(locale: Locale): Promise<Record<string, string>> {
    const cacheKey = `translations_${locale}`
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)
    }

    try {
      const setting = await db.query.settingsTable.findFirst({
        where: eq(settingsTable.key, `translations_${locale}`)
      })

      if (setting?.value) {
        const translations = JSON.parse(setting.value)
        this.cache.set(cacheKey, translations)
        return translations
      }

      return {}
    } catch (error) {
      console.error(`Failed to load translations for locale: ${locale}`, error)
      return {}
    }
  }

  // Update translations for a specific locale
  async updateTranslations(locale: Locale, translations: Record<string, string>): Promise<void> {
    try {
      await db.insert(settingsTable)
        .values({ key: `translations_${locale}`, value: JSON.stringify(translations) })
        .onConflictDoUpdate({
          target: settingsTable.key,
          set: { value: JSON.stringify(translations) }
        })

      // Update cache
      this.cache.set(`translations_${locale}`, translations)
    } catch (error) {
      console.error(`Failed to update translations for locale: ${locale}`, error)
      throw error
    }
  }

  // Get translation categories
  async getTranslationCategories(): Promise<TranslationCategory[]> {
    const categories: TranslationCategory[] = [
      {
        name: 'Header',
        keys: [
          { key: 'header.auth.login', category: 'Header', description: 'Login button text' },
          { key: 'header.auth.signUp', category: 'Header', description: 'Sign up button text' },
          { key: 'header.auth.logout', category: 'Header', description: 'Logout button text' },
          { key: 'header.nav.home', category: 'Header', description: 'Home navigation link' },
          { key: 'header.nav.experiences', category: 'Header', description: 'Experiences navigation link' },
          { key: 'header.nav.offers', category: 'Header', description: 'Offers navigation link' },
          { key: 'header.nav.about', category: 'Header', description: 'About navigation link' },
          { key: 'header.nav.contact', category: 'Header', description: 'Contact navigation link' }
        ]
      },
      {
        name: 'Hero',
        keys: [
          { key: 'hero.title', category: 'Hero', description: 'Main hero title' },
          { key: 'hero.subtitle', category: 'Hero', description: 'Hero subtitle' },
          { key: 'hero.tagline', category: 'Hero', description: 'Hero tagline' },
          { key: 'hero.availability', category: 'Hero', description: 'Availability message' },
          { key: 'hero.qrInstruction', category: 'Hero', description: 'QR code instruction' }
        ]
      },
      {
        name: 'Booking',
        keys: [
          { key: 'booking.timeRemaining', category: 'Booking', description: 'Time remaining text' },
          { key: 'booking.seatSelectionTitle', category: 'Booking', description: 'Seat selection title' },
          { key: 'booking.screen', category: 'Booking', description: 'Screen label' },
          { key: 'booking.orderSummary', category: 'Booking', description: 'Order summary title' },
          { key: 'booking.continue', category: 'Booking', description: 'Continue button text' }
        ]
      },
      {
        name: 'Checkout',
        keys: [
          { key: 'checkout.pageTitle', category: 'Checkout', description: 'Checkout page title' },
          { key: 'checkout.customerInfo.title', category: 'Checkout', description: 'Customer info section title' },
          { key: 'checkout.payment.title', category: 'Checkout', description: 'Payment section title' },
          { key: 'checkout.concessions.title', category: 'Checkout', description: 'Concessions section title' }
        ]
      },
      {
        name: 'Common',
        keys: [
          { key: 'common.loading', category: 'Common', description: 'Loading text' },
          { key: 'common.error', category: 'Common', description: 'Error text' },
          { key: 'common.success', category: 'Common', description: 'Success text' },
          { key: 'common.cancel', category: 'Common', description: 'Cancel button text' },
          { key: 'common.save', category: 'Common', description: 'Save button text' }
        ]
      }
    ]

    return categories
  }

  // Export translations for backup
  async exportTranslations(locale: Locale): Promise<string> {
    const translations = await this.getTranslations(locale)
    return JSON.stringify(translations, null, 2)
  }

  // Import translations from backup
  async importTranslations(locale: Locale, jsonData: string): Promise<void> {
    try {
      const translations = JSON.parse(jsonData)
      await this.updateTranslations(locale, translations)
    } catch (error) {
      console.error(`Failed to import translations for locale: ${locale}`, error)
      throw new Error('Invalid JSON format')
    }
  }

  // Get missing translations
  async getMissingTranslations(locale: Locale): Promise<string[]> {
    const allCategories = await this.getTranslationCategories()
    const currentTranslations = await this.getTranslations(locale)
    const missingKeys: string[] = []

    allCategories.forEach(category => {
      category.keys.forEach(key => {
        if (!currentTranslations[key.key]) {
          missingKeys.push(key.key)
        }
      })
    })

    return missingKeys
  }

  // Clear cache
  clearCache(): void {
    this.cache.clear()
  }
}

// Export singleton instance
export const translationManager = TranslationManager.getInstance() 