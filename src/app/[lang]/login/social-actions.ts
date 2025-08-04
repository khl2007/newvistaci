
'use server';

import { db } from '@/lib/db';
import { settingsTable } from '@/lib/db/schema';
import { inArray } from 'drizzle-orm';

export async function getEnabledSocialLogins() {
    const settings = await db.query.settingsTable.findMany({
        where: inArray(settingsTable.key, ['social_google_enabled', 'social_facebook_enabled']),
    });

    const googleEnabled = settings.find(s => s.key === 'social_google_enabled')?.value === 'true';
    const facebookEnabled = settings.find(s => s.key === 'social_facebook_enabled')?.value === 'true';

    return {
        google: googleEnabled,
        facebook: facebookEnabled,
    };
}
