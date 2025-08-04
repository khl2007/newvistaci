
'use client';

import { useEffect, useState } from 'react';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { saveSettings } from './actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { MediaManager } from '@/components/admin/media-manager';
import { timezones } from '@/lib/timezones';
import { currencies } from '@/lib/currencies';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { i18n } from '@/i18n.config';

interface GeneralSettingsFormProps {
    siteName: Record<string, string>;
    siteSlogan: Record<string, string>;
    logoUrl: string;
    contactEmail: string;
    contactPhone: string;
    contactAddressEn: string;
    currency: string;
    timezone: string;
    concessionsEnabled: boolean;
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : 'Save Settings'}
    </Button>
  );
}

export function GeneralSettingsForm({ 
    siteName: initialSiteName,
    siteSlogan: initialSiteSlogan,
    logoUrl: initialLogoUrl,
    contactEmail,
    contactPhone,
    contactAddressEn,
    currency,
    timezone,
    concessionsEnabled
}: GeneralSettingsFormProps) {
  const [state, formAction] = useActionState(saveSettings, null);
  const { toast } = useToast();
  const [isMediaManagerOpen, setIsMediaManagerOpen] = useState(false);

  // State management
  const [siteName, setSiteName] = useState(initialSiteName || {});
  const [siteSlogan, setSiteSlogan] = useState(initialSiteSlogan || {});
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl || '');

  const handleSiteNameChange = (langCode: string, value: string) => {
    setSiteName(prev => ({ ...prev, [langCode]: value }));
  };

  const handleSloganChange = (langCode: string, value: string) => {
    setSiteSlogan(prev => ({ ...prev, [langCode]: value }));
  };

  useEffect(() => {
    if (state?.error) {
      toast({
        title: 'Error saving settings',
        description: state.error,
        variant: 'destructive',
      });
    } else if (state?.success) {
      toast({
        title: 'Settings saved successfully',
        description: 'Your changes have been applied.',
      });
    }
  }, [state, toast]);

  const handleSelectImage = (url: string) => {
    setLogoUrl(url);
    setIsMediaManagerOpen(false);
  };

  return (
    <>
      <form action={formAction}>
        <input type="hidden" name="logo_url" value={logoUrl} />
        <input type="hidden" name="site_name" value={JSON.stringify(siteName)} />
        <input type="hidden" name="site_slogan" value={JSON.stringify(siteSlogan)} />

        <Card>
          <CardHeader>
            <CardTitle>General Site Settings</CardTitle>
            <CardDescription>Manage the global settings for your website.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="space-y-2">
              <Label>Site Name</Label>
              <Tabs defaultValue={i18n.defaultLocale} className="w-full">
                <TabsList className="grid w-full" style={{gridTemplateColumns: `repeat(${i18n.locales.length}, 1fr)`}}>
                  {i18n.locales.map(locale => {
                    const langConfig = i18n.languages[locale as keyof typeof i18n.languages];
                    return (
                      <TabsTrigger key={`site-name-${locale}`} value={locale}>
                        {langConfig?.nativeName || locale}
                      </TabsTrigger>
                    );
                  })}
                </TabsList>
                {i18n.locales.map(locale => {
                  const langConfig = i18n.languages[locale as keyof typeof i18n.languages];
                  const isRTL = langConfig?.rtl || false;
                  
                  return (
                    <TabsContent key={`site-name-content-${locale}`} value={locale} className="mt-4">
                      <Input 
                        value={siteName[locale] || ''} 
                        onChange={e => handleSiteNameChange(locale, e.target.value)}
                        dir={isRTL ? 'rtl' : 'ltr'}
                        placeholder={`Enter site name in ${langConfig?.name || locale}`}
                      />
                    </TabsContent>
                  );
                })}
              </Tabs>
            </div>
            
            <div className="space-y-2">
              <Label>Site Slogan</Label>
              <Tabs defaultValue={i18n.defaultLocale} className="w-full">
                <TabsList className="grid w-full" style={{gridTemplateColumns: `repeat(${i18n.locales.length}, 1fr)`}}>
                  {i18n.locales.map(locale => {
                    const langConfig = i18n.languages[locale as keyof typeof i18n.languages];
                    return (
                      <TabsTrigger key={`site-slogan-${locale}`} value={locale}>
                        {langConfig?.nativeName || locale}
                      </TabsTrigger>
                    );
                  })}
                </TabsList>
                {i18n.locales.map(locale => {
                  const langConfig = i18n.languages[locale as keyof typeof i18n.languages];
                  const isRTL = langConfig?.rtl || false;
                  
                  return (
                    <TabsContent key={`site-slogan-content-${locale}`} value={locale} className="mt-4">
                      <Input 
                        value={siteSlogan[locale] || ''} 
                        onChange={e => handleSloganChange(locale, e.target.value)}
                        dir={isRTL ? 'rtl' : 'ltr'}
                        placeholder={`Enter site slogan in ${langConfig?.name || locale}`}
                      />
                    </TabsContent>
                  );
                })}
              </Tabs>
            </div>

            <div className="space-y-2">
              <Label htmlFor="logoUrlDisplay">Logo URL</Label>
              <div className="flex gap-2">
                <Input 
                  id="logoUrlDisplay" 
                  value={logoUrl} 
                  onChange={e => setLogoUrl(e.target.value)} 
                />
                <Button type="button" variant="outline" onClick={() => setIsMediaManagerOpen(true)}>
                  Browse
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contactEmail">Contact Email</Label>
                <Input id="contactEmail" name="contact_email" defaultValue={contactEmail} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactPhone">Contact Phone</Label>
                <Input id="contactPhone" name="contact_phone" defaultValue={contactPhone} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactAddressEn">Contact Address (English)</Label>
              <Input id="contactAddressEn" name="contact_address_en" defaultValue={contactAddressEn} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select name="currency" defaultValue={currency}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map(currency => (
                      <SelectItem key={currency.code} value={currency.code}>
                        {currency.code} - {currency.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Select name="timezone" defaultValue={timezone}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    {timezones.map(timezone => (
                      <SelectItem key={timezone} value={timezone}>
                        {timezone}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch 
                id="concessionsEnabled" 
                name="concessions_enabled" 
                defaultChecked={concessionsEnabled}
              />
              <Label htmlFor="concessionsEnabled">Enable Concessions (Food & Beverages)</Label>
            </div>
          </CardContent>
          <CardFooter className="border-t px-6 py-4">
            <SubmitButton />
          </CardFooter>
        </Card>
      </form>

      <MediaManager
        isOpen={isMediaManagerOpen}
        onClose={() => setIsMediaManagerOpen(false)}
        onSelectImage={handleSelectImage}
      />
    </>
  );
}
