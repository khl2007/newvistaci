
'use client';

import { useState, useEffect } from 'react';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { createStripePaymentIntent, confirmStripePayment } from './actions';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import type { Locale } from '@/i18n.config';
import type { Booking } from '@/lib/db/schema';
import { useRouter } from 'next/navigation';

interface StripePaymentFormProps {
    lang: Locale;
    booking: Booking;
    dictionary: any;
    stripePublishableKey: string;
}

const stripePromise = (publishableKey: string) => loadStripe(publishableKey);

function CheckoutForm({ bookingId, lang, dictionary }: { bookingId: string; lang: Locale, dictionary: any }) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);

    if (!stripe || !elements) {
      // Stripe.js has not yet loaded.
      setIsLoading(false);
      return;
    }

    const { error: submitError } = await elements.submit();
    if (submitError) {
      setErrorMessage(submitError.message || "An unexpected error occurred.");
      setIsLoading(false);
      return;
    }

    // Create the PaymentIntent and obtain clientSecret
    const { clientSecret, error: intentError } = await createStripePaymentIntent(bookingId);
    if (intentError || !clientSecret) {
        toast({ title: "Payment Error", description: intentError || "Could not initialize payment.", variant: "destructive" });
        setIsLoading(false);
        return;
    }

    const { error } = await stripe.confirmPayment({
      elements,
      clientSecret,
      confirmParams: {
        return_url: `${window.location.origin}/${lang}/confirmation/${bookingId}`,
      },
      // We handle the redirect ourselves after confirming the booking on our backend.
      redirect: 'if_required',
    });

    if (error) {
      setErrorMessage(error.message || "An unexpected error occurred during payment.");
    } else {
      // Payment successful, now confirm the booking on our server
      const result = await confirmStripePayment(bookingId, lang);
       if (result?.error) {
            toast({ title: "Booking Confirmation Error", description: result.error, variant: "destructive" });
        } else {
             // The server action will redirect on success, but we can push just in case.
            router.push(`/${lang}/confirmation/${bookingId}`);
        }
    }
    
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      <Button disabled={isLoading || !stripe} className="w-full h-12 text-base" size="lg">
        {isLoading ? <Loader2 className="animate-spin" /> : `${dictionary.payWithCard}`}
      </Button>
      {errorMessage && <div className="text-destructive text-sm text-center pt-2">{errorMessage}</div>}
    </form>
  );
}


export function StripePaymentForm({ lang, booking, dictionary, stripePublishableKey }: StripePaymentFormProps) {
  const [clientSecret, setClientSecret] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchIntent = async () => {
      const { clientSecret: secret, error } = await createStripePaymentIntent(booking.id);
      if (error || !secret) {
        toast({ title: "Payment Error", description: error || "Could not initialize payment.", variant: "destructive" });
      } else {
        setClientSecret(secret);
      }
      setIsLoading(false);
    };
    fetchIntent();
  }, [booking.id, toast]);

  if (isLoading) {
    return <div className="flex justify-center items-center h-24"><Loader2 className="animate-spin" /></div>;
  }
  
  if (!clientSecret) {
    return <p className="text-destructive text-center">Could not load payment form. Please try again.</p>;
  }

  return (
    <Elements stripe={stripePromise(stripePublishableKey)} options={{ clientSecret }}>
      <CheckoutForm bookingId={booking.id} lang={lang} dictionary={dictionary} />
    </Elements>
  );
}
