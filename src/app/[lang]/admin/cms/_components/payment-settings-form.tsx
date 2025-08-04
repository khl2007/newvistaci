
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';

interface PaymentSettingsFormProps {
    payOnArrivalEnabled: boolean;
    paypalEnabled: boolean;
    paypalClientId: string;
    paypalClientSecret: string;
    stripeEnabled: boolean;
    stripePublishableKey: string;
    stripeSecretKey: string;
    paytabsEnabled: boolean;
    paytabsProfileId: string;
    paytabsServerKey: string;
    paytabsRegion: string;
    lemonSqueezyEnabled: boolean;
    lemonSqueezyApiKey: string;
    lemonSqueezyStoreId: string;
    lemonSqueezyWebhookSecret: string;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : 'Save Changes'}
    </Button>
  );
}

export function PaymentSettingsForm(props: PaymentSettingsFormProps) {
  const [state, formAction] = useActionState(saveSettings, null);
  const { toast } = useToast();
  const [paytabsEnabled, setPaytabsEnabled] = useState(props.paytabsEnabled);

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
          <CardTitle>Payment Gateway Settings</CardTitle>
          <CardDescription>Configure the payment methods available at checkout.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">

            {/* Pay on Arrival */}
            <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                    <Label htmlFor="payment_arrival_enabled">Pay at Counter</Label>
                    <CardDescription>
                        Allow users to reserve seats and pay at the cinema.
                    </CardDescription>
                </div>
                <Switch
                    id="payment_arrival_enabled"
                    name="payment_arrival_enabled"
                    defaultChecked={props.payOnArrivalEnabled}
                />
            </div>
            
            <Separator />
            
            {/* PayPal */}
            <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label htmlFor="payment_paypal_enabled" className='text-lg'>PayPal</Label>
                        <CardDescription>
                           Accept payments through PayPal.
                        </CardDescription>
                    </div>
                    <Switch
                        id="payment_paypal_enabled"
                        name="payment_paypal_enabled"
                        defaultChecked={props.paypalEnabled}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="payment_paypal_client_id">PayPal Client ID</Label>
                    <Input id="payment_paypal_client_id" name="payment_paypal_client_id" defaultValue={props.paypalClientId} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="payment_paypal_client_secret">PayPal Client Secret</Label>
                    <Input id="payment_paypal_client_secret" name="payment_paypal_client_secret" type="password" defaultValue={props.paypalClientSecret} />
                </div>
            </div>

            <Separator />

            {/* Stripe */}
             <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label htmlFor="payment_stripe_enabled" className='text-lg'>Stripe</Label>
                        <CardDescription>
                           Accept credit card payments through Stripe.
                        </CardDescription>
                    </div>
                    <Switch
                        id="payment_stripe_enabled"
                        name="payment_stripe_enabled"
                        defaultChecked={props.stripeEnabled}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="payment_stripe_pk">Stripe Publishable Key</Label>
                    <Input id="payment_stripe_pk" name="payment_stripe_pk" defaultValue={props.stripePublishableKey} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="payment_stripe_sk">Stripe Secret Key</Label>
                    <Input id="payment_stripe_sk" name="payment_stripe_sk" type="password" defaultValue={props.stripeSecretKey} />
                </div>
            </div>
            
            <Separator />

            {/* PayTabs */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label htmlFor="payment_paytabs_enabled" className="text-lg">PayTabs</Label>
                        <CardDescription>
                            Accept payments through the PayTabs hosted payment page.
                        </CardDescription>
                    </div>
                    <Switch
                        id="payment_paytabs_enabled"
                        name="payment_paytabs_enabled"
                        checked={paytabsEnabled}
                        onCheckedChange={setPaytabsEnabled}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="payment_paytabs_profile_id">Profile ID</Label>
                    <Input id="payment_paytabs_profile_id" name="payment_paytabs_profile_id" defaultValue={props.paytabsProfileId} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="payment_paytabs_server_key">Server Key</Label>
                    <Input id="payment_paytabs_server_key" name="payment_paytabs_server_key" type="password" defaultValue={props.paytabsServerKey} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="payment_paytabs_region">Region</Label>
                    <Select name="payment_paytabs_region" defaultValue={props.paytabsRegion || 'GLOBAL'}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select PayTabs Region" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ARE">United Arab Emirates</SelectItem>
                            <SelectItem value="SAU">Saudi Arabia</SelectItem>
                            <SelectItem value="EGY">Egypt</SelectItem>
                            <SelectItem value="GLOBAL">Global</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            
            <Separator />

            {/* Lemon Squeezy */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label htmlFor="payment_lemonsqueezy_enabled" className="text-lg">Lemon Squeezy</Label>
                        <CardDescription>
                            Accept payments through Lemon Squeezy.
                        </CardDescription>
                    </div>
                    <Switch
                        id="payment_lemonsqueezy_enabled"
                        name="payment_lemonsqueezy_enabled"
                        defaultChecked={props.lemonSqueezyEnabled}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="payment_lemonsqueezy_api_key">API Key</Label>
                    <Input id="payment_lemonsqueezy_api_key" name="payment_lemonsqueezy_api_key" type="password" defaultValue={props.lemonSqueezyApiKey} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="payment_lemonsqueezy_store_id">Store ID</Label>
                    <Input id="payment_lemonsqueezy_store_id" name="payment_lemonsqueezy_store_id" defaultValue={props.lemonSqueezyStoreId} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="payment_lemonsqueezy_webhook_secret">Webhook Secret</Label>
                    <Input id="payment_lemonsqueezy_webhook_secret" name="payment_lemonsqueezy_webhook_secret" type="password" defaultValue={props.lemonSqueezyWebhookSecret} />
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
