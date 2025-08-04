
'use client';

import { useEffect } from 'react';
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
import { Loader2, Twitter, Instagram, Facebook } from 'lucide-react';

interface SocialLinksFormProps {
    twitterUrl: string;
    instagramUrl: string;
    facebookUrl: string;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : 'Save Changes'}
    </Button>
  );
}

export function SocialLinksForm({ twitterUrl, instagramUrl, facebookUrl }: SocialLinksFormProps) {
  const [state, formAction] = useActionState(saveSettings, null);
  const { toast } = useToast();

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


  return (
    <form action={formAction}>
      <Card>
        <CardHeader>
          <CardTitle>Social Media Links</CardTitle>
          <CardDescription>Manage links to your social media profiles that appear in the site footer.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="space-y-2">
            <Label htmlFor="social_twitter_url">Twitter URL</Label>
            <div className="flex items-center gap-2">
                <Twitter className="h-5 w-5 text-muted-foreground" />
                <Input id="social_twitter_url" name="social_twitter_url" defaultValue={twitterUrl} placeholder="https://twitter.com/yourprofile" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="social_instagram_url">Instagram URL</Label>
             <div className="flex items-center gap-2">
                <Instagram className="h-5 w-5 text-muted-foreground" />
                <Input id="social_instagram_url" name="social_instagram_url" defaultValue={instagramUrl} placeholder="https://instagram.com/yourprofile" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="social_facebook_url">Facebook URL</Label>
             <div className="flex items-center gap-2">
                <Facebook className="h-5 w-5 text-muted-foreground" />
                <Input id="social_facebook_url" name="social_facebook_url" defaultValue={facebookUrl} placeholder="https://facebook.com/yourprofile" />
            </div>
          </div>
        </CardContent>
        <CardFooter className='border-t px-6 py-4'>
            <SubmitButton />
        </CardFooter>
      </Card>
    </form>
  );
}
