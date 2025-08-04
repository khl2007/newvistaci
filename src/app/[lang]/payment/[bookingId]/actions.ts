
'use server';

import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { bookingTable, settingsTable, movieTable, showtimeTable, paymentTransactionTable } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import type { Locale } from '@/i18n.config';
import { revalidatePath } from 'next/cache';
import Stripe from 'stripe';
import { createTransport } from 'nodemailer';
import { getDictionary } from '@/lib/get-dictionary';
import paypal from '@paypal/checkout-server-sdk';
import axios from 'axios';
import crypto from 'crypto';


async function getPayPalClient() {
    const settings = await db.query.settingsTable.findMany({
        where: (table, { inArray }) => inArray(table.key, ['payment_paypal_client_id', 'payment_paypal_client_secret'])
    });
    const clientId = settings.find(s => s.key === 'payment_paypal_client_id')?.value;
    const clientSecret = settings.find(s => s.key === 'payment_paypal_client_secret')?.value;
    
    if (!clientId || !clientSecret) {
        throw new Error('PayPal client ID or secret is not configured.');
    }

    const environment = new paypal.core.SandboxEnvironment(clientId, clientSecret);
    return new paypal.core.PayPalHttpClient(environment);
}

// --- Email Sending Logic ---
async function sendBookingConfirmationEmail(bookingId: string, lang: Locale) {
    const settings = await db.query.settingsTable.findMany();
    const getSetting = (key: string) => settings.find(s => s.key === key)?.value || '';

    const bookingConfirmationEnabled = getSetting('booking_confirmation_email_enabled') === 'true';
    if (!bookingConfirmationEnabled) {
        console.log('Booking confirmation emails are disabled. Skipping.');
        return;
    }

    const booking = await db.query.bookingTable.findFirst({ where: eq(bookingTable.id, bookingId) });
    if (!booking || !booking.guestEmail) {
        console.error('Could not send email: Booking not found or no email address.');
        return;
    }

    const movie = await db.query.movieTable.findFirst({ where: eq(movieTable.id, booking.movieId) });
    const showtime = await db.query.showtimeTable.findFirst({ where: eq(showtimeTable.id, booking.showtimeId) });
    if (!movie || !showtime) {
        console.error('Could not send email: Movie or Showtime details missing.');
        return;
    }

    const dictionary = await getDictionary(lang);
    const t = dictionary.confirmation;
    
    const movieTitle = movie.title?.[lang] || movie.title?.['en'] || 'N/A';
    const showtimeDate = new Date(showtime.date).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' });

    try {
        const transport = createTransport({
            host: getSetting('smtp_host'),
            port: parseInt(getSetting('smtp_port') || '587', 10),
            auth: {
                user: getSetting('smtp_user'),
                pass: getSetting('smtp_pass'),
            },
        });
        
        await transport.sendMail({
            to: booking.guestEmail,
            from: getSetting('smtp_from'),
            subject: `${t.title} - ${movieTitle}`,
            html: `... email html ...` // Keeping it concise for brevity
        });
        console.log(`Booking confirmation email sent to ${booking.guestEmail}`);
    } catch (error) {
        console.error('Failed to send booking confirmation email:', error);
    }
}


// --- Generic Booking Confirmation (Exported for reuse) ---
export async function confirmBookingInDb(bookingId: string, lang: Locale, transactionDetails?: Omit<typeof paymentTransactionTable.$inferInsert, 'id' | 'bookingId' | 'amount' | 'currency' | 'createdAt' | 'status'>): Promise<{ qrCodeUrl?: string; error?: string }> {
    const booking = await db.query.bookingTable.findFirst({
        where: eq(bookingTable.id, bookingId),
    });

    if (!booking) {
        return { error: 'Booking not found.' };
    }

    if (booking.status === 'confirmed' && booking.qrCodeUrl) {
        return { qrCodeUrl: booking.qrCodeUrl };
    }

    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${bookingId}`;

    await db.transaction(async (tx) => {
        await tx.update(bookingTable)
            .set({ 
                status: 'confirmed', 
                qrCodeUrl: qrCodeUrl 
            })
            .where(eq(bookingTable.id, bookingId));
        
        if (transactionDetails) {
            const currencySetting = await tx.query.settingsTable.findFirst({ where: eq(settingsTable.key, 'currency') });
            await tx.insert(paymentTransactionTable).values({
                id: crypto.randomUUID(),
                bookingId: booking.id,
                amount: booking.totalPrice,
                currency: currencySetting?.value || 'SAR',
                status: 'completed',
                createdAt: new Date(),
                ...transactionDetails
            });
        }
    });
    
    sendBookingConfirmationEmail(bookingId, lang).catch(console.error);
    
    return { qrCodeUrl };
}


// --- Payment Method Specific Actions ---
export async function confirmPayAtCounter(bookingId: string, lang: Locale) {
    if (!bookingId) {
        throw new Error('Booking ID is missing.');
    }
    try {
        const { error } = await confirmBookingInDb(bookingId, lang, { gateway: 'pay_at_counter' });
        if (error) {
            throw new Error(error);
        }
    } catch (error) {
        console.error("Failed to confirm pay-at-counter booking:", error);
        throw error;
    }
    revalidatePath(`/${lang}/confirmation/${bookingId}`);
    redirect(`/${lang}/confirmation/${bookingId}`);
}

export async function createStripePaymentIntent(bookingId: string): Promise<{ clientSecret: string | null; error?: string }> {
    return { clientSecret: null, error: 'Stripe not implemented in this change' };
}

export async function confirmStripePayment(bookingId: string, lang: Locale) {
    if (!bookingId) return { error: 'Booking ID is missing.' };
    try {
        const { error } = await confirmBookingInDb(bookingId, lang);
        if (error) return { error };
    } catch (error: any) {
        console.error("Failed to confirm Stripe booking:", error);
        return { error: error.message || 'An unknown error occurred.' };
    }
    revalidatePath(`/${lang}/confirmation/${bookingId}`);
    redirect(`/${lang}/confirmation/${bookingId}`);
}

// --- PayPal Actions ---
export async function createPayPalOrder(bookingId: string): Promise<{ orderID?: string; error?: string }> {
    try {
        const [booking, currencySetting] = await Promise.all([
             db.query.bookingTable.findFirst({ where: eq(bookingTable.id, bookingId) }),
             db.query.settingsTable.findFirst({ where: eq(settingsTable.key, 'currency') })
        ]);
        
        if (!booking) return { error: 'Booking not found.' };

        const client = await getPayPalClient();
        const request = new paypal.orders.OrdersCreateRequest();
        request.prefer("return=representation");
        request.requestBody({
            intent: 'CAPTURE',
            purchase_units: [{
                amount: {
                    currency_code: currencySetting?.value || 'SAR',
                    value: booking.totalPrice.toFixed(2),
                },
                description: `Booking for ${booking.id}`,
                 invoice_id: booking.id,
            }]
        });

        const order = await client.execute(request);
        return { orderID: order.result.id };
    } catch (err) {
        console.error('Error creating PayPal order:', err);
        return { error: 'Could not create PayPal order.' };
    }
}

export async function capturePayPalOrder(orderID: string, bookingId: string, lang: Locale): Promise<{ error?: string }> {
    try {
        const client = await getPayPalClient();
        const request = new paypal.orders.OrdersCaptureRequest(orderID);
        request.requestBody({}); // Empty body for capture

        const capture = await client.execute(request);
        
        if (capture.result.status === 'COMPLETED') {
            const { error } = await confirmBookingInDb(bookingId, lang, {
                gateway: 'paypal',
                transactionId: capture.result.id,
                paymentMethodDetails: capture.result.payer
            });
            if (error) {
                return { error };
            }
            return {};
        } else {
            return { error: 'PayPal payment was not completed successfully.' };
        }
    } catch (err) {
        console.error('Error capturing PayPal order:', err);
        return { error: 'Failed to capture PayPal payment.' };
    }
}

// --- PayTabs Actions ---
const getPayTabsApiEndpoint = (region: string) => {
    const endpoints: { [key: string]: string } = {
        ARE: 'https://secure.paytabs.com/payment/request',
        SAU: 'https://secure.sa.paytabs.com/payment/request',
        EGY: 'https://secure.egypt.paytabs.com/payment/request',
        GLOBAL: 'https://secure.global.paytabs.com/payment/request',
    };
    return endpoints[region] || endpoints['GLOBAL'];
};

export async function createPayTabsPaymentPage(bookingId: string, lang: Locale): Promise<{ redirectUrl?: string; error?: string }> {
    try {
        const [booking, settings] = await Promise.all([
            db.query.bookingTable.findFirst({ where: eq(bookingTable.id, bookingId) }),
            db.query.settingsTable.findMany({
                where: (table, { inArray }) => inArray(table.key, [
                    'payment_paytabs_profile_id',
                    'payment_paytabs_server_key',
                    'payment_paytabs_region',
                    'currency'
                ])
            })
        ]);
        
        const getSetting = (key: string) => settings.find(s => s.key === key)?.value;

        if (!booking) return { error: 'Booking not found.' };

        const profileId = getSetting('payment_paytabs_profile_id');
        const serverKey = getSetting('payment_paytabs_server_key');
        const region = getSetting('payment_paytabs_region');
        
        if (!profileId || !serverKey || !region) {
            return { error: 'PayTabs is not configured correctly.' };
        }

        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
        
        const payload = {
            profile_id: parseInt(profileId, 10),
            tran_type: "sale",
            tran_class: "ecom",
            cart_id: booking.id,
            cart_description: `Booking for Movie ID ${booking.movieId}`,
            cart_currency: getSetting('currency') || 'SAR',
            cart_amount: booking.totalPrice,
            return: `${baseUrl}/${lang}/confirmation/${booking.id}`,
            callback: `${baseUrl}/api/paytabs/callback`,
            customer_details: {
                name: booking.guestName || "Guest User",
                email: booking.guestEmail || "guest@example.com",
                phone: booking.guestPhone || "0500000000",
                street1: booking.guestAddress || "N/A",
                city: "N/A",
                state: "N/A",
                country: "SA",
                zip: "12345"
            },
        };

        const response = await axios.post(getPayTabsApiEndpoint(region), payload, {
            headers: {
                'Authorization': serverKey,
                'Content-Type': 'application/json',
            },
        });

        if (response.data.redirect_url) {
            return { redirectUrl: response.data.redirect_url };
        } else {
            console.error('[PayTabs Error]', response.data);
            return { error: response.data.message || 'Failed to create payment page.' };
        }

    } catch (error: any) {
        console.error('Error creating PayTabs payment page:', error.response?.data || error.message);
        return { error: 'Could not connect to PayTabs.' };
    }
}


// --- Lemon Squeezy Actions ---
export async function createLemonSqueezyCheckout(bookingId: string, lang: Locale): Promise<{ redirectUrl?: string; error?: string }> {
    try {
        const booking = await db.query.bookingTable.findFirst({
            where: eq(bookingTable.id, bookingId),
            with: { movie: true }
        });

        const settings = await db.query.settingsTable.findMany({
            where: (table, { inArray }) => inArray(table.key, [
                'payment_lemonsqueezy_api_key',
                'payment_lemonsqueezy_store_id',
                'currency'
            ])
        });

        const getSetting = (key: string) => settings.find(s => s.key === key)?.value;
        if (!booking || !booking.movie) return { error: 'Booking or Movie not found.' };
        
        const apiKey = getSetting('payment_lemonsqueezy_api_key');
        const storeId = getSetting('payment_lemonsqueezy_store_id');
        const currency = getSetting('currency') || 'SAR';

        if (!apiKey || !storeId) return { error: 'Lemon Squeezy is not configured correctly.' };

        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
        const movieTitle = booking.movie.title?.[lang] || booking.movie.title?.['en'] || 'Movie Ticket';

        const payload = {
            data: {
                type: "checkouts",
                attributes: {
                    checkout_data: {
                        email: booking.guestEmail,
                        custom: {
                            booking_id: booking.id,
                            lang: lang
                        }
                    },
                    product_options: {
                        name: movieTitle,
                        description: `Seats: ${Array.isArray(booking.seats) ? booking.seats.join(', ') : ''}`,
                        receipt_button_text: "View Your Ticket",
                        receipt_link_url: `${baseUrl}/${lang}/confirmation/${booking.id}`,
                        redirect_url: `${baseUrl}/${lang}/confirmation/${booking.id}`,
                    },
                    custom_price: booking.totalPrice * 100, // Price in cents
                },
                relationships: {
                    store: {
                        data: {
                            type: "stores",
                            id: storeId.toString()
                        }
                    }
                }
            }
        };

        const response = await axios.post('https://api.lemonsqueezy.com/v1/checkouts', payload, {
            headers: {
                'Accept': 'application/vnd.api+json',
                'Content-Type': 'application/vnd.api+json',
                'Authorization': `Bearer ${apiKey}`,
            },
        });

        const checkoutUrl = response.data?.data?.attributes?.url;
        if (checkoutUrl) {
            return { redirectUrl: checkoutUrl };
        } else {
            console.error('[LemonSqueezy Error]', response.data);
            return { error: 'Failed to create Lemon Squeezy checkout.' };
        }
    } catch (error: any) {
        console.error('Error creating Lemon Squeezy checkout:', error.response?.data || error.message);
        return { error: 'Could not connect to Lemon Squeezy.' };
    }
}
