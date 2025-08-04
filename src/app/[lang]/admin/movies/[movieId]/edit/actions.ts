
'use server';

import { db } from '@/lib/db';
import { movieTable } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { ActionResult } from '@/lib/form';
import type { Locale } from '@/i18n.config';

export async function updateMovie(
  _prevState: any,
  formData: FormData
): Promise<ActionResult> {
  const movieId = formData.get('movieId') as string;
  const lang = formData.get('lang') as Locale;
  
  const titleJSON = formData.get('title') as string;
  const descriptionJSON = formData.get('description') as string;
  const genreJSON = formData.get('genre') as string;
  const actorsJSON = formData.get('actors') as string;
  
  const rating = formData.get('rating') as string;
  const duration = formData.get('duration') as string;
  const posterUrl = formData.get('posterUrl') as string;
  const trailerUrl = formData.get('trailerUrl') as string;
  const dataAiHint = formData.get('dataAiHint') as string;

  if (!movieId || !titleJSON) {
    return { error: 'Movie ID and Title are required.' };
  }

  try {
    const title = JSON.parse(titleJSON);
    const description = JSON.parse(descriptionJSON);
    const genre = JSON.parse(genreJSON);
    const actors = JSON.parse(actorsJSON);

    await db
      .update(movieTable)
      .set({
        title,
        description,
        genre,
        actors,
        rating,
        duration,
        posterUrl,
        trailerUrl,
        dataAiHint,
      })
      .where(eq(movieTable.id, movieId));
  } catch (e) {
    console.error('Failed to update movie:', e);
    return { error: 'Database error: Could not update the movie.' };
  }

  revalidatePath(`/${lang}/admin/movies`);
  revalidatePath(`/${lang}/movies/${movieId}`);
  revalidatePath(`/${lang}`);
  
  redirect(`/${lang}/admin/movies`);
}
