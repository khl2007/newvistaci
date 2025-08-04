
'use server';

import { db } from '@/lib/db';
import { getComingSoonMoviesFromVista } from '@/lib/vista-api';
import { movieTable } from '@/lib/db/schema';
import { inArray, eq, and, like, sql, desc, or } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import type { Locale } from '@/i18n.config';

const ITEMS_PER_PAGE = 10;

interface GetComingSoonMoviesParams {
  lang: Locale;
  query?: string;
  page?: number;
  limit?: number;
}

export async function getComingSoonMovies({ lang, query, page = 1, limit = ITEMS_PER_PAGE }: GetComingSoonMoviesParams) {
  const conditions = [eq(movieTable.status, 'coming_soon')];

  if (query) {
     const queryCondition = or(
        like(movieTable.title, `%"en":"%${query}%"%`),
        like(movieTable.title, `%"ar":"%${query}%"%`)
     );
     if (queryCondition) {
        conditions.push(queryCondition);
     }
  }
  
  const offset = (page - 1) * limit;

  const [movies, totalCountResult] = await Promise.all([
      db.query.movieTable.findMany({
        where: and(...conditions),
        orderBy: (movies, { asc }) => [asc(movies.openingDate)],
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
  }));

  return { movies: serializedMovies, pageCount };
}

export async function syncComingSoonMoviesWithVista(): Promise<{error?: string}> {
  console.log('[SYNC] Starting COMING SOON movie sync with Vista...');
  try {
    // Assuming a single cinema for now. This could be expanded to loop over all enabled cinemas.
    const vistaMovies = await getComingSoonMoviesFromVista('1000');
    
    if (vistaMovies.length === 0) {
      console.log('[SYNC] No coming soon movies returned from Vista API. Aborting.');
      return { error: "No 'coming soon' movies found from Vista API." };
    }

    const localMovies = await db.query.movieTable.findMany({ where: eq(movieTable.status, 'coming_soon')});

    await db.transaction(async (tx) => {
      for (const vistaMovie of vistaMovies) {
        const existingMovie = localMovies.find(m => m.id === vistaMovie.id);

        if (!existingMovie) {
          // New "coming soon" movie, add it to our DB.
          console.log(`[SYNC] Adding new coming soon movie: "${vistaMovie.title.en}"`);
          
          await tx.insert(movieTable).values({
              ...vistaMovie,
              status: 'coming_soon',
          });
        }
      }
    });

    console.log('[SYNC] Coming soon movie sync completed successfully.');
    revalidatePath('/[lang]/admin/movies/coming-soon', 'page');
    revalidatePath(`/${'en'}/`); // Revalidate homepages
    revalidatePath(`/${'ar'}/`);
    return {};
  } catch (error) {
    console.error('[SYNC] An error occurred during coming soon movie sync:', error);
    return { error: 'Failed to sync coming soon movies with Vista.' };
  }
}
