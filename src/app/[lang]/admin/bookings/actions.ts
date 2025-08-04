
'use server';

import { db } from '@/lib/db';
import { bookingTable, movieTable, userTable, showtimeTable, type Booking } from '@/lib/db/schema';
import { desc, like, eq, and, or, sql, gte, lte } from 'drizzle-orm';
import type { Locale } from '@/i18n.config';

const ITEMS_PER_PAGE = 10;

interface GetBookingsParams {
  lang: Locale;
  query?: string;
  status?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export async function getBookings({ 
    lang, 
    query, 
    status, 
    from, 
    to,
    page = 1,
    limit = ITEMS_PER_PAGE
}: GetBookingsParams) {
  const conditions = [];

  if (status && status !== 'all') {
    conditions.push(eq(bookingTable.status, status as Booking['status']));
  }

  if (query) {
    const queryLike = `%${query}%`;
    conditions.push(
      or(
        like(bookingTable.guestName, queryLike),
        like(bookingTable.guestEmail, queryLike),
        like(movieTable.title, `%"${lang}":"%${query}%"%`),
        like(movieTable.title, `%"en":"%${query}%"%`)
      )
    );
  }

  if (from) {
      conditions.push(gte(bookingTable.bookingTime, new Date(from)));
  }
  if (to) {
      // Add one day to 'to' date to include the whole day
      const toDate = new Date(to);
      toDate.setDate(toDate.getDate() + 1);
      conditions.push(lte(bookingTable.bookingTime, toDate));
  }

  const offset = (page - 1) * limit;

  const [bookings, totalCountResult] = await Promise.all([
      db.select()
        .from(bookingTable)
        .leftJoin(userTable, eq(bookingTable.userId, userTable.id))
        .leftJoin(movieTable, eq(bookingTable.movieId, movieTable.id))
        .leftJoin(showtimeTable, eq(bookingTable.showtimeId, showtimeTable.id))
        .where(and(...conditions))
        .orderBy(desc(bookingTable.bookingTime))
        .limit(limit)
        .offset(offset),
      db.select({ count: sql<number>`count(*)` })
        .from(bookingTable)
        .leftJoin(movieTable, eq(bookingTable.movieId, movieTable.id)) // Join for filtering
        .where(and(...conditions))
  ]);

  const totalCount = totalCountResult[0]?.count || 0;
  const pageCount = Math.ceil(totalCount / limit);

  const structuredBookings = bookings.map(b => ({
    ...b.booking,
    showtimeDate: b.booking.showtimeDate.toISOString(),
    bookingTime: b.booking.bookingTime.toISOString(),
    user: b.user ? {
      name: b.user.name,
      email: b.user.email,
    } : null,
    movie: b.movie ? {
      title: b.movie.title,
    } : null,
    showtime: b.showtime ? {
      time: b.showtime.time,
      date: b.showtime.date.toISOString(),
    } : null,
  }));

  return { bookings: structuredBookings, pageCount };
}

export async function exportBookings(lang: Locale) {
    const bookings = await db.query.bookingTable.findMany({
        orderBy: [desc(bookingTable.bookingTime)],
        with: {
            user: { columns: { name: true, email: true } },
            movie: { columns: { title: true } },
            showtime: { columns: { date: true, time: true } }
        }
    });

    return bookings.map(b => ({
        ID: b.id,
        Customer: b.user?.name || b.guestName,
        Email: b.user?.email || b.guestEmail,
        Movie: b.movie?.title?.[lang] || b.movie?.title?.['en'] || 'N/A',
        Showtime: b.showtime ? `${new Date(b.showtime.date).toLocaleDateString()} ${b.showtime.time}` : 'N/A',
        Seats: Array.isArray(b.seats) ? b.seats.join(', ') : '',
        Total: b.totalPrice,
        Status: b.status,
        BookingTime: b.bookingTime.toISOString(),
    }));
}
