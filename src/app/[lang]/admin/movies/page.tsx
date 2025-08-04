
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { getActiveMovies } from './actions';
import { Button } from '@/components/ui/button';
import { Pencil } from 'lucide-react';
import type { Locale } from '@/i18n.config';
import Link from 'next/link';
import { AdminToolbar } from '../_components/admin-toolbar';
import { getCinemas } from '../cinemas/actions';
import { Pagination } from '../_components/pagination';
import { SyncMoviesButton } from './client-components';
import type { PageProps } from '@/types';


type MoviesPageSearchParams = {
  q?: string;
  cinema?: string;
  page?: string;
  limit?: string;
};

export default async function MoviesPage({ params, searchParams }: PageProps<{}, MoviesPageSearchParams>) {
  const { lang } = await params;
  const resolvedSearchParams = await searchParams || {};
  const query = resolvedSearchParams?.q;
  const cinemaId = resolvedSearchParams?.cinema || 'all';
  const page = Number(resolvedSearchParams?.page || '1');
  const limit = Number(resolvedSearchParams?.limit || '10');

  const [{ movies, pageCount }, cinemas] = await Promise.all([
    getActiveMovies({ lang, query, cinemaId, page, limit }),
    getCinemas()
  ]);

  const cinemaFilterOptions = [
    { label: 'All Cinemas', value: 'all' },
    ...cinemas.map(c => ({ label: c.name, value: c.id }))
  ];
    
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-row items-center justify-between">
          <div>
              <CardTitle>Movies</CardTitle>
              <CardDescription>A list of all active movies in the local database.</CardDescription>
          </div>
          <SyncMoviesButton />
        </div>
      </CardHeader>
      <CardContent>
        <AdminToolbar
          searchPlaceholder="Search by movie title..."
          filterName="cinema"
          filterOptions={cinemaFilterOptions}
        />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Cinema ID</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Showtimes</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {movies.map((movie) => {
              const title = movie.title?.[lang] || movie.title?.['en'] || 'N/A';
              return (
              <TableRow key={movie.id}>
                <TableCell className="font-medium">{title}</TableCell>
                <TableCell>{movie.cinemaId}</TableCell>
                <TableCell>{movie.rating}</TableCell>
                <TableCell>{movie.showtimes.length}</TableCell>
                <TableCell>
                    <Link href={`/${lang}/admin/movies/${movie.id}/edit`}>
                        <Button variant="outline" size="icon">
                            <Pencil className="h-4 w-4" />
                        </Button>
                    </Link>
                </TableCell>
              </TableRow>
            )})}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter>
        <Pagination pageCount={pageCount} />
      </CardFooter>
    </Card>
  );
}
