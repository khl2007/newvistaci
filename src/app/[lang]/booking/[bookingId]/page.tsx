import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { MobileBottomNav } from '@/components/layout/mobile-bottom-nav';
import { getDictionary } from '@/lib/get-dictionary';
import { getHeaderData, getFooterData } from '../../actions';
import type { Locale } from '@/i18n.config';
import { BookingDetailClientPage } from './booking-detail-client-page';

export default async function BookingDetailPage({ 
  params 
}: { 
  params: Promise<{ lang: Locale; bookingId: string }> 
}) {
  const { lang, bookingId } = await params;
  
  const [dictionary, headerData, footerData] = await Promise.all([
    getDictionary(lang),
    getHeaderData(lang),
    getFooterData(lang)
  ]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header lang={lang} dictionary={dictionary.header} headerData={headerData} />
      <main className="flex-1">
        <BookingDetailClientPage 
          lang={lang} 
          dictionary={dictionary} 
          bookingId={bookingId} 
        />
      </main>
      <Footer dictionary={dictionary.footer} lang={lang} footerData={footerData} />
      <MobileBottomNav lang={lang} dictionary={dictionary} />
    </div>
  );
} 