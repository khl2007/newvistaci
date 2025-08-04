
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { getDictionary } from '@/lib/get-dictionary';
import type { Locale } from '@/i18n.config';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { headers } from 'next/headers';
import { Film } from 'lucide-react';
import { getHeaderData, getFooterData } from './actions';

// This function is called by Next.js when a page is not found.
// We determine the language from the URL to fetch the correct dictionary.
export default async function NotFound() {
  const headersList = await headers();
  // Read the pathname from the headers to determine the language
  const pathname = headersList.get('x-next-pathname') || '';
  const lang = (pathname.split('/')[1] as Locale) || 'en';
  
  const [dictionary, headerData, footerData] = await Promise.all([
    getDictionary(lang),
    getHeaderData(lang),
    getFooterData(lang)
  ]);

  const t = dictionary.notFound || {
      title: "Page Not Found",
      subtitle: "Sorry, the page you are looking for does not exist or has been moved.",
      button: "Back to Home"
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header lang={lang} dictionary={dictionary.header} headerData={headerData} />
      <main className="flex-1 container mx-auto px-4 py-8 flex flex-col items-center justify-center text-center">
        <Film className="w-24 h-24 text-primary/20 mb-4" strokeWidth={1} />
        <h1 className="text-8xl font-bold text-primary">404</h1>
        <h2 className="text-3xl font-semibold mt-4">{t.title}</h2>
        <p className="text-muted-foreground mt-2 max-w-md">
          {t.subtitle}
        </p>
        <Link href={`/${lang}`} className="mt-8">
          <Button size="lg">{t.button}</Button>
        </Link>
      </main>
      <Footer dictionary={dictionary.footer} lang={lang} footerData={footerData} />
    </div>
  );
}
