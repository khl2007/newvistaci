
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { cinemaTable } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { withApiKey } from '../middleware';

async function handler() {
  try {
    const cinemas = await db.query.cinemaTable.findMany({
      where: eq(cinemaTable.isEnabled, true),
      columns: {
        id: true,
        name: true,
        nameAlt: true,
        city: true,
      }
    });
    return NextResponse.json(cinemas);
  } catch (error) {
    console.error('[API_CINEMAS_ERROR]', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export const GET = withApiKey(handler);
