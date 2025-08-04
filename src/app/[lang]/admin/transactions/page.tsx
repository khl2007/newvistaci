
import type { PageProps } from '@/types';
import { TransactionsPageClient } from './client-components';

type Transaction = Awaited<ReturnType<typeof import('./actions').getTransactions>>['transactions'][0];
type TransactionsPageSearchParams = {
    q?: string;
    gateway?: string;
    status?: string;
    page?: string;
    limit?: string;
};

export default async function TransactionsPage({ params, searchParams }: PageProps<{}, TransactionsPageSearchParams>) {
    const { lang } = await params;
    const resolvedSearchParams = await searchParams || {};
    return <TransactionsPageClient lang={lang} searchParams={resolvedSearchParams} />;
}
