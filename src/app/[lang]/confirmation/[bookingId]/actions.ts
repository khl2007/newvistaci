
'use server';

import { db } from '@/lib/db';
import { bookingTable, type Booking } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

// Define the type for the booking with user relation
type BookingWithUser = Booking & {
    user: {
        username: string;
        email: string;
    } | null;
};

export async function getBookingDetails(bookingId: string) {
    const booking = await db.query.bookingTable.findFirst({
        where: eq(bookingTable.id, bookingId),
        with: {
            user: true
        }
    });
    
    if (!booking) {
        return undefined;
    }
    
    // Convert Date objects to ISO strings for client serialization
    const serializedBooking = {
        ...booking,
        showtimeDate: booking.showtimeDate.toISOString(),
        bookingTime: booking.bookingTime.toISOString(),
    };
    
    return serializedBooking as BookingWithUser;
}
