
import { notFound } from 'next/navigation';
import { getDictionary } from '@/lib/get-dictionary';
import type { Locale } from '@/i18n.config';
import { db } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { bookingTable, settingsTable, movieTable, showtimeTable } from '@/lib/db/schema';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';
import { BookingHeader } from '@/components/booking/booking-header';
import { confirmPayAtCounter } from './actions';
import { StripePaymentForm } from './stripe-payment-form';
import { PayPalButtonsWrapper } from './paypal-buttons-wrapper';
import { PayTabsPaymentButton } from './paytabs-payment-button';
import { LemonSqueezyPaymentButton } from './lemonsqueezy-payment-button';
import type { PageProps } from '@/types';
import { getCachedSettings } from '@/lib/settings';

// Type for serialized booking data (with string dates instead of Date objects)
type SerializedBooking = Omit<typeof bookingTable.$inferSelect, 'showtimeDate' | 'bookingTime' | 'guestBirthDate'> & {
    showtimeDate: string;
    bookingTime: string;
    guestBirthDate: string | null;
};

async function getBookingDetails(bookingId: string): Promise<SerializedBooking | null> {
    const booking = await db.query.bookingTable.findFirst({
        where: eq(bookingTable.id, bookingId),
    });
    
    if (!booking) return null;
    
    // Serialize Date objects to ISO strings for client components
    return {
        ...booking,
        showtimeDate: booking.showtimeDate.toISOString(),
        bookingTime: booking.bookingTime.toISOString(),
        guestBirthDate: booking.guestBirthDate ? booking.guestBirthDate.toISOString() : null,
    };
}

async function getPaymentSettings() {
    const keys = [
        'payment_arrival_enabled',
        'payment_paypal_enabled',
        'payment_paypal_client_id',
        'payment_stripe_enabled',
        'payment_stripe_pk',
        'payment_paytabs_enabled',
        'payment_lemonsqueezy_enabled',
        'currency'
    ];
    const settings = await db.query.settingsTable.findMany({
        where: (table, { inArray }) => inArray(table.key, keys)
    });

    const settingsMap = settings.reduce((acc, setting) => {
        acc[setting.key] = setting.value;
        return acc;
    }, {} as Record<string, string | null>);

    return {
        arrivalEnabled: settingsMap.payment_arrival_enabled === 'true',
        paypalEnabled: settingsMap.payment_paypal_enabled === 'true',
        paypalClientId: settingsMap.payment_paypal_client_id,
        stripeEnabled: settingsMap.payment_stripe_enabled === 'true',
        stripePublishableKey: settingsMap.payment_stripe_pk,
        paytabsEnabled: settingsMap.payment_paytabs_enabled === 'true',
        lemonSqueezyEnabled: settingsMap.payment_lemonsqueezy_enabled === 'true',
        currency: settingsMap.currency || 'SAR',
    };
}

function PayAtCounterForm({ bookingId, lang }: { bookingId: string, lang: Locale }) {
    const confirmPayAtCounterWithId = confirmPayAtCounter.bind(null, bookingId, lang);
    return (
        <form action={confirmPayAtCounterWithId}>
            <Button type="submit" className="w-full h-12 text-base" size="lg">Pay at Cinema Counter</Button>
        </form>
    )
}

type PaymentPageParams = {
  bookingId: string;
};

export default async function PaymentPage({ params: paramsPromise }: PageProps<PaymentPageParams>) {
    const { lang, bookingId } = await paramsPromise;
    const dictionary = await getDictionary(lang);
    const booking: SerializedBooking | null = await getBookingDetails(bookingId);
    
    if (!booking || booking.status !== 'pending') {
        notFound();
    }
    
    const paymentSettings = await getPaymentSettings();
    const movieData = await db.query.movieTable.findFirst({ where: eq(movieTable.id, booking.movieId) });
    
    if (!movieData) {
        notFound();
    }
    
    // Serialize movie data to ensure no Date objects
    const movie = {
        ...movieData,
        openingDate: movieData.openingDate ? movieData.openingDate.toISOString() : null,
    };
    
    // Since we denormalized showtime data, we don't need to fetch from showtime table
    // The showtime data is now stored directly in the booking table
    const showtime = {
        id: booking.id, // Use booking ID as showtime ID
        date: booking.showtimeDate,
        time: booking.showtimeTime,
        availableSeats: booking.showtimeAvailableSeats,
        totalSeats: booking.showtimeTotalSeats,
    };

    const movieTitle = movie.title?.[lang] || movie.title?.['en'] || 'N/A';
    
    const settings = await getCachedSettings();
    const siteNameSetting = settings['site_name'];
    let siteName = 'Grand Cinemas';
    if (siteNameSetting) {
        try {
            const siteNameJson = JSON.parse(siteNameSetting);
            siteName = siteNameJson[lang] || siteNameJson['en'] || 'Grand Cinemas';
        } catch {
            siteName = siteNameSetting;
        }
    }
    const logoUrl = settings['logo_url'] || '';

    return (
        <div className="bg-background min-h-screen">
            <BookingHeader 
                dictionary={dictionary.booking} 
                lang={lang} 
                movieId={movie.id}
                siteName={siteName}
                logoUrl={logoUrl}
            />
            <div className="container mx-auto px-4 py-8 max-w-2xl">
                <h1 className="text-3xl font-bold text-center mb-6">Complete Your Payment</h1>

                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle>Order Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex gap-4">
                            <div className="w-1/4 relative aspect-[2/3]">
                                <Image src={movie.posterUrl!} alt={movieTitle} fill className="object-cover rounded-md" data-ai-hint={movie.dataAiHint || ''}/>
                            </div>
                            <div className="flex-1">
                                <h2 className="text-xl font-bold">{movieTitle}</h2>
                                <p className="text-muted-foreground">{new Date(showtime.date).toLocaleDateString(lang, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} at {showtime.time}</p>
                                <p className="text-muted-foreground">Seats: {Array.isArray(booking.seats) ? booking.seats.join(', ') : ''}</p>
                            </div>
                        </div>
                        <Separator className="my-4" />
                        <div className="flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span>{booking.totalPrice.toFixed(2)} {paymentSettings.currency}</span>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Select a Payment Method</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {paymentSettings.arrivalEnabled && (
                            <PayAtCounterForm bookingId={bookingId} lang={lang} />
                        )}
                        {paymentSettings.paypalEnabled && paymentSettings.paypalClientId && (
                           <PayPalButtonsWrapper 
                                lang={lang}
                                booking={booking as any}
                                dictionary={dictionary.checkout.payment}
                                paypalClientId={paymentSettings.paypalClientId}
                           />
                        )}
                        {paymentSettings.stripeEnabled && paymentSettings.stripePublishableKey && (
                            <StripePaymentForm
                                lang={lang}
                                booking={booking as any}
                                dictionary={dictionary.checkout.payment}
                                stripePublishableKey={paymentSettings.stripePublishableKey}
                            />
                        )}
                         {paymentSettings.paytabsEnabled && (
                            <PayTabsPaymentButton
                                bookingId={bookingId}
                                lang={lang}
                            />
                        )}
                        {paymentSettings.lemonSqueezyEnabled && (
                            <LemonSqueezyPaymentButton
                                bookingId={bookingId}
                                lang={lang}
                            />
                        )}

                        {!paymentSettings.arrivalEnabled && !paymentSettings.paypalEnabled && !paymentSettings.stripeEnabled && !paymentSettings.paytabsEnabled && !paymentSettings.lemonSqueezyEnabled && (
                            <p className="text-muted-foreground text-center">No payment methods are currently configured. Please contact support.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
