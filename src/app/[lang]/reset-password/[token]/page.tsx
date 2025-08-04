import { getDictionary } from '@/lib/get-dictionary';
import type { Locale } from '@/i18n.config';
import Image from 'next/image';
import type { PageProps } from '@/types';
import { getCachedSettings } from '@/lib/settings';
import { getInitials } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { ResetPasswordForm } from './reset-password-form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { validateResetToken } from './actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

type ResetPasswordPageParams = {
    token: string;
}

export default async function ResetPasswordPage({ params: paramsPromise }: PageProps<ResetPasswordPageParams>) {
  const { lang, token } = await paramsPromise;
  const [dictionary, settings] = await Promise.all([
    getDictionary(lang),
    getCachedSettings()
  ]);
  const t = dictionary.resetPassword;
  const tokenValidation = await validateResetToken(token);

  const logoUrl = settings['logo_url'];
  const siteName = JSON.parse(settings['site_name'] || '{}')[lang] || 'Grand Cinemas';
  const siteInitials = getInitials(siteName);
  const firstInitial = siteInitials.length > 0 ? siteInitials[0] : '';
  const secondInitial = siteInitials.length > 1 ? siteInitials.substring(1) : '';

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center p-4 bg-background">
      <Link href={`/${lang}/login`} passHref>
          <Button variant="ghost" className="absolute top-4 left-4">
              <ChevronLeft className="w-4 h-4" />
              <span>{t.backToLogin}</span>
          </Button>
      </Link>
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-8">
            {logoUrl ? (
                 <Image 
                    src={logoUrl}
                    width={150}
                    height={150}
                    alt={siteName}
                    className="mb-6 h-24 w-auto"
                />
            ) : (
                <div className="mb-6">
                    <h1 className="text-6xl font-bold tracking-tighter text-foreground">
                        <span className="text-primary text-7xl">{firstInitial}</span>{secondInitial}
                    </h1>
                </div>
            )}
        </div>
        <Card>
            <CardHeader>
                <CardTitle>{t.title}</CardTitle>
                <CardDescription>{t.description}</CardDescription>
            </CardHeader>
            <CardContent>
                {tokenValidation.isValid ? (
                    <ResetPasswordForm dictionary={t} token={token} />
                ) : (
                    <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>{t.errorTitle}</AlertTitle>
                        <AlertDescription>{tokenValidation.error}</AlertDescription>
                    </Alert>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
