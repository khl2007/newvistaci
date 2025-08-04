
'use server';

import { db } from '@/lib/db';
import { cinemaTable } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function getEnabledCinemas() {
    return db.query.cinemaTable.findMany({
        where: eq(cinemaTable.isEnabled, true),
        orderBy: (cinemas, { asc }) => [asc(cinemas.name)],
    });
}
