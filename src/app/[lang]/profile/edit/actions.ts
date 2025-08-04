
'use server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { userTable } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import type { ActionResult } from '@/lib/form';
import bcryptjs from 'bcryptjs';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';

const phoneRegexes: Record<string, RegExp> = {
    '+966': /^5\d{8}$/, // Saudi Arabia
    '+971': /^\d{9}$/, // UAE
    '+965': /^\d{8}$/, // Kuwait
    '+973': /^\d{8}$/, // Bahrain
    '+974': /^\d{8}$/, // Qatar
    '+968': /^\d{8}$/, // Oman
};

const updateUserSchema = z.object({
  name: z.string().min(3, { message: "Name must be at least 3 characters." }),
  country_code: z.enum(['+966', '+971', '+965', '+973', '+974', '+968']).optional(),
  phone: z.string().optional(),
  birth_date: z.string().optional(),
}).refine(data => {
    if (!data.phone || !data.country_code) return true; // Pass if phone is not provided
    const regex = phoneRegexes[data.country_code];
    return regex.test(data.phone);
}, {
    message: "Phone number is not valid for the selected country.",
    path: ["phone"],
});


export async function updateUserProfile(
    _prevState: any,
    formData: FormData
): Promise<ActionResult> {
    const session = await auth();
    if (!session?.user?.id) {
        return { error: 'You must be logged in to update your profile.' };
    }

    const rawFormData = Object.fromEntries(formData.entries());
    const validationResult = updateUserSchema.safeParse(rawFormData);

    if (!validationResult.success) {
        return { error: validationResult.error.errors.map(e => e.message).join(', ') };
    }

    const { name, phone, birth_date, country_code } = validationResult.data;
    const fullPhoneNumber = (phone && country_code) ? `${country_code}${phone}` : null;

    try {
        await db.update(userTable).set({
            name,
            phone: fullPhoneNumber,
            birthDate: birth_date ? new Date(birth_date) : null
        }).where(eq(userTable.id, session.user.id));
    } catch(e) {
        console.error("Failed to update profile:", e);
        return { error: "Database error: Could not update profile." };
    }

    revalidatePath('/[lang]/profile', 'page');
    return { success: true };
}


const changePasswordSchema = z.object({
    current_password: z.string(),
    new_password: z.string().min(8, { message: 'New password must be at least 8 characters.' }),
    confirm_password: z.string(),
}).refine(data => data.new_password === data.confirm_password, {
    message: "New passwords do not match.",
    path: ["confirm_password"],
});

export async function changePassword(
    _prevState: any,
    formData: FormData
): Promise<ActionResult> {
    const session = await auth();
    if (!session?.user?.id || !session.user.email) {
        return { error: 'You must be logged in.' };
    }
    
    const rawFormData = Object.fromEntries(formData.entries());
    const validationResult = changePasswordSchema.safeParse(rawFormData);

    if (!validationResult.success) {
        return { error: validationResult.error.errors.map(e => e.message).join(', ') };
    }

    const { current_password, new_password } = validationResult.data;

    try {
        const user = await db.query.userTable.findFirst({
            where: eq(userTable.email, session.user.email),
        });

        if (!user || !user.hashedPassword) {
            return { error: 'User not found or password not set.' };
        }
        
        const isPasswordCorrect = await bcryptjs.compare(current_password, user.hashedPassword);
        if (!isPasswordCorrect) {
            return { error: 'Incorrect current password.' };
        }

        const newHashedPassword = await bcryptjs.hash(new_password, 10);

        await db.update(userTable)
            .set({ hashedPassword: newHashedPassword })
            .where(eq(userTable.id, user.id));
        
        return { success: true };
        
    } catch(e) {
        console.error("Failed to change password:", e);
        return { error: "Database error: Could not change password." };
    }
}
