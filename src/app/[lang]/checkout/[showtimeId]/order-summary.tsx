
'use client';
import type { Movie, Showtime } from '@/lib/db/schema';
import { useBookingStore } from '@/hooks/use-booking-store';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { Locale } from '@/i18n.config';

interface OrderSummaryProps {
    movie: Movie;
    showtime: Showtime;
    dictionary: any;
    currency: string;
    lang: Locale;
}

export function OrderSummary({ movie, showtime, dictionary, currency, lang }: OrderSummaryProps) {
    const { selectedSeats, selectedConcessions, ticketsPrice, concessionsPrice, totalPrice } = useBookingStore();

    return (
        <Card className="bg-card">
            <CardHeader>
                <CardTitle>{dictionary.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {selectedSeats.length > 0 && (
                    <div className="space-y-2">
                        {selectedSeats.map(seat => (
                            <div key={seat.id} className="flex justify-between text-sm">
                                <span className="text-muted-foreground">{`${dictionary.row} ${seat.row}, ${dictionary.seat} ${seat.number}`}</span>
                                <span className="font-mono">{seat.price.toFixed(2)} {currency}</span>
                            </div>
                        ))}
                    </div>
                )}


                {selectedConcessions.length > 0 && (
                    <>
                        <Separator />
                        <div className="space-y-2">
                            {selectedConcessions.map(concession => (
                                <div key={concession.id} className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">{concession.name} x{concession.quantity}</span>
                                    <span className="font-mono">{(concession.price * concession.quantity).toFixed(2)} {currency}</span>
                                </div>
                            ))}
                        </div>
                    </>
                )}
                
                <Separator />
                
                <div className="flex justify-between font-bold text-lg">
                    <span>{dictionary.total}</span>
                    <span>{totalPrice.toFixed(2)} {currency}</span>
                </div>
            </CardContent>
        </Card>
    )
}
