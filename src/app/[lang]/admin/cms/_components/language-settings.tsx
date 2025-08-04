
'use client';

import { useState, useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';
import { saveSettings } from '../actions';

interface Language {
  code: string;
  name: string;
}

interface LanguageSettingsProps {
  initialLanguages: Language[];
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : 'Save Language Settings'}
    </Button>
  );
}

export function LanguageSettings({ initialLanguages }: LanguageSettingsProps) {
  const [state, formAction] = useActionState(saveSettings, null);
  const [languages, setLanguages] = useState<Language[]>(initialLanguages.length > 0 ? initialLanguages : [{ code: 'en', name: 'English' }, { code: 'ar', name: 'Arabic' }]);
  const { toast } = useToast();

  useEffect(() => {
    if (state?.error) {
      toast({ title: 'Error', description: state.error, variant: 'destructive' });
    } else if (state?.success) {
      toast({ title: 'Success', description: 'Language settings saved successfully.' });
    }
  }, [state, toast]);

  const handleAddLanguage = () => {
    setLanguages([...languages, { code: '', name: '' }]);
  };

  const handleRemoveLanguage = (index: number) => {
    if (languages.length > 1) {
      setLanguages(languages.filter((_, i) => i !== index));
    } else {
      toast({ title: 'Cannot Remove', description: 'You must have at least one language.', variant: 'destructive' });
    }
  };

  const handleLanguageChange = (index: number, field: 'code' | 'name', value: string) => {
    const newLanguages = [...languages];
    newLanguages[index][field] = value;
    setLanguages(newLanguages);
  };

  return (
    <form action={formAction}>
      <input type="hidden" name="languages" value={JSON.stringify(languages)} />
      <Card>
        <CardHeader>
          <CardTitle>Language Settings</CardTitle>
          <CardDescription>
            Manage the languages available for content on your site. The first language is the default.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {languages.map((lang, index) => (
            <div key={index} className="flex items-end gap-4 p-4 border rounded-md">
              <div className="flex-1 space-y-2">
                <Label htmlFor={`lang-code-${index}`}>Code (e.g., en, ar)</Label>
                <Input
                  id={`lang-code-${index}`}
                  value={lang.code}
                  onChange={(e) => handleLanguageChange(index, 'code', e.target.value)}
                  placeholder="en"
                  required
                />
              </div>
              <div className="flex-1 space-y-2">
                <Label htmlFor={`lang-name-${index}`}>Name (e.g., English)</Label>
                <Input
                  id={`lang-name-${index}`}
                  value={lang.name}
                  onChange={(e) => handleLanguageChange(index, 'name', e.target.value)}
                  placeholder="English"
                  required
                />
              </div>
              <Button
                type="button"
                variant="destructive"
                size="icon"
                onClick={() => handleRemoveLanguage(index)}
                disabled={languages.length <= 1}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={handleAddLanguage}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Language
          </Button>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <SubmitButton />
        </CardFooter>
      </Card>
    </form>
  );
}
