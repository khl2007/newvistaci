
import type { PageProps } from '@/types';
import { UsersPageClient } from './client-components';

type UsersPageSearchParams  = {
    showDialog?: string;
    edit?: string;
    q?: string;
    role?: string;
    page?: string;
    limit?: string;
}

export default async function UsersPage({ params, searchParams }: PageProps<{}, UsersPageSearchParams>) {
    const { lang } = await params;
    return <UsersPageClient lang={lang} />;
}
