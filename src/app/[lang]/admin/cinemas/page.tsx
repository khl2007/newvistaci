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
import { getCinemas } from './actions';
import { SyncButton, ToggleSwitch } from './client-components';
import type { PageProps } from '@/types';
import type { Locale } from '@/i18n.config';


type PageParams = {
  lang: Locale;
  slug: string;
};

export default async function CinemasPage({ params : paramsPromise}: {params: Promise<PageParams>}) {
  const { lang } =await paramsPromise;
  const cinemas = await getCinemas();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Cinemas</CardTitle>
          <CardDescription>Manage cinemas available on the website.</CardDescription>
        </div>
        <SyncButton />
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>ID</TableHead>
              <TableHead>City</TableHead>
              <TableHead className="text-right">Enabled</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cinemas.map((cinema) => (
              <TableRow key={cinema.id}>
                <TableCell className="font-medium">{cinema.name}</TableCell>
                <TableCell>{cinema.id}</TableCell>
                <TableCell>{cinema.city || 'N/A'}</TableCell>
                <TableCell className="text-right">
                    <ToggleSwitch cinemaId={cinema.id} isEnabled={cinema.isEnabled} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
