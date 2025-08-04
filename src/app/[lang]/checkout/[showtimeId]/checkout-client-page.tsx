
'use client';

import { useRouter } from 'next/navigation';
import type { Movie, Showtime } from '@/lib/db/schema';
import type { Concession } from '@/lib/mock-data';
import { useBookingStore } from '@/hooks/use-booking-store';
import { CheckoutForm } from '@/app/[lang]/checkout/[showtimeId]/checkout-form';
import { OrderSummary } from '@/app/[lang]/checkout/[showtimeId]/order-summary';
import { ConcessionsList } from '@/app/[lang]/checkout/[showtimeId]/concessions-list';
import { useEffect, useState, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Loader2 } from 'lucide-react';
import type { User } from 'next-auth';
import type { Locale } from '@/i18n.config';
import { BookingHeader } from '@/components/booking/booking-header';
import { Button } from '@/components/ui/button';
import { createPendingBooking } from '@/app/[lang]/checkout/[showtimeId]/actions';
import { useToast } from '@/hooks/use-toast';

function SubmitButton({ dictionary }: { dictionary: any }) {
    const { pending } = useFormStatus();

    return (
        <Button type="submit" size="lg" className="w-full md:w-auto px-12 h-12 text-base" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : dictionary.payment.confirmBooking}
        </Button>
    )
}

interface CheckoutClientPageProps {
    lang: Locale;
    showtimeId: string;
    dictionary: any;
    user: User | null;
    movie: Movie;
    showtime: Showtime;
    concessions: Concession[];
    isAgeRestricted: boolean;
    currency: string;
    siteName: string;
    logoUrl: string;
}

export function CheckoutClientPage({ lang, showtimeId, dictionary, user, movie, showtime, concessions, isAgeRestricted, currency, siteName, logoUrl }: CheckoutClientPageProps) {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const { selectedSeats, vistaOrderId, totalPrice, selectedConcessions } = useBookingStore();
  
  const [state, formAction] = useActionState(createPendingBooking, null);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    if (selectedSeats.length === 0 || !vistaOrderId) {
      router.replace(`/${lang}/book/${showtimeId}`);
    }
  }, [selectedSeats, vistaOrderId, router, lang, showtimeId]);

  useEffect(() => {
    if (state?.error) {
      toast({
        title: dictionary.checkout.bookingErrorTitle,
        description: state.error,
        variant: 'destructive',
      });
    }
  }, [state, toast, dictionary]);


  if (!isClient || !dictionary || (selectedSeats.length === 0 || !vistaOrderId)) {
    return (
        <div className="flex justify-center items-center min-h-screen bg-background">
            <Loader2 className="animate-spin text-primary" size={48} />
        </div>
    )
  }

  const showConcessions = concessions && concessions.length > 0;

  return (
    <div className="bg-background min-h-screen">
      <BookingHeader 
        dictionary={dictionary.booking} 
        lang={lang} 
        movieId={movie.id}
        siteName={siteName}
        logoUrl={logoUrl}
      />
      
      <form action={formAction}>
        <div className="container mx-auto px-4 py-8 pb-32">
          <h1 className="text-4xl font-bold mb-8 text-center">{dictionary.checkout.pageTitle}</h1>
          <div className="flex flex-col-reverse md:flex-row md:items-start gap-8">
            <div className="w-full md:w-2/3 space-y-8">
                {/* Hidden form fields are now handled inside CheckoutForm with react-hook-form */}
                <input type="hidden" name="showtimeId" value={showtimeId} />
                <input type="hidden" name="lang" value={lang} />
                <input type="hidden" name="selectedSeats" value={JSON.stringify(selectedSeats)} />
                <input type="hidden" name="selectedConcessions" value={JSON.stringify(selectedConcessions)} />
                <input type="hidden" name="totalPrice" value={totalPrice} />
                <input type="hidden" name="vistaOrderId" value={vistaOrderId || ''} />

                <CheckoutForm 
                  user={user} 
                  dictionary={dictionary.checkout} 
                  movieRating={movie.rating!} 
                  isAgeRestricted={isAgeRestricted}
                />
                {showConcessions && (
                    <ConcessionsList concessions={concessions} dictionary={dictionary.checkout.concessions} currency={currency} />
                )}
            </div>

            <div className="w-full md:w-1/3 space-y-6 md:sticky md:top-24">
                <OrderSummary movie={movie} showtime={showtime} dictionary={dictionary.checkout.orderSummary} currency={currency} lang={lang} />
            </div>
          </div>
        </div>

        <footer className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-sm p-4 border-t border-border">
              <div className="container mx-auto flex items-center justify-between">
                  <div className="text-left">
                      <p className="text-muted-foreground text-sm">
                          {dictionary.checkout.orderSummary.total}
                      </p>
                      <p className="font-bold text-lg">{totalPrice.toFixed(2)} {currency}</p>
                  </div>
                  <SubmitButton dictionary={dictionary.checkout} />
              </div>
        </footer>
      </form>
    </div>
  );
}
