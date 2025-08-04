
import { notFound } from 'next/navigation';
import { BookingClientPage } from './booking-client-page';
import { getDictionary } from '@/lib/get-dictionary';
import { getSeatingLayoutFromApi } from '@/lib/vista-api';
import { db } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { showtimeTable } from '@/lib/db/schema';
import type { Metadata } from 'next';
import type { PageProps } from '@/types';
import type { Locale } from '@/i18n.config';
import { getCachedSettings } from '@/lib/settings';

async function getShowtimeAndMovieFromDb(showtimeId: string) {
    return await db.query.showtimeTable.findFirst({
        where: eq(showtimeTable.id, showtimeId),
        with: {
            movie: true
        }
    });
}

async function getHeaderSettings(lang: Locale) {
    const settings = await getCachedSettings();
    const siteNameSetting = settings['site_name'];
    let siteName = 'Grand Cinemas';
    if (siteNameSetting) {
        try {
            const siteNameJson = JSON.parse(siteNameSetting);
            siteName = siteNameJson[lang] || siteNameJson['en'] || 'Grand Cinemas';
        } catch {
            siteName = siteNameSetting;
        }
    }
    const logoUrl = settings['logo_url'] || '';
    const currency = settings['currency'] || 'SAR';
    return { siteName, logoUrl, currency };
}


export const metadata: Metadata = {
  title: 'Book Tickets',
  description: 'Select your seats for the movie.',
};

type BookingPageParams = {
  showtimeId: string;
};

export default async function BookingPage({ params: paramsPromise }: PageProps<BookingPageParams>) {
  const { lang, showtimeId } = await paramsPromise;
  const dictionary = await getDictionary(lang);
  
  const showtimeWithMovie = await getShowtimeAndMovieFromDb(showtimeId);
  if (!showtimeWithMovie || !showtimeWithMovie.movie) {
    notFound();
  }
  
  const { movie, ...showtime } = showtimeWithMovie;

  const initialSeatingLayout = await getSeatingLayoutFromApi(showtime.cinemaId, showtime.id);
  if (!initialSeatingLayout) {
    // This could be a page that shows an error message instead of a 404
    notFound();
  }

  const { siteName, logoUrl, currency } = await getHeaderSettings(lang);

  // We fetch all server-side data here and pass it to the client component.
  return (
    <BookingClientPage
      showtime={showtime}
      movie={movie}
      initialSeatingLayout={initialSeatingLayout}
      dictionary={dictionary}
      lang={lang}
      currency={currency}
      siteName={siteName}
      logoUrl={logoUrl}
    />
  );
}
