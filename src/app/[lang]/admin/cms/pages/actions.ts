
'use server';

import { db } from '@/lib/db';
import { pageTable, type Page } from '@/lib/db/schema';
import { eq, asc, desc, and } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { ActionResult } from '@/lib/form';
import type { Locale } from '@/i18n.config';
import type { Data } from '@measured/puck';

function generateId(length: number): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

export async function getPages() {
  return await db.query.pageTable.findMany({
      orderBy: [asc(pageTable.title)]
  });
}

export async function getPageById(pageId: string) {
    return await db.query.pageTable.findFirst({
        where: eq(pageTable.id, pageId)
    });
}

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with -
    .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
    .replace(/\-\-+/g, '-');        // Replace multiple - with single -
}


export async function savePage(
    _prevState: any,
    formData: FormData
): Promise<ActionResult> {
    const pageId = formData.get('pageId') as string;
    const content = JSON.parse(formData.get('content') as string) as Data;
    const title = formData.get('title') as string;
    const language = formData.get('language') as Locale;
    const linkPlacement = (formData.get('linkPlacement') as 'header' | 'footer' | 'none') || 'none';

    if (!title) {
        return { error: 'Title is required.' };
    }
     if (!language) {
        return { error: 'Language is required.' };
    }

    let slug = slugify(title);
    if (!slug) {
        return { error: 'Could not generate a valid slug from the title.' };
    }

    // Check for slug uniqueness for the given language
    const checkSlug = async (currentSlug: string, currentLang: string, currentPageId?: string) => {
        const query = db.select({ id: pageTable.id }).from(pageTable).where(
            and(
                eq(pageTable.slug, currentSlug),
                eq(pageTable.language, currentLang)
            )
        ).limit(1);
        const existingPage = await query.get();

        if (existingPage && existingPage.id !== currentPageId) {
            return false; // Slug is in use by another page in the same language
        }
        return true; // Slug is available
    };

    if (pageId) {
        // --- UPDATE EXISTING PAGE ---
        const existingPage = await getPageById(pageId);
        if (!existingPage) return { error: 'Page not found.' };

        // If title changed, slug might change
        const newSlug = slugify(title);
        if (newSlug !== existingPage.slug || language !== existingPage.language) {
            const isSlugAvailable = await checkSlug(newSlug, language, pageId);
            if (!isSlugAvailable) {
                return { error: `Slug "${newSlug}" for this language is already in use. Please choose a different title.` };
            }
            slug = newSlug;
        }

        const data = {
            title,
            slug,
            content,
            language,
            linkPlacement,
            // Retain existing values for these properties unless they are explicitly changed in the UI
            isPublished: existingPage.isPublished,
            isContactPage: existingPage.isContactPage,
        };

        try {
            await db.update(pageTable).set(data).where(eq(pageTable.id, pageId));
        } catch (e: any) {
            console.error("Failed to update page:", e);
            return { error: 'Database error: Could not update the page.' };
        }

    } else {
        // --- CREATE NEW PAGE ---
        const isSlugAvailable = await checkSlug(slug, language);
        if (!isSlugAvailable) {
            return { error: `Slug "${slug}" for this language is already in use. Please choose a different title.` };
        }
        
        const data: Omit<Page, 'isPublished' | 'isContactPage'> & { isPublished: boolean, isContactPage: boolean } = {
            id: generateId(15),
            title,
            slug,
            content,
            language,
            linkPlacement,
            isPublished: true, 
            isContactPage: false,
        };

        try {
            await db.insert(pageTable).values(data);
        } catch (e: any) {
            console.error("Failed to create page:", e);
            return { error: 'Database error: Could not create the page.' };
        }
    }

    revalidatePath('/[lang]/admin/cms/pages', 'page');
    revalidatePath(`/${language}/${slug}`);
    revalidatePath('/', 'layout');

    return { success: true };
}


export async function deletePage(pageId: string, lang: Locale) {
    try {
        await db.delete(pageTable).where(eq(pageTable.id, pageId));
    } catch(e) {
        console.error("Failed to delete page:", e);
        // We are not returning an error here to satisfy the form action type.
        // The error will be logged on the server.
    }

    revalidatePath('/[lang]/admin/cms/pages', 'page');
    revalidatePath('/', 'layout'); // Revalidate all pages to reflect nav changes

    redirect(`/${lang}/admin/cms/pages`);
}
