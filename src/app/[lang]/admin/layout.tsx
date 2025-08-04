
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { LayoutDashboard, Users, Film, Cog, FileText, Building, Ticket, SlidersHorizontal, QrCode, ShieldCheck, CreditCard, CalendarClock, Languages } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Locale } from "@/i18n.config";
import { AdminHeader } from './_components/admin-header';


type PageParams = {
  lang: Locale;
};


export default async function AdminLayout({
  children,
  params,
}: { children: ReactNode , params: Promise<{lang: Locale}>} ) {
  const session = await auth();
  const user = session?.user as { role: string } | undefined;
  const { lang } = await params;


  if (!user) {
    redirect(`/${lang}/login`);
  }

  const currentPath = ''; // This will be handled client-side in nav links for active state

  if (user.role !== 'admin' && user.role !== 'scanner') {
    redirect(`/${lang}/`);
  }
  
  // If user is a scanner and not on the scan page, redirect them.
  if (user.role === 'scanner' && !currentPath.includes('/admin/scan')) {
      redirect(`/${lang}/admin/scan`);
  }

  const SidebarNav = () => (
    <>
      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
        <Link href={`/${lang}/admin`} className="flex items-center gap-2 font-semibold">
          <LayoutDashboard className="h-6 w-6" />
          <span>Admin Panel</span>
        </Link>
      </div>
      <div className="flex-1">
        <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
           {user.role === 'admin' ? (
             <>
                <Link href={`/${lang}/admin`} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"><LayoutDashboard className="h-4 w-4" />Dashboard</Link>
                <Link href={`/${lang}/admin/users`} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"><Users className="h-4 w-4" />Users</Link>
                <Link href={`/${lang}/admin/cinemas`} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"><Building className="h-4 w-4" />Cinemas</Link>
                <Link href={`/${lang}/admin/movies`} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"><Film className="h-4 w-4" />Movies</Link>
                <Link href={`/${lang}/admin/movies/coming-soon`} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"><CalendarClock className="h-4 w-4" />Coming Soon</Link>
                <Link href={`/${lang}/admin/bookings`} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"><Ticket className="h-4 w-4" />Bookings</Link>
                <Link href={`/${lang}/admin/transactions`} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"><CreditCard className="h-4 w-4" />Transactions</Link>
                <Link href={`/${lang}/admin/cms/pages`} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"><FileText className="h-4 w-4" />CMS Pages</Link>
                <Link href={`/${lang}/admin/templates/slider`} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"><SlidersHorizontal className="h-4 w-4" />Slider</Link>
                <Link href={`/${lang}/admin/templates/ratings`} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"><ShieldCheck className="h-4 w-4" />PG Ratings</Link>
                <Link href={`/${lang}/admin/cms/settings`} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"><Cog className="h-4 w-4" />Site Settings</Link>
                <Link href={`/${lang}/admin/cms/translations`} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"><Languages className="h-4 w-4" />Translations</Link>
                <Link href={`/${lang}/admin/scan`} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"><QrCode className="h-4 w-4" />Scan Ticket</Link>
             </>
           ) : (
                <Link href={`/${lang}/admin/scan`} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"><QrCode className="h-4 w-4" />Scan Ticket</Link>
           )}
        </nav>
      </div>
    </>
  );


  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <div className="hidden border-r bg-muted/40 md:block">
            <div className="flex h-full max-h-screen flex-col gap-2">
                <SidebarNav />
            </div>
        </div>
      <div className="flex flex-col">
         <AdminHeader lang={lang}>
            <SidebarNav />
         </AdminHeader>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
