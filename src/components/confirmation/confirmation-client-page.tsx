
'use client';

import { notFound, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, Clock, Film, Ticket, Users, Printer } from 'lucide-react';
import { useEffect } from 'react';
import type { Booking, Movie, Showtime } from '@/lib/db/schema';
import { useBookingStore } from '@/hooks/use-booking-store';
import type { Locale } from '@/i18n.config';

type BookingWithUser = Booking & {
    user: {
        username: string;
        email: string;
    } | null;
};

interface ConfirmationClientPageProps {
    booking: BookingWithUser;
    dictionary: any;
    lang: Locale;
    movie: Movie;
    showtime: Showtime;
    currency: string;
}

export function ConfirmationClientPage({ booking, dictionary, lang, movie, showtime, currency }: ConfirmationClientPageProps) {
    const clearBookingStore = useBookingStore(state => state.clearBooking);
    
    useEffect(() => {
        // We clear the client-side booking store as soon as we land on the confirmation page.
        clearBookingStore();
    }, [clearBookingStore]);

    if (!booking || !movie || !showtime) {
        notFound();
    }
    
    const customerName = booking.user?.username || booking.guestName;
    const customerEmail = booking.user?.email || booking.guestEmail;
    const movieTitle = movie.title?.[lang] || movie.title?.['en'] || 'N/A';
    const movieGenre = movie.genre?.[lang] || movie.genre?.['en'] || 'N/A';

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="max-w-2xl mx-auto">
                 <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold">{dictionary.confirmation.title}</h1>
                    <p className="text-muted-foreground mt-2">{dictionary.confirmation.subtitle} {customerEmail}</p>
                </div>

                <Card className="bg-card/80 backdrop-blur-sm">
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-2xl">{movieTitle}</CardTitle>
                                <CardDescription>{movieGenre}</CardDescription>
                            </div>
                            <div className="text-right">
                                <p className="font-bold text-primary">{dictionary.confirmation.cinemaName}</p>
                                <p className="text-xs text-muted-foreground">{dictionary.confirmation.cinemaLocation}</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="flex gap-6">
                            <div className="w-1/3">
                                {booking.qrCodeUrl && (
                                    <div className="bg-white p-2 rounded-lg">
                                        <Image 
                                            src={booking.qrCodeUrl}
                                            alt="Booking QR Code"
                                            width={200}
                                            height={200}
                                            className="mx-auto"
                                            data-ai-hint="qr code"
                                        />
                                    </div>
                                )}
                                <p className="text-xs text-center mt-2 text-muted-foreground">{dictionary.confirmation.qrInstruction}</p>
                            </div>
                            <div className="flex-1 space-y-3 text-right">
                                <div className="flex items-center justify-end gap-3"><span className="font-semibold">{new Date(booking.bookingTime).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</span><Calendar className="w-5 h-5 text-primary"/></div>
                                <div className="flex items-center justify-end gap-3"><span className="font-semibold">{showtime.time}</span><Clock className="w-5 h-5 text-primary"/></div>
                                <div className="flex items-center justify-end gap-3"><span className="font-semibold">{dictionary.confirmation.screen} {showtime.id.slice(-1)}</span><Film className="w-5 h-5 text-primary"/></div>
                                <Separator />
                                <div className="flex items-center justify-end gap-3"><span className="font-semibold">{Array.isArray(booking.seats) ? booking.seats.length : 0} {dictionary.confirmation.tickets}</span><Ticket className="w-5 h-5 text-primary"/></div>
                                <div className="flex items-center justify-end gap-3"><span className="font-semibold">{Array.isArray(booking.seats) ? booking.seats.join(', ') : ''}</span><Users className="w-5 h-5 text-primary"/></div>
                            </div>
                        </div>
                        <Separator className="my-6" />
                         <div className="flex justify-between items-center">
                            <div className="text-right">
                                <p className="text-sm text-muted-foreground">{dictionary.confirmation.bookingFor}</p>
                                <p className="font-bold">{customerName}</p>
                            </div>
                            <div className="text-left">
                                <p className="text-sm text-muted-foreground">{dictionary.confirmation.total}</p>
                                <p className="font-bold text-xl">{booking.totalPrice.toFixed(2)} {currency}</p>
                            </div>
                        </div>

                    </CardContent>
                </Card>
                <div className="mt-8 flex justify-center gap-4">
                    <Button variant="outline"><Printer className="ml-2" /> {dictionary.confirmation.printTicket}</Button>
                    <Link href={`/${lang}`}>
                        <Button>{dictionary.confirmation.backToHome}</Button>
                    </Link>
                </div>
            </div>
        </div>
    )
}
