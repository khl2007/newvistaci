
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { movieTable } from '@/lib/db/schema';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { EditMovieForm } from './edit-movie-form';
import type { PageProps } from '@/types';
import type { Locale } from '@/i18n.config';

async function getMovieById(movieId: string) {
  return db.query.movieTable.findFirst({
    where: eq(movieTable.id, movieId),
  });
}

type EditMoviePageParams = {
  movieId: string;
};

export default async function EditMoviePage({
  params: paramsPromise,
}: PageProps<EditMoviePageParams>) {
  const { lang, movieId } = await paramsPromise;
  const movie = await getMovieById(movieId);

  if (!movie) {
    notFound();
  }
  
  const movieTitle = movie.title?.[lang] || movie.title?.['en'] || 'this movie';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Movie</CardTitle>
        <CardDescription>Update the details for &quot;{movieTitle}&quot;.</CardDescription>
      </CardHeader>
      <CardContent>
        <EditMovieForm movie={movie} lang={lang} />
      </CardContent>
    </Card>
  );
}
