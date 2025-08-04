
'use server';

import { db } from '@/lib/db';
import { settingsTable } from '@/lib/db/schema';
import { revalidatePath } from 'next/cache';
import type { ActionResult } from '@/lib/form';

export async function getSettings() {
  return await db.query.settingsTable.findMany();
}

export async function saveSettings(
    _prevState: any,
    formData: FormData
): Promise<ActionResult> {
    const entries = Array.from(formData.entries());

    try {
        await db.transaction(async (tx) => {
            for (const [key, value] of entries) {
                if(typeof value === 'string') {
                    // Special handling for checkbox 'on' value
                    const finalValue = value === 'on' ? 'true' : value;

                    await tx.insert(settingsTable)
                        .values({ key, value: finalValue })
                        .onConflictDoUpdate({
                            target: settingsTable.key,
                            set: { value: finalValue },
                        });
                }
            }
        });
    } catch(e) {
        console.error("Failed to save settings:", e);
        return { error: "Database error: Could not save settings." };
    }

    // Revalidate the entire site layout to reflect changes everywhere
    // This will also bust the cache for our new getCachedSettings function
    revalidatePath('/', 'layout');
    return { success: true };
}
