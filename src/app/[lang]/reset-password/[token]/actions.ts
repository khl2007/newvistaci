'use server';

import { db } from '@/lib/db';
import { userTable, verificationTokenTable } from '@/lib/db/schema';
import { eq, and, gte } from 'drizzle-orm';
import type { ActionResult } from '@/lib/form';
import bcryptjs from 'bcryptjs';
import { z } from 'zod';

const resetPasswordSchema = z.object({
    password: z.string()
        .min(8, { message: 'Password must be at least 8 characters' })
        .regex(/[0-9]/, { message: 'Password must contain at least one number' })
        .regex(/[^a-zA-Z0-9]/, { message: 'Password must contain at least one symbol' }),
    password_confirmation: z.string(),
}).refine(data => data.password === data.password_confirmation, {
    message: "Passwords do not match",
    path: ["password_confirmation"],
});

export async function validateResetToken(token: string): Promise<{ isValid: boolean; error?: string }> {
    if (!token) {
        return { isValid: false, error: 'Invalid token provided.' };
    }

    const storedToken = await db.query.verificationTokenTable.findFirst({
        where: and(
            eq(verificationTokenTable.token, token),
            gte(verificationTokenTable.expires, new Date())
        )
    });

    if (!storedToken) {
        return { isValid: false, error: 'This password reset link is invalid or has expired.' };
    }

    return { isValid: true };
}


export async function resetPassword(
    _prevState: any,
    formData: FormData
): Promise<ActionResult> {
    const token = formData.get('token') as string;
    const rawFormData = Object.fromEntries(formData.entries());
    const validationResult = resetPasswordSchema.safeParse(rawFormData);

    if (!validationResult.success) {
        const errorMessages = validationResult.error.errors.map(e => e.message).join(', ');
        return { error: errorMessages };
    }

    const { password } = validationResult.data;

    try {
        const tokenValidation = await validateResetToken(token);
        if (!tokenValidation.isValid) {
            return { error: tokenValidation.error };
        }
        
        const storedToken = await db.query.verificationTokenTable.findFirst({
            where: eq(verificationTokenTable.token, token)
        });
        
        const user = await db.query.userTable.findFirst({
            where: eq(userTable.email, storedToken!.identifier)
        });

        if (!user) {
            // This should ideally not happen if a token exists, but it's a good safeguard.
            return { error: 'User not found.' };
        }

        const hashedPassword = await bcryptjs.hash(password, 10);

        await db.transaction(async (tx) => {
            await tx.update(userTable)
                .set({ hashedPassword: hashedPassword })
                .where(eq(userTable.id, user.id));
            
            // Invalidate the token after use
            await tx.delete(verificationTokenTable)
                .where(eq(verificationTokenTable.identifier, user.email));
        });

        return { success: true };
        
    } catch (error: any) {
        return { error: 'An unexpected error occurred while resetting your password.' };
    }
}
