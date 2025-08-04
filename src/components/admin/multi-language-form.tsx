'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { i18n } from '@/i18n.config';

interface MultiLanguageInputProps {
  label: string;
  value: Record<string, string>;
  onChange: (value: Record<string, string>) => void;
  placeholder?: string;
  multiline?: boolean;
  required?: boolean;
  className?: string;
}

export function MultiLanguageInput({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  required = false,
  className = ''
}: MultiLanguageInputProps) {
  const handleChange = (locale: string, newValue: string) => {
    onChange({ ...value, [locale]: newValue });
  };

  // Create a unique identifier based on the label
  const uniqueId = label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={`space-y-2 ${className}`}>
      <Label>{label}</Label>
      <Tabs defaultValue={i18n.defaultLocale} className="w-full">
        <TabsList className="grid w-full" style={{gridTemplateColumns: `repeat(${i18n.locales.length}, 1fr)`}}>
          {i18n.locales.map(locale => {
            const langConfig = i18n.languages[locale as keyof typeof i18n.languages];
            return (
              <TabsTrigger key={`${uniqueId}-trigger-${locale}`} value={locale}>
                {langConfig?.nativeName || locale}
              </TabsTrigger>
            );
          })}
        </TabsList>
        
        {i18n.locales.map(locale => {
          const langConfig = i18n.languages[locale as keyof typeof i18n.languages];
          const isRTL = langConfig?.rtl || false;
          const currentValue = value[locale] || '';
          
          return (
            <TabsContent key={`${uniqueId}-content-${locale}`} value={locale} className="mt-4">
              {multiline ? (
                <Textarea
                  value={currentValue}
                  onChange={e => handleChange(locale, e.target.value)}
                  dir={isRTL ? 'rtl' : 'ltr'}
                  placeholder={placeholder ? `${placeholder} (${langConfig?.name || locale})` : undefined}
                  required={required}
                  className="min-h-[80px]"
                />
              ) : (
                <Input
                  value={currentValue}
                  onChange={e => handleChange(locale, e.target.value)}
                  dir={isRTL ? 'rtl' : 'ltr'}
                  placeholder={placeholder ? `${placeholder} (${langConfig?.name || locale})` : undefined}
                  required={required}
                />
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}

interface MultiLanguageArrayInputProps {
  label: string;
  value: Record<string, string[]>;
  onChange: (value: Record<string, string[]>) => void;
  placeholder?: string;
  separator?: string;
  required?: boolean;
  className?: string;
}

export function MultiLanguageArrayInput({
  label,
  value,
  onChange,
  placeholder,
  separator = ',',
  required = false,
  className = ''
}: MultiLanguageArrayInputProps) {
  const handleChange = (locale: string, newValue: string) => {
    const arrayValue = newValue.split(separator).map(item => item.trim()).filter(Boolean);
    onChange({ ...value, [locale]: arrayValue });
  };

  const getDisplayValue = (locale: string) => {
    const array = value[locale] || [];
    return array.join(`${separator} `);
  };

  // Create a unique identifier based on the label
  const uniqueId = label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={`space-y-2 ${className}`}>
      <Label>{label}</Label>
      <Tabs defaultValue={i18n.defaultLocale} className="w-full">
        <TabsList className="grid w-full" style={{gridTemplateColumns: `repeat(${i18n.locales.length}, 1fr)`}}>
          {i18n.locales.map(locale => {
            const langConfig = i18n.languages[locale as keyof typeof i18n.languages];
            return (
              <TabsTrigger key={`${uniqueId}-trigger-${locale}`} value={locale}>
                {langConfig?.nativeName || locale}
              </TabsTrigger>
            );
          })}
        </TabsList>
        
        {i18n.locales.map(locale => {
          const langConfig = i18n.languages[locale as keyof typeof i18n.languages];
          const isRTL = langConfig?.rtl || false;
          const currentValue = getDisplayValue(locale);
          
          return (
            <TabsContent key={`${uniqueId}-content-${locale}`} value={locale} className="mt-4">
              <Input
                value={currentValue}
                onChange={e => handleChange(locale, e.target.value)}
                dir={isRTL ? 'rtl' : 'ltr'}
                placeholder={placeholder ? `${placeholder} (${langConfig?.name || locale})` : undefined}
                required={required}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Separate items with "{separator}"
              </p>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}

// Helper hook for managing multi-language form state
export function useMultiLanguageForm<T extends Record<string, any>>(initialData: T) {
  const [formData, setFormData] = useState<T>(initialData);

  const updateField = <K extends keyof T>(field: K, value: T[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateMultiLanguageField = (field: keyof T, locale: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: {
        ...(prev[field] as Record<string, string>),
        [locale]: value
      }
    }));
  };

  return {
    formData,
    setFormData,
    updateField,
    updateMultiLanguageField
  };
} 