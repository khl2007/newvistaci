
'use server';

import { signOut } from '@/lib/auth';
import { redirect } from 'next/navigation';
import type { Locale } from '@/i18n.config';
import { db } from '@/lib/db';
import { eq, desc } from 'drizzle-orm';
import { bookingTable } from '@/lib/db/schema';


export async function logout(lang: Locale) {
    await signOut({ redirectTo: `/${lang}/login` });
}

export async function getProfileData(userId: string) {
    const allBookings = await db.query.bookingTable.findMany({
        where: eq(bookingTable.userId, userId),
        orderBy: [desc(bookingTable.bookingTime)],
        with: {
            movie: true,
            showtime: true
        }
    });

    const now = new Date();
    
    const upcomingBookings = allBookings.filter(b => b.showtime && new Date(b.showtime.date) >= now);
    const pastBookings = allBookings.filter(b => b.showtime && new Date(b.showtime.date) < now);

    // Convert Date objects to ISO strings for client serialization
    const serializeBookings = (bookings: typeof allBookings) => bookings.map(booking => ({
        ...booking,
        showtimeDate: booking.showtimeDate.toISOString(),
        bookingTime: booking.bookingTime.toISOString(),
        showtime: booking.showtime ? {
            ...booking.showtime,
            date: booking.showtime.date.toISOString(),
        } : null,
    }));

    return { 
        upcomingBookings: serializeBookings(upcomingBookings), 
        pastBookings: serializeBookings(pastBookings) 
    };
}
