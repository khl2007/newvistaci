
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import type { Locale } from '@/i18n.config';
import { getDictionary } from '@/lib/get-dictionary';
import type { PageProps } from '@/types';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { getHeaderData, getFooterData } from '../../actions';
import { EditProfileForm } from './edit-profile-form';
import { Separator } from '@/components/ui/separator';
import { ChangePasswordForm } from './change-password-form';
import type { User } from '@/lib/db/schema';

export default async function EditProfilePage({ params: paramsPromise }: PageProps) {
  const { lang } = await paramsPromise;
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
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold">Edit Profile</h1>
                <p className="text-muted-foreground">Update your personal information and password.</p>
            </div>
            <EditProfileForm user={session.user as User} dictionary={dictionary.profile} />
            <Separator />
            <ChangePasswordForm dictionary={dictionary.profile} />
        </div>
      </main>
      <Footer dictionary={dictionary.footer} lang={lang} footerData={footerData} />
    </div>
  );
}
