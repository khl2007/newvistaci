
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getSettings } from '../actions';
import { GeneralSettingsForm } from '../general-settings-form';
import { SocialLinksForm } from '../_components/social-links-form';
import { PaymentSettingsForm } from '../_components/payment-settings-form';
import type { PageProps } from '@/types';
import type { Locale } from '@/i18n.config';
import { LanguageSettings } from '../_components/language-settings';
import { EmailSettingsForm } from '../_components/email-settings-form';
import { SmsSettingsForm } from '../_components/sms-settings-form';
import { ThemeSettingsForm } from '../_components/theme-settings-form';
import { SocialLoginSettingsForm } from '../_components/social-login-settings-form';

export default async function CmsSettingsPage({ params: paramsPromise }: PageProps) {
  const { lang } = await paramsPromise;
  const settings = await getSettings();

  const getSetting = (key: string, isJson = false, isBoolean = false) => {
    const setting = settings.find(s => s.key === key);
    const value = setting?.value;

    if (isBoolean) {
        return value === 'true';
    }

    if (isJson && value) {
        try {
            return JSON.parse(value);
        } catch {
            return isJson ? {} : null;
        }
    }
    return value || (isJson ? {} : '');
  }
  
  const siteName = getSetting('site_name', true);
  const siteSlogan = getSetting('site_slogan', true);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Site Settings</h1>
      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="theme">Theme</TabsTrigger>
          <TabsTrigger value="social">Social Links</TabsTrigger>
          <TabsTrigger value="social_login">Social Login</TabsTrigger>
          <TabsTrigger value="payment">Payments</TabsTrigger>
          <TabsTrigger value="email">Email</TabsTrigger>
          <TabsTrigger value="sms">SMS</TabsTrigger>
          <TabsTrigger value="languages">Languages</TabsTrigger>
        </TabsList>
        <TabsContent value="general">
            <GeneralSettingsForm 
                siteName={siteName}
                siteSlogan={siteSlogan}
                logoUrl={getSetting('logo_url')}
                contactEmail={getSetting('contact_email')}
                contactPhone={getSetting('contact_phone')}
                contactAddressEn={getSetting('contact_address_en')}
                currency={getSetting('currency')}
                timezone={getSetting('timezone')}
                concessionsEnabled={getSetting('concessions_enabled', false, true)}
            />
        </TabsContent>
         <TabsContent value="theme">
            <ThemeSettingsForm
                primaryColor={getSetting('theme_primary')}
                secondaryColor={getSetting('theme_secondary')}
                accentColor={getSetting('theme_accent')}
                backgroundColor={getSetting('theme_background')}
                cardColor={getSetting('theme_card')}
                foregroundColor={getSetting('theme_foreground')}
                primaryForegroundColor={getSetting('theme_primary_foreground')}
                secondaryForegroundColor={getSetting('theme_secondary_foreground')}
            />
        </TabsContent>
        <TabsContent value="social">
             <SocialLinksForm
                twitterUrl={getSetting('social_twitter_url')}
                instagramUrl={getSetting('social_instagram_url')}
                facebookUrl={getSetting('social_facebook_url')}
            />
        </TabsContent>
        <TabsContent value="social_login">
            <SocialLoginSettingsForm
                googleEnabled={getSetting('social_google_enabled', false, true)}
                googleClientId={getSetting('social_google_client_id')}
                googleClientSecret={getSetting('social_google_client_secret')}
            />
        </TabsContent>
        <TabsContent value="payment">
            <PaymentSettingsForm
                stripeEnabled={getSetting('stripe_enabled', false, true)}
                stripePublishableKey={getSetting('stripe_publishable_key')}
                stripeSecretKey={getSetting('stripe_secret_key')}
                paypalEnabled={getSetting('paypal_enabled', false, true)}
                paypalClientId={getSetting('paypal_client_id')}
                paypalClientSecret={getSetting('paypal_client_secret')}
                paytabsEnabled={getSetting('paytabs_enabled', false, true)}
                paytabsProfileId={getSetting('paytabs_profile_id')}
                paytabsServerKey={getSetting('paytabs_server_key')}
                lemonsqueezyEnabled={getSetting('lemonsqueezy_enabled', false, true)}
                lemonsqueezyApiKey={getSetting('lemonsqueezy_api_key')}
            />
        </TabsContent>
        <TabsContent value="email">
            <EmailSettingsForm
                smtpHost={getSetting('smtp_host')}
                smtpPort={getSetting('smtp_port')}
                smtpUser={getSetting('smtp_user')}
                smtpPass={getSetting('smtp_pass')}
                emailFrom={getSetting('email_from')}
            />
        </TabsContent>
        <TabsContent value="sms">
            <SmsSettingsForm
                smsVerificationEnabled={getSetting('sms_verification_enabled', false, true)}
                twilioAccountSid={getSetting('sms_twilio_sid')}
                twilioAuthToken={getSetting('sms_twilio_token')}
                twilioFromNumber={getSetting('sms_twilio_from')}
            />
        </TabsContent>
         <TabsContent value="languages">
            <LanguageSettings initialLanguages={getSetting('languages', true)} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
