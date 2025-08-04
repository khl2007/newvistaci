
import 'server-only'
import { cache } from 'react'
import { db } from '@/lib/db'

/**
 * Fetches all settings from the database and caches them for the duration of a request.
 * This prevents multiple database calls for the same settings within a single render pass.
 *
 * The cache is automatically busted when `revalidatePath` or `revalidateTag` is called.
 */
export const getCachedSettings = cache(async () => {
  console.log('Fetching settings from database...');
  const settings = await db.query.settingsTable.findMany();
  
  // Convert the array of settings into a key-value object for easier access
  return settings.reduce((acc, setting) => {
    if (setting.key && setting.value !== null && setting.value !== undefined) {
      acc[setting.key] = setting.value;
    }
    return acc;
  }, {} as Record<string, string>);
});
