
'use server';

import { db } from '@/lib/db';
import { bookingTable } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function getBookingDetailsByQRCode(bookingId: string) {
  try {
    const booking = await db.query.bookingTable.findFirst({
      where: eq(bookingTable.id, bookingId),
      with: {
        movie: {
          columns: {
            title: true,
          },
        },
        showtime: {
          columns: {
            time: true,
            date: true,
          },
        },
      },
    });

    if (!booking) {
      return { error: 'No booking found for this QR code.' };
    }

    // Convert Date objects to ISO strings for client serialization
    const serializedBooking = {
      ...booking,
      showtimeDate: booking.showtimeDate.toISOString(),
      bookingTime: booking.bookingTime.toISOString(),
      showtime: booking.showtime ? {
        ...booking.showtime,
        date: booking.showtime.date.toISOString(),
      } : null,
    };

    return { success: true, booking: serializedBooking };
  } catch (error) {
    console.error('Error fetching booking details:', error);
    return { error: 'A database error occurred.' };
  }
}
