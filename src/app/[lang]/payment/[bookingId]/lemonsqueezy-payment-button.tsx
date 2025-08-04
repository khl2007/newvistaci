
'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { createLemonSqueezyCheckout } from './actions';
import type { Locale } from '@/i18n.config';

interface LemonSqueezyPaymentButtonProps {
    bookingId: string;
    lang: Locale;
}

export function LemonSqueezyPaymentButton({ bookingId, lang }: LemonSqueezyPaymentButtonProps) {
    const [isPending, startTransition] = useTransition();
    const router = useRouter();
    const { toast } = useToast();

    const handlePayment = () => {
        startTransition(async () => {
            const result = await createLemonSqueezyCheckout(bookingId, lang);
            if (result.redirectUrl) {
                router.push(result.redirectUrl);
            } else {
                toast({
                    title: 'Payment Error',
                    description: result.error || 'Could not initiate Lemon Squeezy payment.',
                    variant: 'destructive',
                });
            }
        });
    };

    return (
        <Button onClick={handlePayment} disabled={isPending} className="w-full h-12 text-base" size="lg">
            {isPending ? <Loader2 className="animate-spin" /> : 'Pay with Lemon Squeezy'}
        </Button>
    );
}
