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
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getSlides, getMoviesForSelection, deleteSlide } from './actions';
import { PlusCircle, Pencil, Trash2, Loader2 } from 'lucide-react';
import type { Locale } from '@/i18n.config';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { SlideForm } from './client-components';
import type { Slide, Movie } from '@/lib/db/schema';
import type { PageProps } from '@/types';

type SliderPageSearchParams = {
  showDialog?: string;
  edit?: string;
};

async function EditModal({ searchParams, lang }: { searchParams: SliderPageSearchParams, lang: Locale }) {
    if (searchParams.showDialog !== 'true') {
        return null;
    }

    const [allSlides, allMovies] = await Promise.all([
        getSlides(),
        getMoviesForSelection()
    ]);

    let slideToEdit: Partial<Slide> | null = null;
    if (searchParams.edit) {
        slideToEdit = allSlides.find(s => s.id === searchParams.edit) || null;
    }

    return (
        <SlideForm
            key={searchParams.edit || 'new'}
            slide={slideToEdit}
            movies={allMovies as Movie[]}
            lang={lang}
        />
    )
}

export default async function SliderAdminPage({ params : paramsPromise, searchParams: searchParamsPromise }: PageProps<{}, SliderPageSearchParams>) {
    const { lang } =await paramsPromise;
    const searchParams =await searchParamsPromise;
    const slides = await getSlides();

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
              <CardTitle>Homepage Slider</CardTitle>
              <CardDescription>Manage the slides that appear on the homepage.</CardDescription>
          </div>
          <Link href={`/${lang}/admin/templates/slider?showDialog=true`}>
              <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add New Slide
              </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Image</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Linked Movie</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {slides.map((slide) => (
                <TableRow key={slide.id}>
                  <TableCell>
                      <Image src={slide.imageUrl} alt={slide.title?.[lang] || slide.title?.['en'] || ''} width={100} height={56} className="rounded-md object-cover aspect-video" />
                  </TableCell>
                  <TableCell className="font-medium">
                      {slide.title?.[lang] || slide.title?.['en'] || 'Untitled'}
                  </TableCell>
                  <TableCell>
                      {slide.movieId ? (
                          <span className="text-sm text-muted-foreground">Linked to movie</span>
                      ) : (
                          <span className="text-sm text-muted-foreground">No movie linked</span>
                      )}
                  </TableCell>
                  <TableCell>
                      <div className="flex gap-2">
                          <Link href={`/${lang}/admin/templates/slider?showDialog=true&edit=${slide.id}`}>
                              <Button variant="outline" size="icon">
                                  <Pencil className="h-4 w-4" />
                              </Button>
                          </Link>
                          <Suspense fallback={<Button variant="outline" size="icon" disabled><Loader2 className="h-4 w-4 animate-spin" /></Button>}>
                              <DeleteSlideButton slideId={slide.id} lang={lang} />
                          </Suspense>
                      </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Suspense fallback={null}>
          <EditModal searchParams={searchParams} lang={lang} />
      </Suspense>
    </>
  );
}

async function DeleteSlideButton({ slideId, lang }: { slideId: string, lang: Locale }) {
    return (
        <form action={deleteSlide}>
            <input type="hidden" name="slideId" value={slideId} />
            <input type="hidden" name="lang" value={lang} />
            <Button variant="outline" size="icon" type="submit">
                <Trash2 className="h-4 w-4" />
            </Button>
        </form>
    );
}
