
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScannerClientPage } from './scanner-client-page';
import type { PageProps } from '@/types';
import type { Locale } from '@/i18n.config';

type PageParams = {
  lang: Locale;
};

export default async function ScanPage({ params: paramsPromise }: { params: Promise<PageParams> }) {
  const {lang} = await paramsPromise;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Scan QR Code</CardTitle>
        <CardDescription>Point the camera at a booking QR code to validate the ticket.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScannerClientPage lang={lang} />
      </CardContent>
    </Card>
  );
}
