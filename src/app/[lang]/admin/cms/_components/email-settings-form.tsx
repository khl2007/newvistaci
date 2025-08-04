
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

interface EmailSettingsFormProps {
    smtpHost: string;
    smtpPort: string;
    smtpUser: string;
    smtpPass: string;
    smtpFrom: string;
    emailVerificationEnabled: boolean;
    bookingConfirmationEmailEnabled: boolean;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : 'Save Changes'}
    </Button>
  );
}

export function EmailSettingsForm(props: EmailSettingsFormProps) {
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
          <CardTitle>Email Settings</CardTitle>
          <CardDescription>Configure email services for your application.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                    <Label htmlFor="email_verification_enabled">Enable Email Verification</Label>
                    <CardDescription>
                        Require users to verify their email address before they can log in.
                    </CardDescription>
                </div>
                <Switch
                    id="email_verification_enabled"
                    name="email_verification_enabled"
                    defaultChecked={props.emailVerificationEnabled}
                />
            </div>
             <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                    <Label htmlFor="booking_confirmation_email_enabled">Send Booking Confirmation Email</Label>
                    <CardDescription>
                       Send an email with the ticket QR code after a successful booking.
                    </CardDescription>
                </div>
                <Switch
                    id="booking_confirmation_email_enabled"
                    name="booking_confirmation_email_enabled"
                    defaultChecked={props.bookingConfirmationEmailEnabled}
                />
            </div>

            <Separator />
            
            <h3 className="text-lg font-medium">SMTP Server Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="smtp_host">SMTP Host</Label>
                <Input id="smtp_host" name="smtp_host" defaultValue={props.smtpHost} placeholder="e.g., smtp.example.com" />
              </div>
               <div className="space-y-2">
                <Label htmlFor="smtp_port">SMTP Port</Label>
                <Input id="smtp_port" name="smtp_port" type="number" defaultValue={props.smtpPort} placeholder="e.g., 587" />
              </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="smtp_user">SMTP Username</Label>
                <Input id="smtp_user" name="smtp_user" defaultValue={props.smtpUser} placeholder="e.g., user@example.com" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="smtp_pass">SMTP Password</Label>
                <Input id="smtp_pass" name="smtp_pass" type="password" defaultValue={props.smtpPass} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="smtp_from">From Address</Label>
                <Input id="smtp_from" name="smtp_from" defaultValue={props.smtpFrom} placeholder="e.g., Grand Cinemas <noreply@grandcinemas.com>" />
            </div>
        </CardContent>
        <CardFooter className='border-t px-6 py-4'>
            <SubmitButton />
        </CardFooter>
      </Card>
    </form>
  );
}
