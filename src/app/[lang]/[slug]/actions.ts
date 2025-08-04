
'use server';

import { db } from '@/lib/db';
import { pageTable } from '@/lib/db/schema';
import { and, eq } from 'drizzle-orm';
import type { Locale } from '@/i18n.config';

export async function getPageData(slug: string, lang: Locale) {
    return db.query.pageTable.findFirst({
        where: and(
            eq(pageTable.slug, slug),
            eq(pageTable.language, lang)
        )
    });
}
