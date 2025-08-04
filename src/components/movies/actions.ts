
'use server';

import { db } from '@/lib/db';
import { movieTable, type Movie } from '@/lib/db/schema';
import { eq, and, desc } from 'drizzle-orm';

/**
 * Fetches movies for a specific cinema from the local database based on status.
 * @param cinemaId The ID of the cinema.
 * @param status The status of the movies to fetch ('active' or 'coming_soon').
 * @returns A promise that resolves to an array of Movie objects.
 */
export async function getMoviesByCinema(cinemaId: string, status: Movie['status']) {
  if (!cinemaId) {
    return [];
  }
  
  try {
    const movies = await db.query.movieTable.findMany({
      where: and(
        eq(movieTable.cinemaId, cinemaId),
        eq(movieTable.status, status)
      ),
      orderBy: (movies, { asc, desc }) => status === 'coming_soon' ? [asc(movies.openingDate)] : [desc(movies.id)],
    });
    
    // Convert Date objects to ISO strings for client serialization
    const serializedMovies = movies.map(movie => ({
      ...movie,
      openingDate: movie.openingDate ? movie.openingDate.toISOString() : null,
    }));
    
    return serializedMovies;
  } catch (error) {
    console.error(`Failed to fetch movies for cinema ${cinemaId} from database:`, error);
    return []; // Return an empty array on error to prevent crashes.
  }
}
