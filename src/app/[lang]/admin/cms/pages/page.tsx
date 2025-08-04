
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
import { getPages } from './actions';
import { Pencil, PlusCircle } from 'lucide-react';
import type { Locale } from '@/i18n.config';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import type { PageProps } from '@/types';

type PageParams = {
  lang: Locale;
};

export default async function PagesListPage({ params: paramsPromise }: { params: Promise<PageParams> }) {
    const { lang } = await paramsPromise;
    const pages = await getPages();
    
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle>CMS Pages</CardTitle>
            <CardDescription>A list of all editable pages on your website.</CardDescription>
        </div>
        <Link href={`/${lang}/admin/cms/pages/new/edit`}>
            <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Page
            </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Language</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pages.map((page) => (
              <TableRow key={page.id}>
                <TableCell className="font-medium">{page.title}</TableCell>
                <TableCell>/{page.language}/{page.slug}</TableCell>
                <TableCell>
                    <Badge variant="outline" className="uppercase">{page.language}</Badge>
                </TableCell>
                <TableCell>
                    <Badge variant={page.isPublished ? 'default' : 'secondary'}>
                        {page.isPublished ? 'Published' : 'Draft'}
                    </Badge>
                </TableCell>
                <TableCell>
                    <Link href={`/${lang}/admin/cms/pages/${page.id}/edit`}>
                        <Button variant="outline" size="icon">
                            <Pencil className="h-4 w-4" />
                        </Button>
                    </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
