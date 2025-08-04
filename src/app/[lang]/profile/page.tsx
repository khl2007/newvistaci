
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import type { Locale } from '@/i18n.config';
import { getDictionary } from '@/lib/get-dictionary';
import { ProfileClientPage } from './profile-client-page';
import type { PageProps } from '@/types';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { MobileBottomNav } from '@/components/layout/mobile-bottom-nav';
import { getHeaderData, getFooterData } from '../actions';

export default async function ProfilePage({ params }: PageProps) {
  const { lang } = await params;
  const session = await auth();
  
  if (!session?.user) {
    redirect(`/${lang}/login`);
  }

  const [dictionary, headerData, footerData] = await Promise.all([
    getDictionary(lang),
    getHeaderData(lang),
    getFooterData(lang),
  ]);
  
  return (
    <div className="flex flex-col min-h-screen">
      <Header lang={lang} dictionary={dictionary.header} headerData={headerData} />
      <ProfileClientPage 
        lang={lang} 
        dictionary={dictionary} 
      />
      <Footer dictionary={dictionary.footer} lang={lang} footerData={footerData} />
      <MobileBottomNav lang={lang} dictionary={dictionary} />
    </div>
  );
}
