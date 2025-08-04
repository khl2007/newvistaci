'use client'

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Save, 
  AlertCircle, 
  CheckCircle,
  Search,
  Filter
} from 'lucide-react';
import type { Locale } from '@/i18n.config';
import type { TranslationCategory } from '@/lib/translation-manager';

interface TranslationEditorProps {
  categories: TranslationCategory[];
  locales: Locale[];
  currentLocale: Locale;
}

export function TranslationEditor({ categories, locales, currentLocale }: TranslationEditorProps) {
  const [selectedCategory, setSelectedCategory] = useState(categories[0]?.name || '');
  const [searchTerm, setSearchTerm] = useState('');
  const [translations, setTranslations] = useState<Record<string, Record<Locale, string>>>({});
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState<Record<string, boolean>>({});

  // Load translations for the selected category
  useEffect(() => {
    const loadTranslations = async () => {
      setLoading(true);
      try {
        const category = categories.find(cat => cat.name === selectedCategory);
        if (!category) return;

        const categoryTranslations: Record<string, Record<Locale, string>> = {};
        
        for (const key of category.keys) {
          categoryTranslations[key.key] = {} as Record<Locale, string>;
          for (const locale of locales) {
            // In a real implementation, you would load from the translation manager
            categoryTranslations[key.key][locale] = key.value?.[locale] || '';
          }
        }
        
        setTranslations(categoryTranslations);
      } catch (error) {
        console.error('Failed to load translations:', error);
      } finally {
        setLoading(false);
      }
    };

    if (selectedCategory) {
      loadTranslations();
    }
  }, [selectedCategory, categories, locales]);

  // Filter categories based on search term
  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    category.keys.some(key => 
      key.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
      key.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  // Handle translation update
  const handleTranslationChange = (key: string, locale: Locale, value: string) => {
    setTranslations(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [locale]: value
      }
    }));
    setSaved(prev => ({ ...prev, [key]: false }));
  };

  // Save translations
  const handleSave = async (key: string) => {
    setLoading(true);
    try {
      // In a real implementation, you would save to the translation manager
      console.log('Saving translation:', key, translations[key]);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setSaved(prev => ({ ...prev, [key]: true }));
      
      // Reset saved status after 2 seconds
      setTimeout(() => {
        setSaved(prev => ({ ...prev, [key]: false }));
      }, 2000);
    } catch (error) {
      console.error('Failed to save translation:', error);
    } finally {
      setLoading(false);
    }
  };

  // Save all translations in category
  const handleSaveAll = async () => {
    setLoading(true);
    try {
      const category = categories.find(cat => cat.name === selectedCategory);
      if (!category) return;

      for (const key of category.keys) {
        await handleSave(key.key);
      }
    } catch (error) {
      console.error('Failed to save all translations:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Filter */}
      <div className="flex gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search translations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <Button variant="outline" size="sm">
          <Filter className="w-4 h-4 mr-2" />
          Filter
        </Button>
      </div>

      {/* Category Tabs */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="grid w-full grid-cols-5">
          {filteredCategories.map(category => (
            <TabsTrigger key={category.name} value={category.name}>
              {category.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {filteredCategories.map(category => (
          <TabsContent key={category.name} value={category.name} className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">{category.name} Translations</h3>
                <p className="text-sm text-muted-foreground">
                  {category.keys.length} translation keys
                </p>
              </div>
              <Button onClick={handleSaveAll} disabled={loading}>
                <Save className="w-4 h-4 mr-2" />
                Save All
              </Button>
            </div>

            <div className="space-y-4">
              {category.keys.map(key => (
                <Card key={key.key}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-sm font-medium">{key.key}</CardTitle>
                        {key.description && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {key.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {saved[key.key] ? (
                          <Badge variant="default" className="text-xs">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Saved
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-xs">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Unsaved
                          </Badge>
                        )}
                        <Button
                          size="sm"
                          onClick={() => handleSave(key.key)}
                          disabled={loading}
                        >
                          <Save className="w-3 h-3 mr-1" />
                          Save
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {locales.map(locale => (
                        <div key={locale} className="space-y-2">
                          <Label htmlFor={`${key.key}-${locale}`} className="text-xs font-medium">
                            {locale.toUpperCase()}
                          </Label>
                          <Textarea
                            id={`${key.key}-${locale}`}
                            value={translations[key.key]?.[locale] || ''}
                            onChange={(e) => handleTranslationChange(key.key, locale, e.target.value)}
                            placeholder={`Enter ${locale} translation...`}
                            className="min-h-[80px] text-sm"
                          />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
} 