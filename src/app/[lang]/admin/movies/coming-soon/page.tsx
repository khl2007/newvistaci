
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
import { getComingSoonMovies } from './actions';
import { Button } from '@/components/ui/button';
import { Pencil } from 'lucide-react';
import type { Locale } from '@/i18n.config';
import Link from 'next/link';
import { AdminToolbar } from '../../_components/admin-toolbar';
import { Pagination } from '../../_components/pagination';
import Image from 'next/image';
import { SyncComingSoonButton } from '../client-components';
import type { PageProps } from '@/types';


type ComingSoonPageSearchParams = {
  q?: string;
  page?: string;
  limit?: string;
};

export default async function ComingSoonMoviesPage({ params, searchParams }: PageProps<{}, ComingSoonPageSearchParams>) {
  const { lang } = await params;
  const resolvedSearchParams = await searchParams || {};
  const query = resolvedSearchParams?.q;
  const page = Number(resolvedSearchParams?.page || '1');
  const limit = Number(resolvedSearchParams?.limit || '10');

  const { movies, pageCount } = await getComingSoonMovies({ lang, query, page, limit });
    
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-row items-center justify-between">
          <div>
              <CardTitle>Coming Soon Movies</CardTitle>
              <CardDescription>A list of upcoming movies from the Vista API.</CardDescription>
          </div>
          <SyncComingSoonButton />
        </div>
      </CardHeader>
      <CardContent>
        <AdminToolbar searchPlaceholder="Search by movie title..." />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Poster</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Opening Date</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {movies.map((movie) => {
              const title = movie.title?.[lang] || movie.title?.['en'] || 'N/A';
              const openingDate = movie.openingDate ? new Date(movie.openingDate).toLocaleDateString(lang) : 'TBC';
              return (
              <TableRow key={movie.id}>
                <TableCell>
                    <Image src={movie.posterUrl || 'https://placehold.co/40x60.png'} alt={title} width={40} height={60} className="rounded" />
                </TableCell>
                <TableCell className="font-medium">{title}</TableCell>
                <TableCell>{openingDate}</TableCell>
                <TableCell>{movie.rating}</TableCell>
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
