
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

interface SmsSettingsFormProps {
    smsVerificationEnabled: boolean;
    twilioAccountSid: string;
    twilioAuthToken: string;
    twilioFromNumber: string;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : 'Save Changes'}
    </Button>
  );
}

export function SmsSettingsForm(props: SmsSettingsFormProps) {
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
          <CardTitle>SMS Settings (Twilio)</CardTitle>
          <CardDescription>Configure Twilio to send SMS for phone number verification.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                    <Label htmlFor="sms_verification_enabled">Enable Phone Verification</Label>
                    <CardDescription>
                        Require users to verify their phone number via SMS at registration.
                    </CardDescription>
                </div>
                <Switch
                    id="sms_verification_enabled"
                    name="sms_verification_enabled"
                    defaultChecked={props.smsVerificationEnabled}
                />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="sms_twilio_sid">Twilio Account SID</Label>
              <Input id="sms_twilio_sid" name="sms_twilio_sid" defaultValue={props.twilioAccountSid} />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="sms_twilio_token">Twilio Auth Token</Label>
              <Input id="sms_twilio_token" name="sms_twilio_token" type="password" defaultValue={props.twilioAuthToken} />
            </div>

             <div className="space-y-2">
              <Label htmlFor="sms_twilio_from">Twilio Phone Number (From)</Label>
              <Input id="sms_twilio_from" name="sms_twilio_from" defaultValue={props.twilioFromNumber} placeholder="e.g., +15017122661" />
            </div>
        </CardContent>
        <CardFooter className='border-t px-6 py-4'>
            <SubmitButton />
        </CardFooter>
      </Card>
    </form>
  );
}
