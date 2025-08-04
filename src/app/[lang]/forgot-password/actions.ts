'use server';

import { db } from '@/lib/db';
import { userTable, verificationTokenTable } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import type { ActionResult } from '@/lib/form';
import type { Locale } from '@/i18n.config';
import crypto from 'crypto';
import { createTransport } from "nodemailer";
import { getDictionary } from '@/lib/get-dictionary';
import { getCachedSettings } from '@/lib/settings';

async function sendPasswordResetEmail(email: string, token: string, lang: Locale) {
    const settings = await getCachedSettings();
    const dictionary = await getDictionary(lang);
    const t = dictionary.emails.passwordReset;

    const transport = createTransport({
        host: settings['smtp_host'],
        port: parseInt(settings['smtp_port'] || '587', 10),
        auth: {
            user: settings['smtp_user'],
            pass: settings['smtp_pass'],
        },
    });

    const resetLink = `${process.env.NEXT_PUBLIC_BASE_URL}/${lang}/reset-password/${token}`;

    try {
        await transport.sendMail({
            to: email,
            from: settings['smtp_from'] || 'noreply@grandcinemas.com',
            subject: t.subject,
            html: `<p>${t.body.replace('{resetLink}', resetLink)}</p>`,
        });
        console.log(`Password reset email sent to ${email}`);
    } catch (error) {
        console.error('Failed to send password reset email:', error);
        throw new Error("Could not send the password reset email.");
    }
}

export async function requestPasswordReset(
    _prevState: any,
    formData: FormData
): Promise<ActionResult> {
    const email = formData.get('email') as string;
    const lang = formData.get('lang') as Locale;

    if (!email) {
        return { error: 'Email is required.' };
    }

    try {
        const user = await db.query.userTable.findFirst({
            where: eq(userTable.email, email),
        });

        if (!user) {
            // To prevent user enumeration, we return a success message even if the user doesn't exist.
            console.log(`Password reset requested for non-existent user: ${email}`);
            return { success: true };
        }
        
        // Invalidate any existing tokens for this user
        await db.delete(verificationTokenTable).where(eq(verificationTokenTable.identifier, email));

        const token = crypto.randomBytes(32).toString('hex');
        const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour expiry

        await db.insert(verificationTokenTable).values({
            identifier: email,
            token,
            expires,
        });

        await sendPasswordResetEmail(email, token, lang);
        
        return { success: true };

    } catch (error: any) {
        return { error: error.message || 'An unexpected error occurred.' };
    }
}
