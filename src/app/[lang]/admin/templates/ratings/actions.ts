
'use server';

import { db } from '@/lib/db';
import { pgRatingTable, type PgRating } from '@/lib/db/schema';
import { eq, asc } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import type { ActionResult } from '@/lib/form';

function generateId(length: number): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

export async function getPgRatings() {
  return db.query.pgRatingTable.findMany({
    orderBy: [asc(pgRatingTable.ratingCode)],
  });
}

export async function savePgRating(
    _prevState: any,
    formData: FormData
): Promise<ActionResult> {
    const ratingId = formData.get('ratingId') as string;
    const ratingCode = formData.get('ratingCode') as string;
    const titleJson = formData.get('title') as string;
    const descriptionJson = formData.get('description') as string;
    const imageUrl = formData.get('imageUrl') as string | null;

    if (!ratingCode || !titleJson || !descriptionJson) {
        return { error: "Rating Code, Title, and Description are required." };
    }
    
    // Check for uniqueness of ratingCode
    const existing = await db.query.pgRatingTable.findFirst({
        where: eq(pgRatingTable.ratingCode, ratingCode),
    });

    if (existing && existing.id !== ratingId) {
        return { error: `The rating code "${ratingCode}" is already in use.` };
    }

    try {
        const title = JSON.parse(titleJson);
        const description = JSON.parse(descriptionJson);

        const data = {
            ratingCode,
            title,
            description,
            imageUrl,
        };

        if (ratingId) {
            await db.update(pgRatingTable).set(data).where(eq(pgRatingTable.id, ratingId));
        } else {
            const newRatingId = generateId(15);
            await db.insert(pgRatingTable).values({ ...data, id: newRatingId });
        }
    } catch (e: any) {
        console.error("Failed to save PG rating:", e);
        return { error: 'Database error: Could not save the rating.' };
    }

    revalidatePath('/[lang]/admin/templates/ratings');
    return { success: true };
}

export async function deletePgRating(ratingId: string) {
    try {
        await db.delete(pgRatingTable).where(eq(pgRatingTable.id, ratingId));
    } catch(e) {
        console.error("Failed to delete PG rating:", e);
    }
    revalidatePath('/[lang]/admin/templates/ratings', 'page');
}
