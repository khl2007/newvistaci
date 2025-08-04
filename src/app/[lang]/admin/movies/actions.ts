
'use server';

import { db } from '@/lib/db';
import { getMoviesFromApi as getMoviesFromVista } from '@/lib/vista-api';
import { movieTable, showtimeTable, settingsTable } from '@/lib/db/schema';
import { inArray, eq, and, like, sql, desc } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import type { Locale } from '@/i18n.config';

const ITEMS_PER_PAGE = 10;

interface GetActiveMoviesParams {
  lang: Locale;
  query?: string;
  cinemaId?: string;
  page?: number;
  limit?: number;
}

export async function getActiveMovies({ lang, query, cinemaId, page = 1, limit = ITEMS_PER_PAGE }: GetActiveMoviesParams) {
  const conditions = [eq(movieTable.status, 'active')];

  if (cinemaId && cinemaId !== 'all') {
    conditions.push(eq(movieTable.cinemaId, cinemaId));
  }

  if (query) {
     conditions.push(
        like(movieTable.title, `%"${lang}":"%${query}%"%`)
     );
  }
  
  const offset = (page - 1) * limit;

  const [movies, totalCountResult] = await Promise.all([
      db.query.movieTable.findMany({
        where: and(...conditions),
        with: {
          showtimes: true,
        },
        orderBy: (movies, { asc }) => [asc(movies.id)],
        limit: limit,
        offset: offset,
      }),
       db.select({ count: sql<number>`count(*)` })
        .from(movieTable)
        .where(and(...conditions))
  ]);

  const totalCount = totalCountResult[0]?.count || 0;
  const pageCount = Math.ceil(totalCount / limit);

  // Convert Date objects to ISO strings for client serialization
  const serializedMovies = movies.map(movie => ({
    ...movie,
    openingDate: movie.openingDate ? movie.openingDate.toISOString() : null,
    showtimes: movie.showtimes?.map(showtime => ({
      ...showtime,
      date: showtime.date.toISOString(),
    })) || [],
  }));

  return { movies: serializedMovies, pageCount };
}

export async function syncMoviesWithVista(): Promise<{error?: string}> {
  console.log('[SYNC] Starting movie sync with Vista...');
  try {
    const [vistaMovies, settings, localMovies] = await Promise.all([
        getMoviesFromVista('1000', true), // Assuming a single cinema for now
        db.query.settingsTable.findFirst({ where: eq(settingsTable.key, 'languages') }),
        db.query.movieTable.findMany()
    ]);
    
    if (vistaMovies.length === 0) {
      console.log('[SYNC] No movies returned from Vista API. Aborting.');
      return { error: "No movies found from Vista API." };
    }

    const languages: { code: string; name: string }[] = settings?.value ? JSON.parse(settings.value) : [{ code: 'en', name: 'English' }, { code: 'ar', name: 'Arabic' }];
    const langCodes = languages.map(l => l.code);

    const vistaMovieIds = vistaMovies.map((m) => m.id);
    const localMovieIds = localMovies.map(m => m.id);

    await db.transaction(async (tx) => {
      // 1. Archive local movies that are no longer in the Vista response
      const moviesToArchive = localMovies.filter(movie => movie.status === 'active' && !vistaMovieIds.includes(movie.id));
      if (moviesToArchive.length > 0) {
          const idsToArchive = moviesToArchive.map(m => m.id);
          console.log(`[SYNC] Archiving ${idsToArchive.length} movies no longer in Vista...`);
          await tx.update(movieTable).set({ status: 'archived' }).where(inArray(movieTable.id, idsToArchive));
      }

      // 2. Add new movies or update showtimes for existing ones
      for (const vistaMovie of vistaMovies) {
        const { showtimes, ...movieData } = vistaMovie;
        const existingMovie = localMovies.find(m => m.id === movieData.id);

        if (existingMovie) {
          // --- MOVIE EXISTS ---
          // Preserve existing data and only update showtimes.
          console.log(`[SYNC] Movie "${movieData.title.en}" exists. Updating showtimes only.`);
          
          // Also, ensure its status is 'active' in case it was previously archived
          if (existingMovie.status === 'archived') {
            await tx.update(movieTable).set({ status: 'active' }).where(eq(movieTable.id, existingMovie.id));
          }

        } else {
          // --- NEW MOVIE ---
          // This movie from Vista is not in our DB, so we add it.
          console.log(`[SYNC] Adding new movie: "${movieData.title.en}"`);

          const createTranslatableField = (
              enValue: string | undefined | null,
              arValue: string | undefined | null
          ) => {
              const field: Record<string, string> = {};
              const defaultText = enValue || '';
              for (const code of langCodes) {
                  field[code] = code === 'ar' ? (arValue || defaultText) : defaultText;
              }
              return field;
          };
          
          const createTranslatableArrayField = (
              enValue: string[] | undefined | null,
              arValue: string[] | undefined | null
          ) => {
              const field: Record<string, string[]> = {};
              const defaultArr = enValue || [];
               for (const code of langCodes) {
                  field[code] = code === 'ar' ? (arValue || defaultArr) : defaultArr;
              }
              return field;
          };

          const processedMovieData = {
              id: movieData.id,
              cinemaId: movieData.cinemaId,
              title: createTranslatableField(movieData.title.en, movieData.title.ar),
              posterUrl: movieData.posterUrl,
              rating: movieData.rating,
              duration: movieData.duration,
              description: createTranslatableField(movieData.description.en, movieData.description.ar),
              genre: createTranslatableField(movieData.genre.en, movieData.genre.ar),
              actors: createTranslatableArrayField(movieData.actors.en, movieData.actors.ar),
              trailerUrl: movieData.trailerUrl,
              dataAiHint: movieData.dataAiHint,
              status: 'active' as const
          };
          
          await tx.insert(movieTable).values(processedMovieData);
        }

        // 3. For both new and existing movies, clear old showtimes and insert new ones.
        await tx.delete(showtimeTable).where(eq(showtimeTable.movieId, movieData.id));
        if (showtimes && showtimes.length > 0) {
            await tx.insert(showtimeTable).values(
                showtimes.map(showtime => ({
                    ...showtime,
                    date: new Date(showtime.date), // Convert ISO string to Date for database
                }))
            );
        }
      }
    });

    console.log('[SYNC] Movie sync completed successfully.');
    revalidatePath('/[lang]', 'layout'); // Revalidate all pages to show new movies
    return {};
  } catch (error) {
    console.error('[SYNC] An error occurred during movie sync:', error);
    return { error: 'Failed to sync movies with Vista.' };
  }
}
