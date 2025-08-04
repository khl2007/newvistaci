
'use server';

import { db } from '@/lib/db';
import { getCinemasFromApi } from '@/lib/vista-api';
import { cinemaTable, type Cinema } from '@/lib/db/schema';
import { inArray, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import type { ActionResult } from '@/lib/form';

export async function getCinemas() {
  return await db.query.cinemaTable.findMany({
    orderBy: (cinemas, { asc }) => [asc(cinemas.name)],
  });
}

export async function syncCinemasWithVista(): Promise<ActionResult> {
  console.log('[SYNC] Starting cinema sync with Vista...');
  try {
    const vistaCinemas = await getCinemasFromApi();
    if (vistaCinemas.length === 0) {
      return { error: 'No cinemas returned from Vista API.' };
    }

    const vistaCinemaIds = vistaCinemas.map((c) => c.id);
    const localCinemas = await db.query.cinemaTable.findMany();
    const localCinemaIds = localCinemas.map((c) => c.id);

    // Add or update cinemas
    for (const vistaCinema of vistaCinemas) {
      const exists = localCinemaIds.includes(vistaCinema.id);
      if (exists) {
        await db.update(cinemaTable).set({
          name: vistaCinema.name,
          nameAlt: vistaCinema.nameAlt,
          city: vistaCinema.city,
        }).where(eq(cinemaTable.id, vistaCinema.id));
      } else {
        await db.insert(cinemaTable).values({
          ...vistaCinema,
          isEnabled: false, // New cinemas are disabled by default
        });
      }
    }

    // Optional: Delete local cinemas that are no longer in Vista
    const cinemasToDelete = localCinemaIds.filter((id) => !vistaCinemaIds.includes(id));
    if (cinemasToDelete.length > 0) {
      console.log(`[SYNC] Deleting ${cinemasToDelete.length} cinemas no longer in Vista...`);
      await db.delete(cinemaTable).where(inArray(cinemaTable.id, cinemasToDelete));
    }
    
    revalidatePath('/[lang]/admin/cinemas');
    return { success: true };
  } catch (error) {
    console.error('[SYNC] An error occurred during cinema sync:', error);
    return { error: 'Failed to sync cinemas with Vista.' };
  }
}

export async function toggleCinemaStatus(cinemaId: string, currentStatus: boolean): Promise<ActionResult> {
    try {
        await db.update(cinemaTable)
            .set({ isEnabled: !currentStatus })
            .where(eq(cinemaTable.id, cinemaId));
        revalidatePath('/[lang]/admin/cinemas');
        return { success: true };
    } catch (error) {
        console.error(`Failed to toggle status for cinema ${cinemaId}:`, error);
        return { error: 'Database error: Could not update cinema status.' };
    }
}
