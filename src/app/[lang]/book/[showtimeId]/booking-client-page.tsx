
'use client';
import { useRouter } from 'next/navigation';
import type { Movie } from '@/lib/db/schema';
import type { Showtime, SeatingLayout } from '@/lib/mock-data';
import { SeatSelection } from '@/components/booking/seat-selection';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';
import {
  Card,
  CardContent
} from "@/components/ui/card";
import { useBookingStore } from '@/hooks/use-booking-store';
import { useEffect, useState, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import type { Locale } from '@/i18n.config';
import { refreshSeatingLayoutAction, setTicketsForOrderAction, createOrderAction } from './actions';
import { BookingHeader } from '@/components/booking/booking-header';
import { Calendar, MapPin, Film, Clock } from 'lucide-react';


interface BookingClientPageProps {
  movie: Movie;
  showtime: Showtime;
  initialSeatingLayout: SeatingLayout;
  dictionary: any;
  lang: Locale;
  currency: string;
  siteName: string;
  logoUrl: string;
}

export function BookingClientPage({ movie, showtime, initialSeatingLayout, dictionary, lang, currency, siteName, logoUrl }: BookingClientPageProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isReserving, setIsReserving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const { selectedSeats, totalPrice, clearBooking, setUserSessionId, userSessionId, setVistaOrderId } = useBookingStore();
  const userSessionIdRef = useRef(userSessionId);
  userSessionIdRef.current = userSessionId;


  const [seatingLayout, setSeatingLayout] = useState<SeatingLayout | null>(initialSeatingLayout);

  useEffect(() => {
    clearBooking();
    let isMounted = true;

    async function initializeOrder() {
        const result = await createOrderAction(showtime.cinemaId);
        if (isMounted) {
            if (result.success && result.userSessionId) {
                setUserSessionId(result.userSessionId);
            } else {
                toast({
                    title: "Error Creating Order",
                    description: result.errorMessage || "Could not start a new booking session.",
                    variant: "destructive",
                });
                router.replace(`/${lang}/movies/${movie.id}`);
            }
            setIsLoading(false);
        }
    }

    initializeOrder();

    return () => {
      isMounted = false;
    };
  }, [clearBooking, setUserSessionId, showtime.cinemaId, toast, router, lang, movie.id]);

  const refreshSeatingLayout = async () => {
    console.log("Refreshing seating layout...");
    if (!seatingLayout) return;

    const freshLayout = await refreshSeatingLayoutAction(showtime.cinemaId, showtime.id);
    if(freshLayout) {
        setSeatingLayout(freshLayout);
        useBookingStore.getState().clearBooking();
    } else {
        toast({
            title: "Error",
            description: "Could not refresh seating layout. Please try again.",
            variant: "destructive"
        })
    }
  };

  const handleContinue = async () => {
    if (!userSessionId || selectedSeats.length === 0) return;

    setIsReserving(true);
    
    const apiResult = await setTicketsForOrderAction({
        cinemaId: showtime.cinemaId,
        sessionId: showtime.id,
        userSessionId: userSessionId,
        selectedSeats: selectedSeats,
    });

    setIsReserving(false);

    if (apiResult.success) {
        setVistaOrderId(userSessionId); 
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
  
  if (isLoading || !seatingLayout || !dictionary) {
    return (
        <div className="flex justify-center items-center min-h-screen bg-background">
            <Loader2 className="animate-spin text-primary" size={48} />
        </div>
    )
  }

  return (
    <div className="bg-background min-h-screen">
      <BookingHeader 
        dictionary={dictionary.booking} 
        lang={lang} 
        movieId={movie.id} 
        isReserving={isReserving}
        siteName={siteName}
        logoUrl={logoUrl}
      />

      <main className="flex-1 container mx-auto px-4 py-8 text-center pb-32">
        <h1 className="text-2xl font-bold mb-2">{dictionary.booking.seatSelectionTitle}</h1>
        <div className="w-full h-1 bg-primary rounded-full mb-4 shadow-[0_0_15px_hsl(var(--primary))] max-w-sm mx-auto"></div>
        <p className="text-muted-foreground mb-8">{dictionary.booking.screen}</p>
        
        <SeatSelection layout={seatingLayout} dictionary={dictionary.booking} />

      </main>
      
      {/* Sticky Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-sm p-4 border-t border-border">
            <div className="container mx-auto flex items-center justify-between">
                <div className="text-left">
                    <p className="text-muted-foreground text-sm">
                        {dictionary.checkout.orderSummary.total}
                    </p>
                    <p className="font-bold text-lg">{totalPrice.toFixed(2)} {currency}</p>
                   
                </div>
                <Button size="lg" className="px-12 h-12 text-base" onClick={handleContinue} disabled={selectedSeats.length === 0 || isReserving}>
                    {isReserving ? <Loader2 className="animate-spin" /> : dictionary.booking.continue}
                </Button>
            </div>
      </footer>
    </div>
  );
}
