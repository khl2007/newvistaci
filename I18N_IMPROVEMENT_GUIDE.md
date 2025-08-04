# Internationalization (i18n) Improvement Guide

## Overview

This document outlines the comprehensive improvements made to the cinema booking application's internationalization system, particularly focusing on the admin panel and multi-language content management.

## 🎯 Key Improvements Made

### 1. **Enhanced Language Configuration**
- **Before**: Hardcoded language arrays in each component
- **After**: Centralized configuration with metadata

```typescript
// src/i18n.config.ts
export const i18n = {
  defaultLocale: 'en' as const,
  locales: ['en', 'ar', 'de', 'fr', 'es'] as const,
  languages: {
    en: { name: 'English', nativeName: 'English', rtl: false },
    ar: { name: 'Arabic', nativeName: 'العربية', rtl: true },
    de: { name: 'German', nativeName: 'Deutsch', rtl: false },
    fr: { name: 'French', nativeName: 'Français', rtl: false },
    es: { name: 'Spanish', nativeName: 'Español', rtl: false }
  }
}
```

### 2. **Reusable Multi-Language Components**
Created reusable components for consistent multi-language input handling:

#### `MultiLanguageInput`
```typescript
<MultiLanguageInput
  label="Title"
  value={title}
  onChange={setTitle}
  placeholder="Enter movie title"
  required
/>
```

#### `MultiLanguageArrayInput`
```typescript
<MultiLanguageArrayInput
  label="Actors"
  value={actors}
  onChange={setActors}
  placeholder="Enter actor names"
  separator=","
/>
```

### 3. **Advanced i18n Utilities**
Enhanced utilities with pluralization, formatting, and interpolation:

```typescript
// Number formatting
const formatted = i18nUtils.formatNumber(1234.56); // "1,234.56"

// Date formatting
const formattedDate = i18nUtils.formatDate(new Date()); // Locale-specific

// Currency formatting
const price = i18nUtils.formatCurrency(99.99); // "$99.99" or "99.99 SAR"

// Interpolation
const message = i18nUtils.tInterpolate('welcome.user', { name: 'John' });
```

### 4. **Translation Management System**
Complete admin interface for managing translations:

- **Translation Editor**: Real-time editing of translations
- **Translation Status**: Overview of completion percentages
- **Import/Export**: Backup and restore functionality
- **Missing Translations**: Automatic detection of untranslated keys

## 🔧 Admin Panel Updates

### Movie Management
**Before**: Only English and Arabic support
```typescript
<Tabs defaultValue="en" className="w-full">
  <TabsList className="grid w-full grid-cols-2">
    <TabsTrigger value="en">English</TabsTrigger>
    <TabsTrigger value="ar">Arabic</TabsTrigger>
  </TabsList>
</Tabs>
```

**After**: All configured languages with native names
```typescript
<MultiLanguageInput
  label="Title"
  value={title}
  onChange={setTitle}
  placeholder="Enter movie title"
  required
/>
```

### Slider Management
Updated to support all languages with proper RTL handling and native language names.

### Site Settings
General settings form now supports multi-language site names and slogans across all configured languages.

## 📝 How to Add a New Language

### Step 1: Update Configuration
Add the new language to `src/i18n.config.ts`:

```typescript
export const i18n = {
  defaultLocale: 'en' as const,
  locales: ['en', 'ar', 'de', 'fr', 'es', 'it'] as const, // Add 'it'
  languages: {
    // ... existing languages
    it: { name: 'Italian', nativeName: 'Italiano', rtl: false }
  }
}
```

### Step 2: Create Dictionary
Create `src/dictionaries/it.json`:

```json
{
  "header": {
    "auth": {
      "login": "Accedi",
      "signUp": "Registrati",
      "logout": "Esci"
    }
  }
  // ... rest of translations
}
```

### Step 3: Update Dictionary Loader
Add to `src/lib/get-dictionary.ts`:

```typescript
const dictionaries = {
  // ... existing dictionaries
  it: () => import('@/dictionaries/it.json').then(module => module.default)
}
```

### Step 4: Update Utilities
Add to formatting utilities in `src/lib/i18n-utils.ts`:

```typescript
const numberFormatters: Record<string, Intl.NumberFormat> = {
  // ... existing formatters
  it: new Intl.NumberFormat('it-IT')
}
```

## 🎨 Using Multi-Language Components

### Basic Usage
```typescript
import { MultiLanguageInput, MultiLanguageArrayInput } from '@/components/admin/multi-language-form';

function MyForm() {
  const [title, setTitle] = useState({});
  const [actors, setActors] = useState({});

  return (
    <form>
      <MultiLanguageInput
        label="Movie Title"
        value={title}
        onChange={setTitle}
        placeholder="Enter title"
        required
      />
      
      <MultiLanguageArrayInput
        label="Cast"
        value={actors}
        onChange={setActors}
        placeholder="Actor names"
        separator=","
      />
    </form>
  );
}
```

### Advanced Usage with Custom Hook
```typescript
import { useMultiLanguageForm } from '@/components/admin/multi-language-form';

function AdvancedForm() {
  const { formData, updateField, updateMultiLanguageField } = useMultiLanguageForm({
    title: {},
    description: {},
    genre: {}
  });

  return (
    <form>
      <MultiLanguageInput
        label="Title"
        value={formData.title}
        onChange={(value) => updateField('title', value)}
      />
    </form>
  );
}
```

## 🔍 Translation Management

### Accessing Translation Manager
Navigate to Admin → CMS → Translations

### Features Available:
1. **Translation Status Overview**: See completion percentages for each language
2. **Category-based Editing**: Organize translations by sections (Header, Hero, Booking, etc.)
3. **Real-time Editing**: Edit translations with immediate preview
4. **Search & Filter**: Find specific translation keys quickly
5. **Import/Export**: Backup and restore translation data
6. **Missing Translations**: Automatic detection of untranslated content

### Adding New Translation Keys
1. Add the key to the appropriate category in `src/lib/translation-manager.ts`
2. Provide translations for all supported languages
3. The key will automatically appear in the translation editor

## 🚀 Best Practices

### 1. **Consistent Key Naming**
Use dot notation for hierarchical organization:
```typescript
// Good
"booking.seatSelection.title"
"movie.details.cast"

// Avoid
"booking_seat_selection_title"
"movieDetailsCast"
```

### 2. **RTL Language Support**
Always check for RTL languages and apply appropriate styling:
```typescript
const isRTL = langConfig?.rtl || false;
<Input dir={isRTL ? 'rtl' : 'ltr'} />
```

### 3. **Fallback Handling**
Always provide fallbacks for missing translations:
```typescript
const title = movie.title[locale] || movie.title['en'] || 'Untitled';
```

### 4. **Performance Optimization**
Use the translation manager's caching system:
```typescript
const translations = await translationManager.getTranslations(locale);
```

## 🐛 Troubleshooting

### Common Issues

1. **Translation Not Loading**
   - Check if the locale is added to `i18n.config.ts`
   - Verify the dictionary file exists
   - Check the dictionary loader includes the new locale

2. **RTL Layout Issues**
   - Ensure `dir` attribute is set correctly
   - Check CSS for RTL-specific styling
   - Test with Arabic content

3. **Missing Translations**
   - Use the translation manager to identify missing keys
   - Check the console for fallback warnings
   - Verify all required translations are provided

### Debug Tools
```typescript
// Check supported locales
import { getSupportedLocales } from '@/lib/i18n-utils';
console.log(getSupportedLocales());

// Validate locale
import { isValidLocale } from '@/lib/i18n-utils';
console.log(isValidLocale('fr')); // true
```

## 📊 Migration Guide

### From Old System to New System

1. **Update Component Imports**
   ```typescript
   // Old
   import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
   
   // New
   import { MultiLanguageInput } from '@/components/admin/multi-language-form';
   ```

2. **Replace Hardcoded Language Arrays**
   ```typescript
   // Old
   const languages = [{ code: 'en', name: 'English' }, { code: 'ar', name: 'Arabic' }];
   
   // New
   import { i18n } from '@/i18n.config';
   const locales = i18n.locales;
   ```

3. **Update Form Handling**
   ```typescript
   // Old
   const handleTextChange = (langCode: string, field: string, value: string) => {
     setFormData(prev => ({ ...prev, [field]: { ...prev[field], [langCode]: value } }));
   };
   
   // New
   <MultiLanguageInput
     value={formData.title}
     onChange={(value) => setFormData(prev => ({ ...prev, title: value }))}
   />
   ```

## 🎉 Benefits Achieved

1. **Scalability**: Easy to add new languages without code changes
2. **Consistency**: Uniform multi-language input across all admin forms
3. **Maintainability**: Centralized configuration and reusable components
4. **User Experience**: Native language names and proper RTL support
5. **Developer Experience**: Simplified form handling and better tooling
6. **Translation Management**: Complete admin interface for managing translations

## 🔮 Future Enhancements

1. **Auto-translation**: Integration with translation APIs
2. **Translation Memory**: Reuse existing translations
3. **Context-aware Translations**: Different translations based on context
4. **Translation Analytics**: Track translation usage and completion
5. **Bulk Operations**: Import/export multiple languages at once
6. **Translation Workflow**: Approval process for translations

---

This comprehensive i18n system provides a solid foundation for multi-language content management while maintaining excellent developer and user experience. 