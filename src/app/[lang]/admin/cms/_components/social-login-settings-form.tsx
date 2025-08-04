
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
import { Loader2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';

interface SocialLoginSettingsFormProps {
    googleEnabled: boolean;
    googleClientId: string;
    googleClientSecret: string;
    facebookEnabled: boolean;
    facebookClientId: string;
    facebookClientSecret: string;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : 'Save Changes'}
    </Button>
  );
}

export function SocialLoginSettingsForm(props: SocialLoginSettingsFormProps) {
  const [state, formAction] = useActionState(saveSettings, null);
  const { toast } = useToast();

  useEffect(() => {
    if (state?.error) {
      toast({
        title: 'Error saving settings',
        description: state.error,
        variant: 'destructive',
      });
    } else if (state?.success) {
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
          <CardTitle>Social Login Settings</CardTitle>
          <CardDescription>Enable and configure third-party login providers for your website.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            {/* Google */}
            <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label htmlFor="social_google_enabled" className='text-lg'>Google Login</Label>
                        <CardDescription>
                           Allow users to sign in with their Google account.
                        </CardDescription>
                    </div>
                    <Switch
                        id="social_google_enabled"
                        name="social_google_enabled"
                        defaultChecked={props.googleEnabled}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="social_google_client_id">Google Client ID</Label>
                    <Input id="social_google_client_id" name="social_google_client_id" defaultValue={props.googleClientId} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="social_google_client_secret">Google Client Secret</Label>
                    <Input id="social_google_client_secret" name="social_google_client_secret" type="password" defaultValue={props.googleClientSecret} />
                </div>
            </div>

            <Separator />

            {/* Facebook */}
             <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label htmlFor="social_facebook_enabled" className='text-lg'>Facebook Login</Label>
                        <CardDescription>
                           Allow users to sign in with their Facebook account.
                        </CardDescription>
                    </div>
                    <Switch
                        id="social_facebook_enabled"
                        name="social_facebook_enabled"
                        defaultChecked={props.facebookEnabled}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="social_facebook_client_id">Facebook App ID</Label>
                    <Input id="social_facebook_client_id" name="social_facebook_client_id" defaultValue={props.facebookClientId} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="social_facebook_client_secret">Facebook App Secret</Label>
                    <Input id="social_facebook_client_secret" name="social_facebook_client_secret" type="password" defaultValue={props.facebookClientSecret} />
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
