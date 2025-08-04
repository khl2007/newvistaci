import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Download, 
  Upload, 
  Save, 
  AlertCircle, 
  CheckCircle,
  Globe,
  Languages
} from 'lucide-react';
import { translationManager } from '@/lib/translation-manager';
import { getSupportedLocales } from '@/lib/i18n-utils';
import type { PageProps } from '@/types';
import type { Locale } from '@/i18n.config';
import { TranslationEditor } from './_components/translation-editor';

export default async function TranslationsPage({ params: paramsPromise }: PageProps) {
  const { lang } = await paramsPromise;
  const locales = getSupportedLocales();
  
  // Get translation categories
  const categories = await translationManager.getTranslationCategories();
  
  // Get missing translations for each locale
  const missingTranslations = await Promise.all(
    locales.map(async (locale) => ({
      locale,
      missing: await translationManager.getMissingTranslations(locale)
    }))
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Translation Management</h1>
          <p className="text-muted-foreground">
            Manage translations for all supported languages
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export All
          </Button>
          <Button variant="outline" size="sm">
            <Upload className="w-4 h-4 mr-2" />
            Import
          </Button>
        </div>
      </div>

      {/* Translation Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            Translation Status
          </CardTitle>
          <CardDescription>
            Overview of translation completion for each language
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {missingTranslations.map(({ locale, missing }) => {
              const totalKeys = categories.reduce((sum, cat) => sum + cat.keys.length, 0);
              const completedKeys = totalKeys - missing.length;
              const completionPercentage = Math.round((completedKeys / totalKeys) * 100);
              
              return (
                <div key={locale} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium capitalize">{locale}</span>
                    <Badge variant={completionPercentage === 100 ? "default" : "secondary"}>
                      {completionPercentage}%
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {completedKeys} / {totalKeys} keys translated
                  </div>
                  {missing.length > 0 && (
                    <div className="mt-2 text-xs text-orange-600">
                      {missing.length} keys missing
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Translation Editor */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Languages className="w-5 h-5" />
            Translation Editor
          </CardTitle>
          <CardDescription>
            Edit translations for each language and category
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TranslationEditor 
            categories={categories}
            locales={locales}
            currentLocale={lang}
          />
        </CardContent>
      </Card>
    </div>
  );
} 