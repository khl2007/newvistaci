import { LoginForm } from './login-form';
import Link from 'next/link';
import { getDictionary } from '@/lib/get-dictionary';
import type { Locale } from '@/i18n.config';
import Image from 'next/image';
import type { PageProps } from '@/types';
import { getCachedSettings } from '@/lib/settings';
import { getInitials } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';

export default async function LoginPage({ params }: PageProps) {
  const { lang } = await params;
  const [dictionary, settings] = await Promise.all([
    getDictionary(lang),
    getCachedSettings()
  ]);
  const t = dictionary.login;
  const logoUrl = settings['logo_url'];
  const siteName = JSON.parse(settings['site_name'] || '{}')[lang] || 'Grand Cinemas';
  const siteInitials = getInitials(siteName);
  const firstInitial = siteInitials.length > 0 ? siteInitials[0] : '';
  const secondInitial = siteInitials.length > 1 ? siteInitials.substring(1) : '';

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center p-4 bg-background">
       <Link href={`/${lang}`} passHref>
          <Button variant="ghost" className="absolute top-4 left-4">
              <ChevronLeft className="w-4 h-4" />
              <span>{dictionary.profile.bookingCard.backToHome}</span>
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
            <h1 className="text-3xl font-bold">{t.welcomeTitle}</h1>
        </div>
        <LoginForm dictionary={t}/>
        <div className="mt-4 text-center text-sm text-muted-foreground flex justify-between">
          <span>
            {t.noAccount}{' '}
            <Link href={`/${lang}/signup`} className="font-semibold text-primary hover:underline">
              {t.signUpLink}
            </Link>
          </span>
           <Link href={`/${lang}/forgot-password`} className="font-semibold text-primary hover:underline">
            {t.forgotPassword}
          </Link>
        </div>
      </div>
    </div>
  );
}
