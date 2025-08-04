
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { movieTable } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { withApiKey } from '../middleware';

async function handler(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const cinemaId = searchParams.get('cinemaId');

  if (!cinemaId) {
    return new NextResponse(JSON.stringify({ error: 'cinemaId is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const movies = await db.query.movieTable.findMany({
      where: and(
        eq(movieTable.cinemaId, cinemaId),
        eq(movieTable.status, 'active')
      ),
      columns: {
        id: true,
        title: true,
        posterUrl: true,
        rating: true,
        duration: true,
      }
    });
    return NextResponse.json(movies);
  } catch (error) {
    console.error('[API_MOVIES_ERROR]', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export const GET = withApiKey(handler);
