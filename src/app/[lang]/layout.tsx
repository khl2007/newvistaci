
import type {Metadata} from 'next';
import '../globals.css';
import { Toaster } from '@/components/ui/toaster';
import { i18n, type Locale } from '@/i18n.config';
import { LocationProvider } from '@/components/location-provider';
import NextAuthProvider from '@/components/session-provider';
import { auth } from '@/lib/auth';
import type { PageProps } from '@/types';
import { ThemeInjector } from '@/components/theme-injector';


export async function generateStaticParams() {
  return i18n.locales.map(locale => ({ lang: locale }));
}

export async function generateMetadata({ params }: { params: { lang: Locale } }): Promise<Metadata> {
  return {
    title: 'Grand Cinemas',
    description: 'An unparalleled cinema experience',
    alternates: {
      languages: {
        'en': '/en',
        'ar': '/ar',
      },
    },
  }
}


export default async function RootLayout({
  children,
  params
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: Locale }>;
}>) {
  const { lang } = await params;
  const session = await auth();
  console.log('Layout session:', { hasSession: !!session, userId: session?.user?.id, userEmail: session?.user?.email });
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=yes"></meta>
      <head>
        <ThemeInjector />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Almarai:wght@400;700;800&family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased min-h-screen flex flex-col bg-background">
        <NextAuthProvider session={session}>
            <LocationProvider>
                {children}
            </LocationProvider>
        </NextAuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
