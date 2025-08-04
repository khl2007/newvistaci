
'use client';

import { useEffect, useState } from 'react';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { saveSettings } from '../actions';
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
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { MediaManager } from '@/components/admin/media-manager';

interface GeneralSettingsFormProps {
    siteNameEn: string;
    siteNameAr: string;
    logoUrl: string;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : 'Save Changes'}
    </Button>
  );
}

export function GeneralSettingsForm({ siteNameEn, siteNameAr, logoUrl: initialLogoUrl }: GeneralSettingsFormProps) {
  const [state, formAction] = useActionState(saveSettings, null);
  const { toast } = useToast();
  const [isMediaManagerOpen, setIsMediaManagerOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl);

  useEffect(() => {
    if (state?.error) {
      toast({
        title: 'Error saving settings',
        description: state.error,
        variant: 'destructive',
      });
    } else if (state === null) {
        // Initial state, do nothing
    } else {
      toast({
        title: 'Settings Saved',
        description: 'Your changes have been saved successfully.',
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
        {/* Hidden input to send the correct value to the server action */}
        <input type="hidden" name="logo_url" value={logoUrl} />

        <Card>
          <CardHeader>
            <CardTitle>General Site Settings</CardTitle>
            <CardDescription>Manage the global settings for your website.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="space-y-2">
              <Label htmlFor="site_name_en">Site Name (English)</Label>
              <Input id="site_name_en" name="site_name_en" defaultValue={siteNameEn} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="site_name_ar">Site Name (Arabic)</Label>
              <Input id="site_name_ar" name="site_name_ar" defaultValue={siteNameAr} dir="rtl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="logo_url_display">Logo URL</Label>
               <div className="flex gap-2">
                <Input id="logo_url_display" name="logo_url_display" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="e.g., /uploads/logo.png" />
                <Button type="button" variant="outline" onClick={() => setIsMediaManagerOpen(true)}>Browse</Button>
              </div>
            </div>
          </CardContent>
          <CardFooter className='border-t px-6 py-4'>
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
