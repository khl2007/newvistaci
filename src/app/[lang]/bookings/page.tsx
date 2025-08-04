import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { MobileBottomNav } from '@/components/layout/mobile-bottom-nav';
import { getDictionary } from '@/lib/get-dictionary';
import { getHeaderData, getFooterData } from '../actions';
import type { Locale } from '@/i18n.config';
import { BookingsClientPage } from './bookings-client-page';

export default async function BookingsPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  
  const [dictionary, headerData, footerData] = await Promise.all([
    getDictionary(lang),
    getHeaderData(lang),
    getFooterData(lang)
  ]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header lang={lang} dictionary={dictionary.header} headerData={headerData} />
      <main className="flex-1">
        <BookingsClientPage lang={lang} dictionary={dictionary} />
      </main>
      <Footer dictionary={dictionary.footer} lang={lang} footerData={footerData} />
      <MobileBottomNav lang={lang} dictionary={dictionary} />
    </div>
  );
} 