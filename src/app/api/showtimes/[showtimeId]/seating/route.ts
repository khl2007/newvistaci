
import { NextResponse } from 'next/server';
import { getSeatingLayoutFromApi } from '@/lib/vista-api';
import { db } from '@/lib/db';
import { showtimeTable } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { withApiKey } from '../../../middleware';

interface RouteContext {
    params: {
      showtimeId: string;
    };
}

async function handler(req: Request, context: RouteContext) {
  const { showtimeId } = context.params;

  try {
    const showtime = await db.query.showtimeTable.findFirst({
      where: eq(showtimeTable.id, showtimeId),
    });

    if (!showtime) {
       return new NextResponse(JSON.stringify({ error: 'Showtime not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const seatingLayout = await getSeatingLayoutFromApi(showtime.cinemaId, showtime.id);

    if (!seatingLayout) {
        return new NextResponse(JSON.stringify({ error: 'Could not retrieve seating layout from Vista.' }), {
            status: 502, // Bad Gateway
            headers: { 'Content-Type': 'application/json' },
        });
    }

    return NextResponse.json(seatingLayout);
  } catch (error) {
    console.error(`[API_SEATING_LAYOUT_ERROR] ${showtimeId}`, error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export const GET = withApiKey(handler);
