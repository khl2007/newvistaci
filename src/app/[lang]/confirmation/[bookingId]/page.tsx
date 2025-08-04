
import { notFound } from 'next/navigation';
import { getDictionary } from '@/lib/get-dictionary';
import { getBookingDetails } from './actions';
import { ConfirmationClientPage } from './confirmation-client-page';
import { db } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { movieTable, showtimeTable, settingsTable, cinemaTable } from '@/lib/db/schema';
import type { PageProps } from '@/types';
import type { Locale } from '@/i18n.config';

async function getMovieFromDb(movieId: string) {
    return db.query.movieTable.findFirst({ where: eq(movieTable.id, movieId) });
}

async function getShowtimeFromDb(showtimeId: string) {
    return db.query.showtimeTable.findFirst({ where: eq(showtimeTable.id, showtimeId) });
}

async function getCinemaFromDb(cinemaId: string) {
    return db.query.cinemaTable.findFirst({ where: eq(cinemaTable.id, cinemaId) });
}

async function getCurrency() {
    const setting = await db.query.settingsTable.findFirst({
        where: eq(settingsTable.key, 'currency')
    });
    return setting?.value || 'SAR';
}

type ConfirmationPageParams = {
  bookingId: string;
};

export default async function ConfirmationPage({ params: paramsPromise }: PageProps<ConfirmationPageParams>) {
    const { lang, bookingId } = await paramsPromise;
    const dictionary = await getDictionary(lang);
    const booking = await getBookingDetails(bookingId);

    if (!booking) {
        notFound();
    }

    // Fetch movie details for the client component
    const [movie, currency] = await Promise.all([
        getMovieFromDb(booking.movieId),
        getCurrency()
    ]);

     if (!movie) {
        notFound();
    }
    
    return (
        <ConfirmationClientPage
            booking={booking}
            dictionary={dictionary}
            lang={lang}
            movie={movie}
            currency={currency}
        />
    );
}
