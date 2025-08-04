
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
import { getPgRatings, deletePgRating } from './actions';
import { getSettings } from '@/app/[lang]/admin/cms/actions';
import { PlusCircle, Pencil, Trash2, Loader2 } from 'lucide-react';
import type { Locale } from '@/i18n.config';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { RatingForm } from './client-components';
import type { PgRating } from '@/lib/db/schema';
import type { PageProps } from '@/types';

type RatingsPageSearchParams = {
    showDialog?: string;
    edit?: string;
}

async function EditModal({ searchParams, lang }: { searchParams: RatingsPageSearchParams, lang: Locale }) {
    if (searchParams.showDialog !== 'true') {
        return null;
    }

    const [allRatings, settings] = await Promise.all([
        getPgRatings(),
        getSettings()
    ]);

    const languagesSetting = settings.find(s => s.key === 'languages');
    const languages = languagesSetting ? JSON.parse(languagesSetting.value || '[]') : [{ code: 'en', name: 'English' }, { code: 'ar', name: 'Arabic' }];

    let ratingToEdit: Partial<PgRating> | null = null;
    if (searchParams.edit) {
        ratingToEdit = allRatings.find(s => s.id === searchParams.edit) || null;
    }

    return (
        <RatingForm
            key={searchParams.edit || 'new'}
            rating={ratingToEdit}
            languages={languages}
            lang={lang}
        />
    )
}

export default async function PgRatingsAdminPage({ params: paramsPromise, searchParams: searchParamsPromise }: PageProps<{}, RatingsPageSearchParams>) {
    const { lang } = await paramsPromise;
    const searchParams = await searchParamsPromise;
    const ratings = await getPgRatings();
    
  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
              <CardTitle>PG Ratings</CardTitle>
              <CardDescription>Manage the parental guidance ratings and descriptions.</CardDescription>
          </div>
          <Link href={`/${lang}/admin/templates/ratings?showDialog=true`}>
              <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add New Rating
              </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Logo</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ratings.map((rating) => (
                <TableRow key={rating.id}>
                  <TableCell>
                      {rating.imageUrl && <Image src={rating.imageUrl} alt={rating.title?.[lang] || rating.title?.['en'] || ''} width={40} height={40} className="rounded-md object-contain" />}
                  </TableCell>
                  <TableCell className="font-mono">{rating.ratingCode}</TableCell>
                  <TableCell className="font-medium">{rating.title?.[lang] || rating.title?.['en']}</TableCell>
                  <TableCell className="space-x-2">
                       <Link href={`/${lang}/admin/templates/ratings?showDialog=true&edit=${rating.id}`}>
                          <Button variant="outline" size="icon">
                              <Pencil className="h-4 w-4" />
                          </Button>
                      </Link>
                      <form action={deletePgRating.bind(null, rating.id)} className="inline-block">
                          <Button variant="destructive" size="icon" type="submit">
                              <Trash2 className="h-4 w-4" />
                          </Button>
                      </form>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
       <Suspense fallback={<div className="fixed inset-0 bg-black/50 flex items-center justify-center"><Loader2 className="animate-spin" /></div>}>
        <EditModal searchParams={searchParams || {}} lang={lang} />
      </Suspense>
    </>
  );
}
