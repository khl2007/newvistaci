
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import type { Locale } from '@/i18n.config';
import { getDictionary } from '@/lib/get-dictionary';
import { MovieDetailsClientPage } from './movie-details-client-page';
import { db } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { movieTable, settingsTable } from '@/lib/db/schema';
import type { Metadata, ResolvingMetadata } from 'next';
import type { PageProps } from '@/types';
import { getHeaderData, getFooterData } from '../../actions';

async function getMovieFromDb(movieId: string) {
    return await db.query.movieTable.findFirst({
        where: eq(movieTable.id, movieId),
        with: {
            showtimes: {
                orderBy: (showtimes, { asc }) => [asc(showtimes.time)],
            }
        }
    });
}

async function getTimezone() {
    const setting = await db.query.settingsTable.findFirst({
        where: eq(settingsTable.key, 'timezone')
    });
    return setting?.value || 'UTC'; // Default to UTC if not set
}

type MovieDetailPageParams = {
    movieId: string;
    lang : Locale;
};

export async function generateMetadata(
  { params: paramsPromise }: {params : Promise<MovieDetailPageParams>}
): Promise<Metadata> {
  const { lang, movieId } = await paramsPromise;
  const movie = await getMovieFromDb(movieId);
  const title = movie?.title?.[lang] || movie?.title?.['en'] || 'Movie Details';
 
  return {
    title: `${title} | Grand Cinemas`,
  }
}


export default async function MovieDetailPage({ params: paramsPromise }: {params : Promise<MovieDetailPageParams>}) {
  const { lang, movieId } = await paramsPromise;
  
  const dictionary = await getDictionary(lang);
  const movie = await getMovieFromDb(movieId);
  
  if (!movie) {
    notFound();
  }
  
  const [headerData, footerData, timezone] = await Promise.all([
    getHeaderData(lang),
    getFooterData(lang),
    getTimezone(),
  ]);

  // Filtering by date will happen on the client.
  const allShowtimes = movie.showtimes || [];
  
  return (
    <div className="flex flex-col min-h-screen">
      <Header lang={lang} dictionary={dictionary.header} headerData={headerData} />
      <MovieDetailsClientPage 
        lang={lang}
        movie={movie}
        allShowtimes={allShowtimes}
        dictionary={dictionary}
        timezone={timezone}
      />
      <Footer dictionary={dictionary.footer} lang={lang} footerData={footerData} />
    </div>
  );
}
