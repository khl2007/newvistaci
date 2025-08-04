
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { movieTable } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { withApiKey } from '../../middleware';

interface RouteContext {
    params: {
      movieId: string;
    };
}

async function handler(req: Request, context: RouteContext) {
  const { movieId } = context.params;

  try {
    const movie = await db.query.movieTable.findFirst({
      where: eq(movieTable.id, movieId),
      with: {
        showtimes: {
            columns: {
                id: true,
                date: true,
                time: true,
                availableSeats: true,
            }
        }
      }
    });

    if (!movie) {
      return new NextResponse(JSON.stringify({ error: 'Movie not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Convert Date objects to ISO strings for client serialization
    const serializedMovie = {
      ...movie,
      openingDate: movie.openingDate ? movie.openingDate.toISOString() : null,
      showtimes: movie.showtimes?.map(showtime => ({
        ...showtime,
        date: showtime.date.toISOString(),
      })) || [],
    };

    return NextResponse.json(serializedMovie);
  } catch (error) {
    console.error(`[API_MOVIE_DETAILS_ERROR] ${movieId}`, error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export const GET = withApiKey(handler);
