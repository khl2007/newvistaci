
import { notFound } from 'next/navigation';
import { getConcessionsFromApi } from '@/lib/vista-api';
import { getDictionary } from '@/lib/get-dictionary';
import { auth } from '@/lib/auth';
import type { Locale } from '@/i18n.config';
import { CheckoutClientPage } from './checkout-client-page';
import { db } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { showtimeTable, settingsTable, movieTable } from '@/lib/db/schema';
import type { Concession } from '@/lib/mock-data';
import type { User } from 'next-auth';
import type { PageProps } from '@/types';
import { getCachedSettings } from '@/lib/settings';

async function getShowtimeAndMovieFromDb(showtimeId: string) {
    return await db.query.showtimeTable.findFirst({
        where: eq(showtimeTable.id, showtimeId),
        with: {
            movie: true
        }
    });
}

async function getPageSettings(lang: Locale) {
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
    const concessionsEnabled = settings['concessions_enabled'] === 'true';
    return { siteName, logoUrl, currency, concessionsEnabled };
}


const AGE_RESTRICTED_RATINGS = ["R18", "R15", "PG15"];

type CheckoutPageParams = {
  showtimeId: string;
};

export default async function CheckoutPage({ params: paramsPromise }: PageProps<CheckoutPageParams>) {
  const { lang, showtimeId } = await paramsPromise;
  const dictionary = await getDictionary(lang);
  const session = await auth();
  const user = (session?.user as User) || null;
  
  const showtimeWithMovie = await getShowtimeAndMovieFromDb(showtimeId);
  if (!showtimeWithMovie || !showtimeWithMovie.movie) {
    notFound();
  }

  const { movie, ...showtime } = showtimeWithMovie;
  
  const { siteName, logoUrl, currency, concessionsEnabled } = await getPageSettings(lang);

  let concessions: Concession[] = [];
  if (concessionsEnabled) {
      // The API call is wrapped in a try-catch to prevent the page from crashing if Vista is down.
      try {
          concessions = await getConcessionsFromApi(showtime.cinemaId);
      } catch (error) {
          console.error("Failed to fetch concessions from Vista API:", error);
          // If it fails, we just continue with an empty concessions array.
          concessions = [];
      }
  }

  const isAgeRestricted = movie.rating ? AGE_RESTRICTED_RATINGS.includes(movie.rating) : false;

  // We fetch all server-side data here and pass it to the client component.
  // This avoids client-side data fetching and potential race conditions.
  return (
    <CheckoutClientPage
        lang={lang}
        showtimeId={showtimeId}
        dictionary={dictionary}
        user={user}
        movie={movie}
        showtime={showtime}
        concessions={concessions}
        isAgeRestricted={isAgeRestricted}
        currency={currency}
        siteName={siteName}
        logoUrl={logoUrl}
    />
  );
}
