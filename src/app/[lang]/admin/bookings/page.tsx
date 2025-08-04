
import type { PageProps } from '@/types';
import { BookingsPageClient } from './client-components';

type BookingsPageSearchParams = {
  q?: string;
  status?: string;
  from?: string;
  to?: string;
  page?: string;
  limit?: string;
};

export default async function BookingsPage({ params, searchParams }: PageProps<{}, BookingsPageSearchParams>) {
    const { lang } = await params;
    const resolvedSearchParams = await searchParams || {};
    return <BookingsPageClient lang={lang} searchParams={resolvedSearchParams} />;
}
