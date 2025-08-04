import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { eq, desc } from 'drizzle-orm';
import { bookingTable } from '@/lib/db/schema';
import { auth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const bookings = await db.query.bookingTable.findMany({
      where: eq(bookingTable.userId, session.user.id),
      orderBy: [desc(bookingTable.bookingTime)],
      with: {
        movie: true,
        showtime: true
      }
    });

    // Convert Date objects to ISO strings for client serialization
    const serializedBookings = bookings.map(booking => ({
      ...booking,
      showtimeDate: booking.showtimeDate.toISOString(),
      bookingTime: booking.bookingTime.toISOString(),
      showtime: booking.showtime ? {
        ...booking.showtime,
        date: booking.showtime.date.toISOString(),
      } : null,
    }));

    return NextResponse.json(serializedBookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 