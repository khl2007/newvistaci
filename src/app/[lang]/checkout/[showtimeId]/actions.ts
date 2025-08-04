
'use server';

import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { bookingTable, showtimeTable, userTable } from '@/lib/db/schema';
import type { ActionResult } from '@/lib/form';
import type { Seat, Concession } from '@/lib/mock-data';
import type { Locale } from '@/i18n.config';
import { eq } from 'drizzle-orm';

function generateId(length: number): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

interface SelectedConcession extends Concession {
    quantity: number;
}

export async function createPendingBooking(_prevState: any, formData: FormData): Promise<ActionResult> {
    const session = await auth();
    const user = session?.user;

    // --- Data Extraction from Form ---
    const showtimeId = formData.get('showtimeId') as string;
    const lang = formData.get('lang') as Locale;
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const phone = formData.get('phone') as string;
    const address = formData.get('address') as string;
    const birthDateStr = formData.get('birth_date') as string;
    const selectedSeats: Seat[] = JSON.parse(formData.get('selectedSeats') as string || '[]');
    const selectedConcessions: SelectedConcession[] = JSON.parse(formData.get('selectedConcessions') as string || '[]');
    const totalPrice: number = parseFloat(formData.get('totalPrice') as string || '0');
    const vistaOrderId = formData.get('vistaOrderId') as string;
    
    // --- Validation ---
    if (selectedSeats.length === 0) {
        return { error: 'Please select at least one seat.' };
    }
     if (!user && (!name || !email)) {
        return { error: 'Please provide a valid name and email for guest checkout.' };
    }

    const showtime = await db.query.showtimeTable.findFirst({
        where: eq(showtimeTable.id, showtimeId)
    });
    if (!showtime) {
        return { error: 'Showtime not found.' };
    }

    if (!vistaOrderId) {
        return { error: 'Valid booking ID not found. Your session may have expired. Please try again.' };
    }

    let guestName = name;
    let guestEmail = email;

    if (user && user.id) { // Check for user.id to satisfy TypeScript
        const dbUser = await db.query.userTable.findFirst({
            where: eq(userTable.id, user.id)
        });
        if (dbUser) {
            guestName = dbUser.name || guestName;
            guestEmail = dbUser.email;
        }
    }


    // --- Data Preparation ---
    const bookingId = generateId(15);
    const seatIds = selectedSeats.map(s => s.id); // Use the human-readable ID like 'A-15'
    const concessionInfo = selectedConcessions.map(c => `${c.name} (x${c.quantity})`);
    const birthDate = birthDateStr ? new Date(birthDateStr) : null;

    try {
        // --- Database Insertion ---
        await db.insert(bookingTable).values({
            id: bookingId,
            userId: user ? user.id : null,
            guestName: guestName,
            guestEmail: guestEmail,
            guestPhone: phone,
            guestAddress: address,
            guestBirthDate: birthDate,
            // Removed showtimeId foreign key - now storing showtime data directly
            // showtimeId: showtimeId,
            movieId: showtime.movieId,
            cinemaId: showtime.cinemaId,
            // Store showtime data directly to prevent data loss
            showtimeDate: showtime.date,
            showtimeTime: showtime.time,
            showtimeAvailableSeats: showtime.availableSeats,
            showtimeTotalSeats: showtime.totalSeats,
            seats: seatIds,
            concessions: concessionInfo.length > 0 ? concessionInfo : null,
            totalPrice: totalPrice,
            bookingTime: new Date(),
            vistaOrderId: vistaOrderId,
            status: 'pending', // Set status to pending
            // QR code will be generated after successful payment
        });
    } catch (e) {
        console.error("Database insertion failed: ", e);
        // Provide a more specific error if it's about a missing table
        if (e instanceof Error && e.message.includes('no such table')) {
             return { error: 'The database is not set up correctly. Please run database migrations.' };
        }
        return { error: 'Failed to save your booking to our database.' };
    }

    // --- Redirect on Success ---
    redirect(`/${lang}/payment/${bookingId}`);
}
