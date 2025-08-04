
'use server';

import { db } from '@/lib/db';
import { userTable, type User } from '@/lib/db/schema';
import { desc, like, eq, and, or, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import type { ActionResult } from '@/lib/form';
import bcryptjs from 'bcryptjs';

const ITEMS_PER_PAGE = 10;

interface GetUsersParams {
  query?: string;
  role?: string;
  page?: number;
  limit?: number;
}

function generateId(length: number): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}


export async function getUsers({ 
    query, 
    role, 
    page = 1,
    limit = ITEMS_PER_PAGE
}: GetUsersParams) {
  const conditions = [];

  if (role && role !== 'all') {
    conditions.push(eq(userTable.role, role as 'admin' | 'user' | 'scanner'));
  }

  if (query) {
    const queryLike = `%${query}%`;
    conditions.push(
      or(
        like(userTable.name, queryLike),
        like(userTable.email, queryLike)
      )
    );
  }

  const offset = (page - 1) * limit;

  const [users, totalCountResult] = await Promise.all([
      db.query.userTable.findMany({
        where: and(...conditions),
        orderBy: [desc(userTable.email)],
        limit: limit,
        offset: offset,
      }),
      db.select({ count: sql<number>`count(*)` })
        .from(userTable)
        .where(and(...conditions))
  ]);

  const totalCount = totalCountResult[0]?.count || 0;
  const pageCount = Math.ceil(totalCount / limit);

  return { users, pageCount };
}

export async function saveUser(
    _prevState: any,
    formData: FormData
): Promise<ActionResult> {
    const userId = formData.get('userId') as string;
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const role = formData.get('role') as 'admin' | 'user' | 'scanner';
    const phone = formData.get('phone') as string | null;
    const birthDateStr = formData.get('birth_date') as string | null;
    const isVerified = formData.get('emailVerified') === 'on';

    if (!name || !email || !role) {
        return { error: 'Name, email, and role are required.' };
    }
    if (!userId && !password) {
        return { error: 'Password is required for new users.' };
    }

    try {
        const existingUser = await db.query.userTable.findFirst({
            where: eq(userTable.email, email),
        });

        if (existingUser && existingUser.id !== userId) {
            return { error: `The email "${email}" is already in use.` };
        }
        
        const data: Partial<Omit<User, 'email'>> & { email: string; hashedPassword?: string } = { name, email, role, phone };
        
        if (password) {
            data.hashedPassword = await bcryptjs.hash(password, 10);
        }

        if (birthDateStr) {
            data.birthDate = new Date(birthDateStr);
        }

        data.emailVerified = isVerified ? new Date() : null;

        if (userId) {
            await db.update(userTable).set(data).where(eq(userTable.id, userId));
        } else {
            const newUserId = generateId(15);
            await db.insert(userTable).values({ ...data, id: newUserId });
        }
    } catch (e: any) {
        console.error("Failed to save user:", e);
        return { error: 'Database error: Could not save user.' };
    }

    revalidatePath('/[lang]/admin/users');
    return { success: true };
}

export async function deleteUser(userId: string) {
    try {
        await db.delete(userTable).where(eq(userTable.id, userId));
    } catch(e) {
        console.error("Failed to delete user:", e);
    }
    revalidatePath('/[lang]/admin/users', 'page');
}


export async function exportUsers() {
    const users = await db.query.userTable.findMany({
        orderBy: [desc(userTable.name)]
    });

    return users.map(user => ({
        ID: user.id,
        Name: user.name,
        Email: user.email,
        Phone: user.phone,
        Role: user.role,
        Verified: !!user.emailVerified,
        LastLogin: user.lastLogin ? user.lastLogin.toISOString() : 'N/A',
    }));
}
