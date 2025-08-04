import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { bookingTable } from '@/lib/db/schema';
import { auth } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { bookingId: string } }
) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const booking = await db.query.bookingTable.findFirst({
      where: eq(bookingTable.id, params.bookingId),
      with: {
        movie: true,
        // Removed showtime relation since we now store showtime data directly in booking
        // showtime: true
      }
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // Check if the booking belongs to the authenticated user
    if (booking.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Convert Date objects to ISO strings for client serialization
    const serializedBooking = {
      ...booking,
      showtimeDate: booking.showtimeDate.toISOString(),
      bookingTime: booking.bookingTime.toISOString(),
    };

    return NextResponse.json(serializedBooking);
  } catch (error) {
    console.error('Error fetching booking:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 