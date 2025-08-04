
'use server';

import { db } from '@/lib/db';
import { userTable } from '@/lib/db/schema';
import bcryptjs from 'bcryptjs';
import { eq } from 'drizzle-orm';
import type { ActionResult } from '@/lib/form';
import type { Locale } from '@/i18n.config';
import { z } from 'zod';

function generateId(length: number): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

const phoneRegexes: Record<string, RegExp> = {
    '+966': /^5\d{8}$/, // Saudi Arabia
    '+971': /^\d{9}$/, // UAE
    '+965': /^\d{8}$/, // Kuwait
    '+973': /^\d{8}$/, // Bahrain
    '+974': /^\d{8}$/, // Qatar
    '+968': /^\d{8}$/, // Oman
};

const reservedUsernames = ['admin', 'administrator', 'user', 'root', 'support'];
const badWords = ['fuck', 'shit', 'bitch']; // Add more as needed

const signupSchema = z.object({
    username: z.string().min(3, { message: 'Username must be at least 3 characters' })
        .refine(name => !reservedUsernames.includes(name.toLowerCase()), { message: 'This username is reserved.' })
        .refine(name => !badWords.some(word => name.toLowerCase().includes(word)), { message: 'Username contains inappropriate words.' }),
    email: z.string().email({ message: 'Invalid email' }),
    password: z.string()
        .min(8, { message: 'Password must be at least 8 characters' })
        .regex(/[0-9]/, { message: 'Password must contain at least one number' })
        .regex(/[^a-zA-Z0-9]/, { message: 'Password must contain at least one symbol' }),
    password_confirmation: z.string(),
    country_code: z.enum(['+966', '+971', '+965', '+973', '+974', '+968']),
    phone: z.string().min(1, { message: "Phone number is required." }),
    birth_date: z.string().min(1, { message: 'Date of birth is required' }),
}).refine(data => data.password === data.password_confirmation, {
    message: "Passwords do not match",
    path: ["password_confirmation"],
}).refine(data => {
    const regex = phoneRegexes[data.country_code];
    return regex.test(data.phone);
}, {
    message: "Phone number is not valid for the selected country.",
    path: ["phone"],
});


export async function signup(_prevState: any, formData: FormData): Promise<ActionResult> {
  
  const rawFormData = Object.fromEntries(formData.entries());

  const validationResult = signupSchema.safeParse(rawFormData);

  if (!validationResult.success) {
    const errorMessages = validationResult.error.errors.map(e => e.message).join(', ');
    return { error: errorMessages };
  }
  
  const { username, email, password, country_code, phone, birth_date } = validationResult.data;
  
  const existingUser = await db.query.userTable.findFirst({
    where: eq(userTable.email, email),
  });

  if (existingUser) {
    return {
      error: 'This email is already registered',
    };
  }

  const hashedPassword = await bcryptjs.hash(password, 10);
  const userId = generateId(15);
  const fullPhoneNumber = `${country_code}${phone}`;
  const birthDate = new Date(birth_date);

  try {
    await db.insert(userTable).values({
      id: userId,
      name: username,
      email: email,
      hashedPassword: hashedPassword,
      phone: fullPhoneNumber,
      birthDate: birthDate,
      role: 'user',
    });
  } catch (e) {
    console.error('Signup database error:', e);
    return { error: 'An unexpected database error occurred.' };
  }
  
  return { success: true };
}
