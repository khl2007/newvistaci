
'use server';

import { db } from '@/lib/db';
import { sliderTable, movieTable, type Slide } from '@/lib/db/schema';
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

export async function getSlides() {
  return db.query.sliderTable.findMany({
    orderBy: [asc(sliderTable.order)],
    with: {
        movie: {
            columns: {
                title: true, // This is now a JSON object
            }
        }
    }
  });
}

export async function getMoviesForSelection() {
    return db.query.movieTable.findMany({
        columns: {
            id: true,
            title: true, // This is now a JSON object
            posterUrl: true,
            description: true, // This is now a JSON object
        },
        orderBy: [asc(movieTable.id)] // Sorting by title is complex with JSON, so we sort by ID
    });
}

export async function saveSlide(
    _prevState: any,
    formData: FormData
): Promise<ActionResult> {
    const slideId = formData.get('slideId') as string;
    const titleJson = formData.get('title') as string;
    const descriptionJson = formData.get('description') as string;
    const imageUrl = formData.get('imageUrl') as string;
    const movieId = formData.get('movieId') as string | null;

    if (!imageUrl) {
        return { error: "Image URL is required." };
    }

    try {
        const title = JSON.parse(titleJson);
        const description = JSON.parse(descriptionJson);

        const data = {
            title,
            description,
            imageUrl,
            movieId: movieId || null,
        };

        if (slideId) {
            await db.update(sliderTable).set(data).where(eq(sliderTable.id, slideId));
        } else {
            const newSlideId = generateId(15);
            await db.insert(sliderTable).values({ ...data, id: newSlideId });
        }
    } catch (e: any) {
        console.error("Failed to save slide:", e);
        return { error: 'Database error: Could not save the slide.' };
    }

    revalidatePath('/[lang]/admin/templates/slider');
    revalidatePath('/[lang]', 'page'); // Revalidate homepage

    return { success: true };
}

export async function deleteSlide(slideId: string) {
    try {
        await db.delete(sliderTable).where(eq(sliderTable.id, slideId));
    } catch(e) {
        console.error("Failed to delete slide:", e);
        // We are not returning an error here to satisfy the form action type.
        // The error will be logged on the server.
    }
    revalidatePath('/[lang]/admin/templates/slider', 'page');
    revalidatePath('/[lang]', 'page');
}
