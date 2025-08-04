
'use server';

import { db } from '@/lib/db';
import { bookingTable, movieTable, userTable, settingsTable } from '@/lib/db/schema';
import { eq, sql, desc, and, gte, lte } from 'drizzle-orm';
import type { Locale } from '@/i18n.config';

export async function getDashboardStats(lang: Locale) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const [
        totalUsersResult,
        totalRevenueResult,
        totalBookingsResult,
        todayBookingsResult,
        yesterdayBookingsResult,
        recentBookings,
        topMoviesResult,
        currencySetting
    ] = await Promise.all([
        db.select({ count: sql<number>`count(*)` }).from(userTable),
        db.select({ total: sql<number>`sum(${bookingTable.totalPrice})` }).from(bookingTable).where(eq(bookingTable.status, 'confirmed')),
        db.select({ count: sql<number>`count(*)` }).from(bookingTable).where(eq(bookingTable.status, 'confirmed')),
        db.select({ count: sql<number>`count(*)` }).from(bookingTable).where(and(eq(bookingTable.status, 'confirmed'), gte(bookingTable.bookingTime, today))),
        db.select({ count: sql<number>`count(*)` }).from(bookingTable).where(and(eq(bookingTable.status, 'confirmed'), gte(bookingTable.bookingTime, yesterday), lte(bookingTable.bookingTime, today))),
        db.query.bookingTable.findMany({
            where: eq(bookingTable.status, 'confirmed'),
            orderBy: [desc(bookingTable.bookingTime)],
            limit: 5,
            with: {
                user: { columns: { name: true, email: true } },
                movie: { columns: { title: true } }
            }
        }),
        db.select({
            movieId: movieTable.id,
            title: movieTable.title,
            posterUrl: movieTable.posterUrl,
            totalRevenue: sql<number>`sum(${bookingTable.totalPrice})`.mapWith(Number),
            bookingsCount: sql<number>`count(${bookingTable.id})`.mapWith(Number)
        })
        .from(bookingTable)
        .leftJoin(movieTable, eq(bookingTable.movieId, movieTable.id))
        .where(eq(bookingTable.status, 'confirmed'))
        .groupBy(movieTable.id)
        .orderBy(desc(sql<number>`sum(${bookingTable.totalPrice})`))
        .limit(5),
        db.query.settingsTable.findFirst({
            where: eq(settingsTable.key, 'currency'),
        })
    ]);

    const totalUsers = totalUsersResult[0]?.count || 0;
    const totalRevenue = totalRevenueResult[0]?.total || 0;
    const totalBookings = totalBookingsResult[0]?.count || 0;
    const todayBookings = todayBookingsResult[0]?.count || 0;
    const yesterdayBookings = yesterdayBookingsResult[0]?.count || 0;

    const bookingChange = yesterdayBookings > 0 ? ((todayBookings - yesterdayBookings) / yesterdayBookings) * 100 : (todayBookings > 0 ? 100 : 0);
    
    // Convert Date objects to ISO strings for client serialization
    const serializedRecentBookings = recentBookings.map(booking => ({
        ...booking,
        showtimeDate: booking.showtimeDate.toISOString(),
        bookingTime: booking.bookingTime.toISOString(),
    }));
    
    return {
        totalUsers,
        totalRevenue,
        totalBookings,
        todayBookings,
        bookingChange,
        recentBookings: serializedRecentBookings,
        topMovies: topMoviesResult,
        currency: currencySetting?.value || 'SAR',
    };
}
