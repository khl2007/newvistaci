
'use client';
import { useParams, useRouter } from 'next/navigation';
import type { Movie, Showtime } from '@/lib/db/schema';
import type { SeatingLayout } from '@/lib/mock-data';
import { SeatSelection } from '@/components/booking/seat-selection';
import { Button } from '@/components/ui/button';
import { X, Clock, MapPin, Film, Calendar, Loader2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';
import {
  Card,
  CardContent
} from "@/components/ui/card";
import { BookingTimer } from '@/components/booking/booking-timer';
import { useBookingStore } from '@/hooks/use-booking-store';
import { useEffect, useState, useRef } from 'react';
import { setTicketsForOrder, getSeatingLayoutFromApi, cancelOrder } from '@/lib/vista-api';
import { useToast } from '@/hooks/use-toast';
import type { Locale } from '@/i18n.config';

function generateId(length: number): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

interface BookingClientPageProps {
  movie: Movie;
  showtime: Showtime;
  initialSeatingLayout: SeatingLayout;
  dictionary: any;
  lang: Locale;
}

export function BookingClientPage({ movie, showtime, initialSeatingLayout, dictionary, lang }: BookingClientPageProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isReserving, setIsReserving] = useState(false);
  
  const { selectedSeats, totalPrice, clearBooking, setUserSessionId, userSessionId, setVistaOrderId } = useBookingStore();
  const userSessionIdRef = useRef(userSessionId);
  userSessionIdRef.current = userSessionId;


  const [seatingLayout, setSeatingLayout] = useState<SeatingLayout | null>(initialSeatingLayout);

  useEffect(() => {
    // Clear any previous booking state and set a new session ID when the page loads
    const newSessionId = `USER_SESSION_${generateId(15)}`;
    clearBooking();
    setUserSessionId(newSessionId);

    // This is the cleanup function that will be called when the component unmounts
    return () => {
      if (userSessionIdRef.current) {
        console.log(`Unmounting component, cancelling order for session: ${userSessionIdRef.current}`);
        // We don't need to await this, just fire and forget.
        cancelOrder(userSessionIdRef.current);
      }
    };
  }, [clearBooking, setUserSessionId]);

  const refreshSeatingLayout = async () => {
    console.log("Refreshing seating layout...");
    if (!seatingLayout) return;

    const freshLayout = await getSeatingLayoutFromApi(showtime.cinemaId, showtime.id);
    if (freshLayout) {
        setSeatingLayout(freshLayout);
        // We also need to clear any selected seats that are now unavailable.
        useBookingStore.getState().clearBooking();
    }
  };

  const handleContinue = async () => {
    if (!userSessionId || selectedSeats.length === 0) return;

    setIsReserving(true);
    toast({
        title: dictionary.booking.reservingSeatsTitle,
        description: dictionary.booking.reservingSeatsDescription,
    });
    
    const apiResult = await setTicketsForOrder({
        cinemaId: showtime.cinemaId,
        sessionId: showtime.id,
        userSessionId: userSessionId,
        selectedSeats: selectedSeats,
    });

    setIsReserving(false);

    if (apiResult.success) {
        setVistaOrderId(userSessionId);
        toast({
            title: dictionary.booking.seatsReservedTitle,
            description: dictionary.booking.seatsReservedDescription,
        });
        router.push(`/${lang}/checkout/${showtime.id}`);
    } else {
        toast({
            title: dictionary.booking.reservationErrorTitle,
            description: apiResult.errorMessage || dictionary.booking.seatUnavailableError,
            variant: 'destructive',
        });
        await refreshSeatingLayout();
    }
  };
  
  if (!seatingLayout || !dictionary) {
    return (
        <div className="flex justify-center items-center min-h-screen">
            <Loader2 className="animate-spin text-primary" size={48} />
        </div>
    )
  }

  const movieTitle = movie.title?.[lang] || movie.title?.['en'] || 'N/A';

  return (
    <div className="bg-background min-h-screen text-white">
      {/* Header for booking flow */}
       <header className="py-4 px-4 sm:px-6 lg:px-8 bg-[#100320] sticky top-0 z-50 border-b border-primary/20">
            <div className="container mx-auto flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href={`/${lang}/movies/${movie.id}`} passHref>
                        <Button variant="ghost" size="icon" disabled={isReserving}>
                            <X />
                        </Button>
                    </Link>
                    <BookingTimer dictionary={dictionary.booking} lang={lang} movieId={movie.id} />
                </div>
                <Link href={`/${lang}`} className="flex items-center gap-2">
                    <h1 className="text-xl font-bold tracking-tighter text-foreground">
                        grandcinemas
                        <span className="block text-xs font-light text-muted-foreground -mt-1">always entertaining</span>
                    </h1>
                    <span className="text-primary text-3xl font-bold">G</span>C
                </Link>
            </div>
        </header>

      <main className="flex-1 container mx-auto px-4 py-8 text-center pb-32">
        <h1 className="text-3xl font-bold mb-2">{dictionary.booking.seatSelectionTitle}</h1>
        <p className="text-muted-foreground mb-8">{dictionary.booking.screen}</p>
        
        <SeatSelection layout={seatingLayout} dictionary={dictionary.booking} />

        <div className="mt-12 text-right">
            <h2 className="text-2xl font-bold mb-4">{dictionary.booking.orderSummary}</h2>
            <Separator className="mb-6 bg-primary/20"/>
            <Card className="bg-card/50 border-primary/20 overflow-hidden">
                <CardContent className="p-0 flex">
                    <div className="flex-1 p-4">
                        <h3 className="text-xl font-bold">{movieTitle}</h3>
                        <div className="mt-4 space-y-3 text-muted-foreground">
                            <div className="flex items-center gap-3 justify-end"><span>July 22, 2025</span><Calendar className="w-5 h-5 text-primary"/></div>
                           
                            <div className="flex items-center gap-3 justify-end"><span>SCREEN8</span><Film className="w-5 h-5 text-primary"/></div>
                            <div className="flex items-center gap-3 justify-end"><span>{showtime.time}</span><Clock className="w-5 h-5 text-primary"/></div>
                        </div>
                    </div>
                    <div className="w-1/3 relative">
                        <Image 
                            src={movie.posterUrl!}
                            alt={movieTitle}
                            fill
                            className="object-cover"
                            data-ai-hint={movie.dataAiHint!}
                        />
                    </div>
                </CardContent>
            </Card>
        </div>

      </main>
      
      {/* Sticky Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-[#100320] p-4 border-t border-primary/20">
            <div className="container mx-auto flex items-center justify-between">
                <Button size="lg" className="px-12" onClick={handleContinue} disabled={selectedSeats.length === 0 || isReserving}>
                    {isReserving ? <Loader2 className="animate-spin" /> : dictionary.booking.continue}
                </Button>
                <div className="text-right">
                    <p className="font-bold text-lg">{totalPrice.toFixed(2)} {dictionary.currency}</p>
                    <p className="text-muted-foreground text-sm">
                        {selectedSeats.length > 0 
                            ? `${dictionary.booking.youSelected} ${selectedSeats.length} ${dictionary.booking.seats}` 
                            : dictionary.booking.noSeatsSelected}
                    </p>
                </div>
            </div>
      </footer>
    </div>
  );
}
